# FastAPI migration

## Starting point

The working tree contained the previous modular Next.js refactor. The dashboard called upload and document analysis routes and retained temporary reports in browser memory. Saved reports and interpretations used Prisma and PostgreSQL. The route for processing images remained public although analysis called its service directly. Saved report detail had a history view, while the dashboard's result list contained only document analyses.

The existing PostgreSQL migration defines two tables with text IDs, a cascading report foreign key, two native enums, nullable reference bounds, and UTC timestamps stored without a time zone. No configured database was present in this workspace. Verification uses disposable databases with synthetic rows.

Outstanding risks included global report access, history that used patient names, status and trend enum values that could be read as clinical judgments, and dates filled in when extraction could not identify them. The split keeps the frontend in Next.js and moves these decisions into a single FastAPI application.

## Revisions

| Revision | Effect |
| --- | --- |
| `0001_legacy` | Recreates the original Prisma tables, timestamp precision, named keys, defaults, native enums, and cascading foreign key on an empty PostgreSQL database. The reference SQL is archived in [legacy/prisma-initial.sql](legacy/prisma-initial.sql). |
| `0002_patient_identity` | Adds a nullable UUID patient key and a patient/date index to the report table. Adds `UNKNOWN` to the biomarker status enum. Existing rows keep their metadata, values, and legacy enum labels. |

Fresh databases use `alembic upgrade head` from `backend/`. Alembic owns schema changes. SQLAlchemy manages data access. Database URLs used by Python require the `postgresql+psycopg://` prefix.

## Adopting a restored Prisma database

Use a disposable restored copy for rehearsal. Keep the source application and database available until schema verification, backup validation, and cutover checks succeed. The current API is local and synthetic-only, so adoption of a production database into a running service remains blocked pending authentication and ownership.

1. Back up the original database and verify that the backup restores successfully. Record the application version and PostgreSQL schema.
2. Create a separate, empty PostgreSQL reference database. Point `DATABASE_URL` to that database and run `alembic upgrade 0001_legacy`.
3. Point `DATABASE_URL` to the restored legacy copy and set `LABLENS_BASELINE_DATABASE_URL` to the reference database. Run `python -m app.db.adopt` from `backend/`.
4. The adoption command locks the report tables and compares column types, precision, nullability, defaults, enum values, keys, indexes, and constraints against the reference. It stamps `0001_legacy` in the same transaction only after a match. Review schema drift before proceeding.
5. Run `alembic upgrade head`, `alembic current`, and `alembic check` against the restored copy. Verify row counts, representative reports, cascade behavior, and status handling in your rehearsal.

Legacy rows start with a null patient key. Assign identities through a verified data migration once ownership has been established. A display name is insufficient evidence for linking.

## Rollback

Take a validated pre-cutover backup and record the prior application artifact. For a failed rehearsal, keep the source database and investigate on a fresh restored copy. For a future production incident, pause writes and reconcile writes made after cutover before switching to a restored pre-cutover database and the previous application. The old Prisma client may reject rows written with `UNKNOWN`. Both migration downgrades stop with an error to guard against dropping tables, history links, or status values.

## Test databases

Set the following environment variables before running `pytest -q` from `backend/`. All URLs must point to disposable PostgreSQL databases.

| Variable | Database used by tests |
| --- | --- |
| `LABLENS_TEST_DATABASE_URL` | A dedicated database for API persistence and cascade tests. The suite applies Alembic and deletes only rows it creates. |
| `LABLENS_TEST_LEGACY_URL` | A freshly empty database for the archival Prisma schema and synthetic legacy rows. Use a new empty legacy database for each run. |
| `LABLENS_TEST_BASELINE_URL` | A separate reference database for the Alembic baseline, left at `0001_legacy`. An empty database works on first run. |

Verification covered a fresh upgrade through both revisions, an Alembic drift check against the SQLAlchemy models, rejection of a deliberately mismatched legacy schema, and successful adoption preserving synthetic report and biomarker records.
