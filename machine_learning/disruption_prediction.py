
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns
import joblib

from pathlib import Path
from xgboost import XGBClassifier
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import OneHotEncoder
from sklearn.pipeline import Pipeline
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
    roc_auc_score
)

BASE_DIR = Path(__file__).resolve().parent.parent

# Load dataset
df = pd.read_csv(
    BASE_DIR / "datasets/supply_chain.csv",
    encoding="latin1"
)

print("Original dataset shape:", df.shape)

# Select required columns
columns = [
    "Order Id",
    "order date (DateOrders)",
    "Days for shipment (scheduled)",
    "Shipping Mode",
    "Market",
    "Order Region",
    "Order Country",
    "Order Item Quantity",
    "Order Item Product Price",
    "Order Item Discount Rate",
    "Category Name",
    "Customer Segment",
    "Late_delivery_risk"
]

df = df[columns].copy()

# Standardize column names
df.columns = [
    "order_id",
    "order_date",
    "scheduled_shipping_days",
    "shipping_mode",
    "market",
    "order_region",
    "order_country",
    "order_quantity",
    "product_price",
    "discount_rate",
    "category",
    "customer_segment",
    "late_delivery_risk"
]

# Clean dataset
df["order_date"] = pd.to_datetime(
    df["order_date"], errors="coerce"
)

df = df.dropna()
df = df[df["late_delivery_risk"].isin([0, 1])]
df = df.sort_values("order_date").reset_index(drop=True)

# Feature engineering
df["order_month"] = df["order_date"].dt.month
df["order_day_of_week"] = df["order_date"].dt.day_of_week

print("\nCleaned dataset shape:", df.shape)

print("\nTarget Distribution:")
print(df["late_delivery_risk"].value_counts())

# Select numerical and categorical features
numerical_features = [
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

features = numerical_features + categorical_features

# Chronological train-test split by order
order_dates = df.groupby("order_id")["order_date"].min()
order_dates = order_dates.sort_values()

cutoff = order_dates.iloc[int(len(order_dates) * 0.8)]

train_ids = order_dates[order_dates < cutoff].index
test_ids = order_dates[order_dates >= cutoff].index

train = df[df["order_id"].isin(train_ids)]
test = df[df["order_id"].isin(test_ids)]

X_train = train[features]
y_train = train["late_delivery_risk"]

X_test = test[features]
y_test = test["late_delivery_risk"]

print("\nTraining records:", len(train))
print("Testing records:", len(test))

# Encode categorical features
preprocessor = ColumnTransformer([
    ("numeric", "passthrough", numerical_features),
    ("categorical",
     OneHotEncoder(handle_unknown="ignore"),
     categorical_features)
])

# Create XGBoost model
classifier = XGBClassifier(
    n_estimators=200,
    max_depth=5,
    learning_rate=0.05,
    subsample=0.8,
    colsample_bytree=0.8,
    eval_metric="logloss",
    random_state=42,
    n_jobs=-1
)

# Create ML pipeline
model = Pipeline([
    ("preprocessor", preprocessor),
    ("classifier", classifier)
])

# Train model
print("\nTraining XGBoost model...")
model.fit(X_train, y_train)

# Generate predictions
predictions = model.predict(X_test)
probabilities = model.predict_proba(X_test)[:, 1]

# Evaluate model
accuracy = accuracy_score(y_test, predictions)
auc = roc_auc_score(y_test, probabilities)

baseline = y_train.mode().iloc[0]
baseline_accuracy = (y_test == baseline).mean()

print("\nModel Evaluation:")
print("Accuracy:", round(accuracy * 100, 2), "%")
print("Baseline Accuracy:", round(baseline_accuracy * 100, 2), "%")
print("ROC-AUC:", round(auc, 4))

print("\nClassification Report:")
print(classification_report(y_test, predictions))

# Confusion matrix
cm = confusion_matrix(y_test, predictions, labels=[0, 1])

print("\nConfusion Matrix:")
print(cm)

plt.figure(figsize=(7, 5))

sns.heatmap(
    cm,
    annot=True,
    fmt="d",
    cmap="Blues",
    xticklabels=["Not Late", "Late"],
    yticklabels=["Not Late", "Late"]
)

plt.title("XGBoost Delivery Risk - Confusion Matrix")
plt.xlabel("Predicted")
plt.ylabel("Actual")
plt.tight_layout()

plt.savefig(
    BASE_DIR / "reports/disruption_confusion_matrix.png"
)

plt.close()

# Save prediction results
results = test[[
    "order_id",
    "order_date",
    "shipping_mode",
    "order_region",
    "scheduled_shipping_days",
    "late_delivery_risk"
]].copy()

results["predicted_risk"] = predictions
results["risk_probability"] = probabilities.round(4)

results = results.sort_values(
    "risk_probability", ascending=False
)

results.to_csv(
    BASE_DIR / "datasets/disruption_predictions.csv",
    index=False
)

# Save cleaned dataset
df.to_csv(
    BASE_DIR / "datasets/cleaned_supply_chain.csv",
    index=False
)

# Save complete trained pipeline
joblib.dump(
    model,
    BASE_DIR / "saved_models/disruption_model.pkl"
)

print("\nTop 10 High-Risk Deliveries:")
print(results.head(10).to_string(index=False))

print("\nDelivery disruption prediction completed successfully!")
