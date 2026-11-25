
from pathlib import Path

import pandas as pd
import numpy as np
import matplotlib.pyplot as plt

from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    confusion_matrix
)

BASE_DIR = Path(__file__).resolve().parents[1]

df = pd.read_csv(
    BASE_DIR / "datasets" / "disruption_predictions.csv"
)

y_true = df["late_delivery_risk"]
y_prob = df["risk_probability"]

results = []

for threshold in np.arange(0.20, 0.81, 0.05):

    threshold = round(float(threshold), 2)

    y_pred = (y_prob >= threshold).astype(int)

    tn, fp, fn, tp = confusion_matrix(
        y_true, y_pred, labels=[0, 1]
    ).ravel()

    results.append({
        "threshold": threshold,
        "accuracy": accuracy_score(y_true, y_pred),
        "precision": precision_score(
            y_true, y_pred, zero_division=0
        ),
        "recall": recall_score(
            y_true, y_pred, zero_division=0
        ),
        "f1_score": f1_score(
            y_true, y_pred, zero_division=0
        ),
        "false_positives": fp,
        "false_negatives": fn
    })

results_df = pd.DataFrame(results)

print("=" * 70)
print("SUPPLYGUARD AI - THRESHOLD ANALYSIS")
print("=" * 70)

print(results_df.round(4).to_string(index=False))

best_f1 = results_df.loc[
    results_df["f1_score"].idxmax()
]

print("\nThreshold with highest observed F1:")
print(best_f1.round(4).to_string())

print("\nThresholds achieving at least 80% recall:")

print(
    results_df[
        results_df["recall"] >= 0.80
    ].round(4).to_string(index=False)
)

results_df.to_csv(
    BASE_DIR / "reports" / "threshold_analysis.csv",
    index=False
)

plt.figure(figsize=(10, 6))

for metric in [
    "accuracy", "precision", "recall", "f1_score"
]:

    plt.plot(
        results_df["threshold"],
        results_df[metric],
        marker="o",
        label=metric.replace("_", " ").title()
    )

plt.axvline(
    0.50,
    color="gray",
    linestyle="--",
    label="Default Threshold"
)

plt.xlabel("Classification Threshold")
plt.ylabel("Performance Score")
plt.title("XGBoost Threshold Performance Analysis")
plt.legend()
plt.grid(alpha=0.3)
plt.tight_layout()

plt.savefig(
    BASE_DIR / "reports" / "threshold_analysis.png",
    dpi=300
)

plt.close()

print("\nThreshold analysis completed successfully.")
