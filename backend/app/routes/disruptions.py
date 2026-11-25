
from fastapi import APIRouter, HTTPException, Query
from sqlalchemy import text

from ..database import engine

router = APIRouter(
    prefix="/api",
    tags=["Delivery Disruption"]
)


@router.get("/disruptions")
def get_disruptions(
    shipping_mode: str | None = None,
    order_region: str | None = None,
    predicted_risk: int | None = Query(None, ge=0, le=1),
    min_probability: float = Query(0, ge=0, le=1),
    limit: int = Query(100, ge=1, le=1000),
    offset: int = Query(0, ge=0)
):
    try:
        query = """
            FROM disruption_predictions
            WHERE risk_probability >= :min_probability
        """

        params = {
            "min_probability": min_probability
        }

        if shipping_mode:
            query += " AND shipping_mode = :shipping_mode"
            params["shipping_mode"] = shipping_mode

        if order_region:
            query += " AND order_region = :order_region"
            params["order_region"] = order_region

        if predicted_risk is not None:
            query += " AND predicted_risk = :predicted_risk"
            params["predicted_risk"] = predicted_risk

        with engine.connect() as connection:

            summary = connection.execute(
                text("""
                    SELECT
                        COUNT(*) AS total_records,

                        COUNT(CASE WHEN predicted_risk = 1
                            THEN 1 END) AS predicted_late,

                        COUNT(CASE WHEN predicted_risk = 0
                            THEN 1 END) AS predicted_not_late,

                        COUNT(CASE WHEN late_delivery_risk = 1
                            THEN 1 END) AS actual_late,

                        COUNT(CASE WHEN late_delivery_risk = 0
                            THEN 1 END) AS actual_not_late,

                        AVG(risk_probability)
                            AS average_risk_probability

                """ + query),
                params
            ).mappings().one()

            params["limit"] = limit
            params["offset"] = offset

            records = connection.execute(
                text("""
                    SELECT *,
                        CASE
                            WHEN predicted_risk = 1
                                THEN 'Late Delivery'
                            ELSE 'Not Late'
                        END AS prediction_status

                """ + query + """
                    ORDER BY risk_probability DESC, id ASC
                    LIMIT :limit OFFSET :offset
                """),
                params
            ).mappings().all()

        return {
            "model": "XGBoost",
            "summary": dict(summary),
            "returned_records": len(records),
            "limit": limit,
            "offset": offset,
            "data": [dict(row) for row in records]
        }

    except Exception as error:
        print("Disruption API error:", error)

        raise HTTPException(
            status_code=500,
            detail="Failed to retrieve disruption predictions"
        )
