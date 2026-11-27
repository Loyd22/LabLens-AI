from datetime import date
from typing import Annotated

from pydantic import StringConstraints

from app.schemas.reports import BiomarkerResult, Contract, ReportMetadata

DocumentId = Annotated[str, StringConstraints(pattern=r"^[a-f0-9]{32}$")]


class UploadedDocument(Contract):
    document_id: DocumentId
    file_size: int
    file_type: str


class AnalyzeDocumentInput(ReportMetadata):
    document_id: DocumentId


class TemporaryReport(Contract):
    id: str
    report_date: date | None
    patient_name: str | None
    lab_name: str | None
    notes: str | None
    biomarkers: list[BiomarkerResult]


class AnalyzedDocument(Contract):
    report: TemporaryReport
    analysis: str
    extracted_text: str
