
from fastapi import APIRouter, HTTPException, Query
from sqlalchemy import text

from ..database import engine

router = APIRouter(
    prefix="/api",
    tags=["Inventory"]
)


# Get inventory records
@router.get("/inventory")
def get_inventory(
    store_id: str | None = None,
    product_id: str | None = None,
    limit: int = Query(100, ge=1, le=1000),
    offset: int = Query(0, ge=0)
):
    try:
        query = """
            SELECT *
            FROM inventory
            WHERE 1 = 1
        """

        params = {}

        if store_id:
            query += " AND store_id = :store_id"
            params["store_id"] = store_id

        if product_id:
            query += " AND product_id = :product_id"
            params["product_id"] = product_id

        count_query = f"""
            SELECT COUNT(*)
            FROM ({query}) AS filtered_inventory
        """

        query += """
            ORDER BY date DESC, id DESC
            LIMIT :limit OFFSET :offset
        """

        with engine.connect() as connection:

            total = connection.execute(
                text(count_query), params
            ).scalar()

            params["limit"] = limit
            params["offset"] = offset

            records = connection.execute(
                text(query), params
            ).mappings().all()

        return {
            "total_records": total,
            "returned_records": len(records),
            "limit": limit,
            "offset": offset,
            "data": [dict(row) for row in records]
        }

    except Exception as error:
        print("Inventory API error:", error)

        raise HTTPException(
            status_code=500,
            detail="Failed to retrieve inventory"
        )


# Get all stores
@router.get("/stores")
def get_stores():
    try:
        with engine.connect() as connection:

            records = connection.execute(text("""
                SELECT DISTINCT store_id
                FROM inventory
                ORDER BY store_id
            """)).scalars().all()

        return {
            "total_stores": len(records),
            "stores": records
        }

    except Exception as error:
        print("Stores API error:", error)

        raise HTTPException(
            status_code=500,
            detail="Failed to retrieve stores"
        )


# Get all products
@router.get("/products")
def get_products(store_id: str | None = None):
    try:
        query = """
            SELECT DISTINCT product_id
            FROM inventory
            WHERE 1 = 1
        """

        params = {}

        if store_id:
            query += " AND store_id = :store_id"
            params["store_id"] = store_id

        query += " ORDER BY product_id"

        with engine.connect() as connection:

            records = connection.execute(
                text(query), params
            ).scalars().all()

        return {
            "total_products": len(records),
            "products": records
        }

    except Exception as error:
        print("Products API error:", error)

        raise HTTPException(
            status_code=500,
            detail="Failed to retrieve products"
        )
