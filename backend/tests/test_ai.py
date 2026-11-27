import json
from pathlib import Path

import httpx
import pytest
from openai import OpenAI

from app.ai.client import OpenAIProvider
from app.ai.extraction import extract
from app.core.config import Settings
from app.core.errors import AppError

FIXTURE = Path(__file__).parent / "fixtures/extraction.json"


@pytest.mark.parametrize("mode", ["ok", "refusal", "invalid", "provider_failure"])
def test_sdk_structured_output_and_safe_errors(mode):
    def transport(request):
        payload = json.loads(request.content)
        assert payload["response_format"]["type"] == "json_schema"
        schema = payload["response_format"]["json_schema"]
        assert schema["strict"] is True
        assert "reportDate" in schema["schema"]["required"]
        if mode == "provider_failure":
            return httpx.Response(500, json={"error": {"message": "private provider payload"}})
        message = {
            "role": "assistant",
            "content": FIXTURE.read_text(encoding="utf-8") if mode == "ok" else "bad JSON",
            "refusal": "Sensitive response" if mode == "refusal" else None,
        }
        return httpx.Response(
            200,
            json={
                "id": "mock-response",
                "created": 0,
                "object": "chat.completion",
                "model": "test-model",
                "choices": [{"index": 0, "finish_reason": "stop", "message": message}],
            },
        )

    provider = OpenAIProvider(Settings(app_env="test", openai_api_key=""))
    provider.client = OpenAI(
        api_key="synthetic",
        base_url="https://synthetic.invalid/v1",
        max_retries=0,
        http_client=httpx.Client(transport=httpx.MockTransport(transport)),
    )
    try:
        if mode == "ok":
            assert extract(provider, "data:image/png;base64,AA==").biomarkers[0].value == 12.4
        else:
            with pytest.raises(AppError) as err:
                extract(provider, "data:image/png;base64,AA==")
            assert err.value.status == 502
            assert err.value.code == ("ai_provider" if mode == "provider_failure" else "ai_output")
            assert "private provider payload" not in str(err.value)
    finally:
        provider.close()
