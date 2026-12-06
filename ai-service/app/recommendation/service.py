import numpy as np
from typing import Any

from app.core.database import get_db
from app.embeddings.vector_store import vector_store
from app.repositories.product_repo import get_active_products, to_number, to_product_dto
from app.schemas.ai import RecommendationRequest, RecommendationResponse

# Sản phẩm bổ trợ theo danh mục (laptop -> chuột/bàn phím/màn hình ...)
COMPLEMENTARY_MAP = {
    "laptop-gaming": ["accessories", "monitor", "components"],
    "laptop-van-phong": ["accessories", "monitor"],
    "pc": ["monitor", "accessories", "components"],
    "monitor": ["pc", "accessories"],
    "components": ["pc", "accessories"],
}

# Trọng số tín hiệu hành vi: mua hàng > thêm giỏ > yêu thích
W_ORDER = 3.0
W_CART = 2.0
W_WISHLIST = 1.5

W_COMPLEMENTARY = 3.0
W_SAME_CATEGORY = 1.0
W_USE_CASE = 0.8
W_VECTOR = 4.0
W_POPULARITY = 1.0
W_RATING = 0.2


def _purchased_product_ids(user_id: str) -> list[str]:
    """Lịch sử mua của chính user đã được Spring Boot xác thực (bỏ đơn đã hủy/hết hạn)."""
    orders = (
        get_db()["orders"]
        .find({"userId": user_id, "orderStatus": {"$nin": ["CANCELLED", "EXPIRED"]}})
        .sort("createdAt", -1)
        .limit(10)
    )
    ids: list[str] = []
    for doc in orders:
        for item in doc.get("items") or []:
            pid = item.get("productId")
            if pid and pid not in ids:
                ids.append(str(pid))
    return ids


def get_hybrid_recommendations(req: RecommendationRequest) -> RecommendationResponse:
    products = get_active_products(in_stock_only=True)
    by_id = {str(p["_id"]): p for p in products}

    purchased = _purchased_product_ids(req.userId) if req.userId else []

    # Sản phẩm người dùng đã biết (đang trong giỏ / yêu thích / đã mua) thì không gợi ý lại.
    exclude = set(req.cartProductIds) | set(req.wishlistProductIds) | set(purchased)

    # seed: sản phẩm đại diện sở thích, kèm trọng số theo loại tín hiệu
    seeds: dict[str, float] = {}
    for pid in req.wishlistProductIds:
        seeds[pid] = max(seeds.get(pid, 0.0), W_WISHLIST)
    for pid in req.cartProductIds:
        seeds[pid] = max(seeds.get(pid, 0.0), W_CART)
    for pid in purchased:
        seeds[pid] = max(seeds.get(pid, 0.0), W_ORDER)

    # Chỉ dùng seed còn tồn tại trong catalog đang bán (kể cả hết hàng cũng có thể là seed hợp lệ)
    all_active = {str(p["_id"]): p for p in get_active_products(in_stock_only=False)}
    seed_docs = {pid: all_active[pid] for pid in seeds if pid in all_active}

    cat_affinity: dict[str, float] = {}
    complementary: dict[str, float] = {}
    use_case_affinity: dict[str, float] = {}
    for pid, doc in seed_docs.items():
        w = seeds[pid]
        cat = doc.get("categorySlug", "")
        cat_affinity[cat] = cat_affinity.get(cat, 0.0) + w
        for comp in COMPLEMENTARY_MAP.get(cat, []):
            complementary[comp] = complementary.get(comp, 0.0) + w
        for uc in (doc.get("attributes") or {}).get("useCases") or []:
            use_case_affinity[uc] = use_case_affinity.get(uc, 0.0) + w

    max_cat = max(cat_affinity.values(), default=1.0)
    max_comp = max(complementary.values(), default=1.0)
    max_uc = max(use_case_affinity.values(), default=1.0)

    # Hồ sơ vector sở thích = trung bình có trọng số vector của các seed (nếu đã có embedding)
    profile = None
    vecs = [(vector_store._vectors.get(pid), seeds[pid]) for pid in seed_docs]
    vecs = [(v, w) for v, w in vecs if v is not None]
    if vecs:
        acc = sum(v * w for v, w in vecs)
        norm = np.linalg.norm(acc)
        if norm > 0:
            profile = acc / norm

    scored: list[tuple[dict[str, Any], float]] = []
    for pid, p in by_id.items():
        if pid in exclude:
            continue
        cat = p.get("categorySlug", "")
        score = 0.0
        score += W_COMPLEMENTARY * (complementary.get(cat, 0.0) / max_comp)
        score += W_SAME_CATEGORY * (cat_affinity.get(cat, 0.0) / max_cat)
        for uc in (p.get("attributes") or {}).get("useCases") or []:
            score += W_USE_CASE * (use_case_affinity.get(uc, 0.0) / max_uc) / 3.0
        if profile is not None:
            v = vector_store._vectors.get(pid)
            if v is not None and v.shape == profile.shape:
                score += W_VECTOR * max(0.0, float(np.dot(profile, v)))
        # Cold-start / phổ biến
        score += W_POPULARITY * min(1.0, to_number(p.get("soldCount")) / 100.0)
        score += W_RATING * to_number((p.get("ratingSummary") or {}).get("averageRating"))
        scored.append((p, score))

    scored.sort(key=lambda x: x[1], reverse=True)
    result = [to_product_dto(p) for p, _ in scored[: req.limit]]
    return RecommendationResponse(products=result, strategy="hybrid" if seed_docs else "cold-start")
