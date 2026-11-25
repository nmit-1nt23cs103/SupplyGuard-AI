
from fastapi import APIRouter, HTTPException
from sqlalchemy import text

from ..database import engine

router = APIRouter(
    prefix="/api",
    tags=["Dashboard"]
)


@router.get("/dashboard")
def get_dashboard():

    try:
        with engine.connect() as connection:

            # Inventory statistics
            inventory = connection.execute(text("""
                SELECT
                    COUNT(DISTINCT store_id) AS total_stores,
                    COUNT(DISTINCT product_id) AS total_products,
                    COUNT(*) AS total_records,
                    SUM(units_sold) AS total_units_sold,
                    AVG(inventory_level) AS average_inventory,
                    MAX(date) AS latest_inventory_date
                FROM inventory
            """)).mappings().one()

            # Stockout risk statistics
            stockout = connection.execute(text("""
                SELECT
                    COUNT(*) AS total_combinations,
                    SUM(CASE WHEN risk_level = 'High'
                        THEN 1 ELSE 0 END) AS high_risk,
                    SUM(CASE WHEN risk_level = 'Medium'
                        THEN 1 ELSE 0 END) AS medium_risk,
                    SUM(CASE WHEN risk_level = 'Low'
                        THEN 1 ELSE 0 END) AS low_risk
                FROM stockout_predictions
            """)).mappings().one()

            # Anomaly statistics
            anomalies = connection.execute(text("""
                SELECT
                    COUNT(*) AS total_tested_records,
                    SUM(CASE WHEN anomaly = -1
                        THEN 1 ELSE 0 END) AS total_anomalies,
                    SUM(CASE WHEN anomaly = 1
                        THEN 1 ELSE 0 END) AS normal_records,
                    SUM(CASE WHEN anomaly = -1
                        AND demand_deviation > 0
                        THEN 1 ELSE 0 END) AS demand_spikes,
                    SUM(CASE WHEN anomaly = -1
                        AND demand_deviation < 0
                        THEN 1 ELSE 0 END) AS demand_drops
                FROM anomaly_predictions
            """)).mappings().one()

            # Delivery disruption statistics
            disruptions = connection.execute(text("""
                SELECT
                    COUNT(*) AS total_delivery_records,
                    SUM(CASE WHEN predicted_risk = 1
                        THEN 1 ELSE 0 END) AS predicted_late,
                    SUM(CASE WHEN predicted_risk = 0
                        THEN 1 ELSE 0 END) AS predicted_not_late
                FROM disruption_predictions
            """)).mappings().one()

            # Reorder recommendation statistics
            recommendations = connection.execute(text("""
                SELECT
                    SUM(recommended_order_quantity)
                        AS total_recommended_units,
                    SUM(CASE WHEN priority = 1
                        THEN 1 ELSE 0 END) AS immediate_orders,
                    SUM(CASE WHEN priority = 2
                        THEN 1 ELSE 0 END) AS reorder_soon,
                    SUM(CASE WHEN priority = 3
                        THEN 1 ELSE 0 END) AS no_order_required
                FROM reorder_recommendations
            """)).mappings().one()

            # Store-wise sales
            store_sales = connection.execute(text("""
                SELECT
                    store_id,
                    SUM(units_sold) AS total_sales
                FROM inventory
                GROUP BY store_id
                ORDER BY store_id
            """)).mappings().all()

            # Store-wise reorder quantity
            store_reorders = connection.execute(text("""
                SELECT
                    store_id,
                    SUM(recommended_order_quantity)
                        AS recommended_units
                FROM reorder_recommendations
                GROUP BY store_id
                ORDER BY store_id
            """)).mappings().all()

        return {
            "inventory": dict(inventory),
            "stockout": dict(stockout),
            "anomalies": dict(anomalies),
            "disruptions": dict(disruptions),
            "recommendations": dict(recommendations),
            "store_sales": [
                dict(row) for row in store_sales
            ],
            "store_reorders": [
                dict(row) for row in store_reorders
            ]
        }

    except Exception as error:

        print("Dashboard API error:", error)

        raise HTTPException(
            status_code=500,
            detail="Failed to retrieve dashboard statistics"
        )
