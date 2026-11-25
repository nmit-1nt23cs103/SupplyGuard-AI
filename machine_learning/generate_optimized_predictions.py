
from pathlib import Path

import pandas as pd
import joblib

from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    roc_auc_score
)

BASE_DIR = Path(__file__).resolve().parents[1]

DATA_DIR = BASE_DIR / "datasets"
MODEL_DIR = BASE_DIR / "saved_models"
REPORT_DIR = BASE_DIR / "reports"

bundle = joblib.load(
    MODEL_DIR / "disruption_model_candidate.pkl"
)

model = bundle["model"]
threshold = bundle["threshold"]

df = pd.read_csv(
    DATA_DIR / "cleaned_supply_chain.csv"
)

df["order_date"] = pd.to_datetime(df["order_date"])

df = df.sort_values("order_date").reset_index(drop=True)

orders = (
    df.groupby("order_id")["order_date"]
    .min()
    .sort_values()
)

test_start = int(len(orders) * 0.85)

test_ids = orders.iloc[test_start:].index

test = df[
    df["order_id"].isin(test_ids)
].copy()

features = [
    "scheduled_shipping_days",
    "order_quantity",
    "product_price",
    "discount_rate",
    "order_month",
    "order_day_of_week",
    "shipping_mode",
    "market",
    "order_region",
    "order_country",
    "category",
    "customer_segment"
]

probabilities = model.predict_proba(
    test[features]
)[:, 1]

test["risk_probability"] = probabilities

test["predicted_risk"] = (
    probabilities >= threshold
).astype(int)

columns = [
    "order_id",
    "order_date",
    "shipping_mode",
    "order_region",
    "scheduled_shipping_days",
    "late_delivery_risk",
    "predicted_risk",
    "risk_probability"
]

predictions = test[columns]

predictions.to_csv(
    DATA_DIR / "optimized_disruption_predictions.csv",
    index=False
)

y_true = test["late_delivery_risk"]
y_pred = test["predicted_risk"]

metrics = {
    "threshold": threshold,
    "test_records": len(test),
    "accuracy": accuracy_score(y_true, y_pred),
    "precision": precision_score(y_true, y_pred),
    "recall": recall_score(y_true, y_pred),
    "f1_score": f1_score(y_true, y_pred),
    "roc_auc": roc_auc_score(y_true, probabilities)
}

pd.DataFrame([metrics]).to_csv(
    REPORT_DIR / "optimized_model_metrics.csv",
    index=False
)

print("=" * 60)
print("SUPPLYGUARD AI - OPTIMIZED DELIVERY PREDICTIONS")
print("=" * 60)

print("Selected threshold:", threshold)

print("Total predictions:", len(predictions))

print(
    "Predicted Late:",
    int(predictions["predicted_risk"].sum())
)

print(
    "Predicted Not Late:",
    int((predictions["predicted_risk"] == 0).sum())
)

print("\nMODEL PERFORMANCE")

for name in [
    "accuracy",
    "precision",
    "recall",
    "f1_score",
    "roc_auc"
]:
    print(f"{name}: {metrics[name] * 100:.2f}%")

print("\nOptimized predictions saved successfully.")
print("Original prediction dataset remains unchanged.")
