
from fastapi import APIRouter, HTTPException, Query
from sqlalchemy import text
from typing import Literal

from ..database import engine

router = APIRouter(
    prefix="/api",
    tags=["Anomaly Detection"]
)


@router.get("/anomalies")
def get_anomalies(
    store_id: str | None = None,
    product_id: str | None = None,
    anomaly_type: Literal[
        "Demand Spike", "Demand Drop"
    ] | None = None,
    anomalies_only: bool = True,
    limit: int = Query(100, ge=1, le=1000),
    offset: int = Query(0, ge=0)
):
    try:
        query = """
            FROM anomaly_predictions
            WHERE 1 = 1
        """

        params = {}

        if store_id:
            query += " AND store_id = :store_id"
            params["store_id"] = store_id

        if product_id:
            query += " AND product_id = :product_id"
            params["product_id"] = product_id

        if anomalies_only:
            query += " AND anomaly = -1"

        if anomaly_type == "Demand Spike":
            query += """
                AND anomaly = -1
                AND demand_deviation > 0
            """

        elif anomaly_type == "Demand Drop":
            query += """
                AND anomaly = -1
                AND demand_deviation <= 0
            """

        with engine.connect() as connection:

            summary = connection.execute(
                text("""
                    SELECT
                        COUNT(*) AS total_records,

                        COUNT(CASE WHEN anomaly = -1
                            THEN 1 END) AS total_anomalies,

                        COUNT(CASE WHEN anomaly = 1
                            THEN 1 END) AS normal_records,

                        COUNT(CASE WHEN anomaly = -1
                            AND demand_deviation > 0
                            THEN 1 END) AS demand_spikes,

                        COUNT(CASE WHEN anomaly = -1
                            AND demand_deviation <= 0
                            THEN 1 END) AS demand_drops
                """ + query),
                params
            ).mappings().one()

            params["limit"] = limit
            params["offset"] = offset

            records = connection.execute(
                text("""
                    SELECT *,
                        CASE
                            WHEN anomaly = -1
                                AND demand_deviation > 0
                                THEN 'Demand Spike'

                            WHEN anomaly = -1
                                AND demand_deviation <= 0
                                THEN 'Demand Drop'

                            ELSE 'Normal'
                        END AS anomaly_type
                """ + query + """
                    ORDER BY anomaly_score ASC, id ASC
                    LIMIT :limit OFFSET :offset
                """),
                params
            ).mappings().all()

        return {
            "model": "Isolation Forest",
            "summary": dict(summary),
            "returned_records": len(records),
            "limit": limit,
            "offset": offset,
            "data": [dict(row) for row in records]
        }

    except Exception as error:
        print("Anomaly API error:", error)

        raise HTTPException(
            status_code=500,
            detail="Failed to retrieve anomaly predictions"
        )
