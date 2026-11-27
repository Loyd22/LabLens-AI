from typing import Annotated

from fastapi import APIRouter, Path, Query

from app.api.dependencies import Reports
from app.schemas.reports import AnalysisResponse, HistorySeries, ReportInput, StoredReport

router = APIRouter(prefix="/reports", tags=["reports"])
ReportId = Annotated[str, Path(min_length=1, max_length=200)]


@router.get("")
def list_reports(
    service: Reports,
    offset: Annotated[int, Query(ge=0)] = 0,
    limit: Annotated[int, Query(ge=1, le=100)] = 25,
) -> list[StoredReport]:
    return service.list(offset, limit)


@router.post("", status_code=201)
def create(payload: ReportInput, service: Reports) -> StoredReport:
    return service.create(payload)


@router.get("/{report_id}")
def detail(report_id: ReportId, service: Reports) -> StoredReport:
    return service.get(report_id)


@router.get("/{report_id}/history")
def history(report_id: ReportId, service: Reports) -> list[HistorySeries]:
    return service.history(report_id)


@router.post("/{report_id}/analyze")
def analyze(report_id: ReportId, service: Reports) -> AnalysisResponse:
    return service.analyze(report_id)


@router.delete("/{report_id}", status_code=204)
def delete(report_id: ReportId, service: Reports) -> None:
    service.delete(report_id)
