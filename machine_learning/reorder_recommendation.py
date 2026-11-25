
import pandas as pd
import numpy as np
import matplotlib.pyplot as plt

from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent

# Load stockout predictions
df = pd.read_csv(
    BASE_DIR / "datasets/stockout_predictions.csv"
)

REVIEW_PERIOD = 7

# Calculate target inventory
df["review_period"] = REVIEW_PERIOD

df["target_inventory"] = np.ceil(
    df["daily_demand"] *
    (df["lead_time"] + REVIEW_PERIOD) +
    df["safety_stock"]
).astype(int)

# Calculate recommended order quantity
df["recommended_order_quantity"] = np.where(
    df["current_stock"] <= df["reorder_point"],
    np.ceil(
        df["target_inventory"] - df["current_stock"]
    ).clip(lower=0),
    0
).astype(int)

# Generate recommendations
df["recommendation"] = np.select(
    [
        df["risk_level"] == "High",
        df["risk_level"] == "Medium"
    ],
    [
        "Order Immediately",
        "Reorder Soon"
    ],
    default="No Order Required"
)

# Assign priority
df["priority"] = df["risk_level"].map({
    "High": 1,
    "Medium": 2,
    "Low": 3
})

# Sort by urgency
df = df.sort_values(
    ["priority", "days_until_stockout"]
)

# Save recommendations
df.to_csv(
    BASE_DIR / "datasets/reorder_recommendations.csv",
    index=False
)

# Display summary
print("Total Store-Product Combinations:", len(df))

print("\nRecommendation Summary:")
print(df["recommendation"].value_counts())

print("\nTotal Recommended Order Quantity:",
      df["recommended_order_quantity"].sum())

print("\nTop 10 Urgent Recommendations:")

print(df[[
    "store_id",
    "product_id",
    "current_stock",
    "daily_demand",
    "target_inventory",
    "recommended_order_quantity",
    "risk_level",
    "recommendation"
]].head(10).to_string(index=False))

# Store-wise reorder quantity
store_orders = df.groupby(
    "store_id"
)["recommended_order_quantity"].sum()

print("\nStore-wise Reorder Quantity:")
print(store_orders)

# Generate recommendation graph
plt.figure(figsize=(9, 5))

store_orders.plot(
    kind="bar",
    color="steelblue"
)

plt.title("Recommended Reorder Quantity by Store")
plt.xlabel("Store")
plt.ylabel("Recommended Units")
plt.xticks(rotation=0)
plt.tight_layout()

plt.savefig(
    BASE_DIR / "reports/reorder_recommendations.png"
)

plt.close()

print("\nReorder recommendation completed successfully!")
