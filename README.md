
# SupplyGuard AI

## AI-Powered Supply Chain Disruption & Stockout Prediction System

SupplyGuard AI is a full-stack machine learning application designed to support supply chain decision-making through demand forecasting, inventory risk analysis, anomaly detection, delivery risk prediction, and automated reorder recommendations.

## Key Features

- Interactive supply chain analytics dashboard
- Inventory monitoring across multiple stores and products
- 30-day demand forecasting
- Stockout risk identification
- Unusual demand detection
- Delivery disruption prediction
- Inventory reorder recommendations
- Live machine learning predictions
- Responsive user interface
- REST API integration

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Tailwind CSS, Recharts, Vite |
| Backend | Python, FastAPI, Uvicorn |
| Database | MySQL, SQLAlchemy |
| Machine Learning | Prophet, XGBoost, Isolation Forest |
| Data Processing | Pandas, NumPy, Scikit-learn |
| Visualization | Matplotlib, Seaborn, Recharts |
| Version Control | Git, GitHub |

## System Architecture

```text
React Frontend
      |
      v
FastAPI REST API
      |
      +------> MySQL Database
      |
      +------> Machine Learning Models
                     |
                     +-- Demand Forecasting
                     +-- Anomaly Detection
                     +-- Delivery Risk Prediction
```

## Machine Learning Modules

### 1. Demand Forecasting

Uses Prophet and a historical mean baseline to forecast product demand for the next 30 days.

- 5 stores
- 20 products
- 100 store-product combinations
- 3,000 forecast records
- Model selection based on validation MAE

### 2. Stockout Risk Prediction

Uses inventory levels, average daily demand, assumed lead time, and safety stock to classify stockout risk.

- High Risk: 84 combinations
- Medium Risk: 11 combinations
- Low Risk: 5 combinations

### 3. Anomaly Detection

Uses Isolation Forest to identify unusual demand patterns.

- Evaluated records: 14,100
- Detected anomalies: 672
- Demand spikes: 506
- Demand drops: 166

### 4. Delivery Disruption Prediction

Uses an optimized XGBoost classification model to predict potential late deliveries.

| Evaluation Metric | Result |
|---|---:|
| Accuracy | 67.36% |
| Precision | 72.15% |
| Recall | 65.72% |
| F1 Score | 68.78% |
| ROC-AUC | 73.21% |
| Classification Threshold | 0.40 |

### 5. Reorder Recommendation

Uses inventory replenishment rules to calculate recommended order quantities based on demand, stock levels, lead time, and safety stock.

## Project Structure

```text
SupplyGuard-AI/
|
|-- backend/
|   |-- app/
|   |   |-- routes/
|   |   |-- services/
|   |   |-- database.py
|   |   |-- main.py
|   |-- requirements.txt
|
|-- frontend/
|   |-- src/
|   |   |-- components/
|   |   |-- pages/
|   |   |-- layouts/
|   |   |-- services/
|   |-- package.json
|
|-- database/
|-- machine_learning/
|-- datasets/
|-- saved_models/
|-- reports/
|-- .gitignore
|-- README.md
```

## Datasets

1. Retail Store Inventory Forecasting Dataset

https://www.kaggle.com/datasets/anirudhchauhan/retail-store-inventory-forecasting-dataset

2. DataCo Smart Supply Chain Dataset

https://www.kaggle.com/datasets/shashwatwork/dataco-smart-supply-chain-for-big-data-analysis

Raw datasets, generated datasets, trained model files, and environment credentials are excluded from the repository.

## Installation

### 1. Create a Python virtual environment

```powershell
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r backend/requirements.txt
```

### 2. Configure MySQL

Create a database named supplyguard_ai.

Copy database/.env.example to database/.env and configure your database credentials.

### 3. Prepare datasets and models

Download the datasets from the links above.

Save them as:

- datasets/retail_inventory.csv
- datasets/supply_chain.csv

Create the datasets, saved_models and reports directories if necessary.

Run the preprocessing and model generation scripts in order:

```powershell
python machine_learning/preprocessing.py
python machine_learning/eda.py
python machine_learning/batch_demand_forecast.py
python machine_learning/stockout_prediction.py
python machine_learning/anomaly_detection.py
python machine_learning/disruption_prediction.py
python machine_learning/reorder_recommendation.py
python machine_learning/optimize_disruption_model.py
python machine_learning/generate_optimized_predictions.py
```

### 4. Import data into a new database

```powershell
python database/import_data.py
python database/optimize_database.py
```

Warning: The import script replaces existing database tables.

### 5. Start the backend

```powershell
python -m uvicorn backend.app.main:app --reload
```

Backend: http://127.0.0.1:8000

API Documentation: http://127.0.0.1:8000/docs

### 6. Start the frontend

Open another terminal.

```powershell
cd frontend
npm install
npm run dev
```

Frontend: http://localhost:5173

## Application Modules

- Dashboard
- Inventory Management
- Demand Forecasting
- Stockout Risk Analysis
- Anomaly Detection
- Delivery Risk Analysis
- Reorder Recommendations
- Live ML Prediction

## Limitations

- Predictions are based on historical datasets.
- Recorded sales are used as a proxy for demand.
- Stockout risk and reorder recommendations use assumed lead times and inventory rules.
- Delivery and inventory datasets are separate and are not directly linked.
- Model predictions are estimates, not guaranteed outcomes.
- Independent real-world model validation has not been performed.
- Production authentication and authorization are not implemented.

## Future Enhancements

- Real-time inventory integration
- Supplier performance monitoring
- Automated email alerts
- User authentication and role-based access
- ERP system integration
- Cloud deployment
- Continuous model retraining

## Project Status

Local application developed with integrated frontend,
backend, database, and machine learning modules.

Developed as a full-stack AI/ML portfolio project.
