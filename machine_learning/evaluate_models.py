
from pathlib import Path

import pandas as pd
import matplotlib.pyplot as plt

from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    roc_auc_score,
    classification_report,
    ConfusionMatrixDisplay,
    RocCurveDisplay
)

BASE_DIR = Path(__file__).resolve().parents[1]

DATA_DIR = BASE_DIR / "datasets"
REPORT_DIR = BASE_DIR / "reports"

REPORT_DIR.mkdir(exist_ok=True)

df = pd.read_csv(
    DATA_DIR / "disruption_predictions.csv"
)

y_true = df["late_delivery_risk"]
y_pred = df["predicted_risk"]
y_prob = df["risk_probability"]

metrics = {
    "Accuracy": accuracy_score(y_true, y_pred),
    "Precision": precision_score(y_true, y_pred),
    "Recall": recall_score(y_true, y_pred),
    "F1 Score": f1_score(y_true, y_pred),
    "ROC-AUC": roc_auc_score(y_true, y_prob)
}

baseline_accuracy = y_true.value_counts(
    normalize=True
).max()

print("=" * 60)
print("SUPPLYGUARD AI - MODEL EVALUATION")
print("=" * 60)

print("\nDELIVERY DISRUPTION MODEL - XGBOOST")

print("Total test records:", len(df))

for name, value in metrics.items():
    print(f"{name}: {value * 100:.2f}%")

print(f"Baseline Accuracy: {baseline_accuracy * 100:.2f}%")

print("\nClassification Report:")
print(classification_report(y_true, y_pred))

plt.figure(figsize=(8, 5))

plt.bar(
    metrics.keys(),
    [value * 100 for value in metrics.values()],
    color=["royalblue", "green", "orange", "purple", "teal"]
)

plt.ylim(0, 100)
plt.ylabel("Score (%)")
plt.title("XGBoost Model Performance")

for i, value in enumerate(metrics.values()):
    plt.text(
        i,
        value * 100 + 2,
        f"{value * 100:.2f}%",
        ha="center"
    )

plt.tight_layout()
plt.savefig(
    REPORT_DIR / "model_performance.png",
    dpi=300
)
plt.close()

ConfusionMatrixDisplay.from_predictions(
    y_true,
    y_pred,
    display_labels=["Not Late", "Late Delivery"],
    cmap="Blues"
)

plt.title("Delivery Disruption Confusion Matrix")
plt.tight_layout()
plt.savefig(
    REPORT_DIR / "model_confusion_matrix.png",
    dpi=300
)
plt.close()

RocCurveDisplay.from_predictions(
    y_true,
    y_prob,
    name="XGBoost"
)

plt.plot([0, 1], [0, 1], "--", color="gray")
plt.title("Delivery Disruption ROC Curve")
plt.tight_layout()
plt.savefig(
    REPORT_DIR / "model_roc_curve.png",
    dpi=300
)
plt.close()

metrics_df = pd.DataFrame({
    "metric": list(metrics.keys()),
    "score": list(metrics.values())
})

metrics_df.to_csv(
    REPORT_DIR / "model_evaluation_metrics.csv",
    index=False
)

print("\nEvaluation reports saved successfully.")
