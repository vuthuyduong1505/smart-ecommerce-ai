from typing import Any
from pydantic import BaseModel, Field


class ChatTurn(BaseModel):
    role: str = Field(..., description="user or assistant")
    content: str


class AdvisorChatRequest(BaseModel):
    userId: str | None = None
    message: str = Field(..., min_length=1, max_length=1000)
    history: list[ChatTurn] = Field(default_factory=list)


class AdvisorChatResponse(BaseModel):
    reply: str
    suggestedProducts: list[dict[str, Any]] = Field(default_factory=list)


class SmartSearchRequest(BaseModel):
    query: str = Field(..., min_length=1, max_length=300)
    limit: int = Field(default=12, ge=1, le=50)


class SmartSearchResponse(BaseModel):
    products: list[dict[str, Any]] = Field(default_factory=list)
    total: int = 0


class RecommendationRequest(BaseModel):
    userId: str | None = None
    cartProductIds: list[str] = Field(default_factory=list)
    wishlistProductIds: list[str] = Field(default_factory=list)
    limit: int = Field(default=5, ge=1, le=20)


class RecommendationResponse(BaseModel):
    products: list[dict[str, Any]] = Field(default_factory=list)
    strategy: str = "hybrid"
