"""
VisionDrive AI — CNN Training Script for GTSRB (43 Classes)
-----------------------------------------------------------
Loads GTSRB images from dataset/Train (and optional dataset/Test),
resizes to 32x32 RGB, normalizes to [0, 1], applies data augmentation,
trains a 3-block Convolutional Neural Network for 25 epochs,
saves the trained model to ../backend/model/model.h5,
and exports accuracy/loss training curves.
"""

from pathlib import Path
import cv2
import matplotlib.pyplot as plt
import numpy as np
from sklearn.model_selection import train_test_split
from tensorflow.keras.callbacks import EarlyStopping, ModelCheckpoint, ReduceLROnPlateau
from tensorflow.keras.layers import (
    BatchNormalization,
    Conv2D,
    Dense,
    Dropout,
    Flatten,
    Input,
    MaxPooling2D,
)
from tensorflow.keras.models import Sequential
from tensorflow.keras.preprocessing.image import ImageDataGenerator
from tensorflow.keras.utils import to_categorical

from labels import NUM_CLASSES

# Paths relative to training/
BASE_DIR = Path(__file__).resolve().parent
DATASET_DIR = BASE_DIR / "dataset"
TRAIN_DIR = DATASET_DIR / "Train"
MODEL_OUT_PATH = BASE_DIR.parent / "backend" / "model" / "model.h5"
PLOT_OUT_PATH = BASE_DIR / "training_curves.png"

IMG_HEIGHT = 32
IMG_WIDTH = 32
CHANNELS = 3
EPOCHS = 25
BATCH_SIZE = 64


def load_gtsrb_train(train_dir: Path):
    """
    Loads images from dataset/Train/<class_id>/*.png (or .jpg/.ppm).
    Resizes every image to 32x32 RGB and normalizes pixel values to [0, 1].
    """
    if not train_dir.exists():
        raise FileNotFoundError(
            f"Training directory not found at '{train_dir}'. "
            "Download GTSRB from Kaggle and place Train/ inside training/dataset/."
        )

    images = []
    labels = []

    for class_id in range(NUM_CLASSES):
        class_folder = train_dir / str(class_id)
        if not class_folder.exists():
            continue

        for img_path in class_folder.iterdir():
            if img_path.suffix.lower() not in {".png", ".jpg", ".jpeg", ".ppm"}:
                continue

            img_bgr = cv2.imread(str(img_path))
            if img_bgr is None:
                continue

            # OpenCV reads BGR; convert to RGB to match PIL/inference pipeline
            img_rgb = cv2.cvtColor(img_bgr, cv2.COLOR_BGR2RGB)
            img_resized = cv2.resize(img_rgb, (IMG_WIDTH, IMG_HEIGHT))

            images.append(img_resized)
            labels.append(class_id)

    X = np.array(images, dtype=np.float32) / 255.0  # Normalize pixels to [0, 1]
    y = to_categorical(np.array(labels), num_classes=NUM_CLASSES)
    return X, y


def build_cnn_model() -> Sequential:
    """
    Builds a 3-block CNN tailored for 32x32 traffic sign classification.
    Each layer includes a viva-friendly explanation.
    """
    model = Sequential(
        [
            # Input Layer: Accepts 32x32 RGB traffic sign images
            Input(shape=(IMG_HEIGHT, IMG_WIDTH, CHANNELS)),

            # --- Block 1: Low-level edge, color & border detection ---
            # Conv2D extracts 32 spatial feature maps using 3x3 kernels
            Conv2D(32, (3, 3), activation="relu", padding="same"),
            # BatchNormalization stabilizes activations and speeds up convergence
            BatchNormalization(),
            Conv2D(32, (3, 3), activation="relu", padding="same"),
            BatchNormalization(),
            # MaxPooling2D halves spatial dimensions (32x32 -> 16x16) for translation invariance
            MaxPooling2D(pool_size=(2, 2)),
            # Dropout randomly disables 20% of neurons to prevent overfitting
            Dropout(0.20),

            # --- Block 2: Mid-level shape & symbol pattern detection (circles, triangles, digits) ---
            Conv2D(64, (3, 3), activation="relu", padding="same"),
            BatchNormalization(),
            Conv2D(64, (3, 3), activation="relu", padding="same"),
            BatchNormalization(),
            # Spatial reduction: 16x16 -> 8x8
            MaxPooling2D(pool_size=(2, 2)),
            Dropout(0.25),

            # --- Block 3: High-level semantic sign features ---
            Conv2D(128, (3, 3), activation="relu", padding="same"),
            BatchNormalization(),
            # Spatial reduction: 8x8 -> 4x4
            MaxPooling2D(pool_size=(2, 2)),
            Dropout(0.30),

            # --- Classification Head ---
            # Flatten converts 3D feature maps (4x4x128) into a 1D vector (2048)
            Flatten(),
            # Dense layer learns non-linear combinations of high-level features
            Dense(256, activation="relu"),
            BatchNormalization(),
            Dropout(0.45),
            # Output layer: 43 units with Softmax produces class probabilities summing to 1.0
            Dense(NUM_CLASSES, activation="softmax"),
        ]
    )

    model.compile(
        optimizer="adam",
        loss="categorical_crossentropy",
        metrics=["accuracy"],
    )
    return model


