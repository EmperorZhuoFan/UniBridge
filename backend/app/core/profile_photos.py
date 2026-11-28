import base64
import binascii
import re


MAX_PROFILE_PHOTO_BYTES = 2 * 1024 * 1024
_PHOTO_DATA_URL = re.compile(r"^data:(image/(?:jpeg|png|webp));base64,([A-Za-z0-9+/]+={0,2})$")
_SIGNATURES = {
    "image/jpeg": lambda image: image.startswith(b"\xff\xd8\xff"),
    "image/png": lambda image: image.startswith(b"\x89PNG\r\n\x1a\n"),
    "image/webp": lambda image: image.startswith(b"RIFF") and image[8:12] == b"WEBP",
}


def normalize_profile_photo(image_data: str) -> str:
    match = _PHOTO_DATA_URL.fullmatch(image_data)
    if not match:
        raise ValueError("Choose a valid JPG, PNG, or WebP image.")

    content_type, encoded = match.groups()
    try:
        image = base64.b64decode(encoded, validate=True)
    except (binascii.Error, ValueError) as error:
        raise ValueError("The selected image could not be read.") from error

    if not image:
        raise ValueError("The selected image is empty.")
    if len(image) > MAX_PROFILE_PHOTO_BYTES:
        raise ValueError("Choose an image smaller than 2 MB.")
    if not _SIGNATURES[content_type](image):
        raise ValueError("The selected file does not match its image format.")

    return f"data:{content_type};base64,{encoded}"
