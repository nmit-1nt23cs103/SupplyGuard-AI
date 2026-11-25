
from fastapi import APIRouter, HTTPException
from sqlalchemy import text
from typing import Literal

from ..database import engine

router = APIRouter(
    prefix="/api",
    tags=["Stockout Risk"]
)


@router.get("/stockout")
def get_stockout(
    store_id: str | None = None,
    product_id: str | None = None,
    risk_level: Literal["High", "Medium", "Low"] | None = None
):
    try:
        query = """
            SELECT *
            FROM stockout_predictions
            WHERE 1 = 1
        """

        params = {}

        if store_id:
            query += " AND store_id = :store_id"
            params["store_id"] = store_id

        if product_id:
            query += " AND product_id = :product_id"
            params["product_id"] = product_id

        if risk_level:
            query += " AND risk_level = :risk_level"
            params["risk_level"] = risk_level

        query += " ORDER BY days_until_stockout ASC"

        with engine.connect() as connection:

            records = connection.execute(
                text(query), params
            ).mappings().all()

        data = [dict(row) for row in records]

        summary = {
            "high_risk": sum(
                row["risk_level"] == "High" for row in data
            ),
            "medium_risk": sum(
                row["risk_level"] == "Medium" for row in data
            ),
            "low_risk": sum(
                row["risk_level"] == "Low" for row in data
            )
        }

        return {
            "total_records": len(data),
            "summary": summary,
            "data": data
        }

    except Exception as error:
        print("Stockout API error:", error)

        raise HTTPException(
            status_code=500,
            detail="Failed to retrieve stockout predictions"
        )
