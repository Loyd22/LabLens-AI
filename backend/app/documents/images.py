from base64 import b64encode
from contextlib import contextmanager
from io import BytesIO

from PIL import Image, ImageFilter, ImageOps, UnidentifiedImageError

from app.core.errors import AppError

FORMATS = {"JPEG": "image/jpeg", "PNG": "image/png", "GIF": "image/gif", "TIFF": "image/tiff"}
MAX_PIXELS = 40_000_000
MAX_SIDE = 12000


@contextmanager
def decoded_image(content: bytes):
    try:
        with Image.open(BytesIO(content), formats=list(FORMATS)) as image:
            if image.width * image.height > MAX_PIXELS or max(image.size) > MAX_SIDE:
                raise AppError(400, "invalid_image", "Image dimensions exceed the allowed limit.")
            image.load()
            yield image
    except (
        UnidentifiedImageError,
        Image.DecompressionBombError,
        OSError,
        ValueError,
        SyntaxError,
        OverflowError,
    ):
        raise AppError(400, "invalid_image", "Upload a readable JPEG, PNG, GIF, or TIFF image.") from None


def validate_image(content: bytes) -> str:
    with decoded_image(content) as image:
        return FORMATS[image.format]


def to_model_image(content: bytes) -> str:
    with decoded_image(content) as original:
        oriented = ImageOps.exif_transpose(original)
        oriented.thumbnail((2000, 2000), Image.Resampling.LANCZOS)
        rgba = oriented.convert("RGBA")
        background = Image.new("RGBA", rgba.size, "white")
        background.alpha_composite(rgba)
        image = ImageOps.autocontrast(background.convert("RGB")).filter(ImageFilter.UnsharpMask())
        output = BytesIO()
        image.save(output, "PNG")
    return "data:image/png;base64," + b64encode(output.getvalue()).decode("ascii")
