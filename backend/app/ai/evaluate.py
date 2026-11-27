"""Render synthetic lab reports and optionally score extraction against known values."""

import argparse
import json
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

from app.ai.client import OpenAIProvider
from app.ai.extraction import extract
from app.core.config import Settings
from app.core.errors import AppError
from app.documents.images import to_model_image
from app.domain.biomarkers import normalize_name


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--fixtures", type=Path, default=Path("tests/fixtures/evaluation.json"))
    parser.add_argument("--output", type=Path, default=Path("tests/fixtures/images"))
    parser.add_argument(
        "--live", action="store_true", help="Send only generated synthetic fixtures to OpenAI."
    )
    args = parser.parse_args()

    fixtures = json.loads(args.fixtures.read_text(encoding="utf-8"))
    args.output.mkdir(parents=True, exist_ok=True)
    provider = OpenAIProvider(Settings()) if args.live else None
    font = ImageFont.load_default(size=24)
    try:
        for case in fixtures:
            image = Image.new("RGB", (900, 90 + 52 * len(case["lines"])), "white")
            draw = ImageDraw.Draw(image)
            for index, line in enumerate(case["lines"]):
                draw.text((40, 36 + index * 52), line, fill="black", font=font)
            path = args.output / Path(case["file"]).name
            image.save(path, "PNG")
            if provider is None:
                print(f"Rendered {path.name}")
                continue
            try:
                actual = extract(provider, to_model_image(path.read_bytes()))
            except AppError as exc:
                print(json.dumps({"file": path.name, "error": exc.code}))
                continue
            expected = {normalize_name(row["name"]): row for row in case["markers"]}
            observed = {normalize_name(row.name): row for row in actual.biomarkers}
            shared = expected.keys() & observed.keys()
            print(
                json.dumps(
                    {
                        "file": path.name,
                        "valid_schema": True,
                        "matched_names": len(shared),
                        "expected_names": len(expected),
                        "extra_rows": len(actual.biomarkers) - len(shared),
                        "matching_values": sum(
                            observed[key].value == expected[key]["value"] for key in shared
                        ),
                        "matching_units": sum(observed[key].unit == expected[key]["unit"] for key in shared),
                        "date_match": (actual.report_date.isoformat() if actual.report_date else None)
                        == case["date"],
                    }
                )
            )
    finally:
        if provider is not None:
            provider.close()


if __name__ == "__main__":
    main()
