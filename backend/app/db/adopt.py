"""Compare a restored Prisma database with a fresh 0001 reference before stamping."""

import os
import sys

from alembic.config import Config
from alembic.runtime.migration import MigrationContext
from sqlalchemy import inspect, make_url, text
from sqlalchemy.engine import Connection
from sqlalchemy.exc import SQLAlchemyError

from alembic import command
from app.core.config import Settings
from app.db.session import database_engine

BASELINE = "0001_legacy"
TABLES = ("blood_reports", "biomarkers")
ENUMS = {"BiomarkerStatus", "TrendDirection"}


def schema_signature(connection: Connection) -> dict:
    inspector = inspect(connection)
    if not set(TABLES).issubset(inspector.get_table_names(schema="public")):
        raise ValueError("Both legacy tables must exist in the public schema.")
    signature = {
        "enums": sorted(
            (item["name"], item["labels"])
            for item in inspector.get_enums(schema="public")
            if item["name"] in ENUMS
        )
    }
    for table in TABLES:
        signature[table] = {
            "columns": {
                col["name"]: (
                    col["type"].compile(dialect=connection.dialect),
                    col["nullable"],
                    col["default"],
                )
                for col in inspector.get_columns(table, schema="public")
            },
            "primary_key": inspector.get_pk_constraint(table, schema="public"),
            **{
                method: sorted(
                    getattr(inspector, method)(table, schema="public"), key=lambda item: item["name"] or ""
                )
                for method in (
                    "get_foreign_keys",
                    "get_indexes",
                    "get_unique_constraints",
                    "get_check_constraints",
                )
            },
        }
    return signature


def adopt(target_url: str, reference_url: str) -> None:
    if make_url(target_url).database == make_url(reference_url).database:
        raise ValueError("Use distinct database names for the target and reference.")
    target, reference = database_engine(target_url), database_engine(reference_url)
    try:
        with target.begin() as destination, reference.connect() as baseline:
            if MigrationContext.configure(baseline).get_current_revision() != BASELINE:
                raise ValueError("The reference database must be initialized at 0001_legacy.")
            if MigrationContext.configure(destination).get_current_revision() is not None:
                raise ValueError("The target database already has an Alembic revision.")
            destination.execute(
                text("LOCK TABLE public.blood_reports, public.biomarkers IN SHARE ROW EXCLUSIVE MODE")
            )
            if schema_signature(destination) != schema_signature(baseline):
                raise ValueError(
                    "Schema differs from the Alembic baseline. Investigate the difference before adopting."
                )
            cfg = Config("alembic.ini")
            cfg.attributes["connection"] = destination
            command.stamp(cfg, BASELINE)
    finally:
        target.dispose()
        reference.dispose()


if __name__ == "__main__":
    destination = Settings().database_url
    baseline = os.environ.get("LABLENS_BASELINE_DATABASE_URL")
    if destination is None or not baseline:
        sys.exit("Set DATABASE_URL and LABLENS_BASELINE_DATABASE_URL before adopting.")
    try:
        adopt(destination.get_secret_value(), baseline)
    except ValueError as exc:
        sys.exit(str(exc))
    except SQLAlchemyError:
        sys.exit("Could not inspect or stamp the PostgreSQL databases.")
    print("Legacy schema verified and stamped at 0001_legacy. Run alembic upgrade head next.")
