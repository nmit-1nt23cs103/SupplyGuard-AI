
from pathlib import Path
import os

import pandas as pd

from dotenv import load_dotenv
from sqlalchemy import create_engine, text
from sqlalchemy.engine import URL

BASE_DIR = Path(__file__).resolve().parents[1]

load_dotenv(BASE_DIR / "database" / ".env")

database_url = URL.create(
    drivername="mysql+mysqlconnector",
    username=os.getenv("DB_USER"),
    password=os.getenv("DB_PASSWORD"),
    host=os.getenv("DB_HOST", "localhost"),
    port=int(os.getenv("DB_PORT", 3306)),
    database=os.getenv("DB_NAME")
)

engine = create_engine(database_url)

df = pd.read_csv(
    BASE_DIR / "datasets" / "batch_demand_predictions.csv"
)

df["ds"] = pd.to_datetime(df["ds"])

assert len(df) == 3000
assert not df.duplicated(
    ["store_id", "product_id", "ds"]
).any()

assert df.groupby(
    ["store_id", "product_id"]
).size().eq(30).all()

df.to_sql(
    "demand_predictions_new",
    con=engine,
    if_exists="fail",
    index=False,
    chunksize=1000
)

with engine.begin() as connection:

    connection.execute(text("""
        ALTER TABLE demand_predictions_new
        ADD COLUMN id BIGINT AUTO_INCREMENT
        PRIMARY KEY FIRST
    """))

    connection.execute(text("""
        CREATE UNIQUE INDEX idx_demand_store_product_date
        ON demand_predictions_new
        (store_id(20), product_id(20), ds)
    """))

    connection.execute(text("""
        RENAME TABLE
        demand_predictions TO demand_predictions_backup,
        demand_predictions_new TO demand_predictions
    """))

    records = connection.execute(text("""
        SELECT COUNT(*) FROM demand_predictions
    """)).scalar()

    combinations = connection.execute(text("""
        SELECT COUNT(DISTINCT store_id, product_id)
        FROM demand_predictions
    """)).scalar()

    models = connection.execute(text("""
        SELECT model, COUNT(*) AS predictions
        FROM demand_predictions
        GROUP BY model
    """)).fetchall()

print("=" * 50)
print("DEMAND DATABASE UPDATED SUCCESSFULLY")
print("=" * 50)

print("Total predictions:", records)
print("Total combinations:", combinations)

print("\nModel Distribution:")

for model, count in models:
    print(f"{model}: {count}")

print("\nDatabase indexes created successfully.")
print("Previous predictions preserved in backup table.")

engine.dispose()
