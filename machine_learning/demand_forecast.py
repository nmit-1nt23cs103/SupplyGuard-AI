
import pandas as pd
import numpy as np
import matplotlib.pyplot as plt

from prophet import Prophet
from prophet.serialize import model_to_json
from sklearn.metrics import mean_absolute_error, mean_squared_error
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent

# Load cleaned dataset
df = pd.read_csv(
    BASE_DIR / "datasets/cleaned_inventory.csv",
    parse_dates=["date"]
)

# Select store and product
store_id = "S001"
product_id = "P0001"

data = df[
    (df["store_id"] == store_id) &
    (df["product_id"] == product_id)
][["date", "units_sold"]].copy()

# Convert to Prophet format
data.columns = ["ds", "y"]
data = data.sort_values("ds").reset_index(drop=True)

print("Store:", store_id)
print("Product:", product_id)
print("Total records:", len(data))

# Chronological train-test split
train = data.iloc[:-30].copy()
test = data.iloc[-30:].copy()

print("Training records:", len(train))
print("Testing records:", len(test))

# Train Prophet model
model = Prophet()
model.fit(train)

# Predict test period
predictions = model.predict(test[["ds"]])
predicted = predictions["yhat"].clip(lower=0)

# Evaluate model
mae = mean_absolute_error(test["y"], predicted)
rmse = np.sqrt(mean_squared_error(test["y"], predicted))

# Compare with a simple baseline
baseline = np.full(len(test), train["y"].mean())
baseline_mae = mean_absolute_error(test["y"], baseline)

print("\nModel Evaluation:")
print("MAE:", round(mae, 2))
print("RMSE:", round(rmse, 2))
print("Baseline MAE:", round(baseline_mae, 2))

# Retrain using all historical data
final_model = Prophet()
final_model.fit(data)

# Forecast next 30 days
future = final_model.make_future_dataframe(periods=30)
forecast = final_model.predict(future)

forecast["yhat"] = forecast["yhat"].clip(lower=0)
forecast["yhat_lower"] = forecast["yhat_lower"].clip(lower=0)
forecast["yhat_upper"] = forecast["yhat_upper"].clip(lower=0)

future_predictions = forecast[
    forecast["ds"] > data["ds"].max()
][["ds", "yhat", "yhat_lower", "yhat_upper"]].copy()

future_predictions["store_id"] = store_id
future_predictions["product_id"] = product_id

print("\nNext 30 Days Forecast:")
print(future_predictions.round({
    "yhat": 2,
    "yhat_lower": 2,
    "yhat_upper": 2
}).to_string(index=False))

# Save predictions
future_predictions.to_csv(
    BASE_DIR / "datasets/demand_predictions.csv",
    index=False
)

# Save trained model
with open(
    BASE_DIR / "saved_models/demand_model.json", "w"
) as file:
    file.write(model_to_json(final_model))

# Generate forecast graph
fig = final_model.plot(forecast)
plt.title("Demand Forecast - S001 / P0001")
plt.xlabel("Date")
plt.ylabel("Units Sold")
plt.tight_layout()

fig.savefig(
    BASE_DIR / "reports/demand_forecast.png"
)

plt.close(fig)

print("\nDemand forecasting completed successfully!")
