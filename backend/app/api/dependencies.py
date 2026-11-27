from collections.abc import Iterator
from typing import Annotated

from fastapi import Depends, Request
from sqlalchemy.orm import Session

from app.core.errors import AppError
from app.repositories.reports import ReportRepository
from app.services.documents import DocumentService
from app.services.reports import ReportService


def document_service(request: Request) -> DocumentService:
    return request.app.state.documents


def report_service(request: Request) -> Iterator[ReportService]:
    state = request.app.state
    if state.engine is None:
        raise AppError(503, "database_unconfigured", "Report storage requires DATABASE_URL.")
    with Session(state.engine, expire_on_commit=False) as session:
        yield ReportService(ReportRepository(session), state.provider, state.budget)


Documents = Annotated[DocumentService, Depends(document_service)]
Reports = Annotated[ReportService, Depends(report_service)]
