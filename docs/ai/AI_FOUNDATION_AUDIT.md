# SMARTLAP – AI FOUNDATION AUDIT & ARCHITECTURE DESIGN

**Phiên bản tài liệu:** 1.0 (Phase 0 Audit)  
**Phạm vi:** Audit `ai-service/`, đánh giá mức độ sẵn sàng dữ liệu theo Database Specification v1.2.1 & Backend hiện tại, thiết kế kiến trúc tích hợp cho 3 module AI (`AI Advisor`, `AI Smart Search`, `AI Recommendation`).

---

## 1. Current AI Service Status

Qua kiểm tra thực tế thư mục `ai-service/`:

| Thành phần | Trạng thái thực tế | Ghi chú |
|---|---|---|
| **Cấu trúc thư mục** | **Skeleton** | Chỉ có `main.py`, `requirements.txt` và `.venv/` (Python 3.11). Chưa có cấu trúc package/module. |
| **Python dependencies** | **Tối thiểu** | `requirements.txt` chỉ có `fastapi>=0.109.0`, `uvicorn[standard]>=0.27.0`, `pydantic>=2.0.0`. Chưa có driver MongoDB (`motor`/`pymongo`), HTTP client (`httpx`), SDK LLM (`google-genai`), hay thư viện vector/search. |
| **FastAPI application** | **Đã chạy được (Skeleton)** | `main.py` khởi tạo `FastAPI` trên port `8000` với 2 endpoint: `GET /` và `GET /health`. |
| **Environment config** | **Chưa có** | Chưa có `.env`, `.env.example`, hoặc `pydantic-settings` để đọc `MONGODB_URI`, `GEMINI_API_KEY`, `INTERNAL_API_KEY`. |
| **Kết nối MongoDB** | **Chưa triển khai** | Chưa có client kết nối MongoDB. |
| **Gọi LLM (Gemini)** | **Chưa triển khai** | Chưa có client gọi Google Gemini API. |
| **Embedding / Search / RAG** | **Chưa triển khai** | Chưa có module embedding, retrieval, hay recommendation. |

**Kết luận:** `ai-service` hiện mới ở mức **Hello-World / Healthcheck skeleton**, chưa có logic nghiệp vụ AI nào được triển khai.

---

## 2. Existing Database Readiness

Đối chiếu giữa `backend/src/main/java/com/ecommerce/backend/model/` và `docs/database/collection-specification.md` (14 collections):

| Nhóm dữ liệu | Trạng thái trong Backend / DB | Mức độ sẵn sàng cho AI |
|---|---|---|
| **Products (`Product.java`)** | **Đã có đầy đủ** | Có `name`, `slug`, `sku`, `categoryId`/`categorySlug`, `brandId`/`brandName`, `listPrice`, `salePrice`, `shortDescription`, `description`, `tags`, `attributes` (CPU, GPU, RAM, Storage, Display, Physical, `useCases`), `ratingSummary`, `soldCount`, `status`. **Đủ tốt cho RAG & Search.** |
| **Categories & Brands** | **Đã có đầy đủ** | `Category.java`, `Brand.java` đầy đủ tên, slug, mô tả. |
| **Inventory** | **Đã có đầy đủ** | Nhúng trong `Product.inventory` (`quantity`, `reserved`, `availableStock`). Đủ để AI lọc chỉ tư vấn sản phẩm còn hàng (`ACTIVE` & `inStock`). |
| **Cart, Wishlist, Order, Review, Q&A** | **Đã có đầy đủ** | Có thể dùng làm tín hiệu hành vi mua hàng / quan tâm cho Recommendation. |
| **Product Embeddings** | **Chưa xác minh trong Java Model** | Có trong thiết kế Database Spec v1.2.1 nhưng chưa có entity/collection Java tương ứng. |
| **User Events / Preference Profiles / Search Logs / Recommendation Logs** | **Chưa xác minh trong Java Model** | Có trong thiết kế 14 collections của Spec v1.2.1 nhưng chưa triển khai ở Backend hiện tại. |
| **AI Conversations & Messages** | **Chưa xác minh trong Java Model** | Có trong thiết kế Spec v1.2.1, chưa triển khai ở Backend hiện tại. |

**Đánh giá tổng thể:**
- **Đủ dữ liệu ngay lập tức** cho **AI Advisor (RAG)** và **AI Smart Search** dựa trên `products`, `categories`, `brands`, `reviews`.
- **AI Recommendation** có thể chạy ngay ở mức **Content-based + Behavioral (Cart/Wishlist/Order)** mà không cần chờ collection tracking phức tạp.

---

## 3. Proposed Architecture

Kiến trúc chuẩn theo định hướng **React → Spring Boot → FastAPI → MongoDB / Gemini API**:

