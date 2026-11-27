from fastapi import APIRouter, UploadFile

from app.api.dependencies import Documents
from app.schemas.documents import AnalyzedDocument, AnalyzeDocumentInput, UploadedDocument

router = APIRouter(prefix="/documents", tags=["documents"])


@router.post("/upload", status_code=201)
def upload(file: UploadFile, service: Documents) -> UploadedDocument:
    return service.upload(file.file)


@router.post("/analyze")
def analyze(payload: AnalyzeDocumentInput, service: Documents) -> AnalyzedDocument:
    return service.analyze(payload)
