import hashlib
import unicodedata
from datetime import date, datetime
from decimal import Decimal
from typing import Any

from bson import ObjectId
from bson.decimal128 import Decimal128
from app.core.database import get_db


def strip_accents(text: str) -> str:
    """Bỏ dấu tiếng Việt để so khớp từ khóa không phân biệt dấu ('duoi' khớp 'dưới')."""
    text = text.replace("đ", "d").replace("Đ", "D")
    return "".join(c for c in unicodedata.normalize("NFD", text) if unicodedata.category(c) != "Mn")


def to_number(val: Any) -> float:
    if val is None:
        return 0.0
    if isinstance(val, Decimal128):
        return float(val.to_decimal())
    return float(val)


def to_vnd(val: Any) -> int:
    return int(round(to_number(val)))


def clean(value: Any) -> Any:
    """Chuyển các kiểu BSON (ObjectId, Decimal128, datetime) sang kiểu JSON an toàn."""
    if isinstance(value, ObjectId):
        return str(value)
    if isinstance(value, Decimal128):
        num = value.to_decimal()
        return int(num) if num == num.to_integral_value() else float(num)
    if isinstance(value, Decimal):
        return int(value) if value == value.to_integral_value() else float(value)
    if isinstance(value, (datetime, date)):
        return value.isoformat()
    if isinstance(value, dict):
        return {k: clean(v) for k, v in value.items()}
    if isinstance(value, (list, tuple)):
        return [clean(v) for v in value]
    return value


def available_stock(doc: dict[str, Any]) -> int:
    inv = doc.get("inventory") or {}
    return max(0, int(to_number(inv.get("quantity"))) - int(to_number(inv.get("reserved"))))


def build_searchable_text(doc: dict[str, Any]) -> str:
    attrs = doc.get("attributes") or {}
    cpu = (attrs.get("cpu") or {}).get("model", "")
    gpu = (attrs.get("gpu") or {}).get("model", "")
    ram_gb = (attrs.get("ram") or {}).get("capacityGb", "")
    storage_gb = (attrs.get("storage") or {}).get("capacityGb", "")
    display = attrs.get("display") or {}
    display_size = display.get("sizeInches", "")
    display_res = display.get("resolution", "")
    refresh = display.get("refreshRateHz", "")
    use_cases = ", ".join(attrs.get("useCases") or [])
    tags = ", ".join(doc.get("tags") or [])

    parts = [
        f"Tên: {doc.get('name', '')}",
        f"Hãng: {doc.get('brandName', '')}",
        f"Danh mục: {doc.get('categorySlug', '')}",
        f"Giá: {to_vnd(doc.get('salePrice'))} VND",
        f"Mô tả ngắn: {doc.get('shortDescription', '')}",
        f"Mô tả: {doc.get('description', '')}",
        f"CPU: {cpu}" if cpu else "",
        f"GPU: {gpu}" if gpu else "",
        f"RAM: {ram_gb}GB" if ram_gb else "",
        f"Ổ cứng: {storage_gb}GB" if storage_gb else "",
        f"Màn hình: {display_size} inch {display_res} {refresh}Hz".strip() if display_size else "",
        f"Nhu cầu: {use_cases}" if use_cases else "",
        f"Tags: {tags}" if tags else "",
    ]
    return "\n".join(p for p in parts if p)


def compute_content_hash(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8")).hexdigest()[:16]


def to_product_dto(doc: dict[str, Any]) -> dict[str, Any]:
    """Trả về cấu trúc tương thích kiểu `Product` ở frontend để dùng trực tiếp với ProductCard."""
    stock = available_stock(doc)
    inv = doc.get("inventory") or {}
    return {
        "id": str(doc["_id"]),
        "slug": doc.get("slug", ""),
        "sku": doc.get("sku", ""),
        "name": doc.get("name", ""),
        "brandId": clean(doc.get("brandId")),
        "brandName": doc.get("brandName", ""),
        "categoryId": clean(doc.get("categoryId")),
        "categorySlug": doc.get("categorySlug", ""),
        "salePrice": to_vnd(doc.get("salePrice")),
        "listPrice": to_vnd(doc.get("listPrice")),
        "thumbnailUrl": doc.get("thumbnailUrl", ""),
        "shortDescription": doc.get("shortDescription", ""),
        "status": doc.get("status", ""),
        "soldCount": int(to_number(doc.get("soldCount"))),
        "ratingSummary": clean(doc.get("ratingSummary")) or {"averageRating": 0, "totalReviews": 0},
        "inStock": stock > 0,
        "inventory": {
            "quantity": int(to_number(inv.get("quantity"))),
            "reserved": int(to_number(inv.get("reserved"))),
            "availableStock": stock,
        },
        "variants": clean(doc.get("variants")) or [],
        "attributes": clean(doc.get("attributes")) or {},
    }


def get_active_products(in_stock_only: bool = True) -> list[dict[str, Any]]:
    docs = list(get_db()["products"].find({"status": "ACTIVE"}))
    if in_stock_only:
        docs = [d for d in docs if available_stock(d) > 0]
    return docs
