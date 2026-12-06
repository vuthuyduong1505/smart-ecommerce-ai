from fastapi import APIRouter, Depends
from app.advisor.service import chat_with_advisor
from app.core.security import verify_internal_api_key
from app.schemas.ai import AdvisorChatRequest, AdvisorChatResponse

router = APIRouter(prefix="/internal/ai/advisor", tags=["AI Advisor"], dependencies=[Depends(verify_internal_api_key)])


@router.post("/chat", response_model=AdvisorChatResponse)
async def advisor_chat(req: AdvisorChatRequest) -> AdvisorChatResponse:
    return await chat_with_advisor(req)
