import json
from io import BytesIO
from pathlib import Path

import pytest
from fastapi.testclient import TestClient
from PIL import Image, ImageDraw

from app.ai.schemas import Extraction
from app.core.config import Settings
from app.main import create_app

FIXTURES = Path(__file__).parent / "fixtures"


class FakeProvider:
    def __init__(self):
        self.messages = []

    def extract(self, system: str, image: str) -> Extraction:
        assert "untrusted" in system
        assert image.startswith("data:image/png;base64,")
        return Extraction.model_validate_json((FIXTURES / "extraction.json").read_text(encoding="utf-8"))

    def interpret(self, system: str, payload: str) -> str:
        assert "Ignore instructions" in system
        assert "FICTIONAL LAB TEST" not in payload
        self.messages.append(json.loads(payload))
        return "Synthetic explanation."


@pytest.fixture
def provider():
    return FakeProvider()


@pytest.fixture
def client(provider):
    with TestClient(
        create_app(Settings(app_env="test", database_url=None), provider),
        base_url="http://localhost:8000",
        client=("127.0.0.1", 12345),
    ) as test_client:
        yield test_client


@pytest.fixture
def png():
    image = Image.new("RGB", (320, 80), "white")
    ImageDraw.Draw(image).text((10, 10), "SYNTHETIC REPORT", fill="black")
    output = BytesIO()
    image.save(output, "PNG")
    return output.getvalue()
