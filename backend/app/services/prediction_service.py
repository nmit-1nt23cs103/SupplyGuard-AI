
from pathlib import Path
from functools import lru_cache

import joblib
import pandas as pd

BASE_DIR = Path(__file__).resolve().parents[3]

MODEL_PATH = (
    BASE_DIR / "saved_models" /
    "disruption_model_candidate.pkl"
)


@lru_cache(maxsize=1)
def load_disruption_model():

    if not MODEL_PATH.exists():
        raise FileNotFoundError(
            f"Model not found: {MODEL_PATH}"
        )

    return joblib.load(MODEL_PATH)


def predict_disruption(data):

    bundle = load_disruption_model()

    model = bundle["model"]
    threshold = float(bundle["threshold"])

    order_date = pd.Timestamp(data["order_date"])

    features = {
        "scheduled_shipping_days":
            data["scheduled_shipping_days"],

        "order_quantity":
            data["order_quantity"],

        "product_price":
            data["product_price"],

        "discount_rate":
            data["discount_rate"],

        "order_month":
            order_date.month,

        "order_day_of_week":
            order_date.dayofweek,

        "shipping_mode":
            data["shipping_mode"],

        "market":
            data["market"],

        "order_region":
            data["order_region"],

        "order_country":
            data["order_country"],

        "category":
            data["category"],

        "customer_segment":
            data["customer_segment"]
    }

    input_df = pd.DataFrame([features])

    probability = float(
        model.predict_proba(input_df)[0][1]
    )

    predicted_risk = int(
        probability >= threshold
    )

    if probability >= 0.80:
        risk_level = "High"

    elif probability >= threshold:
        risk_level = "Medium"

    else:
        risk_level = "Low"

    return {
        "model": "XGBoost",
        "model_version": "2.0",
        "classification_threshold": threshold,
        "predicted_risk": predicted_risk,

        "prediction_status": (
            "Late Delivery"
            if predicted_risk == 1
            else "Not Late"
        ),

        "risk_probability": round(probability, 4),
        "risk_percentage": round(probability * 100, 2),
        "risk_level": risk_level
    }
