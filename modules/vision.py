from PIL import Image, UnidentifiedImageError
from io import BytesIO

def describe_image(upload):
    """Offline-safe image inspection; does not claim to understand scene content."""
    try:
        raw = upload.read()
        image = Image.open(BytesIO(raw))
        image.verify()
        image = Image.open(BytesIO(raw)).convert("RGB")
        width, height = image.size
        ratio = round(width / height, 2) if height else 0
        size_kb = round(len(raw) / 1024, 1)
        return (
            "ACCESS AI local image check: "
            f"valid {image.format or 'image'} file, {width} × {height} pixels, "
            f"aspect ratio {ratio}, approximately {size_kb} KB. "
            "This offline prototype checks image properties only; it does not "
            "identify objects or interpret the scene. Connect a vision model "
            "for full natural-language image understanding."
        )
    except (UnidentifiedImageError, OSError, ValueError):
        return "The selected file could not be read as a supported image. Try JPG, PNG, or WEBP."
