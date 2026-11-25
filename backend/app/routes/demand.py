
from fastapi import APIRouter, Query
from sqlalchemy import text

from ..database import engine

router = APIRouter(
    prefix="/api",
    tags=["Demand Forecasting"]
)


@router.get("/demand")
def get_demand_forecast(
    store_id: str = "S001",
    product_id: str = "P0001",
    history_days: int = Query(30, ge=1, le=365)
):

    params = {
        "store_id": store_id,
        "product_id": product_id,
        "history_days": history_days
    }

    with engine.connect() as connection:

        historical_data = connection.execute(
            text("""
                SELECT date, units_sold, inventory_level
                FROM inventory
                WHERE store_id = :store_id
                AND product_id = :product_id
                ORDER BY date DESC
                LIMIT :history_days
            """),
            params
        ).mappings().all()

        predictions = connection.execute(
            text("""
                SELECT
                    ds AS date,
                    yhat AS predicted_demand,
                    yhat_lower AS lower_bound,
                    yhat_upper AS upper_bound,
                    model
                FROM demand_predictions
                WHERE store_id = :store_id
                AND product_id = :product_id
                ORDER BY ds ASC
            """),
            params
        ).mappings().all()

    historical_data = [
        dict(row) for row in reversed(historical_data)
    ]

    predictions = [
        dict(row) for row in predictions
    ]

    forecast_available = len(predictions) > 0

    selected_model = (
        predictions[0]["model"]
        if forecast_available else None
    )

    total_demand = (
        sum(row["predicted_demand"] for row in predictions)
        if forecast_available else None
    )

    average_demand = (
        total_demand / len(predictions)
        if forecast_available else None
    )

    return {
        "store_id": store_id,
        "product_id": product_id,
        "model": selected_model,
        "forecast_available": forecast_available,
        "historical_records": len(historical_data),
        "forecast_days": len(predictions),
        "total_predicted_demand": (
            round(total_demand, 2)
            if forecast_available else None
        ),
        "average_predicted_demand": (
            round(average_demand, 2)
            if forecast_available else None
        ),
        "historical_data": historical_data,
        "predictions": predictions
    }