def save_training_curves(history, out_path: Path):
    """Saves accuracy and loss curves for viva presentation and report."""
    fig, axes = plt.subplots(1, 2, figsize=(12, 4.5))

    # Accuracy plot
    axes[0].plot(history.history["accuracy"], label="Train Accuracy", color="#5B8DEF", linewidth=2)
    axes[0].plot(history.history["val_accuracy"], label="Val Accuracy", color="#111827", linewidth=2)
    axes[0].set_title("Model Accuracy (25 Epochs)")
    axes[0].set_xlabel("Epoch")
    axes[0].set_ylabel("Accuracy")
    axes[0].legend()
    axes[0].grid(alpha=0.25)

    # Loss plot
    axes[1].plot(history.history["loss"], label="Train Loss", color="#5B8DEF", linewidth=2)
    axes[1].plot(history.history["val_loss"], label="Val Loss", color="#EF4444", linewidth=2)
    axes[1].set_title("Model Loss (25 Epochs)")
    axes[1].set_xlabel("Epoch")
    axes[1].set_ylabel("Categorical Crossentropy")
    axes[1].legend()
    axes[1].grid(alpha=0.25)

    plt.tight_layout()
    plt.savefig(out_path, dpi=150)
    plt.close()


def main():
    print("[VisionDrive] Loading GTSRB training dataset...")
    X, y = load_gtsrb_train(TRAIN_DIR)
    print(f"[VisionDrive] Loaded {len(X)} images with shape {X.shape[1:]}.")

    # 80% training / 20% validation stratified split
    X_train, X_val, y_train, y_val = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=np.argmax(y, axis=1)
    )

    # Data augmentation simulates real-world camera angles, zoom, and lighting.
    # NOTE: horizontal_flip is intentionally False because flipping directional signs
    # (e.g. Turn Left vs Turn Right) would invert the true class label.
    datagen = ImageDataGenerator(
        rotation_range=12,
        zoom_range=0.12,
        width_shift_range=0.10,
        height_shift_range=0.10,
        shear_range=0.08,
        horizontal_flip=False,
    )
    datagen.fit(X_train)

    model = build_cnn_model()
    model.summary()

    MODEL_OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    callbacks = [
        ModelCheckpoint(
            filepath=str(MODEL_OUT_PATH),
            monitor="val_accuracy",
            save_best_only=True,
            verbose=1,
        ),
        ReduceLROnPlateau(
            monitor="val_loss",
            factor=0.5,
            patience=3,
            min_lr=1e-5,
            verbose=1,
        ),
        EarlyStopping(
            monitor="val_loss",
            patience=7,
            restore_best_weights=True,
        ),
    ]

    print(f"[VisionDrive] Starting training for {EPOCHS} epochs...")
    history = model.fit(
        datagen.flow(X_train, y_train, batch_size=BATCH_SIZE),
        epochs=EPOCHS,
        validation_data=(X_val, y_val),
        callbacks=callbacks,
        verbose=1,
    )

    save_training_curves(history, PLOT_OUT_PATH)
    print(f"[VisionDrive] Best model saved to: {MODEL_OUT_PATH}")
    print(f"[VisionDrive] Training curves saved to: {PLOT_OUT_PATH}")


if __name__ == "__main__":
    main()
