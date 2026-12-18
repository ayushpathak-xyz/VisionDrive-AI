"""
Image validation and preprocessing utilities for VisionDrive AI.
Converts uploaded image bytes into a normalized (1, 32, 32, 3) RGB tensor.
"""

import io
import numpy as np
from PIL import Image, UnidentifiedImageError
from fastapi import HTTPException, UploadFile

ALLOWED_CONTENT_TYPES = {"image/jpeg", "image/jpg", "image/png", "image/webp"}
MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024  # 5 MB
TARGET_SIZE = (32, 32)


async def validate_and_preprocess(file: UploadFile) -> np.ndarray:
    """
    Validates uploaded file type and size, then resizes to 32x32 RGB
    and normalizes pixel values to [0.0, 1.0].
    """
    if not file:
        raise HTTPException(status_code=400, detail="No image file provided.")

    if file.content_type and file.content_type.lower() not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(
            status_code=415,
            detail=f"Unsupported file type '{file.content_type}'. Use JPG, PNG, or WEBP.",
        )

    raw_bytes = await file.read()
    if len(raw_bytes) == 0:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")

    if len(raw_bytes) > MAX_FILE_SIZE_BYTES:
        raise HTTPException(
            status_code=413,
            detail="File size exceeds 5 MB limit.",
        )

    try:
        image = Image.open(io.BytesIO(raw_bytes)).convert("RGB")
    except UnidentifiedImageError:
        raise HTTPException(status_code=400, detail="Invalid or corrupted image file.")

    # Resize to 32x32 to match the GTSRB CNN input layer
    image_resized = image.resize(TARGET_SIZE, Image.Resampling.BILINEAR)

    # Convert to float32 array normalized to [0, 1] and add batch dimension
    img_array = np.asarray(image_resized, dtype=np.float32) / 255.0
    batch_tensor = np.expand_dims(img_array, axis=0)  # Shape: (1, 32, 32, 3)

    return batch_tensor
