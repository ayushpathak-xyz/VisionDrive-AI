"""
VisionDrive AI — Model Evaluation Script
----------------------------------------
Evaluates the trained backend/model/model.h5 against dataset/Test.csv
(official GTSRB test split) and prints overall accuracy and per-class metrics.
"""

from pathlib import Path
import cv2
import numpy as np
import pandas as pd
from sklearn.metrics import accuracy_score, classification_report
from tensorflow.keras.models import load_model

from labels import GTSRB_LABELS

BASE_DIR = Path(__file__).resolve().parent
DATASET_DIR = BASE_DIR / "dataset"
TEST_CSV = DATASET_DIR / "Test.csv"
MODEL_PATH = BASE_DIR.parent / "backend" / "model" / "model.h5"

IMG_HEIGHT = 32
IMG_WIDTH = 32


def load_test_data(test_csv: Path, dataset_dir: Path):
    if not test_csv.exists():
        raise FileNotFoundError(
            f"Test.csv not found at '{test_csv}'. Ensure GTSRB dataset is placed in training/dataset/."
        )

    df = pd.read_csv(test_csv)
    images = []
    y_true = []

    for _, row in df.iterrows():
        img_path = dataset_dir / str(row["Path"])
        img_bgr = cv2.imread(str(img_path))
        if img_bgr is None:
            continue

        img_rgb = cv2.cvtColor(img_bgr, cv2.COLOR_BGR2RGB)
        img_resized = cv2.resize(img_rgb, (IMG_WIDTH, IMG_HEIGHT))
        images.append(img_resized)
        y_true.append(int(row["ClassId"]))

    X_test = np.array(images, dtype=np.float32) / 255.0
    return X_test, np.array(y_true)


def main():
    if not MODEL_PATH.exists():
        raise FileNotFoundError(
            f"Trained model not found at '{MODEL_PATH}'. Run 'python train.py' first."
        )

    print("[VisionDrive] Loading model and GTSRB test set...")
    model = load_model(str(MODEL_PATH))
    X_test, y_true = load_test_data(TEST_CSV, DATASET_DIR)

    probs = model.predict(X_test, batch_size=128, verbose=1)
    y_pred = np.argmax(probs, axis=1)

    acc = accuracy_score(y_true, y_pred)
    print(f"\n[VisionDrive] Test Set Accuracy: {acc * 100:.2f}% ({len(y_true)} samples)\n")

    target_names = [GTSRB_LABELS[i]["name"] for i in range(len(GTSRB_LABELS))]
    print(classification_report(y_true, y_pred, target_names=target_names, digits=3))


if __name__ == "__main__":
    main()
