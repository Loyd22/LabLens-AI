import math
import unicodedata
from dataclasses import dataclass
from typing import Literal, Protocol

Status = Literal["NORMAL", "HIGH", "LOW", "UNKNOWN"]
Direction = Literal["INCREASED", "DECREASED", "UNCHANGED"]


class Measurement(Protocol):
    @property
    def name(self) -> str: ...
    @property
    def unit(self) -> str | None: ...
    @property
    def value(self) -> float | None: ...


@dataclass(frozen=True)
class Comparison:
    previous_value: float
    change_percent: float | None
    direction: Direction


def finite(value: float | None) -> float | None:
    return value if value is not None and math.isfinite(value) else None


def normalize_name(name: str) -> str:
    return " ".join(unicodedata.normalize("NFKC", name).casefold().split())


def classify(value: float | None, low: float | None, high: float | None) -> Status:
    if value is None or low is None or high is None:
        return "UNKNOWN"
    if not all(map(math.isfinite, (value, low, high))) or low > high:
        return "UNKNOWN"
    if value < low:
        return "LOW"
    if value > high:
        return "HIGH"
    return "NORMAL"


def percentage_change(current: float, previous: float) -> float | None:
    if not math.isfinite(current) or not math.isfinite(previous) or previous == 0:
        return None
    return finite((current - previous) / abs(previous) * 100)


def trend_direction(current: float, previous: float) -> Direction:
    if current > previous:
        return "INCREASED"
    if current < previous:
        return "DECREASED"
    return "UNCHANGED"


def measurement_key(measurement: Measurement) -> tuple[str, str] | None:
    name = normalize_name(measurement.name)
    unit = (measurement.unit or "").strip()
    return (name, unit) if name and unit else None


def compare(current: Measurement, previous: Measurement) -> Comparison | None:
    key = measurement_key(current)
    a, b = finite(current.value), finite(previous.value)
    if key is None or key != measurement_key(previous) or a is None or b is None:
        return None
    return Comparison(b, percentage_change(a, b), trend_direction(a, b))
