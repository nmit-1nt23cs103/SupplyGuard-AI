
from pathlib import Path

import pandas as pd
import numpy as np
import joblib

from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import OneHotEncoder
from sklearn.pipeline import Pipeline

from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    roc_auc_score,
    confusion_matrix
)

from xgboost import XGBClassifier

BASE_DIR = Path(__file__).resolve().parents[1]

df = pd.read_csv(
    BASE_DIR / "datasets" / "cleaned_supply_chain.csv"
)

df["order_date"] = pd.to_datetime(df["order_date"])

df = df.sort_values("order_date").reset_index(drop=True)

numeric_features = [
    "scheduled_shipping_days",
    "order_quantity",
    "product_price",
    "discount_rate",
    "order_month",
    "order_day_of_week"
]

categorical_features = [
    "shipping_mode",
    "market",
    "order_region",
    "order_country",
    "category",
    "customer_segment"
]

features = numeric_features + categorical_features

target = "late_delivery_risk"

# Keep records belonging to the same order together

orders = (
    df.groupby("order_id")["order_date"]
    .min()
    .sort_values()
)

train_end = int(len(orders) * 0.70)
validation_end = int(len(orders) * 0.85)

train_ids = orders.iloc[:train_end].index

validation_ids = orders.iloc[
    train_end:validation_end
].index

test_ids = orders.iloc[validation_end:].index

train = df[df["order_id"].isin(train_ids)]

validation = df[
    df["order_id"].isin(validation_ids)
]

test = df[df["order_id"].isin(test_ids)]

X_train = train[features]
y_train = train[target]

X_validation = validation[features]
y_validation = validation[target]

X_test = test[features]
y_test = test[target]

print("=" * 60)
print("SUPPLYGUARD AI - XGBOOST OPTIMIZATION")
print("=" * 60)

print("Training records:", len(train))
print("Validation records:", len(validation))
print("Test records:", len(test))

preprocessor = ColumnTransformer([
    ("numeric", "passthrough", numeric_features),
    (
        "categorical",
        OneHotEncoder(handle_unknown="ignore"),
        categorical_features
    )
])

model = Pipeline([
    ("preprocessor", preprocessor),

    ("classifier", XGBClassifier(
        n_estimators=300,
        max_depth=5,
        learning_rate=0.05,
        subsample=0.8,
        colsample_bytree=0.8,
        eval_metric="logloss",
        random_state=42,
        n_jobs=-1
    ))
])

print("\nTraining candidate model...")

model.fit(X_train, y_train)

validation_prob = model.predict_proba(
    X_validation
)[:, 1]

results = []

# Select threshold using validation data only

for threshold in np.arange(0.30, 0.71, 0.01):

    threshold = round(float(threshold), 2)

    prediction = (
        validation_prob >= threshold
    ).astype(int)

    results.append({
        "threshold": threshold,
        "accuracy": accuracy_score(
            y_validation, prediction
        ),
        "precision": precision_score(
            y_validation, prediction,
            zero_division=0
        ),
        "recall": recall_score(
            y_validation, prediction,
            zero_division=0
        ),
        "f1": f1_score(
            y_validation, prediction,
            zero_division=0
        )
    })

results_df = pd.DataFrame(results)

# Avoid thresholds that generate excessive false warnings

eligible = results_df[
    (results_df["precision"] >= 0.70) &
    (results_df["accuracy"] >= 0.65)
]

if eligible.empty:

    best = results_df.loc[
        (results_df["threshold"] - 0.50)
        .abs().idxmin()
    ]

else:

    best = eligible.loc[
        eligible["f1"].idxmax()
    ]

best_threshold = float(best["threshold"])

print("\nSelected Validation Threshold:",
      best_threshold)

print("\nValidation Performance:")
print(best.round(4).to_string())

# Evaluate candidate on the test partition

test_prob = model.predict_proba(X_test)[:, 1]

test_pred = (
    test_prob >= best_threshold
).astype(int)

metrics = {
    "accuracy": accuracy_score(y_test, test_pred),
    "precision": precision_score(
        y_test, test_pred, zero_division=0
    ),
    "recall": recall_score(
        y_test, test_pred, zero_division=0
    ),
    "f1": f1_score(
        y_test, test_pred, zero_division=0
    ),
    "roc_auc": roc_auc_score(y_test, test_prob)
}

print("\nTEST PERFORMANCE")

for name, value in metrics.items():
    print(f"{name}: {value * 100:.2f}%")

print("\nConfusion Matrix:")
print(confusion_matrix(y_test, test_pred))

print("\nDefault threshold comparison on same test data:")

default_pred = (test_prob >= 0.50).astype(int)

print("Accuracy:",
      round(accuracy_score(y_test, default_pred) * 100, 2))

print("Precision:",
      round(precision_score(y_test, default_pred,
                            zero_division=0) * 100, 2))

print("Recall:",
      round(recall_score(y_test, default_pred,
                         zero_division=0) * 100, 2))

print("F1:",
      round(f1_score(y_test, default_pred,
                     zero_division=0) * 100, 2))

joblib.dump(
    {
        "model": model,
        "threshold": best_threshold,
        "metrics": metrics
    },
    BASE_DIR / "saved_models" /
    "disruption_model_candidate.pkl"
)

results_df.to_csv(
    BASE_DIR / "reports" /
    "validation_threshold_results.csv",
    index=False
)

print("\nCandidate model saved successfully.")
print("Original production model remains unchanged.")
