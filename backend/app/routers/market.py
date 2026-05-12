from fastapi import APIRouter

from app.data.registry import get_data_provider

router = APIRouter(prefix="/api/market", tags=["market"])


@router.get("/summary")
def get_market_summary():
    provider = get_data_provider()
    indices = provider.get_global_indices()
    return {"indices": indices}
