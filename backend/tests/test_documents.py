import os
from pathlib import Path

import pytest
from pydantic import ValidationError

from app.ai.schemas import Extraction
from app.core.errors import AppError


def upload(client, png):
    return client.post("/api/v1/documents/upload", files={"file": ("untrusted.txt", png, "text/plain")})


def test_document_pipeline_preserves_unknowns_and_consumes_upload(client, png, provider):
    response = upload(client, png)
    assert response.status_code == 201
    assert response.headers["cache-control"] == "no-store"
    payload = response.json()
    assert set(payload) == {"documentId", "fileSize", "fileType"}
    assert payload["fileType"] == "image/png"
    body = {"documentId": payload["documentId"]}
    result = client.post("/api/v1/documents/analyze", json=body)
    assert result.status_code == 200
    report = result.json()["report"]
    assert report["reportDate"] is None
    assert report["biomarkers"][0]["status"] == "HIGH"
    assert report["biomarkers"][1]["status"] == "UNKNOWN"
    assert report["biomarkers"][1]["value"] is None
    assert provider.messages[0]["biomarkers"][0]["referenceMin"] == 0
    assert client.post("/api/v1/documents/analyze", json=body).status_code == 404
    assert list(client.app.state.documents.storage.root.iterdir()) == []


def test_invalid_uploads_and_identifiers(client):
    assert upload(client, b"not an image").status_code == 400
    assert upload(client, b"").status_code == 400
    for bad in ("../private", r"..\private", "C:/secret", "a" * 33):
        assert client.post("/api/v1/documents/analyze", json={"documentId": bad}).status_code == 422
    invalid = client.post("/api/v1/documents/upload", content=b"x" * (11 * 1024 * 1024))
    assert invalid.status_code == 413
    assert "requestId" in invalid.json()
    assert invalid.headers["x-request-id"] == invalid.json()["requestId"]


def test_linked_file_cannot_be_read(client, tmp_path: Path):
    outside = tmp_path / "outside"
    outside.write_bytes(b"synthetic")
    storage = client.app.state.documents.storage
    name = "b" * 32
    try:
        os.link(outside, storage.root / name)
    except OSError:
        pytest.skip("Hard links are unavailable on this filesystem.")
    with pytest.raises(AppError) as error:
        storage.consume(name)
    assert error.value.code == "invalid_document"
    assert outside.read_bytes() == b"synthetic"
    assert list(storage.root.iterdir()) == []


def test_provider_failure_consumes_file(client, png, monkeypatch, provider):
    def broken(*_):
        return {"biomarkers": "sensitive synthetic value"}

    monkeypatch.setattr(provider, "extract", broken)
    body = {"documentId": upload(client, png).json()["documentId"]}
    response = client.post("/api/v1/documents/analyze", json=body)
    assert response.status_code == 502
    assert "sensitive synthetic" not in response.text
    assert list(client.app.state.documents.storage.root.iterdir()) == []


def test_extraction_schema():
    with pytest.raises(ValidationError):
        Extraction.model_validate({"biomarkers": [], "reportDate": "2025-02-30"})
    with pytest.raises(ValidationError):
        Extraction.model_validate_json('{"biomarkers": [')


def test_cors_and_local_development_boundary(client):
    assert client.get("/health").json() == {"status": "ok"}
    assert client.get("/docs").status_code == 200
    assert client.get("/health", headers={"Host": "evil.example"}).status_code == 403
    assert client.get("/health", headers={"Origin": "https://evil.example"}).status_code == 403
    preflight = client.options(
        "/api/v1/reports",
        headers={
            "Origin": "http://localhost:3000",
            "Access-Control-Request-Method": "POST",
        },
    )
    assert preflight.headers["access-control-allow-origin"] == "http://localhost:3000"
