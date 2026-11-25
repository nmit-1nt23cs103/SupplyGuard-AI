
from connection import get_connection

tables = {
    "inventory": [
        ("idx_inventory_lookup", "store_id(20), product_id(20), date", True),
        ("idx_inventory_date", "date", False)
    ],
    "demand_predictions": [
        ("idx_demand_lookup", "store_id(20), product_id(20), ds", True)
    ],
    "stockout_predictions": [
        ("idx_stockout_lookup", "store_id(20), product_id(20)", True),
        ("idx_stockout_risk", "risk_level(20)", False)
    ],
    "anomaly_predictions": [
        ("idx_anomaly_lookup", "store_id(20), product_id(20), date", True),
        ("idx_anomaly_status", "status(20)", False)
    ],
    "disruption_predictions": [
        ("idx_disruption_order", "order_id", False),
        ("idx_disruption_risk", "risk_probability", False)
    ],
    "reorder_recommendations": [
        ("idx_reorder_lookup", "store_id(20), product_id(20)", True),
        ("idx_reorder_priority", "priority", False)
    ]
}

connection = None
cursor = None

try:
    connection = get_connection()
    cursor = connection.cursor()

    print("Starting database optimization...\n")

    for table, indexes in tables.items():

        print(f"Optimizing table: {table}")

        # Check whether primary key already exists
        cursor.execute(f"SHOW INDEX FROM `{table}`")

        existing_indexes = {
            row[2] for row in cursor.fetchall()
        }

        # Add primary key
        if "PRIMARY" not in existing_indexes:

            cursor.execute(f"""
                ALTER TABLE `{table}`
                ADD COLUMN id BIGINT NOT NULL
                AUTO_INCREMENT PRIMARY KEY FIRST
            """)

            print("  Primary key added")
        else:
            print("  Primary key already exists")

        # Create indexes
        for index_name, columns, unique in indexes:

            if index_name not in existing_indexes:

                index_type = "UNIQUE INDEX" if unique else "INDEX"

                cursor.execute(f"""
                    CREATE {index_type} `{index_name}`
                    ON `{table}` ({columns})
                """)

                print(f"  Index created: {index_name}")

            else:
                print(f"  Index already exists: {index_name}")

        print()

    connection.commit()

    print("Verifying database indexes...\n")

    for table in tables:

        cursor.execute(f"SHOW INDEX FROM `{table}`")

        indexes = {
            row[2] for row in cursor.fetchall()
        }

        print(f"{table}: {len(indexes)} indexes")

    print("\nDatabase optimization completed successfully!")

except Exception as error:
    print("Database optimization failed:", error)

finally:
    if cursor is not None:
        cursor.close()

    if connection is not None:
        connection.close()
