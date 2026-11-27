from typing import BinaryIO

from app.ai.client import Provider
from app.ai.extraction import extract
from app.ai.interpretation import InterpretationInput, interpret
from app.core.budget import AiBudget
from app.core.errors import AppError
from app.documents.images import to_model_image, validate_image
from app.documents.storage import UploadStorage
from app.domain.biomarkers import classify
from app.schemas.documents import AnalyzedDocument, AnalyzeDocumentInput, TemporaryReport, UploadedDocument
from app.schemas.reports import BiomarkerResult


class DocumentService:
    def __init__(self, storage: UploadStorage, provider: Provider, budget: AiBudget):
        self.storage = storage
        self.provider = provider
        self.budget = budget

    def upload(self, file: BinaryIO) -> UploadedDocument:
        content = file.read(self.storage.max_bytes + 1)
        if not content:
            raise AppError(400, "empty_file", "The uploaded file is empty.")
        if len(content) > self.storage.max_bytes:
            raise AppError(413, "file_size", "The uploaded file exceeds the size limit.")
        file_type = validate_image(content)
        return UploadedDocument(
            document_id=self.storage.save(content), file_size=len(content), file_type=file_type
        )

    def analyze(self, request: AnalyzeDocumentInput) -> AnalyzedDocument:
        with self.budget.slot():
            image = to_model_image(self.storage.consume(request.document_id))
            extracted = extract(self.provider, image)
            biomarkers = [
                BiomarkerResult(
                    name=row.name,
                    value=row.value,
                    unit=row.unit or None,
                    reference_min=row.reference_min,
                    reference_max=row.reference_max,
                    category=row.category or "Other",
                    status=classify(row.value, row.reference_min, row.reference_max),
                )
                for row in extracted.biomarkers
            ]
            analysis = interpret(
                self.provider, [InterpretationInput.model_validate(row.model_dump()) for row in biomarkers]
            )
        return AnalyzedDocument(
            report=TemporaryReport(
                id="temp-" + request.document_id,
                report_date=extracted.report_date,
                patient_name=extracted.patient_name or request.patient_name,
                lab_name=extracted.lab_name or request.lab_name,
                notes=request.notes,
                biomarkers=biomarkers,
            ),
            extracted_text=(extracted.raw_text or "").strip(),
            analysis=analysis,
        )
