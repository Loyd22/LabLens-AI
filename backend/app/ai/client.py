import logging
from time import perf_counter
from typing import Protocol

from openai import (
    APIError,
    APITimeoutError,
    ContentFilterFinishReasonError,
    LengthFinishReasonError,
    OpenAI,
)
from pydantic import ValidationError

from app.ai.schemas import Extraction
from app.core.config import Settings
from app.core.errors import AppError
from app.core.http import log_event

logger = logging.getLogger("uvicorn.error")


class Provider(Protocol):
    def extract(self, system: str, image: str) -> Extraction: ...
    def interpret(self, system: str, payload: str) -> str: ...


def invalid_output() -> AppError:
    return AppError(502, "ai_output", "The AI service returned an incomplete or invalid response.")


class OpenAIProvider:
    def __init__(self, settings: Settings):
        self.settings = settings
        key = settings.openai_api_key.get_secret_value()
        self.client = (
            OpenAI(
                api_key=key, timeout=settings.openai_timeout_seconds, max_retries=settings.openai_max_retries
            )
            if key
            else None
        )

    def _client(self) -> OpenAI:
        if self.client is None:
            raise AppError(503, "ai_unconfigured", "AI analysis requires an API key.")
        return self.client

    def _request(self, operation, stage: str, model: str):
        start = perf_counter()
        try:
            result = operation()
            choice = result.choices[0]
            if choice.finish_reason != "stop" or choice.message.refusal:
                raise invalid_output()
        except (
            ValidationError,
            LengthFinishReasonError,
            ContentFilterFinishReasonError,
            IndexError,
            AttributeError,
        ):
            raise invalid_output() from None
        except APITimeoutError:
            raise AppError(504, "ai_timeout", "AI analysis timed out. Try again.") from None
        except APIError:
            raise AppError(502, "ai_provider", "The AI service could not complete the request.") from None

        log_event(
            logger,
            stage=stage,
            model=model,
            duration_ms=round((perf_counter() - start) * 1000),
            tokens=result.usage.total_tokens if result.usage else None,
        )
        return choice.message

    def extract(self, system: str, image: str) -> Extraction:
        client = self._client()
        model = self.settings.openai_extraction_model
        message = self._request(
            lambda: client.chat.completions.parse(
                model=model,
                messages=[
                    {"role": "system", "content": system},
                    {"role": "user", "content": [{"type": "image_url", "image_url": {"url": image}}]},
                ],
                response_format=Extraction,
                max_completion_tokens=4000,
            ),
            "extraction",
            model,
        )
        if message.parsed is None:
            raise invalid_output()
        return message.parsed

    def interpret(self, system: str, payload: str) -> str:
        client = self._client()
        model = self.settings.openai_interpretation_model
        message = self._request(
            lambda: client.chat.completions.create(
                model=model,
                messages=[{"role": "system", "content": system}, {"role": "user", "content": payload}],
                max_completion_tokens=2000,
            ),
            "interpretation",
            model,
        )
        if (
            not isinstance(message.content, str)
            or not message.content.strip()
            or len(message.content) > 30000
        ):
            raise invalid_output()
        return message.content.strip()

    def close(self) -> None:
        if self.client is not None:
            self.client.close()
