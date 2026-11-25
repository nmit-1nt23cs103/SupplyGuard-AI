
from pathlib import Path
import logging
import warnings

import pandas as pd
import numpy as np

from prophet import Prophet
from sklearn.metrics import mean_absolute_error

warnings.filterwarnings("ignore", category=FutureWarning)

logging.getLogger("cmdstanpy").setLevel(logging.WARNING)
logging.getLogger("prophet").setLevel(logging.WARNING)

BASE_DIR = Path(__file__).resolve().parents[1]

DATA_PATH = BASE_DIR / "datasets" / "cleaned_inventory.csv"

OUTPUT_PATH = BASE_DIR / "datasets" / "batch_demand_predictions.csv"

METRICS_PATH = BASE_DIR / "datasets" / "forecast_model_metrics.csv"

FORECAST_DAYS = 30

df = pd.read_csv(DATA_PATH)
df["date"] = pd.to_datetime(df["date"])

all_predictions = []
all_metrics = []

groups = df.groupby(["store_id", "product_id"])

total = groups.ngroups

print("=" * 60)
print("SUPPLYGUARD AI - BATCH DEMAND FORECASTING")
print("=" * 60)

print("Total combinations:", total)

for index, ((store, product), group) in enumerate(groups, 1):

    series = group[["date", "units_sold"]].copy()

    series.columns = ["ds", "y"]

    series = series.sort_values("ds").reset_index(drop=True)

    train = series.iloc[:-FORECAST_DAYS]
    test = series.iloc[-FORECAST_DAYS:]

    baseline = train["y"].mean()

    baseline_mae = mean_absolute_error(
        test["y"],
        np.full(len(test), baseline)
    )

    model = Prophet(
        daily_seasonality=False,
        weekly_seasonality=True,
        yearly_seasonality=True
    )

    model.fit(train)

    validation = model.predict(test[["ds"]])

    prophet_mae = mean_absolute_error(
        test["y"],
        validation["yhat"].clip(lower=0)
    )

    future_dates = pd.DataFrame({
        "ds": pd.date_range(
            start=series["ds"].max() + pd.Timedelta(days=1),
            periods=FORECAST_DAYS,
            freq="D"
        )
    })

    if prophet_mae < baseline_mae:

        selected_model = "Prophet"

        final_model = Prophet(
            daily_seasonality=False,
            weekly_seasonality=True,
            yearly_seasonality=True
        )

        final_model.fit(series)

        forecast = final_model.predict(future_dates)

        predictions = forecast[
            ["ds", "yhat", "yhat_lower", "yhat_upper"]
        ].copy()

    else:

        selected_model = "Historical Mean"

        mean = series["y"].mean()
        std = series["y"].std()

        predictions = future_dates.copy()

        predictions["yhat"] = mean
        predictions["yhat_lower"] = mean - 1.96 * std
        predictions["yhat_upper"] = mean + 1.96 * std

    columns = ["yhat", "yhat_lower", "yhat_upper"]

    predictions[columns] = predictions[columns].clip(lower=0)

    predictions["store_id"] = store
    predictions["product_id"] = product
    predictions["model"] = selected_model

    all_predictions.append(predictions)

    all_metrics.append({
        "store_id": store,
        "product_id": product,
        "prophet_mae": round(prophet_mae, 2),
        "baseline_mae": round(baseline_mae, 2),
        "selected_model": selected_model,
        "selected_mae": round(
            min(prophet_mae, baseline_mae), 2
        )
    })

    print(
        f"[{index}/{total}] {store} - {product} | "
        f"Prophet MAE: {prophet_mae:.2f} | "
        f"Baseline MAE: {baseline_mae:.2f} | "
        f"Selected: {selected_model}"
    )

predictions_df = pd.concat(
    all_predictions,
    ignore_index=True
)

metrics_df = pd.DataFrame(all_metrics)

predictions_df.to_csv(OUTPUT_PATH, index=False)
metrics_df.to_csv(METRICS_PATH, index=False)

print("\n" + "=" * 60)
print("FORECASTING COMPLETED")
print("=" * 60)

print("Total combinations:", total)
print("Total predictions:", len(predictions_df))

print("\nModel Selection Summary:")
print(metrics_df["selected_model"].value_counts())

print("\nAverage Prophet MAE:",
      round(metrics_df["prophet_mae"].mean(), 2))

print("Average Baseline MAE:",
      round(metrics_df["baseline_mae"].mean(), 2))

print("Average Selected MAE:",
      round(metrics_df["selected_mae"].mean(), 2))

print("\nPredictions saved to:", OUTPUT_PATH)
print("Metrics saved to:", METRICS_PATH)
