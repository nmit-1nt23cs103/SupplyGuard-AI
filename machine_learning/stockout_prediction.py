
import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent

df = pd.read_csv(
    BASE_DIR / "datasets/cleaned_inventory.csv",
    parse_dates=["date"]
)

df = df.sort_values(["store_id", "product_id", "date"])

results = []

LEAD_TIME = 3
SAFETY_FACTOR = 0.20

for (store, product), group in df.groupby(
    ["store_id", "product_id"]
):
    latest = group.iloc[-1]
    recent = group.tail(30)

    current_stock = latest["inventory_level"]
    daily_demand = recent["units_sold"].mean()

    lead_time_demand = daily_demand * LEAD_TIME
    safety_stock = np.ceil(lead_time_demand * SAFETY_FACTOR)
    reorder_point = np.ceil(lead_time_demand + safety_stock)

    days_until_stockout = (
        current_stock / daily_demand
        if daily_demand > 0 else np.inf
    )

    if current_stock < lead_time_demand:
        risk = "High"
    elif current_stock <= reorder_point:
        risk = "Medium"
    else:
        risk = "Low"

    results.append({
        "store_id": store,
        "product_id": product,
        "as_of_date": latest["date"],
        "current_stock": current_stock,
        "daily_demand": round(daily_demand, 2),
        "lead_time": LEAD_TIME,
        "safety_stock": int(safety_stock),
        "reorder_point": int(reorder_point),
        "days_until_stockout": round(days_until_stockout, 2),
        "risk_level": risk
    })

risk_df = pd.DataFrame(results)

risk_df = risk_df.sort_values("days_until_stockout")

risk_df.to_csv(
    BASE_DIR / "datasets/stockout_predictions.csv",
    index=False
)

print("Total Store-Product Combinations:", len(risk_df))

print("\nStockout Risk Summary:")
print(risk_df["risk_level"].value_counts())

print("\nTop 10 Products at Risk:")
print(risk_df.head(10).to_string(index=False))

counts = risk_df["risk_level"].value_counts()
counts = counts.reindex(
    ["High", "Medium", "Low"], fill_value=0
)

plt.figure(figsize=(8, 5))

counts.plot(
    kind="bar",
    color=["red", "orange", "green"]
)

plt.title("Stockout Risk Distribution")
plt.xlabel("Risk Level")
plt.ylabel("Store-Product Combinations")
plt.xticks(rotation=0)
plt.tight_layout()

plt.savefig(
    BASE_DIR / "reports/stockout_risk.png"
)

plt.close()

print("\nStockout risk prediction completed successfully!")
