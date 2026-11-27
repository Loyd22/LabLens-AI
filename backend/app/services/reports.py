from __future__ import annotations

from collections import Counter
from datetime import datetime, timezone

from app.ai.client import Provider
from app.ai.interpretation import HistoricalComparison, InterpretationInput, interpret
from app.core.budget import AiBudget
from app.core.errors import AppError
from app.db.models import Biomarker, Report
from app.domain.biomarkers import Comparison, classify, compare, finite, measurement_key
from app.repositories.reports import ReportRepository
from app.schemas.reports import (
    AnalysisResponse,
    BiomarkerResult,
    HistoryPoint,
    HistorySeries,
    ReportInput,
    ReportRecord,
    StoredBiomarker,
    StoredReport,
)


def _utc(value: datetime) -> datetime:
    return value.replace(tzinfo=timezone.utc)


def _now() -> datetime:
    return datetime.now(timezone.utc).replace(tzinfo=None)


def _record(report: Report) -> ReportRecord:
    return ReportRecord(
        id=report.id,
        report_date=_utc(report.report_date),
        patient_key=report.patient_key,
        patient_name=report.patient_name,
        lab_name=report.lab_name,
        notes=report.notes,
        ai_analysis=report.ai_analysis,
        summary=report.summary,
        created_at=_utc(report.created_at),
        updated_at=_utc(report.updated_at),
    )


def _result(marker: Biomarker) -> BiomarkerResult:
    value, low, high = map(finite, (marker.value, marker.reference_min, marker.reference_max))
    if low is not None and high is not None and low > high:
        low = high = None
    return BiomarkerResult(
        name=marker.name,
        value=value,
        unit=marker.unit or None,
        category=marker.category,
        reference_min=low,
        reference_max=high,
        status=classify(value, low, high),
    )


def _report(report: Report) -> StoredReport:
    return StoredReport(
        **_record(report).model_dump(),
        biomarkers=[
            StoredBiomarker(
                **_result(marker).model_dump(),
                id=marker.id,
                report_id=marker.report_id,
                created_at=_utc(marker.created_at),
            )
            for marker in report.biomarkers
        ],
    )


def _unique_markers(report: Report) -> dict[tuple[str, str], Biomarker]:
    keys = [measurement_key(row) for row in report.biomarkers]
    counts = Counter(keys)
    return {key: row for key, row in zip(keys, report.biomarkers) if key is not None and counts[key] == 1}


def _comparisons(report: Report, earlier: list[Report]) -> dict[str, list[tuple[datetime, Comparison]]]:
    current = _unique_markers(report)
    results: dict[str, list[tuple[datetime, Comparison]]] = {row.id: [] for row in current.values()}
    for old_report in earlier:
        for key, previous in _unique_markers(old_report).items():
            marker = current.get(key)
            if marker is not None and (delta := compare(marker, previous)) is not None:
                results[marker.id].append((_utc(old_report.report_date), delta))
    return results


class ReportService:
    def __init__(self, repository: ReportRepository, provider: Provider, budget: AiBudget):
        self.repository = repository
        self.provider = provider
        self.budget = budget

    def _find(self, report_id: str) -> Report:
        report = self.repository.get(report_id)
        if report is None:
            raise AppError(404, "report_not_found", "Report not found.")
        return report

    def list(self, offset: int, limit: int) -> list[StoredReport]:
        return [_report(report) for report in self.repository.list(offset, limit)]

    def get(self, report_id: str) -> StoredReport:
        return _report(self._find(report_id))

    def create(self, data: ReportInput) -> StoredReport:
        report = Report(
            report_date=data.report_date.replace(tzinfo=None),
            patient_key=data.patient_key,
            patient_name=data.patient_name,
            lab_name=data.lab_name,
            notes=data.notes,
            updated_at=_now(),
            biomarkers=[
                Biomarker(
                    **row.model_dump(), status=classify(row.value, row.reference_min, row.reference_max)
                )
                for row in data.biomarkers
            ],
        )
        return _report(self.repository.create(report))

    def delete(self, report_id: str) -> None:
        self.repository.delete(self._find(report_id))

    def history(self, report_id: str) -> list[HistorySeries]:
        report = self._find(report_id)
        earlier = self.repository.earlier(report.patient_key, report.report_date, limit=100)
        matches = _comparisons(report, earlier)
        series = []
        for marker in report.biomarkers:
            history = matches.get(marker.id)
            if history and marker.value is not None:
                latest = history[0][1]
                series.append(
                    HistorySeries(
                        biomarker_id=marker.id,
                        direction=latest.direction,
                        change_percent=latest.change_percent,
                        points=[
                            HistoryPoint(report_date=date, value=delta.previous_value)
                            for date, delta in reversed(history)
                        ]
                        + [HistoryPoint(report_date=_utc(report.report_date), value=marker.value)],
                    )
                )
        return series

    def analyze(self, report_id: str) -> AnalysisResponse:
        report = self._find(report_id)
        earlier = self.repository.earlier(report.patient_key, report.report_date, limit=5)
        matches = _comparisons(report, earlier)
        measurements = [
            InterpretationInput(
                **_result(row).model_dump(),
                comparisons=[
                    HistoricalComparison(
                        report_date=date,
                        previous_value=delta.previous_value,
                        change_percent=delta.change_percent,
                        direction=delta.direction,
                    )
                    for date, delta in matches.get(row.id, [])
                ],
            )
            for row in report.biomarkers
        ]
        self.repository.finish_read()
        if not measurements:
            raise AppError(422, "no_results", "This report has no laboratory results.")
        with self.budget.slot():
            text = interpret(self.provider, measurements)
        updated = self.repository.save_analysis(report_id, text, _now())
        if updated is None:
            raise AppError(404, "report_not_found", "Report not found.")
        return AnalysisResponse(analysis=text, report=_record(updated))
