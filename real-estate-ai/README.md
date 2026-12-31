# Chatbot AI - Real Estate RAG

API FastAPI trả lời câu hỏi bất động sản bằng Gemini, tìm kiếm Qdrant và dữ liệu
chuẩn từ backend. Worker RabbitMQ cập nhật chỉ mục; PostgreSQL lưu trạng thái và
hỗ trợ tìm kiếm lexical. Thư mục dịch vụ trong monorepo là `real-estate-ai/`.

```text
real-estate-ai/
├── README.md
├── requirements.txt
├── .env.example
├── .env                     # Bí mật cục bộ, được Git bỏ qua
├── .gitignore
├── config.yaml              # Giá trị mặc định không chứa bí mật
├── main.py                  # Entry point FastAPI
├── src/
│   ├── config.py
│   ├── pipeline.py          # Điều phối luồng RAG
│   ├── ingestion/
│   │   ├── loader.py        # Nạp dữ liệu backend
│   │   ├── worker.py
│   │   ├── broker.py
│   │   └── messaging.py
│   ├── chunking/
│   │   └── chunker.py
│   ├── embeddings/
│   │   ├── embedder.py
│   │   └── embedding_contract.py
│   ├── vectordb/
│   │   ├── vector_store.py
│   │   └── index_state.py
│   ├── retrieval/
│   │   ├── retriever.py
│   │   ├── reranker.py
│   │   ├── ranking.py
│   │   ├── context.py
│   │   ├── conversation.py
│   │   ├── criteria.py
│   │   └── filters.py
│   ├── prompts/
│   │   └── prompt_templates.py
│   ├── llm/
│   │   └── llm_client.py
│   ├── api/
│   │   ├── routes.py
│   │   └── schemas.py
│   ├── utils/
│   │   ├── helpers.py
│   │   └── output.py
│   ├── harness/
│   │   ├── agent.py
│   │   ├── service.py
│   │   ├── mcp_server.py
│   │   ├── catalog.py
│   │   ├── tools.py
│   │   └── planner.py
│   └── cli/
│       ├── dev.py
│       └── setup_check.py
├── tests/
│   ├── test_app.py
│   └── test_harness.py
├── deploy/
├── docs/
├── models/
├── papers/
├── Dockerfile
├── compose.yaml
└── compose.postgres.yaml
```

Mỗi package trong `src/` có `__init__.py`. Nguồn dữ liệu hiện tại là backend;
`loader.py` giữ tích hợp này, chưa bổ sung bộ đọc PDF/CSV/web.

