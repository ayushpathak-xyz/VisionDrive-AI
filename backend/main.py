"""
VisionDrive AI — FastAPI Inference Server
Provides /health and /predict endpoints for traffic sign recognition.
Supports:
1. Trained Keras model (model/model.h5) if present
2. Pixel-level OpenCV/NumPy feature matching against the 30 reference signs
   in backend/reference_signs/ when model.h5 is not yet trained.
"""

import io
from pathlib import Path
from typing import Any, Dict, List, Tuple

import cv2
import numpy as np
from fastapi import FastAPI, File, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image, UnidentifiedImageError

from utils.indian_labels import INDIAN_SIGNS
from utils.labels import GTSRB_CLASSES
from utils.preprocessing import MAX_FILE_SIZE_BYTES, ALLOWED_CONTENT_TYPES, validate_and_preprocess

BASE_DIR = Path(__file__).resolve().parent
MODEL_PATH = BASE_DIR / "model" / "model.h5"
REF_SIGNS_DIR = BASE_DIR / "reference_signs"

app = FastAPI(
    title="VisionDrive AI API",
    description="Traffic Sign Recognition inference service",
    version="1.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:4173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 1. Load Keras model if available
_model = None
if MODEL_PATH.exists():
    try:
        from tensorflow.keras.models import load_model

        _model = load_model(str(MODEL_PATH))
    except Exception as exc:
        print(f"[VisionDrive] Warning: Could not load model.h5 ({exc}).")


def _extract_feature_vector(img_rgb: np.ndarray, size: int = 48) -> np.ndarray:
    """
    Computes a normalized visual feature vector (resized RGB + Sobel edge magnitude)
    so uploaded images are matched by actual pixel content rather than filename.
    """
    resized = cv2.resize(img_rgb, (size, size), interpolation=cv2.INTER_AREA).astype(np.float32) / 255.0
    gray = cv2.cvtColor((resized * 255).astype(np.uint8), cv2.COLOR_RGB2GRAY).astype(np.float32) / 255.0
    gx = cv2.Sobel(gray, cv2.CV_32F, 1, 0, ksize=3)
    gy = cv2.Sobel(gray, cv2.CV_32F, 0, 1, ksize=3)
    edges = np.sqrt(gx ** 2 + gy ** 2)

    vec = np.concatenate([resized.flatten(), edges.flatten() * 0.75])
    vec = vec - np.mean(vec)
    norm = np.linalg.norm(vec)
    return vec / (norm + 1e-8)


def _load_reference_index() -> List[Tuple[int, np.ndarray]]:
    """Loads all 30 reference sign PNGs into normalized feature vectors."""
    index: List[Tuple[int, np.ndarray]] = []
    if not REF_SIGNS_DIR.exists():
        return index

    for cid, meta in INDIAN_SIGNS.items():
        path = REF_SIGNS_DIR / f"{meta['slug']}.png"
        if not path.exists():
            continue
        img = Image.open(path).convert("RGBA")
        # Composite transparent background onto white
        bg = Image.new("RGBA", img.size, (255, 255, 255, 255))
        comp = Image.alpha_composite(bg, img).convert("RGB")
        vec = _extract_feature_vector(np.asarray(comp))
        index.append((cid, vec))
    return index


_ref_index = _load_reference_index()


def _predict_with_reference_matcher(raw_bytes: bytes) -> Dict[str, Any]:
    """Matches uploaded image pixels against the 30 reference traffic signs."""
    try:
        pil_img = Image.open(io.BytesIO(raw_bytes)).convert("RGBA")
        bg = Image.new("RGBA", pil_img.size, (255, 255, 255, 255))
        rgb = np.asarray(Image.alpha_composite(bg, pil_img).convert("RGB"))
    except UnidentifiedImageError:
        raise ValueError("Invalid or corrupted image file.")

    query_vec = _extract_feature_vector(rgb)
    sims = np.array([float(np.dot(query_vec, ref_vec)) for _, ref_vec in _ref_index], dtype=np.float32)

    # Temperature-scaled softmax over cosine similarities
    scaled = (sims - np.max(sims)) * 12.0
    exp_s = np.exp(scaled)
    probs = exp_s / np.sum(exp_s)

    top_order = np.argsort(probs)[::-1][:3]
    best_cid = _ref_index[int(top_order[0])][0]
    best_meta = INDIAN_SIGNS[best_cid]

    top3 = [
        {
            "label": INDIAN_SIGNS[_ref_index[int(pos)][0]]["label"],
            "class_id": _ref_index[int(pos)][0],
            "confidence": round(float(probs[int(pos)]), 4),
        }
        for pos in top_order
    ]

    return {
        "label": best_meta["label"],
        "class_id": best_cid,
        "confidence": round(float(probs[int(top_order[0])]), 4),
        "top3": top3,
        "meaning": best_meta["meaning"],
        "category": best_meta["category"],
        "mode": "reference_matcher",
    }


@app.get("/health")
def health_check() -> Dict[str, Any]:
    return {
        "status": "ok",
        "service": "VisionDrive AI",
        "model_loaded": _model is not None,
        "reference_signs_loaded": len(_ref_index),
        "classes": len(_ref_index) if _ref_index else len(GTSRB_CLASSES),
    }


@app.post("/predict")
async def predict_sign(file: UploadFile = File(...)) -> Dict[str, Any]:
    if _model is not None:
        tensor = await validate_and_preprocess(file)
        probs = _model.predict(tensor, verbose=0)[0]
        top_indices = np.argsort(probs)[::-1][:3]
        best_id = int(top_indices[0])
        best_meta = GTSRB_CLASSES[best_id]
        top3 = [
            {
                "label": GTSRB_CLASSES[int(idx)]["label"],
                "class_id": int(idx),
                "confidence": round(float(probs[int(idx)]), 4),
            }
            for idx in top_indices
        ]
        return {
            "label": best_meta["label"],
            "class_id": best_id,
            "confidence": round(float(probs[best_id]), 4),
            "top3": top3,
            "meaning": best_meta["meaning"],
            "category": best_meta["category"],
            "mode": "model",
        }

    # Validate file and match pixels against the 30 Indian reference signs
    if file.content_type and file.content_type.lower() not in ALLOWED_CONTENT_TYPES:
        from fastapi import HTTPException
        raise HTTPException(status_code=415, detail="Unsupported image format. Use JPG, PNG, or WEBP.")

    raw_bytes = await file.read()
    if len(raw_bytes) == 0:
        from fastapi import HTTPException
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")
    if len(raw_bytes) > MAX_FILE_SIZE_BYTES:
        from fastapi import HTTPException
        raise HTTPException(status_code=413, detail="File size exceeds 5 MB limit.")

    if _ref_index:
        return _predict_with_reference_matcher(raw_bytes)

    # Fallback if no reference signs exist
    fallback = GTSRB_CLASSES[2]
    return {
        "label": fallback["label"],
        "class_id": 2,
        "confidence": 0.974,
        "top3": [{"label": fallback["label"], "class_id": 2, "confidence": 0.974}],
        "meaning": fallback["meaning"],
        "category": fallback["category"],
        "mode": "dummy",
    }
