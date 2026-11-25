
from fastapi import APIRouter, HTTPException, Query
from sqlalchemy import text

from ..database import engine

router = APIRouter(
    prefix="/api",
    tags=["Reorder Recommendations"]
)


@router.get("/recommendations")
def get_recommendations(
    store_id: str | None = None,
    product_id: str | None = None,
    priority: int | None = Query(None, ge=1, le=3),
    limit: int = Query(100, ge=1, le=1000),
    offset: int = Query(0, ge=0)
):
    try:
        query = """
            FROM reorder_recommendations
            WHERE 1 = 1
        """

        params = {}

        if store_id:
            query += " AND store_id = :store_id"
            params["store_id"] = store_id

        if product_id:
            query += " AND product_id = :product_id"
            params["product_id"] = product_id

        if priority is not None:
            query += " AND priority = :priority"
            params["priority"] = priority

        with engine.connect() as connection:

            summary = connection.execute(
                text("""
                    SELECT
                        COUNT(*) AS total_records,

                        COALESCE(
                            SUM(recommended_order_quantity), 0
                        ) AS total_recommended_units,

                        COUNT(CASE WHEN priority = 1
                            THEN 1 END) AS immediate_orders,

                        COUNT(CASE WHEN priority = 2
                            THEN 1 END) AS reorder_soon,

                        COUNT(CASE WHEN priority = 3
                            THEN 1 END) AS no_order_required

                """ + query),
                params
            ).mappings().one()

            store_summary = connection.execute(
                text("""
                    SELECT
                        store_id,
                        SUM(recommended_order_quantity)
                            AS recommended_units
                """ + query + """
                    GROUP BY store_id
                    ORDER BY store_id
                """),
                params
            ).mappings().all()

            params["limit"] = limit
            params["offset"] = offset

            records = connection.execute(
                text("SELECT * " + query + """
                    ORDER BY priority ASC,
                    recommended_order_quantity DESC,
                    id ASC
                    LIMIT :limit OFFSET :offset
                """),
                params
            ).mappings().all()

        return {
            "method": "Inventory Replenishment Rules",
            "summary": dict(summary),
            "store_summary": [
                dict(row) for row in store_summary
            ],
            "returned_records": len(records),
            "limit": limit,
            "offset": offset,
            "data": [dict(row) for row in records]
        }

    except Exception as error:
        print("Recommendation API error:", error)

        raise HTTPException(
            status_code=500,
            detail="Failed to retrieve reorder recommendations"
        )
