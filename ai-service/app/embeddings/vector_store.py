import logging
from datetime import datetime, timezone
from typing import Any

import numpy as np
from bson import Int64
from pymongo.errors import PyMongoError

from app.core.config import settings
from app.core.database import get_db
from app.llm.gemini_client import embed_text
from app.repositories.product_repo import (
    build_searchable_text,
    get_active_products,
    to_vnd,
)

logger = logging.getLogger(__name__)

COLLECTION = "product_embeddings"
MAX_RETRY = 3


def ensure_indexes() -> None:
    """Tạo collection + index đúng theo Database Spec v1.2.1 (index-strategy.md mục 2.4)."""
    col = get_db()[COLLECTION]
    col.create_index(
        [("productId", 1), ("modelVersion", 1)],
        unique=True,
        name="idx_embeddings_product_model_unique",
    )
    col.create_index(
        [("productId", 1)],
        unique=True,
        partialFilterExpression={"isActive": True},
        name="idx_embeddings_one_active_per_product",
    )
    col.create_index(
        [("embeddingStatus", 1), ("updatedAt", 1)],
        name="idx_embeddings_status_sync",
    )


class InMemoryVectorStore:
    def __init__(self) -> None:
        self._vectors: dict[str, np.ndarray] = {}

    @staticmethod
    def _normalize(vec: list[float]) -> np.ndarray | None:
        arr = np.array(vec, dtype=np.float32)
        norm = np.linalg.norm(arr)
        return arr / norm if norm > 0 else None

    def load_from_db(self) -> int:
        """Nạp vector active của model hiện hành vào RAM (không gọi API Gemini)."""
        self._vectors.clear()
        cursor = get_db()[COLLECTION].find(
            {
                "modelVersion": settings.active_embedding_model_version,
                "isActive": True,
                "embeddingStatus": "COMPLETED",
            }
        )
        for d in cursor:
            vec = d.get("vector")
            if not vec:
                continue
            arr = self._normalize(vec)
            if arr is not None:
                self._vectors[str(d["productId"])] = arr
        logger.info("Loaded %d product vectors into memory.", len(self._vectors))
        return len(self._vectors)

    async def sync_products(self) -> dict[str, int]:
        """Chỉ tạo embedding cho sản phẩm mới hoặc có nội dung thay đổi; luôn đồng bộ lại vào RAM."""
        if not settings.gemini_api_key:
            return {"total": 0, "updated": 0, "skipped": 0, "failed": 0, "inMemory": len(self._vectors)}

        col = get_db()[COLLECTION]
        products = get_active_products(in_stock_only=False)
        version = settings.active_embedding_model_version
        updated = skipped = failed = 0

        for doc in products:
            pid = doc["_id"]
            chunk = build_searchable_text(doc)
            existing = col.find_one({"productId": pid, "modelVersion": version})

            if (
                existing
                and existing.get("embeddingStatus") == "COMPLETED"
                and existing.get("chunkText") == chunk
                and existing.get("vector")
            ):
                skipped += 1
                continue

            retry_count = int(existing.get("retryCount", 0)) if existing else 0
            if existing and existing.get("embeddingStatus") == "FAILED" and retry_count >= MAX_RETRY:
                failed += 1
                continue

            now = datetime.now(timezone.utc)
            base = {
                "productId": pid,
                "modelVersion": version,
                "dimension": int(settings.embedding_dimension),
                "version": int(settings.embedding_pipeline_version),
                "sourceUpdatedAt": doc.get("updatedAt") or now,
                "chunkText": chunk,
                "metadata": {
                    "categorySlug": doc.get("categorySlug", ""),
                    "brandName": doc.get("brandName", ""),
                    "salePriceVnd": Int64(to_vnd(doc.get("salePrice"))),
                    "useCases": (doc.get("attributes") or {}).get("useCases") or [],
                },
                "updatedAt": now,
            }
            try:
                vec = await embed_text(chunk, "RETRIEVAL_DOCUMENT")
                arr = self._normalize(vec)
                if arr is None:
                    raise ValueError("Empty embedding returned")

                # Mỗi sản phẩm chỉ có tối đa 1 vector active: tắt các phiên bản model khác trước.
                col.update_many(
                    {"productId": pid, "modelVersion": {"$ne": version}, "isActive": True},
                    {"$set": {"isActive": False, "updatedAt": now}},
                )
                col.update_one(
                    {"productId": pid, "modelVersion": version},
                    {
                        "$set": {
                            **base,
                            "vector": [float(x) for x in arr],
                            "isActive": True,
                            "embeddingStatus": "COMPLETED",
                            "retryCount": 0,
                            "errorMessage": None,
                        }
                    },
                    upsert=True,
                )
                self._vectors[str(pid)] = arr
                updated += 1
            except (Exception, PyMongoError) as exc:
                failed += 1
                logger.warning("Embedding failed for product %s: %s", pid, type(exc).__name__)
                col.update_one(
                    {"productId": pid, "modelVersion": version},
                    {
                        "$set": {
                            **base,
                            "vector": existing.get("vector", []) if existing else [],
                            "isActive": False,
                            "embeddingStatus": "FAILED",
                            "retryCount": retry_count + 1,
                            "errorMessage": type(exc).__name__,
                        }
                    },
                    upsert=True,
                )

        # Gỡ vector của sản phẩm không còn ACTIVE khỏi RAM (truy vấn vẫn lọc trạng thái hiện tại).
        active_ids = {str(p["_id"]) for p in products}
        for pid in list(self._vectors):
            if pid not in active_ids:
                del self._vectors[pid]

        return {
            "total": len(products),
            "updated": updated,
            "skipped": skipped,
            "failed": failed,
            "inMemory": len(self._vectors),
        }

    def search_similar(
        self, query_vec: list[float], candidate_ids: set[str], top_k: int = 10
    ) -> list[tuple[str, float]]:
        if not query_vec or not self._vectors:
            return []
        q = self._normalize(query_vec)
        if q is None:
            return []
        scores: list[tuple[str, float]] = []
        for pid in candidate_ids:
            v = self._vectors.get(pid)
            if v is not None and v.shape == q.shape:
                scores.append((pid, float(np.dot(q, v))))
        scores.sort(key=lambda x: x[1], reverse=True)
        return scores[:top_k]


vector_store = InMemoryVectorStore()
