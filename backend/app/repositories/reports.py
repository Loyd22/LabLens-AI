from __future__ import annotations

from datetime import datetime
from uuid import UUID

from sqlalchemy import select, update
from sqlalchemy.orm import Session, selectinload

from app.db.models import Report


class ReportRepository:
    def __init__(self, session: Session):
        self.session = session

    def list(self, offset: int, limit: int) -> list[Report]:
        query = (
            select(Report)
            .options(selectinload(Report.biomarkers))
            .order_by(Report.report_date.desc(), Report.id.desc())
            .offset(offset)
            .limit(limit)
        )
        return list(self.session.scalars(query))

    def get(self, report_id: str) -> Report | None:
        return self.session.get(Report, report_id, options=[selectinload(Report.biomarkers)])

    def earlier(self, key: UUID | None, date: datetime, limit: int) -> list[Report]:
        if key is None:
            return []
        query = (
            select(Report)
            .options(selectinload(Report.biomarkers))
            .where(Report.patient_key == key, Report.report_date < date)
            .order_by(Report.report_date.desc(), Report.id.desc())
            .limit(limit)
        )
        return list(self.session.scalars(query))

    def create(self, report: Report) -> Report:
        self.session.add(report)
        self.session.commit()
        self.session.refresh(report)
        return report

    def delete(self, report: Report) -> None:
        self.session.delete(report)
        self.session.commit()

    def finish_read(self) -> None:
        # Release the connection before waiting for the provider.
        self.session.rollback()

    def save_analysis(self, report_id: str, analysis: str, now: datetime) -> Report | None:
        query = (
            update(Report)
            .where(Report.id == report_id)
            .values(ai_analysis=analysis, updated_at=now)
            .returning(Report)
        )
        report = self.session.scalar(query)
        self.session.commit()
        return report
