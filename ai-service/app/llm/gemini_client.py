import asyncio

import httpx
from app.core.config import settings

GEMINI_BASE_URL = "https://generativelanguage.googleapis.com/v1beta"

# Lỗi tạm thời phía Google (quá tải / giới hạn tốc độ): request chưa được xử lý nên thử lại là an toàn.
_RETRYABLE_STATUS = {429, 503}
_MAX_ATTEMPTS = 3
_RETRY_DELAY_SECONDS = 1.5


async def _post(url: str, payload: dict) -> dict:
    # API key gửi qua header để không bị lộ trong URL / log / thông báo lỗi.
    headers = {"x-goog-api-key": settings.gemini_api_key}
    timeout = httpx.Timeout(15.0, connect=5.0)

    async with httpx.AsyncClient(timeout=timeout) as client:
        for attempt in range(1, _MAX_ATTEMPTS + 1):
            resp = await client.post(url, headers=headers, json=payload)
            if resp.status_code in _RETRYABLE_STATUS and attempt < _MAX_ATTEMPTS:
                await asyncio.sleep(_RETRY_DELAY_SECONDS)
                continue
            resp.raise_for_status()
            return resp.json()
    return {}


async def generate_text(
    prompt: str,
    system_instruction: str | None = None,
    response_schema: dict | None = None,
) -> str:
    """Gọi LLM. Nếu có `response_schema` thì ép model trả về JSON đúng cấu trúc đó."""
    if not settings.gemini_api_key:
        raise RuntimeError("GEMINI_API_KEY is not configured")

    url = f"{GEMINI_BASE_URL}/models/{settings.llm_model}:generateContent"
    generation_config: dict = {"temperature": 0.4, "maxOutputTokens": 1024}
    if response_schema:
        generation_config["responseMimeType"] = "application/json"
        generation_config["responseSchema"] = response_schema

    payload: dict = {
        "contents": [{"role": "user", "parts": [{"text": prompt}]}],
        "generationConfig": generation_config,
    }
    if system_instruction:
        payload["systemInstruction"] = {"parts": [{"text": system_instruction}]}

    data = await _post(url, payload)

    candidates = data.get("candidates") or []
    if not candidates:
        return ""
    parts = (candidates[0].get("content") or {}).get("parts") or []
    return "".join(p.get("text", "") for p in parts).strip()


async def embed_text(text: str, task_type: str = "RETRIEVAL_DOCUMENT") -> list[float]:
    """Tạo vector. task_type: RETRIEVAL_DOCUMENT cho nội dung sản phẩm, RETRIEVAL_QUERY cho câu hỏi người dùng."""
    if not settings.gemini_api_key:
        raise RuntimeError("GEMINI_API_KEY is not configured")

    url = f"{GEMINI_BASE_URL}/models/{settings.embedding_model}:embedContent"
    payload = {
        "model": f"models/{settings.embedding_model}",
        "content": {"parts": [{"text": text}]},
        "taskType": task_type,
        "outputDimensionality": settings.embedding_dimension,
    }
    data = await _post(url, payload)
    return (data.get("embedding") or {}).get("values") or []