Chạy từ thư mục `real-estate-ai/`:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
Copy-Item .env.example .env  # Chỉ khi chưa có .env
# Điền cấu hình dịch vụ và credential trong .env trước khi chạy API/worker.
python -m uvicorn main:app --reload --port 8000
```

API và CLI nạp `.env`. Biến môi trường được ưu tiên hơn `.env`, rồi đến
`config.yaml`, cuối cùng là mặc định trong mã. API key, token và DSN có mật khẩu
đặt trong `.env`. `config.yaml` dùng tên biến môi trường cho mặc định không bí mật.
Giữ chunk size 450 và overlap 50 để tương thích chỉ mục cũ. Đổi các thông số này
cần tạo collection và trạng thái chỉ mục riêng theo embedding contract.
Log hiện ghi ra console.

```powershell
python -m src.ingestion.worker
python -m src.ingestion.broker check
python -m src.cli.dev --help
python -m pytest --disable-plugin-autoload tests -q
docker compose --profile app up --build
```

Lệnh cũ `python -m rag.worker` chuyển thành `python -m src.ingestion.worker`;
`rag.broker` chuyển thành `src.ingestion.broker`; `rag.dev` chuyển thành
`src.cli.dev`. Cần cập nhật các lệnh này trong cấu hình triển khai bên ngoài repo
nếu đang sử dụng. Entry point `main:app` và các URL API giữ nguyên.

Kiểm thử trong `tests/` chạy offline, mock phần khởi tạo dịch vụ. Xem
[thiết lập chatbot](docs/SETUP_CHATBOT.md) và
[thiết lập toàn bộ stack](docs/SETUP_FULL_STACK.md) để cấu hình và kiểm tra tích hợp thật.

## Trợ lý có công cụ (harness)

Trợ lý nằm trong `src/harness/`, khởi tạo một lần qua `harness_service` trong `main.py`. Khi bật, endpoint `/api/chat-rag/v2/stream` dùng trợ lý cho client gửi `client_capabilities` có `tool_events_v1`; client cũ vẫn đi luồng RAG. Mỗi lượt tối đa 6 bước, mỗi công cụ chạy tối đa 20 giây.

### Công cụ

| Tên | Việc |
|---|---|
| `search_properties` | Tìm tin đang hiển thị theo giao dịch, loại nhà, quận, giá, phòng ngủ, diện tích, hướng, từ khóa; xếp hạng và lấy tối đa 10 tin. |
| `get_property_detail` | Đọc đủ thông tin và mô tả của một tin theo mã tin. |
| `compare_properties` | Đặt 2 đến 4 tin cạnh nhau, có giá mỗi m². |
| `check_price` | So giá mỗi m² của một tin với các tin cùng loại trong quận, hoặc toàn thành phố nếu quận ít tin. |
| `estimate_loan` | Tính số tiền vay và trả góp hằng tháng khi mua nhà. |
| `estimate_move_in` | Tính tiền cọc và tiền trả trước khi thuê nhà. |
| `propose_save_property` | Soạn việc lưu tin nhưng chưa thực hiện. |
| `propose_viewing` | Soạn lịch xem nhà nhưng chưa thực hiện; cần mã tin, ngày, giờ trong tương lai và tối đa 90 ngày. |
| `propose_listing_draft` | Soạn bản nháp để điền sẵn form đăng tin nhưng chưa gửi duyệt. |

Ba công cụ `propose_*` có `writes=True`. Chúng chỉ trả đề nghị `confirmation_required` với trạng thái "Đã soạn, CHƯA thực hiện". Người dùng phải bấm Đồng ý trên màn hình thì thao tác mới được gửi. Với `propose_listing_draft`, người dùng vẫn sửa được mọi ô và tin chỉ gửi duyệt khi tự bấm đăng.

Số liệu do mã Python tính từ dữ liệu trên tin. Mô hình chỉ chọn công cụ và diễn đạt. Thẻ tin trả về lấy từ kết quả công cụ, không lấy từ chữ của mô hình.

### Chế độ chạy bằng luật

Khi thiếu khóa Gemini, hoặc `GEMINI_LLM_MODEL` rỗng hay còn là placeholder, `create_llm` báo lỗi. Service ghi log `model=off` và chạy với `llm=None`. Trợ lý dùng `src/harness/planner.py` để hiểu câu bằng quy tắc: chào, so sánh, đặt lịch xem, lưu tin, tính trả góp, tính tiền dọn vào, so giá, đọc chi tiết và tìm tin. Cùng luồng dự phòng này chạy khi mô hình lỗi trước khi nói gì.

Bật harness mà thiếu `PROPERTY_API_TOKEN` thì `initialize()` báo lỗi `Missing PROPERTY_API_TOKEN`. Trợ lý chỉ cần API nguồn và mô hình, không cần Qdrant hay embedding.

### Biến môi trường

| Biến | Ý nghĩa |
|---|---|
| `AGENT_HARNESS_ENABLED` | Bật hoặc tắt trợ lý có công cụ. `config.yaml` mặc định `false`; `.env.example` đặt `true`. Đặt `false` để quay về luồng RAG cũ. |
| `PROPERTY_API_URL` | Địa chỉ API nguồn nội bộ của backend; `.env.example` dùng `http://127.0.0.1:8080/api/internal/ai`. |
| `PROPERTY_API_TOKEN` | Bắt buộc khi bật harness; dùng chung với backend và chỉ đặt trong `.env`. |
| `PROPERTY_API_TIMEOUT_SECONDS` | Thời gian chờ API nguồn, mặc định 10 giây. |
| `AGENT_CATALOG_TTL_SECONDS` | Thời gian giữ bản chụp tin trong bộ nhớ, mặc định 60 giây. |
| `LLM_PROVIDER` | Mặc định `gemini`. |
| `GOOGLE_API_KEY` / `GOOGLE_LLM_API_KEY` | Khóa gọi Gemini; thiếu khóa thì chạy bằng luật. |
| `GEMINI_LLM_MODEL` | Mã mô hình Gemini đã kiểm chứng. |
| `LLM_MAX_OUTPUT_TOKENS` | Giới hạn đầu ra, mặc định 2048. |
| `MCP_ACCESS_TOKEN` | Bật máy chủ MCP qua mạng tại `/mcp`; để trống là tắt. |
| `MCP_ALLOWED_HOSTS` | Danh sách host được phép cho MCP, mặc định `localhost:*,127.0.0.1:*`. |

### Kiểm thử harness

Chạy từ thư mục `real-estate-ai/` sau khi cài `requirements.txt`:

```powershell
python -m pytest --disable-plugin-autoload tests/test_harness.py -q
python -m pytest --disable-plugin-autoload tests -q
```

`tests/test_harness.py` dùng nguồn dữ liệu giả và mô hình giả, không gọi mạng. Test kiểm tra bộ lọc và tin đã ẩn, cách tính số, so giá, lịch xem, vòng lặp công cụ, chế độ chạy bằng luật, endpoint SSE và MCP chặn bằng token.

## MCP

`src/harness/mcp_server.py` dựng máy chủ FastMCP tên `nha-that`, chỉ đăng ký các công cụ đọc (`writes=False`). Ba công cụ `propose_*` không có ở MCP vì chỉ người dùng đang ngồi trước màn hình mới bấm Đồng ý được. Tham số công cụ nhận phẳng theo schema, ví dụ `district`, không bọc trong `args`.

- Chạy tại chỗ qua stdio cho máy lập trình viên: `python -m src.harness.mcp_server`. Lệnh nạp `.env`, đặt `AGENT_HARNESS_ENABLED=true` và khởi tạo dịch vụ trước khi chạy.
- Chạy qua mạng cùng FastAPI: đặt `MCP_ACCESS_TOKEN` khác rỗng. `main.py` gắn máy chủ tại `/mcp`, tức `http://<máy chủ>:8000/mcp`. Client gửi header `Authorization: Bearer <token>`.
- Thiếu token hoặc sai token thì `BearerGate` trả mã `401`, kèm `WWW-Authenticate: Bearer` và JSON `{"detail":"Unauthorized"}`. Để trống `MCP_ACCESS_TOKEN` thì không gắn `/mcp`.
- `MCP_ALLOWED_HOSTS` mặc định chỉ cho `localhost:*` và `127.0.0.1:*`.
