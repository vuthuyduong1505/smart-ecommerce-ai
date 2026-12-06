import logging
import re
from typing import Any

from app.core.config import settings
from app.embeddings.vector_store import vector_store
from app.llm.gemini_client import embed_text
from app.repositories.product_repo import (
    build_searchable_text,
    get_active_products,
    strip_accents,
    to_number,
    to_product_dto,
)

logger = logging.getLogger(__name__)

_NUM = r"(\d+(?:[.,]\d+)?)"
_UNIT = r"\s*(?:tr|trieu|m|cu)\b"


def _to_vnd(num_text: str) -> int:
    return int(float(num_text.replace(",", ".")) * 1_000_000)


def extract_budget_vnd(query: str) -> tuple[int | None, int | None]:
    """Tách ngân sách (min, max) từ câu hỏi, không phân biệt dấu. Ví dụ 'dưới 30 triệu', 'từ 15 đến 25tr'."""
    q = strip_accents(query.lower())
    m_range = re.search(rf"tu\s*{_NUM}\s*(?:den|-|toi)\s*{_NUM}{_UNIT}", q)
    if m_range:
        return _to_vnd(m_range.group(1)), _to_vnd(m_range.group(2))
    m_under = re.search(rf"(?:duoi|toi da|khong qua|<=|<)\s*{_NUM}{_UNIT}", q)
    if m_under:
        return None, _to_vnd(m_under.group(1))
    m_over = re.search(rf"(?:tren|toi thieu|>=|>)\s*{_NUM}{_UNIT}", q)
    if m_over:
        return _to_vnd(m_over.group(1)), None
    m_about = re.search(rf"(?:tam|khoang|co)\s*{_NUM}{_UNIT}", q)
    if m_about:
        center = _to_vnd(m_about.group(1))
        return int(center * 0.8), int(center * 1.2)
    return None, None


def _extract_category_slugs(query: str) -> set[str] | None:
    q = strip_accents(query.lower())
    if "laptop gaming" in q:
        return {"laptop-gaming"}
    if "laptop" in q:
        return {"laptop", "laptop-gaming", "laptop-van-phong"}
    if "man hinh" in q or "monitor" in q:
        return {"monitor"}
    if any(k in q for k in ("ban phim", "chuot", "tai nghe", "phu kien")):
        return {"accessories"}
    if any(k in q for k in ("ssd", "ram", "card", "vga", "linh kien")):
        return {"components"}
    if any(k in q for k in ("pc", "workstation", "may tinh ban")):
        return {"pc"}
    return None


async def retrieve_candidates(query: str, limit: int = 12) -> list[dict[str, Any]]:
    """Hybrid retrieval: lọc cứng (đang bán, còn hàng, danh mục, ngân sách) rồi xếp hạng bằng ngữ nghĩa + từ khóa."""
    products = get_active_products(in_stock_only=True)
    min_price, max_price = extract_budget_vnd(query)
    cat_slugs = _extract_category_slugs(query)

    filtered = []
    for p in products:
        if cat_slugs and p.get("categorySlug", "") not in cat_slugs:
            continue
        price = to_number(p.get("salePrice"))
        if min_price is not None and price < min_price:
            continue
        if max_price is not None and price > max_price:
            continue
        filtered.append(p)

    # Nếu ngân sách quá chặt không còn sản phẩm nào thì không ép lọc (tránh trả rỗng).
    if not filtered:
        filtered = products

    by_id = {str(p["_id"]): p for p in filtered}

    semantic_scores: dict[str, float] = {}
    if settings.gemini_api_key and vector_store._vectors:
        try:
            q_vec = await embed_text(query, "RETRIEVAL_QUERY")
            for pid, score in vector_store.search_similar(q_vec, set(by_id), top_k=len(by_id)):
                semantic_scores[pid] = score
        except Exception as exc:  # AI lỗi thì vẫn còn từ khóa
            logger.warning("Query embedding failed, using keyword ranking only: %s", type(exc).__name__)

    tokens = [t for t in re.split(r"\W+", strip_accents(query.lower())) if len(t) > 1]
    has_semantic = bool(semantic_scores)
    scored: list[tuple[str, float]] = []
    for pid, doc in by_id.items():
        text = strip_accents(build_searchable_text(doc).lower())
        kw_hits = sum(1 for t in tokens if t in text)
        kw_score = kw_hits / max(1, len(tokens))
        sem_score = semantic_scores.get(pid, 0.0)
        combined = (0.7 * sem_score + 0.3 * kw_score) if has_semantic else kw_score
        scored.append((pid, combined))

    scored.sort(key=lambda x: x[1], reverse=True)
    return [to_product_dto(by_id[pid]) for pid, _ in scored[:limit]]
