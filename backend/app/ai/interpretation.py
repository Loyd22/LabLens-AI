import json
from datetime import datetime

from app.ai.client import Provider, invalid_output
from app.ai.prompts import INTERPRETATION
from app.domain.biomarkers import Direction
from app.schemas.reports import BiomarkerResult, Contract, Number


class HistoricalComparison(Contract):
    report_date: datetime
    previous_value: Number
    change_percent: Number | None
    direction: Direction


class InterpretationInput(BiomarkerResult):
    comparisons: list[HistoricalComparison] = []


def interpret(provider: Provider, measurements: list[InterpretationInput]) -> str:
    payload = json.dumps(
        {"biomarkers": [row.model_dump(mode="json", by_alias=True) for row in measurements]},
        allow_nan=False,
    )
    text = provider.interpret(INTERPRETATION, payload)
    if not isinstance(text, str) or not text.strip() or len(text) > 30000:
        raise invalid_output()
    return text.strip()
