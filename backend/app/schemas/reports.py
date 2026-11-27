import re
from datetime import date, datetime, time, timezone
from typing import Annotated
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, StringConstraints, field_validator
from pydantic.alias_generators import to_camel

from app.domain.biomarkers import Direction, Status

Label = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=200)]
Unit = Annotated[str, StringConstraints(strip_whitespace=True, max_length=100)]
Number = Annotated[float, Field(strict=True, allow_inf_nan=False)]
Name = Annotated[str, StringConstraints(strip_whitespace=True, max_length=250)]
Notes = Annotated[str, StringConstraints(max_length=10000)]


class Contract(BaseModel):
    model_config = ConfigDict(alias_generator=to_camel, populate_by_name=True, extra="forbid")


class BiomarkerInput(Contract):
    name: Label
    value: Number
    unit: Unit
    reference_min: Number | None = None
    reference_max: Number | None = None
    category: Label


class ReportMetadata(Contract):
    patient_name: Name | None = None
    lab_name: Name | None = None
    notes: Notes | None = None


class ReportInput(ReportMetadata):
    report_date: datetime
    patient_key: UUID | None = None
    biomarkers: list[BiomarkerInput] = Field(max_length=500)

    @field_validator("report_date", mode="before")
    @classmethod
    def parse_report_date(cls, value: object) -> datetime:
        if not isinstance(value, str):
            raise ValueError("Use an ISO date or timestamp.")
        if re.fullmatch(r"[0-9]{4}-[0-9]{2}-[0-9]{2}", value):
            return datetime.combine(date.fromisoformat(value), time.min, tzinfo=timezone.utc)
        if not re.fullmatch(
            r"[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}(\.[0-9]+)?(Z|[+-][0-9]{2}:[0-9]{2})",
            value,
        ):
            raise ValueError("Use an ISO date or timestamp with a time zone.")
        return datetime.fromisoformat(value).astimezone(timezone.utc)


class BiomarkerResult(Contract):
    name: str
    value: Number | None
    unit: str | None
    reference_min: Number | None
    reference_max: Number | None
    category: str
    status: Status
    direction: Direction | None = None
    previous_value: Number | None = None
    change_percent: Number | None = None


class StoredBiomarker(BiomarkerResult):
    id: str
    report_id: str
    created_at: datetime


class ReportRecord(Contract):
    id: str
    report_date: datetime
    patient_key: UUID | None
    patient_name: str | None
    lab_name: str | None
    notes: str | None
    ai_analysis: str | None
    summary: str | None
    created_at: datetime
    updated_at: datetime


class StoredReport(ReportRecord):
    biomarkers: list[StoredBiomarker]


class AnalysisResponse(Contract):
    analysis: str
    report: ReportRecord


class HistoryPoint(Contract):
    report_date: datetime
    value: Number


class HistorySeries(Contract):
    biomarker_id: str
    points: list[HistoryPoint]
    direction: Direction | None = None
    change_percent: Number | None = None
