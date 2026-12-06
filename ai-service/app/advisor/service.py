import json
import logging
from typing import Any

from app.core.config import settings
from app.llm.gemini_client import generate_text
from app.retrieval.hybrid_retriever import retrieve_candidates
from app.schemas.ai import AdvisorChatRequest, AdvisorChatResponse

logger = logging.getLogger(__name__)

MAX_CANDIDATES = 12   # chỉ gửi tối đa 12 sản phẩm ứng viên cho LLM (không gửi toàn bộ catalog)
MAX_HISTORY_TURNS = 8  # giới hạn lịch sử chat
MAX_TURN_CHARS = 500
MAX_CARDS = 3

SYSTEM_PROMPT = (
    "Bạn là chuyên viên tư vấn công nghệ của cửa hàng SMARTLAP. "
    "Chỉ được tư vấn dựa trên DANH SÁCH SẢN PHẨM được cung cấp, mỗi sản phẩm có một SỐ THỨ TỰ. "
    "Tuyệt đối không bịa giá, cấu hình hay sản phẩm không có trong danh sách. "
    "Nếu không có sản phẩm nào phù hợp thì nói thẳng là cửa hàng chưa có mẫu phù hợp. "
    "Trả lời tiếng Việt, thân thiện, ngắn gọn (tối đa khoảng 100 từ), "
    "không dùng ký hiệu markdown như ** hoặc #. "
    "Chỉ nêu tên và giá của các sản phẩm bạn thực sự đề xuất."
)

RESPONSE_SCHEMA = {
    "type": "OBJECT",
    "properties": {
        "reply": {"type": "STRING"},
        "productNumbers": {"type": "ARRAY", "items": {"type": "INTEGER"}},
    },
    "required": ["reply", "productNumbers"],
}


def _spec_line(p: dict[str, Any]) -> str:
    a = p.get("attributes") or {}
    bits = []
    if (a.get("cpu") or {}).get("model"):
        bits.append(f"CPU {a['cpu']['model']}")
    if (a.get("gpu") or {}).get("model"):
        bits.append(f"GPU {a['gpu']['model']}")
    if (a.get("ram") or {}).get("capacityGb"):
        bits.append(f"RAM {a['ram']['capacityGb']}GB")
    if (a.get("storage") or {}).get("capacityGb"):
        bits.append(f"Ổ cứng {a['storage']['capacityGb']}GB")
    d = a.get("display") or {}
    if d.get("sizeInches"):
        bits.append(f"Màn hình {d['sizeInches']}\" {d.get('resolution', '')} {d.get('refreshRateHz', '')}Hz".strip())
    return "; ".join(bits)


def _build_prompt(req: AdvisorChatRequest, candidates: list[dict[str, Any]]) -> str:
    history = "\n".join(
        f"{'Khách' if h.role == 'user' else 'Tư vấn viên'}: {h.content[:MAX_TURN_CHARS]}"
        for h in req.history[-MAX_HISTORY_TURNS:]
    )
    catalog = "\n".join(
        f"{i}. {p['name']} | Hãng: {p['brandName']} | Giá: {p['salePrice']:,}đ | "
        f"Còn {p['inventory']['availableStock']} máy | {_spec_line(p)} | {p.get('shortDescription', '')}"
        for i, p in enumerate(candidates, start=1)
    )
    return (
        f"Lịch sử hội thoại gần đây:\n{history or '(chưa có)'}\n\n"
        f"DANH SÁCH SẢN PHẨM (đang bán, còn hàng):\n{catalog or '(trống)'}\n\n"
        f"Câu hỏi của khách: {req.message}\n\n"
        "Trả về JSON gồm 'reply' (nội dung tư vấn) và 'productNumbers' (số thứ tự các sản phẩm "
        f"bạn đề xuất trong reply, tối đa {MAX_CARDS}). "
        "productNumbers phải để trống nếu khách chỉ chào hỏi, hỏi ngoài lề, hoặc không có sản phẩm phù hợp."
    )


def _fallback(candidates: list[dict[str, Any]], note: str) -> AdvisorChatResponse:
    top = candidates[:MAX_CARDS]
    reply = note if top else "Hiện chưa tìm thấy sản phẩm phù hợp, bạn thử mô tả rõ hơn ngân sách hoặc nhu cầu nhé."
    return AdvisorChatResponse(reply=reply, suggestedProducts=top)


async def chat_with_advisor(req: AdvisorChatRequest) -> AdvisorChatResponse:
    candidates = await retrieve_candidates(req.message, limit=MAX_CANDIDATES)

    if not settings.gemini_api_key:
        return _fallback(candidates, "Dưới đây là một số sản phẩm phù hợp nhất với nhu cầu của bạn tại SMARTLAP:")

    try:
        raw = await generate_text(
            _build_prompt(req, candidates),
            system_instruction=SYSTEM_PROMPT,
            response_schema=RESPONSE_SCHEMA,
        )
        data = json.loads(raw)
        reply = str(data.get("reply", "")).strip()
        numbers = data.get("productNumbers") or []
        if not reply:
            raise ValueError("Empty reply from LLM")
    except Exception as exc:
        logger.warning("Advisor LLM unavailable, using retrieval fallback: %s", type(exc).__name__)
        return _fallback(candidates, "Trợ lý AI đang bận, đây là các sản phẩm gần nhất với yêu cầu của bạn:")

    # Chỉ hiện thẻ cho sản phẩm LLM thực sự đề xuất; bỏ số thứ tự không hợp lệ/trùng (chống bịa).
    chosen: list[dict[str, Any]] = []
    seen: set[int] = set()
    for n in numbers:
        if isinstance(n, int) and 1 <= n <= len(candidates) and n not in seen:
            seen.add(n)
            chosen.append(candidates[n - 1])
        if len(chosen) >= MAX_CARDS:
            break

    return AdvisorChatResponse(reply=reply, suggestedProducts=chosen)
