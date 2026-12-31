"""Khởi tạo trợ lý một lần cho cả dịch vụ. Tắt bằng AGENT_HARNESS_ENABLED=false để quay về luồng RAG cũ."""

import logging
import os

from src.config import Settings, load_defaults, positive
from src.harness.agent import Assistant
from src.harness.catalog import PropertyCatalog
from src.harness.tools import Toolbox
from src.llm.llm_client import create_llm

log = logging.getLogger(__name__)


def flag(name, default="false"):
    return os.getenv(name, load_defaults().get(name, default)).lower() == "true"


class HarnessService:
    def __init__(self):
        self.toolbox = None
        self.assistant = None

    @property
    def ready(self):
        return self.assistant is not None

    def initialize(self):
        if not flag("AGENT_HARNESS_ENABLED"):
            return
        defaults = load_defaults()
        env = lambda name, default="": os.getenv(name, defaults.get(name, default))  # noqa: E731
        if not env("PROPERTY_API_TOKEN"):
            raise ValueError("Missing PROPERTY_API_TOKEN")
        # Trợ lý chỉ cần API nguồn và mô hình, không cần Qdrant, nên không dùng Settings.from_env().
        settings = Settings(
            llm_provider=env("LLM_PROVIDER", "gemini"), google_api_key=env("GOOGLE_API_KEY"), google_llm_api_key=env("GOOGLE_LLM_API_KEY"),
            llm_model=env("GEMINI_LLM_MODEL"), max_output_tokens=positive("LLM_MAX_OUTPUT_TOKENS", defaults.get("LLM_MAX_OUTPUT_TOKENS", 2048)),
            property_api_url=env("PROPERTY_API_URL", Settings.property_api_url), property_api_token=env("PROPERTY_API_TOKEN"),
            source_timeout=positive("PROPERTY_API_TIMEOUT_SECONDS", 10, float))
        try:
            llm = create_llm(settings)
        except (ValueError, KeyError) as error:
            log.warning("assistant model=off reason=%s, using rules", error)
            llm = None
        self.toolbox = Toolbox(PropertyCatalog(settings, ttl=positive("AGENT_CATALOG_TTL_SECONDS", 60)))
        self.assistant = Assistant(self.toolbox, llm)
        log.info("assistant ready model=%s", settings.llm_model if llm else "rules")

    def close(self):
        self.toolbox = self.assistant = None


harness_service = HarnessService()
