from .routes.predictions import router as predictions_router
from .routes.recommendations import router as recommendations_router
from .routes.disruptions import router as disruptions_router
from .routes.anomalies import router as anomalies_router
from .routes.stockout import router as stockout_router
from .routes.demand import router as demand_router
from .routes.inventory import router as inventory_router
from .routes.dashboard import router as dashboard_router
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text

from .database import engine

app = FastAPI(
    title="SupplyGuard AI API",
    description="AI-Powered Supply Chain Disruption and Stockout Prediction System",
    version="1.0.0"
)

# Allow React frontend to access backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:4173",
    "http://127.0.0.1:4173"
],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


@app.get("/")
def home():
    return {
        "project": "SupplyGuard AI",
        "message": "Backend is running successfully",
        "version": "1.0.0",
        "status": "active"
    }


@app.get("/api/health")
def health_check():
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))

        return {
            "backend": "running",
            "database": "connected",
            "status": "healthy"
        }

    except Exception as error:
        print("Database connection error:", error)

        raise HTTPException(
            status_code=503,
            detail="Database connection failed"
        )
app.include_router(dashboard_router)
app.include_router(inventory_router)
app.include_router(demand_router)
app.include_router(stockout_router)
app.include_router(anomalies_router)
app.include_router(disruptions_router)
app.include_router(recommendations_router)
app.include_router(predictions_router)