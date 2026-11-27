from pydantic import ValidationError

from app.ai.client import Provider, invalid_output
from app.ai.prompts import EXTRACTION
from app.ai.schemas import Extraction
from app.core.errors import AppError


def extract(provider: Provider, image: str) -> Extraction:
    try:
        result = Extraction.model_validate(provider.extract(EXTRACTION, image))
    except ValidationError:
        raise invalid_output() from None
    if not result.biomarkers:
        raise AppError(422, "no_results", "No laboratory results were legible in this document.")
    return result
