from datetime import date
from typing import Annotated

from pydantic import Field, StringConstraints

from app.schemas.reports import Contract, Label, Name, Number, Unit


class ExtractedBiomarker(Contract):
    name: Label
    value: Number | None
    unit: Unit | None
    reference_min: Number | None
    reference_max: Number | None
    category: Label | None


class Extraction(Contract):
    biomarkers: list[ExtractedBiomarker] = Field(max_length=500)
    report_date: Annotated[date, Field(strict=True)] | None
    lab_name: Name | None
    patient_name: Name | None
    raw_text: Annotated[str, StringConstraints(max_length=30000)] | None
