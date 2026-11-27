import json
import os
from pathlib import Path
from uuid import uuid4

import pytest
from alembic.config import Config
from fastapi.testclient import TestClient
from sqlalchemy import text

from alembic import command
from app.core.config import Settings
from app.db.adopt import adopt
from app.db.session import database_engine
from app.main import create_app

DB = os.environ.get("LABLENS_TEST_DATABASE_URL")
LEGACY = os.environ.get("LABLENS_TEST_LEGACY_URL")
BASELINE = os.environ.get("LABLENS_TEST_BASELINE_URL")
API = "/api/v1/reports"


def upgrade(url, revision="head"):
    engine = database_engine(url)
    try:
        with engine.connect() as connection:
            config = Config("alembic.ini")
            config.attributes["connection"] = connection
            command.upgrade(config, revision)
            if revision == "head":
                command.check(config)
    finally:
        engine.dispose()


def local_client(url, provider):
    return TestClient(
        create_app(Settings(app_env="test", database_url=url), provider),
        base_url="http://localhost:8000",
        client=("127.0.0.1", 12345),
    )


@pytest.mark.skipif(not DB, reason="Requires a disposable PostgreSQL database.")
def test_report_routes_and_patient_isolation(provider):
    upgrade(DB)
    key, other = str(uuid4()), str(uuid4())
    with local_client(DB, provider) as client:
        identifiers = []

        def create(date, value, patient_key, unit="mg/dL", name=" Synthetic    Marker ", **values):
            response = client.post(
                API,
                json={
                    "patientName": "Same display name",
                    "patientKey": patient_key,
                    "reportDate": date,
                    "biomarkers": [
                        {
                            "name": name,
                            "unit": unit,
                            "category": "Synthetic",
                            "value": value,
                            "referenceMin": 0,
                            "referenceMax": 10,
                            **values,
                        }
                    ],
                },
            )
            assert response.status_code == 201, response.text
            report = response.json()
            identifiers.append(report["id"])
            return report

        try:
            create("2025-01-01", 0, key)
            create("2025-01-02", 50, other)
            create("2025-01-03", 40, None)
            create("2025-01-04", 30, key, unit="mmol/L")
            current = create("2025-01-05", 25, key, name="synthetic marker")
            unknown = create("2025-01-06", 50, key, referenceMax=None)
            assert unknown["biomarkers"][0]["status"] == "UNKNOWN"
            assert current["biomarkers"][0]["status"] == "HIGH"
            assert client.get(f"{API}/{current['id']}").json() == current
            assert current["id"] in {item["id"] for item in client.get(API).json()}
            history = client.get(f"{API}/{current['id']}/history").json()
            assert len(history) == 1
            assert history[0]["direction"] == "INCREASED"
            assert history[0]["changePercent"] is None
            assert [point["value"] for point in history[0]["points"]] == [0, 25]
            analyzed = client.post(f"{API}/{current['id']}/analyze")
            assert analyzed.status_code == 200
            assert client.get(f"{API}/{current['id']}").json()["aiAnalysis"] == "Synthetic explanation."
            payload = provider.messages[0]
            assert len(payload["biomarkers"][0]["comparisons"]) == 1
            assert "Same display name" not in json.dumps(payload)
            assert client.get(f"{API}/{identifiers[2]}/history").json() == []
            deleted = client.delete(f"{API}/{current['id']}")
            assert deleted.status_code == 204 and not deleted.content
            assert client.get(f"{API}/{current['id']}").status_code == 404
            engine = database_engine(DB)
            with engine.connect() as connection:
                count = connection.scalar(
                    text('SELECT count(*) FROM biomarkers WHERE "reportId" = :id'), {"id": current["id"]}
                )
                assert count == 0
            engine.dispose()
        finally:
            for identifier in identifiers:
                client.delete(f"{API}/{identifier}")


@pytest.mark.skipif(not (LEGACY and BASELINE), reason="Requires two empty disposable databases.")
def test_legacy_adoption_preserves_rows(provider):
    legacy_sql = (Path(__file__).resolve().parents[2] / "docs/legacy/prisma-initial.sql").read_text(
        encoding="utf-8"
    )
    upgrade(BASELINE, "0001_legacy")
    engine = database_engine(LEGACY)
    with engine.begin() as connection:
        assert connection.scalar(text("SELECT to_regclass('public.blood_reports')")) is None
        for sql in legacy_sql.split(";"):
            if sql.strip():
                connection.exec_driver_sql(sql)
        connection.exec_driver_sql("""
            INSERT INTO blood_reports (id, "reportDate", "updatedAt", "patientName")
            VALUES ('legacy-example', '2025-02-01', '2025-02-01', 'Synthetic Legacy Name')
        """)
        connection.exec_driver_sql("""
            INSERT INTO biomarkers (id, "reportId", name, value, unit, category, "referenceMin", "referenceMax", status, trend)
            VALUES ('legacy-marker', 'legacy-example', 'Synthetic', 50, 'mg/dL', 'Synthetic', 0, 10, 'CRITICAL_HIGH', 'IMPROVING')
        """)
        connection.exec_driver_sql("ALTER TABLE blood_reports ADD COLUMN unexpected TEXT")
    try:
        with pytest.raises(ValueError, match="Schema differs"):
            adopt(LEGACY, BASELINE)
        with engine.begin() as connection:
            assert connection.scalar(text("SELECT to_regclass('public.alembic_version')")) is None
            connection.exec_driver_sql("ALTER TABLE blood_reports DROP COLUMN unexpected")
        adopt(LEGACY, BASELINE)
        upgrade(LEGACY)
        with local_client(LEGACY, provider) as client:
            report = client.get(f"{API}/legacy-example").json()
            assert report["patientKey"] is None
            assert report["biomarkers"][0]["value"] == 50
            assert report["biomarkers"][0]["status"] == "HIGH"
            assert report["biomarkers"][0]["direction"] is None
            assert client.get(f"{API}/legacy-example/history").json() == []
        with engine.begin() as connection:
            assert (
                connection.scalar(text("SELECT status FROM biomarkers WHERE id = 'legacy-marker'"))
                == "CRITICAL_HIGH"
            )
    finally:
        engine.dispose()


def test_invalid_request_and_missing_configuration(client):
    assert client.get(API).status_code == 503
    assert (
        client.post("/api/v1/documents/analyze", json={"documentId": "a" * 32, "extra": True}).status_code
        == 422
    )
