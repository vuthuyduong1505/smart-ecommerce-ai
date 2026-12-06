from fastapi import APIRouter, Depends
from app.core.security import verify_internal_api_key
from app.recommendation.service import get_hybrid_recommendations
from app.schemas.ai import RecommendationRequest, RecommendationResponse

router = APIRouter(prefix="/internal/ai", tags=["AI Recommendation"], dependencies=[Depends(verify_internal_api_key)])


@router.post("/recommendations", response_model=RecommendationResponse)
async def recommend_products(req: RecommendationRequest) -> RecommendationResponse:
    return get_hybrid_recommendations(req)
