"""
VisionDrive AI — FastAPI Inference Server
Provides /health and /predict endpoints for traffic sign recognition.
Automatically uses trained model.h5 if available, or returns a structured
dummy prediction so the full-stack UI works seamlessly before training.
"""

import os
from pathlib import Path
from typing import Any, Dict, List

import numpy as np
from fastapi import FastAPI, File, UploadFile
from fastapi.middleware.cors import CORSMiddleware

from utils.labels import GTSRB_CLASSES
from utils.preprocessing import validate_and_preprocess

BASE_DIR = Path(__file__).resolve().parent
MODEL_PATH = BASE_DIR / "model" / "model.h5"

app = FastAPI(
    title="VisionDrive AI API",
    description="Traffic Sign Recognition inference service (GTSRB 43 classes)",
    version="1.0.0",
)

# Allow Vite dev server and local preview origins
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

# Lazy-load TensorFlow/Keras model if model.h5 exists
_model = None
if MODEL_PATH.exists():
    try:
        from tensorflow.keras.models import load_model

        _model = load_model(str(MODEL_PATH))
    except Exception as exc:
        print(f"[VisionDrive] Warning: Could not load model.h5 ({exc}). Running in dummy mode.")


def _build_dummy_prediction(filename: str) -> Dict[str, Any]:
    """
    Returns a realistic dummy prediction based on filename hints or image hash.
    Used in Phase 3 before model.h5 is trained in Phase 4.
    """
    name = (filename or "").lower()
    if "stop" in name:
        class_id = 14
    elif "yield" in name:
        class_id = 13
    elif "30" in name:
        class_id = 1
    elif "60" in name:
        class_id = 3
    elif "80" in name:
        class_id = 5
    elif "ped" in name:
        class_id = 27
    elif "work" in name:
        class_id = 25
    else:
        class_id = 2  # Speed limit (50km/h)

    primary = GTSRB_CLASSES[class_id]
    alt1_id = (class_id + 1) % 43
    alt2_id = (class_id + 4) % 43

    top3: List[Dict[str, Any]] = [
        {"label": primary["label"], "class_id": class_id, "confidence": 0.974},
        {"label": GTSRB_CLASSES[alt1_id]["label"], "class_id": alt1_id, "confidence": 0.018},
        {"label": GTSRB_CLASSES[alt2_id]["label"], "class_id": alt2_id, "confidence": 0.006},
    ]

    return {
        "label": primary["label"],
        "class_id": class_id,
        "confidence": 0.974,
        "top3": top3,
        "meaning": primary["meaning"],
        "category": primary["category"],
        "mode": "dummy",
    }


@app.get("/health")
def health_check() -> Dict[str, Any]:
    """Health check endpoint for frontend status and viva verification."""
    return {
        "status": "ok",
        "service": "VisionDrive AI",
        "model_loaded": _model is not None,
        "classes": len(GTSRB_CLASSES),
    }


@app.post("/predict")
async def predict_sign(file: UploadFile = File(...)) -> Dict[str, Any]:
    """
    Accepts an uploaded traffic sign image, preprocesses it to 32x32 RGB,
    and returns the top predicted class, confidence, category, meaning, and top 3 candidates.
    """
    tensor = await validate_and_preprocess(file)

    if _model is None:
        return _build_dummy_prediction(file.filename or "")

    # Real Keras CNN inference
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
