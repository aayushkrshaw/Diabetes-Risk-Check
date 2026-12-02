"""
Diabetes Risk API
-----------------
POST /api/predict  -> risk estimate from a Random Forest trained on the
                      Diabetes Health Indicators dataset (CDC BRFSS survey data).
GET  /api/health   -> liveness + model status
GET  /api/model    -> model metadata shown on the website's "About" section
"""
import os

import joblib
import pandas as pd
from flask import Flask, jsonify, request
from flask_cors import CORS

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(BASE_DIR, "diabetes_model.pkl")
SCALER_PATH = os.path.join(BASE_DIR, "scaler.pkl")

app = Flask(__name__)

# Comma-separated list of allowed origins, e.g.
# CORS_ORIGINS=https://your-site.vercel.app,http://localhost:3000
# Defaults to "*" so local development works out of the box.
_origins = os.environ.get("CORS_ORIGINS", "*")
CORS(app, resources={r"/api/*": {"origins": [o.strip() for o in _origins.split(",")]}})

try:
    model = joblib.load(MODEL_PATH)
    scaler = joblib.load(SCALER_PATH)
    print("Model and scaler loaded successfully!")
except FileNotFoundError as exc:
    print(f"Error: {exc}")
    print("Run train_and_save_model.py first to generate the model files.")
    model = None
    scaler = None

# Order must match the training data columns.
FEATURE_ORDER = [
    "HighBP", "HighChol", "CholCheck", "BMI", "Smoker", "Stroke",
    "HeartDiseaseorAttack", "PhysActivity", "Fruits", "Veggies",
    "HvyAlcoholConsump", "AnyHealthcare", "NoDocbcCost", "GenHlth",
    "MentHlth", "PhysHlth", "DiffWalk", "Sex", "Age", "Education", "Income",
]

# JSON key -> (feature name, default, min, max)
FIELDS = {
    "highBP": ("HighBP", 0, 0, 1),
    "highChol": ("HighChol", 0, 0, 1),
    "cholCheck": ("CholCheck", 1, 0, 1),
    "bmi": ("BMI", 25.0, 12, 98),
    "smoker": ("Smoker", 0, 0, 1),
    "stroke": ("Stroke", 0, 0, 1),
    "heartDiseaseorAttack": ("HeartDiseaseorAttack", 0, 0, 1),
    "physActivity": ("PhysActivity", 1, 0, 1),
    "fruits": ("Fruits", 1, 0, 1),
    "veggies": ("Veggies", 1, 0, 1),
    "hvyAlcoholConsump": ("HvyAlcoholConsump", 0, 0, 1),
    "anyHealthcare": ("AnyHealthcare", 1, 0, 1),
    "noDocbcCost": ("NoDocbcCost", 0, 0, 1),
    "genHlth": ("GenHlth", 3, 1, 5),
    "mentHlth": ("MentHlth", 0, 0, 30),
    "physHlth": ("PhysHlth", 0, 0, 30),
    "diffWalk": ("DiffWalk", 0, 0, 1),
    "sex": ("Sex", 0, 0, 1),
    "age": ("Age", 5, 1, 13),
    "education": ("Education", 3, 1, 6),
    "income": ("Income", 5, 1, 8),
}

# Risk bands (probability of diabetes). Across the training data, people
# scoring in these bands reported diabetes about 3%, 18% and 47% of the time.
LOW_BELOW = 0.10
HIGH_FROM = 0.30
DATASET_BASE_RATE = 0.139


def risk_level(p: float) -> str:
    if p < LOW_BELOW:
        return "low"
    if p < HIGH_FROM:
        return "moderate"
    return "high"


@app.route("/api/predict", methods=["POST"])
def predict():
    if model is None or scaler is None:
        return jsonify({"error": "Model not loaded. Please train the model first."}), 500

    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({"error": "Send a JSON object with the assessment answers."}), 400

    features = {}
    try:
        for key, (feature, default, lo, hi) in FIELDS.items():
            value = float(data.get(key, default))
            if not lo <= value <= hi:
                return jsonify({"error": f"'{key}' must be between {lo} and {hi}."}), 400
            features[feature] = value

        row = pd.DataFrame([[features[name] for name in FEATURE_ORDER]], columns=FEATURE_ORDER)
        scaled = scaler.transform(row)
        proba = model.predict_proba(scaled)[0]
        diabetes_p = float(proba[1])
        prediction = int(model.predict(scaled)[0])
    except (TypeError, ValueError):
        return jsonify({"error": "All answers must be numbers."}), 400
    except Exception as exc:  # noqa: BLE001
        return jsonify({"error": f"Prediction error: {exc}"}), 500

    level = risk_level(diabetes_p)
    return jsonify({
        "prediction": prediction,
        "probability": {"no_diabetes": float(proba[0]), "diabetes": diabetes_p},
        "risk_level": level,
        "baseline": DATASET_BASE_RATE,
        "message": {
            "low": "Lower estimated risk",
            "moderate": "Moderate estimated risk",
            "high": "Higher estimated risk",
        }[level],
    })


@app.route("/api/model", methods=["GET"])
def model_info():
    return jsonify({
        "algorithm": "Random Forest (50 trees, max depth 10)",
        "dataset": "Diabetes Health Indicators (CDC BRFSS survey)",
        "records": 253680,
        "features": len(FEATURE_ORDER),
        "bands": {"low_below": LOW_BELOW, "high_from": HIGH_FROM},
    })


@app.route("/", methods=["GET"])
def root():
    return jsonify({
        "message": "Diabetes Risk API",
        "endpoints": {
            "/api/health": "GET - health check",
            "/api/model": "GET - model details",
            "/api/predict": "POST - estimate diabetes risk",
        },
    })


@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({
        "status": "healthy",
        "model_loaded": model is not None,
        "scaler_loaded": scaler is not None,
    })


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5001))
    app.run(debug=os.environ.get("FLASK_DEBUG", "1") == "1", port=port, host="0.0.0.0")
