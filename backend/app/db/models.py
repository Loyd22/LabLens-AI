from datetime import datetime
from uuid import UUID, uuid4

from sqlalchemy import ForeignKey, Index, Text, text
from sqlalchemy.dialects.postgresql import DOUBLE_PRECISION, ENUM, TIMESTAMP
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship
from sqlalchemy.types import Uuid

status_type = ENUM(
    "NORMAL", "HIGH", "LOW", "CRITICAL_HIGH", "CRITICAL_LOW", "UNKNOWN", name="BiomarkerStatus"
)
trend_type = ENUM("IMPROVING", "DECLINING", "STABLE", name="TrendDirection")


class Base(DeclarativeBase):
    pass


class Report(Base):
    __tablename__ = "blood_reports"
    __table_args__ = (Index("blood_reports_patient_key_date_idx", "patientKey", "reportDate"),)

    id: Mapped[str] = mapped_column(Text, primary_key=True, default=lambda: uuid4().hex)
    report_date: Mapped[datetime] = mapped_column("reportDate", TIMESTAMP(precision=3))
    patient_key: Mapped[UUID | None] = mapped_column("patientKey", Uuid())
    patient_name: Mapped[str | None] = mapped_column("patientName", Text)
    lab_name: Mapped[str | None] = mapped_column("labName", Text)
    notes: Mapped[str | None] = mapped_column(Text)
    ai_analysis: Mapped[str | None] = mapped_column("aiAnalysis", Text)
    summary: Mapped[str | None] = mapped_column(Text)
    created_at: Mapped[datetime] = mapped_column(
        "createdAt", TIMESTAMP(precision=3), server_default=text("CURRENT_TIMESTAMP")
    )
    updated_at: Mapped[datetime] = mapped_column("updatedAt", TIMESTAMP(precision=3))
    biomarkers: Mapped[list["Biomarker"]] = relationship(
        back_populates="report",
        cascade="all, delete-orphan",
        passive_deletes=True,
        order_by="(Biomarker.category, Biomarker.id)",
    )


class Biomarker(Base):
    __tablename__ = "biomarkers"

    id: Mapped[str] = mapped_column(Text, primary_key=True, default=lambda: uuid4().hex)
    report_id: Mapped[str] = mapped_column(
        "reportId",
        ForeignKey(
            "blood_reports.id", name="biomarkers_reportId_fkey", ondelete="CASCADE", onupdate="CASCADE"
        ),
    )
    report: Mapped[Report] = relationship(back_populates="biomarkers")
    name: Mapped[str] = mapped_column(Text)
    value: Mapped[float] = mapped_column(DOUBLE_PRECISION)
    unit: Mapped[str] = mapped_column(Text)
    reference_min: Mapped[float | None] = mapped_column("referenceMin", DOUBLE_PRECISION)
    reference_max: Mapped[float | None] = mapped_column("referenceMax", DOUBLE_PRECISION)
    status: Mapped[str] = mapped_column(status_type, server_default=text("'NORMAL'"))
    category: Mapped[str] = mapped_column(Text)
    previous_value: Mapped[float | None] = mapped_column("previousValue", DOUBLE_PRECISION)
    change_percent: Mapped[float | None] = mapped_column("changePercent", DOUBLE_PRECISION)
    trend: Mapped[str] = mapped_column(trend_type, server_default=text("'STABLE'"))
    created_at: Mapped[datetime] = mapped_column(
        "createdAt", TIMESTAMP(precision=3), server_default=text("CURRENT_TIMESTAMP")
    )
