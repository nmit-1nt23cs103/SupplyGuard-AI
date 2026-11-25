
import pandas as pd
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent

# Load dataset
df = pd.read_csv(BASE_DIR / "datasets/retail_inventory.csv")

print("Original dataset shape:", df.shape)

# Standardize column names
df.columns = (
    df.columns.str.strip()
    .str.lower()
    .str.replace(" ", "_")
    .str.replace("/", "_")
)

# Check missing values
print("\nMissing values:")
print(df.isnull().sum())

# Remove duplicate records
print("\nDuplicate records:", df.duplicated().sum())
df = df.drop_duplicates()

# Convert date column
df["date"] = pd.to_datetime(df["date"], errors="coerce")

# Remove records with missing essential values
df = df.dropna(subset=[
    "date", "store_id", "product_id",
    "inventory_level", "units_sold"
])

# Remove invalid negative values
df = df[
    (df["inventory_level"] >= 0) &
    (df["units_sold"] >= 0)
]

# Sort records chronologically
df = df.sort_values(
    ["store_id", "product_id", "date"]
).reset_index(drop=True)

# Extract date features
df["year"] = df["date"].dt.year
df["month"] = df["date"].dt.month
df["day"] = df["date"].dt.day
df["day_of_week"] = df["date"].dt.day_of_week
df["is_weekend"] = (df["day_of_week"] >= 5).astype(int)

# Save cleaned dataset
df.to_csv(
    BASE_DIR / "datasets/cleaned_inventory.csv",
    index=False
)

print("\nCleaned dataset shape:", df.shape)
print("\nDate range:", df["date"].min(), "to", df["date"].max())
print("Total stores:", df["store_id"].nunique())
print("Total products:", df["product_id"].nunique())
print("Zero inventory records:", (df["inventory_level"] == 0).sum())

print("\nCleaned dataset:")
print(df.head())

print("\nData preprocessing completed successfully!")
