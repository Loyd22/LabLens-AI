"""Reproduce the Prisma-managed PostgreSQL schema."""

import sqlalchemy as sa
from sqlalchemy.dialects import postgresql as pg

from alembic import op

revision = "0001_legacy"
down_revision = None
branch_labels = None
depends_on = None


def upgrade():
    status = pg.ENUM(
        "NORMAL", "HIGH", "LOW", "CRITICAL_HIGH", "CRITICAL_LOW", name="BiomarkerStatus", create_type=False
    )
    trend = pg.ENUM("IMPROVING", "DECLINING", "STABLE", name="TrendDirection", create_type=False)
    status.create(op.get_bind())
    trend.create(op.get_bind())
    op.create_table(
        "blood_reports",
        sa.Column("id", sa.Text(), nullable=False),
        sa.Column(
            "createdAt",
            pg.TIMESTAMP(precision=3),
            nullable=False,
            server_default=sa.text("CURRENT_TIMESTAMP"),
        ),
        sa.Column("updatedAt", pg.TIMESTAMP(precision=3), nullable=False),
        sa.Column("reportDate", pg.TIMESTAMP(precision=3), nullable=False),
        sa.Column("patientName", sa.Text()),
        sa.Column("labName", sa.Text()),
        sa.Column("notes", sa.Text()),
        sa.Column("aiAnalysis", sa.Text()),
        sa.Column("summary", sa.Text()),
        sa.PrimaryKeyConstraint("id", name="blood_reports_pkey"),
    )
    op.create_table(
        "biomarkers",
        sa.Column("id", sa.Text(), nullable=False),
        sa.Column("reportId", sa.Text(), nullable=False),
        sa.Column("name", sa.Text(), nullable=False),
        sa.Column("value", pg.DOUBLE_PRECISION(), nullable=False),
        sa.Column("unit", sa.Text(), nullable=False),
        sa.Column("referenceMin", pg.DOUBLE_PRECISION()),
        sa.Column("referenceMax", pg.DOUBLE_PRECISION()),
        sa.Column("status", status, nullable=False, server_default=sa.text("'NORMAL'")),
        sa.Column("category", sa.Text(), nullable=False),
        sa.Column("previousValue", pg.DOUBLE_PRECISION()),
        sa.Column("changePercent", pg.DOUBLE_PRECISION()),
        sa.Column("trend", trend, nullable=False, server_default=sa.text("'STABLE'")),
        sa.Column(
            "createdAt",
            pg.TIMESTAMP(precision=3),
            nullable=False,
            server_default=sa.text("CURRENT_TIMESTAMP"),
        ),
        sa.PrimaryKeyConstraint("id", name="biomarkers_pkey"),
        sa.ForeignKeyConstraint(
            ["reportId"],
            ["blood_reports.id"],
            name="biomarkers_reportId_fkey",
            ondelete="CASCADE",
            onupdate="CASCADE",
        ),
    )


def downgrade():
    raise RuntimeError("Downgrade would delete report data. Follow docs/migration.md.")
