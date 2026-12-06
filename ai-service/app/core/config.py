from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    mongodb_uri: str = "mongodb://localhost:27017"
    mongodb_db: str = "smart_ecommerce_db"
    internal_api_key: str = "smartlap-internal-ai-secret-2026"

    # LLM và Embedding là hai cấu hình độc lập (xem docs/ai/AI_FOUNDATION_AUDIT.md mục 11.1)
    llm_provider: str = "gemini"
    llm_model: str = "gemini-flash-lite-latest"
    embedding_provider: str = "gemini"
    embedding_model: str = "gemini-embedding-001"
    embedding_dimension: int = 768
    # Theo Database Spec v1.2.1: ACTIVE_EMBEDDING_MODEL_VERSION dùng chung toàn hệ thống
    active_embedding_model_version: str = "gemini-embedding-001-768-v1"
    embedding_pipeline_version: int = 1
    # Chu kỳ tự đồng bộ vector với dữ liệu sản phẩm (giây). 0 = tắt.
    reindex_interval_seconds: int = 600

    gemini_api_key: str = ""
    llm_timeout_seconds: float = 20.0

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )


settings = Settings()