```mermaid
flowchart LR
    FE["React Frontend"] -->|"JWT / Public API"| SB["Spring Boot (Auth, Validation, Business)"]
    SB -->|"HTTP + X-Internal-Api-Key"| AI["FastAPI AI Service"]
    AI -->|"Read-only Product/Order/Cart"| DB[("MongoDB Local")]
    AI -->|"Prompt + Grounded Context"| LLM["Google Gemini API"]
```

- **Spring Boot**: Giữ toàn quyền xác thực JWT, phân quyền, kiểm tra dữ liệu đầu vào, rate-limiting và gọi sang FastAPI qua `RestClient`/`WebClient`.
- **FastAPI (`ai-service`)**: Chỉ đọc dữ liệu cần thiết từ MongoDB (tuyệt đối **không** ghi/sửa `orders`, `carts`, `inventory`), xử lý embedding, retrieval, ranking và gọi Gemini API.

---

## 4. Technology Evaluation

| Hạng mục | Lựa chọn đề xuất | Ưu điểm | Nhược điểm / Lưu ý |
|---|---|---|---|
| **LLM** | **Google Gemini (`gemini-2.5-flash`)** | Tốc độ nhanh, hỗ trợ tiếng Việt xuất sắc, có Free Tier trên Google AI Studio. | Cần quản lý rate limit (RPM/TPM) và fallback khi API timeout. |
| **Embedding Model** | **Gemini `text-embedding-004`** (hoặc `gemini-embedding-001`) | Hỗ trợ đa ngôn ngữ (gồm tiếng Việt), không tốn RAM/GPU local để chạy model nặng. | Phụ thuộc mạng khi tạo embedding (nhưng số lượng sản phẩm ~30–500 thì cache 1 lần rất nhẹ). |
| **RAG Architecture** | **Intent Extraction + MongoDB Filter + Grounded Prompting** | Kết hợp lọc cứng (giá, danh mục, còn hàng) với ngữ nghĩa; chống AI bịa giá/tồn kho. | Cần chuẩn hóa prompt rõ ràng để trả về JSON/ID sản phẩm chính xác. |
| **Hybrid Search** | **MongoDB Text/Regex Filter + Cosine Similarity (In-Memory)** | Phù hợp quy mô đồ án (vài chục đến vài nghìn sản phẩm), không cần cài thêm server ngoài. | Nếu mở rộng > 50.000 sản phẩm cần chuyển sang vector DB chuyên dụng. |
| **Recommendation** | **Hybrid: Content-based (cùng nhu cầu/phụ kiện bổ trợ) + Collaborative đơn giản (Cart/Wishlist/Order)** | Giải quyết tốt bài toán cold-start cho khách chưa đăng nhập và cá nhân hóa cho user đã đăng nhập. | Cần lọc bỏ sản phẩm hết hàng hoặc đã có trong giỏ. |

---

## 5. Embedding and Vector Search Strategy

Vì dự án đang chạy **MongoDB Local** (không phải MongoDB Atlas nên **không có Atlas Vector Search `$vectorSearch`**), có 3 phương án:

1. **Phương án A — In-Memory Vector Index trong FastAPI (Khuyên dùng cho quy mô hiện tại)**:
   - Khi FastAPI khởi động (hoặc khi có sản phẩm mới/cập nhật), đọc các sản phẩm `ACTIVE` từ MongoDB, tạo embedding và cache vector (NumPy array) trong RAM (hoặc lưu cache ra file/MongoDB `product_embeddings` theo Spec v1.2.1).
   - Tìm kiếm bằng **Cosine Similarity** với `numpy` mất **< 5ms** cho < 10.000 sản phẩm.
   - **Ưu điểm:** Không cần cài thêm Docker/Qdrant/Milvus, chạy ngay với MongoDB local.
2. **Phương án B — Vector DB ngoài (Qdrant / ChromaDB)**:
   - Tốt cho production lớn (> 50.000 sản phẩm), nhưng tăng độ phức tạp triển khai đồ án (thêm container/service đồng bộ dữ liệu).
3. **Phương án C — MongoDB Atlas Vector Search**:
   - Yêu cầu đưa dữ liệu lên cloud Atlas, không phù hợp yêu cầu chạy MongoDB local hiện tại.

**Kết luận:** Chọn **Phương án A (NumPy In-Memory Cosine Similarity + Metadata Pre-filtering từ MongoDB local)**.

---

## 6. API Communication Design

Spring Boot giao tiếp với FastAPI qua HTTP nội bộ (port `8000`):

