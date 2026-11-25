
from datetime import date
from typing import Literal
import logging

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field, ConfigDict

from ..services.prediction_service import predict_disruption

router = APIRouter(
    prefix="/api/predict",
    tags=["Live ML Predictions"]
)

logger = logging.getLogger(__name__)


class DisruptionInput(BaseModel):

    model_config = ConfigDict(
        str_strip_whitespace=True,
        extra="forbid",
        allow_inf_nan=False
    )

    order_date: date

    scheduled_shipping_days: int = Field(ge=0)

    order_quantity: int = Field(gt=0)

    product_price: float = Field(gt=0)

    discount_rate: float = Field(ge=0, le=1)

    shipping_mode: Literal[
        "Standard Class",
        "First Class",
        "Second Class",
        "Same Day"
    ]

    market: Literal[
        "Africa",
        "Europe",
        "LATAM",
        "Pacific Asia",
        "USCA"
    ]

    order_region: str = Field(
        min_length=1,
        max_length=100
    )

    order_country: str = Field(
        min_length=1,
        max_length=100
    )

    category: str = Field(
        min_length=1,
        max_length=100
    )

    customer_segment: Literal[
        "Consumer",
        "Corporate",
        "Home Office"
    ]


@router.post("/disruption")
def generate_disruption_prediction(
    request: DisruptionInput
):

    try:

        prediction = predict_disruption(
            request.model_dump()
        )

        return {
            "status": "success",
            "input": request.model_dump(),
            "prediction": prediction
        }

    except FileNotFoundError:

        logger.exception("Prediction model unavailable")

        raise HTTPException(
            status_code=503,
            detail="Prediction model is temporarily unavailable."
        )

    except Exception:

        logger.exception("Prediction failed")

        raise HTTPException(
            status_code=500,
            detail="Unable to generate prediction."
        )
