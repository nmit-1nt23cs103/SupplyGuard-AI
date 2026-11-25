
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
REPORT_DIR = BASE_DIR / "reports"
REPORT_DIR.mkdir(exist_ok=True)

df = pd.read_csv(
    BASE_DIR / "datasets/cleaned_inventory.csv",
    parse_dates=["date"]
)

sns.set_theme(style="whitegrid")

print("Dataset Summary:")
print(df.describe())

print("\nTotal Units Sold:", df["units_sold"].sum())
print("Average Daily Record Sales:", df["units_sold"].mean())
print("Average Inventory:", df["inventory_level"].mean())

print("\nSales by Category:")
print(df.groupby("category")["units_sold"].sum())

print("\nSales by Store:")
print(df.groupby("store_id")["units_sold"].sum())

print("\nDuplicate Store-Product-Date Records:")
print(df.duplicated(["store_id", "product_id", "date"]).sum())

print("\nProducts with Multiple Categories:")
print((df.groupby("product_id")["category"].nunique() > 1).sum())

# Graph 1: Daily sales trend
plt.figure(figsize=(12, 5))
daily_sales = df.groupby("date")["units_sold"].sum()
daily_sales.plot()
plt.title("Daily Sales Trend")
plt.xlabel("Date")
plt.ylabel("Units Sold")
plt.tight_layout()
plt.savefig(REPORT_DIR / "daily_sales.png")
plt.close()

# Graph 2: Monthly sales trend
plt.figure(figsize=(12, 5))
monthly_sales = df.groupby(
    df["date"].dt.to_period("M")
)["units_sold"].sum()
monthly_sales.plot(kind="bar")
plt.title("Monthly Sales Trend")
plt.xlabel("Month")
plt.ylabel("Units Sold")
plt.xticks(rotation=45)
plt.tight_layout()
plt.savefig(REPORT_DIR / "monthly_sales.png")
plt.close()

# Graph 3: Category-wise sales
plt.figure(figsize=(8, 5))
df.groupby("category")["units_sold"].sum().plot(kind="bar")
plt.title("Category-wise Sales")
plt.ylabel("Units Sold")
plt.xticks(rotation=30)
plt.tight_layout()
plt.savefig(REPORT_DIR / "category_sales.png")
plt.close()

# Graph 4: Store-wise sales
plt.figure(figsize=(8, 5))
df.groupby("store_id")["units_sold"].sum().plot(kind="bar")
plt.title("Store-wise Sales")
plt.ylabel("Units Sold")
plt.tight_layout()
plt.savefig(REPORT_DIR / "store_sales.png")
plt.close()

# Graph 5: Inventory distribution
plt.figure(figsize=(8, 5))
sns.histplot(df["inventory_level"], bins=30, kde=True)
plt.title("Inventory Level Distribution")
plt.tight_layout()
plt.savefig(REPORT_DIR / "inventory_distribution.png")
plt.close()

# Graph 6: Top 10 products
plt.figure(figsize=(10, 5))
df.groupby("product_id")["units_sold"].sum().nlargest(10).plot(kind="bar")
plt.title("Top 10 Selling Products")
plt.ylabel("Units Sold")
plt.tight_layout()
plt.savefig(REPORT_DIR / "top_products.png")
plt.close()

# Graph 7: Correlation heatmap
plt.figure(figsize=(12, 8))
numeric_data = df.select_dtypes(include="number")
sns.heatmap(
    numeric_data.corr(),
    annot=True,
    cmap="coolwarm",
    fmt=".2f"
)
plt.title("Correlation Heatmap")
plt.tight_layout()
plt.savefig(REPORT_DIR / "correlation_heatmap.png")
plt.close()

print("\nEDA completed successfully!")
print("All graphs saved in the reports folder.")