- **Header bắt buộc**: `X-Internal-Api-Key: <shared-secret>`
- **Timeout**: `connectTimeout = 3s`, `readTimeout = 20s` (cho LLM), `retry = 1` cho các request idempotent (`search`, `recommend`), không retry cho `chat` để tránh gọi LLM 2 lần.
- **Endpoints chính**:
  1. `POST /internal/ai/advisor/chat`
     - Request: `{ userId?, sessionId?, message, history[] }`
     - Response: `{ reply, suggestedProducts: [{ id, slug, name, salePrice, thumbnailUrl }], intent }`
  2. `POST /internal/ai/search`
     - Request: `{ query, limit }`
     - Response: `{ parsedFilters, products: [...] }`
  3. `POST /internal/ai/recommendations`
     - Request: `{ userId?, cartProductIds[], wishlistProductIds[], limit }`
     - Response: `{ products: [...], reason }`

---

## 7. Security and Error Handling

- **Internal Auth**: FastAPI kiểm tra `X-Internal-Api-Key` qua FastAPI `Depends(...)`; từ chối `401 Unauthorized` nếu sai hoặc thiếu.
- **Read-Only Guard**: FastAPI chỉ dùng quyền đọc trên các collection nghiệp vụ; mọi thao tác giỏ hàng/đơn hàng đều do Spring Boot thực hiện.
- **Graceful Degradation (Fallback)**:
  - Nếu Gemini API lỗi/timeout/hết quota → FastAPI trả về kết quả fallback dựa trên từ khóa/lọc MongoDB kèm thông báo thân thiện, không làm sập trang web.
  - Nếu FastAPI ngừng hoạt động → Spring Boot bắt exception và trả về kết quả tìm kiếm/gợi ý mặc định.
- **Logging**: Log `request_id`, latency, token/error status (không log `GEMINI_API_KEY` hay thông tin nhạy cảm của user).

---

## 8. Proposed Folder Structure (`ai-service/`)

```text
ai-service/
├── main.py                     # FastAPI entrypoint, lifespan (load index)
├── requirements.txt
├── .env.example
└── app/
    ├── __init__.py
    ├── core/
    │   ├── config.py           # Settings (MONGODB_URI, GEMINI_API_KEY, INTERNAL_API_KEY)
    │   ├── database.py         # Motor / PyMongo async/sync client
    │   └── security.py         # X-Internal-Api-Key dependency
    ├── schemas/
    │   ├── advisor.py          # ChatRequest, ChatResponse
    │   ├── search.py           # SmartSearchRequest, SmartSearchResponse
    │   └── recommendation.py   # RecommendRequest, RecommendResponse
    ├── repositories/
    │   └── product_repo.py     # Truy vấn sản phẩm ACTIVE, tồn kho từ MongoDB
    ├── llm/
    │   └── gemini_client.py    # Wrapper gọi Gemini API (chat + embedding)
    ├── embeddings/
    │   └── vector_store.py     # In-memory NumPy vector index + cosine similarity
    ├── retrieval/
    │   └── hybrid_retriever.py # Kết hợp filter cứng + semantic similarity
    ├── advisor/
    │   ├── router.py           # POST /internal/ai/advisor/chat
    │   └── service.py          # RAG pipeline tư vấn sản phẩm
    ├── search/
    │   ├── router.py           # POST /internal/ai/search
    │   └── service.py          # Hybrid & Semantic Search
    └── recommendation/
        ├── router.py           # POST /internal/ai/recommendations
        └── service.py          # Gợi ý cá nhân hóa
```

---

## 9. Implementation Roadmap

1. **Phase 1 — Foundation (`ai-service` Core)**: Cấu hình `core/config.py`, `database.py`, `security.py`, `gemini_client.py`, `product_repo.py` và `vector_store.py`.
2. **Phase 2 — AI Advisor (RAG Chatbot)**: Triển khai `/internal/ai/advisor/chat`, tích hợp Spring Boot proxy `/api/ai/chat`, và Widget Chat nổi trên React.
3. **Phase 3 — AI Smart Search**: Triển khai `/internal/ai/search` (Hybrid Search) và tích hợp vào thanh tìm kiếm Header / `ProductListPage`.
4. **Phase 4 — AI Recommendation**: Triển khai `/internal/ai/recommendations` và gắn vào mục *Có Thể Bạn Sẽ Thích* ở Trang chủ, Giỏ hàng, Yêu thích.

---

## 10. Technical Risks

| Rủi ro | Mức độ | Giải pháp giảm thiểu |
|---|---|---|
| **AI bịa thông số / giá / sản phẩm không có thật** | Cao | Chỉ đưa danh sách sản phẩm đã lọc từ MongoDB vào context và trả `suggestedProducts` trực tiếp từ DB. |
| **Gemini API chậm hoặc hết quota Free Tier** | Trung bình | Đặt timeout 20s, cache embedding trong RAM, và có fallback trả sản phẩm theo keyword/filter. |
| **Dữ liệu sản phẩm thay đổi nhưng vector chưa cập nhật** | Trung bình | Có endpoint `POST /internal/ai/reindex` để Spring Boot gọi đồng bộ lại khi Admin thêm/sửa/ẩn sản phẩm. |
| **Lộ API Key** | Cao | Lưu `GEMINI_API_KEY` và `INTERNAL_API_KEY` trong `.env` (đã gitignore), không commit lên Git. |

