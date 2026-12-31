from contextlib import AsyncExitStack, asynccontextmanager
import logging
import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from src.api.routes import router as api_router
from src.harness.mcp_server import BearerGate, create_mcp
from src.harness.service import harness_service
from src.pipeline import rag_service
from src.moderation.bootstrap import close_moderation, initialize_moderation
from src.moderation.router import router as moderation_router

log = logging.getLogger(__name__)
mcp_token = os.getenv("MCP_ACCESS_TOKEN", "").strip()
mcp_server = create_mcp(harness_service) if mcp_token else None


@asynccontextmanager
async def lifespan(app: FastAPI):
    harness_service.initialize()
    try:
        rag_service.initialize()
    except Exception as error:
        # Trợ lý có công cụ không cần Qdrant hay embedding, nên vẫn phục vụ được khi RAG chưa sẵn sàng.
        if not harness_service.ready:
            raise
        log.warning("rag status=off reason=%s", type(error).__name__)
    try:
        await initialize_moderation(app)
        try:
            async with AsyncExitStack() as stack:
                if mcp_server:
                    await stack.enter_async_context(mcp_server.session_manager.run())
                yield
        finally:
            await close_moderation(app)
    finally:
        rag_service.close()
        harness_service.close()

app = FastAPI(
    title="Real Estate RAG API",
    version="1.0.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        origin.strip() for origin in os.getenv(
            "CHAT_CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173"
        ).split(",") if origin.strip()
    ],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router)
app.include_router(moderation_router)
if mcp_server:
    app.mount("/mcp", BearerGate(mcp_server.streamable_http_app(), mcp_token))


@app.get("/healthz")
def health():
    return {"status": "ok"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)







