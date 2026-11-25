
import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import joblib

from sklearn.ensemble import IsolationForest
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent

# Load cleaned dataset
df = pd.read_csv(
    BASE_DIR / "datasets/cleaned_inventory.csv",
    parse_dates=["date"]
)

df = df.sort_values(
    ["store_id", "product_id", "date"]
).reset_index(drop=True)

# Calculate historical demand statistics
groups = df.groupby(["store_id", "product_id"])

df["rolling_mean"] = groups["units_sold"].transform(
    lambda x: x.shift(1).rolling(30).mean()
)

df["rolling_std"] = groups["units_sold"].transform(
    lambda x: x.shift(1).rolling(30).std()
)

# Measure deviation from normal demand
df["demand_deviation"] = (
    (df["units_sold"] - df["rolling_mean"]) /
    df["rolling_std"].clip(lower=1)
)

df = df.dropna(subset=[
    "rolling_mean", "rolling_std", "demand_deviation"
]).copy()

# Select model features
features = ["demand_deviation"]

# Chronological training and testing split
dates = sorted(df["date"].unique())
cutoff = dates[int(len(dates) * 0.8)]

train = df[df["date"] < cutoff].copy()
test = df[df["date"] >= cutoff].copy()

# Train Isolation Forest
model = IsolationForest(
    n_estimators=100,
    contamination=0.05,
    random_state=42,
    n_jobs=-1
)

model.fit(train[features])

# Detect anomalies in unseen records
test["anomaly"] = model.predict(test[features])

test["anomaly_score"] = model.decision_function(
    test[features]
)

test["status"] = np.where(
    test["anomaly"] == -1,
    "Anomaly",
    "Normal"
)

# Extract detected anomalies
anomalies = test[test["anomaly"] == -1].copy()

anomalies["anomaly_type"] = np.where(
    anomalies["demand_deviation"] > 0,
    "Demand Spike",
    "Demand Drop"
)

anomalies = anomalies.sort_values("anomaly_score")

# Save results
test.to_csv(
    BASE_DIR / "datasets/anomaly_predictions.csv",
    index=False
)

anomalies.to_csv(
    BASE_DIR / "datasets/detected_anomalies.csv",
    index=False
)

# Save trained model
joblib.dump(
    model,
    BASE_DIR / "saved_models/anomaly_model.pkl"
)

# Display results
print("Training records:", len(train))
print("Testing records:", len(test))
print("Normal records:", (test["anomaly"] == 1).sum())
print("Anomalies detected:", len(anomalies))

print("\nAnomaly Types:")
print(anomalies["anomaly_type"].value_counts())

print("\nTop 10 Anomalies:")

print(anomalies[[
    "date",
    "store_id",
    "product_id",
    "units_sold",
    "rolling_mean",
    "anomaly_type",
    "anomaly_score"
]].head(10).to_string(index=False))

# Plot anomalies for one store-product combination
sample = test[
    (test["store_id"] == "S001") &
    (test["product_id"] == "P0001")
]

sample_anomalies = sample[sample["anomaly"] == -1]

plt.figure(figsize=(12, 5))

plt.plot(
    sample["date"],
    sample["units_sold"],
    label="Daily Sales",
    color="blue"
)

plt.plot(
    sample["date"],
    sample["rolling_mean"],
    label="Historical Average",
    color="green"
)

plt.scatter(
    sample_anomalies["date"],
    sample_anomalies["units_sold"],
    color="red",
    label="Anomaly",
    s=50
)

plt.title("Demand Anomaly Detection - S001 / P0001")
plt.xlabel("Date")
plt.ylabel("Units Sold")
plt.legend()
plt.xticks(rotation=45)
plt.tight_layout()

plt.savefig(
    BASE_DIR / "reports/anomaly_detection.png"
)

plt.close()

print("\nAnomaly detection completed successfully!")
