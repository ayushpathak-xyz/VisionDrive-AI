# VisionDrive AI — Traffic Sign Recognition System

A production-quality, full-stack **Traffic Sign Recognition System** built for real-time driver assistance and college minor project demonstration. Powered by a custom 3-block Convolutional Neural Network (CNN) trained on the **GTSRB (German Traffic Sign Recognition Benchmark)** dataset (43 classes), served via **FastAPI**, and presented in a minimal light-mode **React + Tailwind CSS** SaaS dashboard.

---

## Key Features

- **Dashboard (Desktop & Mobile Responsive)**:
  - 3-column desktop layout (stacks vertically on mobile with a fixed bottom navigation bar).
  - Drag-and-drop image upload + camera capture trigger.
  - Real-time classification result with confidence score, Class ID, sign category, and interactive vehicle speed compliance monitor (triggers a `#EF4444` warning when exceeding the detected speed limit).
  - Driver action meaning and Top 3 softmax probability bars.
- **Live Detect Page**: Supports both image upload and live webcam frame capture with corner-bracket framing and scan animation.
- **Sign Library**: Searchable, category-filterable reference of all **43 GTSRB traffic signs**.
- **Detection History**: Persistent log of recent classifications across uploads and live camera.
- **Model Analytics**: CNN architecture specs and per-category validation breakdown.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React 18, Vite, Tailwind CSS, React Router, Lucide Icons |
| **Backend** | FastAPI (Python 3.11+), Uvicorn, CORS, Pillow, NumPy |
| **ML / Vision** | TensorFlow / Keras CNN, OpenCV, Scikit-Learn, Matplotlib |
| **Dataset** | GTSRB — 43 Traffic Sign Classes (`32 × 32` RGB) |

---

## Project Structure

```text
visiondrive-ai/
├── frontend/
│   ├── src/
│   │   ├── components/   # Navbar, MobileBottomNav, UploadCard, ResultCard, MeaningCard, StatsStrip
│   │   ├── pages/        # Dashboard, Detect, SignLibrary, History, Analytics
│   │   ├── data/         # 43 GTSRB sign definitions & demo state
│   │   └── services/     # FastAPI client with graceful offline fallback
│   └── package.json
├── backend/
│   ├── main.py           # FastAPI server (/health, /predict)
│   ├── model/            # Stores trained model.h5
│   ├── utils/            # Image validation, 32x32 preprocessing, 43-class labels
│   └── requirements.txt
├── training/
│   ├── train.py          # Data loading, augmentation, 3-block CNN, 25 epochs
│   ├── evaluate.py       # Test set evaluation & classification report
│   ├── labels.py         # 43 GTSRB class names & meanings
│   └── requirements.txt
├── .gitignore
└── README.md
```

---

## How to Run

### 1. Start the Backend (FastAPI)

```bash
cd backend
python3 -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

- Health check: `http://localhost:8000/health`
- Interactive Swagger docs: `http://localhost:8000/docs`
- **Note**: Before training, `/predict` automatically serves structured dummy predictions so the UI works out of the box. Once `backend/model/model.h5` is generated, restart Uvicorn to enable live CNN inference.

### 2. Start the Frontend (React + Vite)

```bash
cd frontend
npm install
npm run dev
```

- Open `http://localhost:5173` in your browser.

### 3. Train the CNN Model (Optional / Phase 4)

1. Download the **GTSRB** dataset from Kaggle and place `Train/` and `Test.csv` + `Test/` inside `training/dataset/`.
2. Run training and evaluation:

```bash
cd training
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python train.py
python evaluate.py
```

- Best weights are saved to `backend/model/model.h5` and accuracy/loss plots to `training/training_curves.png`.

---

## API Reference

| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `/health` | `GET` | Returns service status, `model_loaded` flag, and class count (`43`). |
| `/predict` | `POST` | Accepts `multipart/form-data` image (`JPG`, `PNG`, `WEBP`, max 5 MB) and returns `{label, class_id, confidence, top3, meaning, category, mode}`. |

---

## Viva Explanation Points

1. **Why CNN instead of traditional ML (SVM / KNN)?**
   CNNs automatically learn hierarchical spatial features (edges & colors in early `Conv2D` layers, shapes & digits in deeper layers) without manual feature engineering like HOG or SIFT.
2. **Why `32 × 32 × 3` input resolution?**
   GTSRB sign crops are small; `32 × 32` preserves enough shape/symbol detail while keeping inference under ~20 ms per frame for real-time driver assistance.
3. **Why is `horizontal_flip=False` during data augmentation?**
   Traffic signs are direction-sensitive. Flipping *Turn left ahead* horizontally turns it into *Turn right ahead* while keeping the old label, which would corrupt training.
4. **Role of `BatchNormalization`, `MaxPooling2D`, and `Dropout`:**
   - `BatchNormalization` stabilizes layer activations and accelerates convergence.
   - `MaxPooling2D` halves spatial dimensions (`32→16→8→4`), reducing parameters and adding translation invariance.
   - `Dropout` randomly disables neurons during training to prevent overfitting.
5. **Why `categorical_crossentropy` + `softmax`?**
   This is a 43-class mutually exclusive classification problem. `softmax` outputs a valid probability distribution summing to `1.0`, allowing the UI to display both the top class and Top 3 confidence scores.
6. **Why decouple React + FastAPI?**
   Separating the UI from the ML inference server allows independent scaling, clean REST API contracts (`/predict`), and easy deployment of the model on a GPU server while keeping the frontend lightweight.
