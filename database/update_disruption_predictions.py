
from pathlib import Path
import os

import pandas as pd

from dotenv import load_dotenv
from sqlalchemy import create_engine, text, inspect
from sqlalchemy.engine import URL

BASE_DIR = Path(__file__).resolve().parents[1]

load_dotenv(BASE_DIR / "database" / ".env")

database_url = URL.create(
    drivername="mysql+mysqlconnector",
    username=os.getenv("DB_USER"),
    password=os.getenv("DB_PASSWORD"),
    host=os.getenv("DB_HOST"),
    port=int(os.getenv("DB_PORT", 3306)),
    database=os.getenv("DB_NAME")
)

engine = create_engine(database_url)

df = pd.read_csv(
    BASE_DIR / "datasets" /
    "optimized_disruption_predictions.csv"
)

df["order_date"] = pd.to_datetime(df["order_date"])

assert len(df) == 12946
assert not df.isnull().any().any()
assert df["risk_probability"].between(0, 1).all()
assert df["predicted_risk"].isin([0, 1]).all()

assert (
    df["predicted_risk"] ==
    (df["risk_probability"] >= 0.40).astype(int)
).all()

print("=" * 60)
print("SUPPLYGUARD AI - DATABASE UPDATE")
print("=" * 60)

print("Optimized records:", len(df))

tables = inspect(engine).get_table_names()

if (
    "disruption_predictions_backup" in tables
    or "disruption_predictions_new" in tables
):
    raise RuntimeError(
        "Backup or staging table already exists. "
        "Check the database before continuing."
    )

df.to_sql(
    "disruption_predictions_new",
    con=engine,
    if_exists="fail",
    index=False,
    chunksize=1000
)

print("New prediction table created.")

with engine.begin() as connection:

    connection.execute(text("""
        ALTER TABLE disruption_predictions_new
        ADD COLUMN id BIGINT AUTO_INCREMENT
        PRIMARY KEY FIRST
    """))

    connection.execute(text("""
        CREATE INDEX idx_disruption_order
        ON disruption_predictions_new(order_id)
    """))

    connection.execute(text("""
        CREATE INDEX idx_disruption_probability
        ON disruption_predictions_new(risk_probability)
    """))

    summary = connection.execute(text("""
        SELECT
            COUNT(*) AS total_records,
            SUM(predicted_risk = 1) AS predicted_late,
            SUM(predicted_risk = 0) AS predicted_not_late
        FROM disruption_predictions_new
    """)).mappings().one()

    assert summary["total_records"] == 12946
    assert summary["predicted_late"] == 6452
    assert summary["predicted_not_late"] == 6494

    print("Database validation successful.")

    connection.execute(text("""
        RENAME TABLE
        disruption_predictions
            TO disruption_predictions_backup,
        disruption_predictions_new
            TO disruption_predictions
    """))

    print("Original table backed up successfully.")

    print("\nUPDATED DATABASE SUMMARY")

    print("Total records:",
          summary["total_records"])

    print("Predicted Late:",
          summary["predicted_late"])

    print("Predicted Not Late:",
          summary["predicted_not_late"])

print("\nIndexes created successfully.")
print("Database updated successfully.")

engine.dispose()