---

## 11. Clarifications & Architecture Refinements (Pre-Implementation)

Cập nhật làm rõ 5 điểm kỹ thuật quan trọng trước khi bắt tay vào triển khai Phase 1:

### 11.1. Tách biệt cấu hình LLM và Embedding Model
- **LLM** (hiểu câu hỏi, phân tích nhu cầu, sinh câu trả lời) và **Embedding Model** (vector hóa văn bản để tìm kiếm tương đồng) là 2 thành phần **độc lập**.
- Toàn bộ tên model và provider được cấu hình qua biến môi trường (`LLM_PROVIDER`, `LLM_MODEL`, `EMBEDDING_PROVIDER`, `EMBEDDING_MODEL`), **không hardcode tên model trong code**, giúp dễ dàng thay đổi embedding model (ví dụ chuyển sang `sentence-transformers` local hoặc model khác) mà không ảnh hưởng toàn hệ thống.
- Tên model và trạng thái hỗ trợ của Gemini sẽ được kiểm tra theo tài liệu chính thức tại thời điểm triển khai.

### 11.2. Cơ chế đồng bộ In-Memory Vector Search
- **MongoDB** là nguồn dữ liệu gốc (`source of truth`). Embedding được lưu kèm **hash/phiên bản nội dung tìm kiếm** (`contentHash`) của sản phẩm.
- **Khởi động FastAPI**: Nạp sẵn vector từ MongoDB vào RAM (`NumPy`), **không** gọi API tạo lại toàn bộ embedding mỗi lần restart và **không** tạo lại embedding mỗi lần người dùng tìm kiếm.
- **Khi Admin thêm/sửa/ẩn sản phẩm**:
  - Thêm mới hoặc sửa thông số ảnh hưởng đến tìm kiếm (tên, mô tả, cấu hình, danh mục, hãng) → `contentHash` thay đổi → mới gọi tạo embedding và cập nhật vector.
  - Sản phẩm chuyển sang `DRAFT`/`ARCHIVED` → bước truy vấn luôn **lọc lại trạng thái `ACTIVE` và tồn kho hiện tại** nên sản phẩm ẩn bị loại khỏi kết quả ngay lập tức.

### 11.3. Hybrid Recommendation & Phân tầng tín hiệu hành vi
Phân biệt rõ ý nghĩa các tín hiệu hành vi:
- **Xem sản phẩm**: quan tâm ban đầu.
- **Thêm vào Wishlist**: quan tâm tương đối cao.
- **Thêm vào Cart**: có ý định mua.
- **Mua hàng (Order)**: tín hiệu sở thích mạnh.
- **Đánh giá (Review)**: phản ánh trải nghiệm thực tế.

Phiên bản đầu áp dụng **Hybrid Recommendation** (chưa cần ML phức tạp) gồm:
1. **Content-based**: sản phẩm tương đồng về cấu hình / mục đích sử dụng.
2. **Complementary**: sản phẩm bổ trợ (VD: Laptop → Chuột, Bàn phím, Màn hình).
3. **Behavioral**: tổng hợp từ lịch sử xem, Wishlist, Cart, Order (khi có dữ liệu).
4. **Cold-start**: gợi ý sản phẩm phổ biến hoặc cùng danh mục đang xem.

### 11.4. Giới hạn ngữ cảnh gửi cho Gemini (Context Budgeting)
- **Không** gửi toàn bộ catalog sản phẩm vào prompt.
- Chỉ lọc trước tối đa **10–20 sản phẩm ứng viên** phù hợp nhất từ bước Retrieval rồi mới đưa vào prompt cho Gemini.
- **Giới hạn lịch sử chat** (sliding window, tối đa **6–10 tin nhắn gần nhất**) để kiểm soát độ dài prompt, độ trễ và chi phí token.

### 11.5. Bảo mật & Kiểm soát quyền truy cập AI
- Các thông tin `userId`, `cartProductIds`, `wishlistProductIds` phải do **Spring Boot trích xuất trực tiếp từ phiên đăng nhập JWT đã xác thực** (`SecurityContextHolder`), **tuyệt đối không tin `userId` do Frontend gửi lên**.
- Ngăn chặn hoàn toàn việc user truyền ID của người khác để đọc lịch sử mua hàng hoặc recommendation cá nhân.
- **Chính sách truy cập**: Người dùng **chưa đăng nhập** sẽ **không** sử dụng được các chức năng AI này (Spring Boot yêu cầu JWT hợp lệ và trả `401 Unauthorized` nếu chưa xác thực).

