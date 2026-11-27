"""Add opt-in patient identity and an unknown reference status."""

import sqlalchemy as sa

from alembic import op

revision = "0002_patient_identity"
down_revision = "0001_legacy"
branch_labels = None
depends_on = None


def upgrade():
    op.add_column("blood_reports", sa.Column("patientKey", sa.Uuid(), nullable=True))
    op.create_index("blood_reports_patient_key_date_idx", "blood_reports", ["patientKey", "reportDate"])
    op.execute("ALTER TYPE \"BiomarkerStatus\" ADD VALUE 'UNKNOWN'")


def downgrade():
    raise RuntimeError("Downgrade would discard patient links and status values. Follow docs/migration.md.")
