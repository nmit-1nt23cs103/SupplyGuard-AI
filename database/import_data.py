import os
import pandas as pd
import numpy as np

from pathlib import Path
from dotenv import load_dotenv
from sqlalchemy import create_engine, text
from sqlalchemy.engine import URL

BASE_DIR = Path(__file__).resolve().parent.parent

load_dotenv(BASE_DIR / "database/.env")

# Create database connection URL
database_url = URL.create(
    drivername="mysql+mysqlconnector",
    username=os.getenv("DB_USER"),
    password=os.getenv("DB_PASSWORD"),
    host=os.getenv("DB_HOST"),
    port=int(os.getenv("DB_PORT", "3306")),
    database=os.getenv("DB_NAME")
)

# Create SQLAlchemy engine
engine = create_engine(database_url)

# Map database tables to updated CSV files
tables = {
    "inventory": "cleaned_inventory.csv",
    "demand_predictions": "batch_demand_predictions.csv",
    "stockout_predictions": "stockout_predictions.csv",
    "anomaly_predictions": "anomaly_predictions.csv",
    "disruption_predictions": "optimized_disruption_predictions.csv",
    "reorder_recommendations": "reorder_recommendations.csv"
}

total_records = 0

try:
    print("Starting database import...\n")

    for table_name, file_name in tables.items():

        file_path = BASE_DIR / "datasets" / file_name

        if not file_path.exists():
            raise FileNotFoundError(file_path)

        # Load CSV file
        df = pd.read_csv(file_path)

        # Convert date columns
        date_columns = [
            "date", "ds", "as_of_date", "order_date"
        ]

        for column in date_columns:
            if column in df.columns:
                df[column] = pd.to_datetime(
                    df[column], errors="raise"
                )

        # Replace infinite values with missing values
        df = df.replace([np.inf, -np.inf], np.nan)

        # Create table and import records
        df.to_sql(
            name=table_name,
            con=engine,
            if_exists="replace",
            index=False,
            chunksize=1000
        )

        total_records += len(df)

        print(f"{table_name}: {len(df)} records imported")

    print("\nVerifying database tables...\n")

    with engine.connect() as connection:

        for table_name in tables:

            result = connection.execute(
                text(f"SELECT COUNT(*) FROM `{table_name}`")
            )

            count = result.scalar()

            print(f"{table_name}: {count} records")

    print("\nTotal imported records:", total_records)
    print("Database import completed successfully!")

except Exception as error:
    print("Database import failed:", error)

finally:
    engine.dispose()