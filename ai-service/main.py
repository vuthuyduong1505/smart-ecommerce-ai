import asyncio
import logging
from contextlib import asynccontextmanager

from fastapi import Depends, FastAPI
from pydantic import BaseModel

from app.advisor.router import router as advisor_router
from app.core.config import settings
from app.core.security import verify_internal_api_key
from app.embeddings.vector_store import ensure_indexes, vector_store
from app.recommendation.router import router as recommendation_router
from app.search.router import router as search_router

logger = logging.getLogger("ai-service")


async def _periodic_reindex() -> None:
    """Tự đồng bộ vector với dữ liệu sản phẩm (chỉ embed sản phẩm mới / có nội dung thay đổi)."""
    while True:
        try:
            result = await vector_store.sync_products()
            logger.info("Embedding sync: %s", result)
        except Exception as exc:
            logger.warning("Embedding sync failed: %s", type(exc).__name__)
        if settings.reindex_interval_seconds <= 0:
            return
        await asyncio.sleep(settings.reindex_interval_seconds)


@asynccontextmanager
async def lifespan(_app: FastAPI):
    try:
        ensure_indexes()
        vector_store.load_from_db()
    except Exception as exc:
        logger.warning("Vector store init skipped: %s", type(exc).__name__)
    task = asyncio.create_task(_periodic_reindex())
    yield
    task.cancel()


app = FastAPI(
    title="Smart E-commerce AI Service",
    description="Microservice AI phục vụ tìm kiếm thông minh, gợi ý và tư vấn sản phẩm (RAG)",
    version="0.3.0",
    lifespan=lifespan,
)

app.include_router(advisor_router)
app.include_router(search_router)
app.include_router(recommendation_router)


class HealthResponse(BaseModel):
    status: str
    service: str
    version: str


@app.get("/health", response_model=HealthResponse, tags=["Health"])
def get_health():
    """Health check endpoint cho AI Service."""
    return HealthResponse(status="UP", service="smart-ecommerce-ai-service", version="0.3.0")


@app.post("/internal/ai/reindex", tags=["Admin"], dependencies=[Depends(verify_internal_api_key)])
async def reindex_products():
    """Đồng bộ embedding thủ công cho các sản phẩm mới hoặc có nội dung thay đổi."""
    return await vector_store.sync_products()


@app.get("/internal/ai/status", tags=["Admin"], dependencies=[Depends(verify_internal_api_key)])
def ai_status():
    """Trạng thái cấu hình AI (không trả về API key)."""
    return {
        "llmModel": settings.llm_model,
        "embeddingModel": settings.embedding_model,
        "embeddingModelVersion": settings.active_embedding_model_version,
        "vectorsInMemory": len(vector_store._vectors),
        "geminiKeyConfigured": bool(settings.gemini_api_key),
    }


@app.get("/", tags=["Root"])
def read_root():
    return {"message": "Welcome to Smart E-commerce AI Service", "docs_url": "/docs", "health_url": "/health"}


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("main:app", host="0.0.0.0", port=8000)
