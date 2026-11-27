from dataclasses import dataclass

import pytest

from app.domain.biomarkers import classify, compare, normalize_name, percentage_change


@dataclass
class Marker:
    name: str
    unit: str | None
    value: float | None


@pytest.mark.parametrize(
    "value,low,high,status",
    [
        (0, 0, 10, "NORMAL"),
        (10, 0, 10, "NORMAL"),
        (11, 0, 10, "HIGH"),
        (-1, 0, 10, "LOW"),
        (10, None, 10, "UNKNOWN"),
        (10, 12, 5, "UNKNOWN"),
        (None, 0, 10, "UNKNOWN"),
        (float("nan"), 0, 10, "UNKNOWN"),
        (5, 5, 5, "NORMAL"),
    ],
)
def test_classify(value, low, high, status):
    assert classify(value, low, high) == status


def test_percentage_change_and_units():
    assert normalize_name("  ＬＤＬ  Cholesterol ") == "ldl cholesterol"
    current = Marker("Synthetic Marker", "mg/dL", 10)
    assert compare(current, Marker(" synthetic  marker ", "mg/dL", 0)).direction == "INCREASED"
    assert compare(current, Marker("synthetic marker", "mg/dL", 0)).change_percent is None
    assert compare(current, Marker("synthetic marker", "mg/dl", 8)) is None
    assert compare(current, Marker("synthetic marker", "mmol/L", 8)) is None
    assert compare(current, Marker("synthetic marker", None, 8)) is None
    assert compare(current, Marker("synthetic marker", "mg/dL", None)) is None
    assert percentage_change(-5, -10) == 50
    assert percentage_change(10, 10) == 0
    assert percentage_change(1.7e308, 1e-300) is None
