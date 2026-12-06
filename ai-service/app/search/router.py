from fastapi import APIRouter, Depends
from app.core.security import verify_internal_api_key
from app.retrieval.hybrid_retriever import retrieve_candidates
from app.schemas.ai import SmartSearchRequest, SmartSearchResponse

router = APIRouter(prefix="/internal/ai", tags=["AI Smart Search"], dependencies=[Depends(verify_internal_api_key)])


@router.post("/search", response_model=SmartSearchResponse)
async def smart_search(req: SmartSearchRequest) -> SmartSearchResponse:
    products = await retrieve_candidates(req.query, limit=req.limit)
    return SmartSearchResponse(products=products, total=len(products))
