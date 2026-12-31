"""Bản chụp các tin đang hiển thị, đọc từ API nguồn nội bộ của Spring Boot (đã bỏ liên hệ của người đăng)."""

import re
import statistics
import time
from dataclasses import dataclass
from decimal import Decimal
from threading import Lock

from src.ingestion.loader import PropertySource
from src.retrieval.criteria import TRANSACTION, decimal_value, normalize, transaction

PAGE_SIZE = 100
MAX_PAGES = 50
LINE = re.compile(r"^(Địa chỉ|Phòng tắm|Số tầng|Hướng):[ \t]*(.*)$", re.MULTILINE)


@dataclass(frozen=True)
class Listing:
    id: int
    title: str
    kind: str  # "sale" hoặc "rent"
    type_name: str
    category: str
    price: Decimal | None
    area: Decimal | None
    bedrooms: int | None
    bathrooms: int | None
    floors: int | None
    direction: str
    legal: str
    address: str
    ward: str
    district: str
    description: str

    @property
    def per_m2(self):
        return self.price / self.area if self.price and self.area else None

    @property
    def metadata(self):
        """Cùng tên trường với chỉ mục RAG để dùng lại SearchCriteria.matches."""
        return {"type": self.type_name, "price_vnd": self.price or "", "area_m2": self.area or "", "district": self.district,
                "bedrooms": "" if self.bedrooms is None else self.bedrooms, "legal": self.legal}

    def card(self):
        return {"property_id": str(self.id), "title": self.title, "price_vnd": plain(self.price), "area_m2": plain(self.area),
                "district": self.district, "ward": self.ward, "type": self.category}


def plain(value):
    return "" if value is None else format(value.normalize(), "f")


def number(value):
    result = decimal_value(value) if value not in (None, "", "null") else None
    return result or None


def from_record(row):
    """Trả None khi tin đã ẩn, để mọi công cụ coi như không tồn tại."""
    if not row.get("public"):
        return None
    meta = row["metadata"]
    lines = dict(LINE.findall(row["text"]))
    whole = lambda value: int(value) if (value := number(value)) else None  # noqa: E731
    kind = TRANSACTION.search(normalize(meta.get("type", "")))
    return Listing(
        id=int(row["id"]), title=str(meta.get("title", "")).strip(), kind=transaction(kind[0]) if kind else "sale",
        type_name=str(meta.get("type", "")), category=str(meta.get("category", "")),
        price=number(meta.get("price_vnd")), area=number(meta.get("area_m2")), bedrooms=whole(meta.get("bedrooms")),
        bathrooms=whole(lines.get("Phòng tắm")), floors=whole(lines.get("Số tầng")), direction=lines.get("Hướng", "").strip(),
        legal=str(meta.get("legal", "")), address=lines.get("Địa chỉ", "").strip(), ward=str(meta.get("ward", "")),
        district=str(meta.get("district", "")), description=row["text"].partition("\nMô tả:")[2].strip(),
    )


class PropertyCatalog:
    """Tìm và lọc trên bản chụp; đọc chi tiết hoặc chuẩn bị thao tác thì luôn hỏi lại nguồn."""

    def __init__(self, settings, source=None, ttl=60):
        self.source = source or PropertySource(settings)
        self.ttl = ttl
        self._lock = Lock()
        self._items: list[Listing] = []
        self._loaded_at = float("-inf")

    def all(self):
        with self._lock:
            if time.monotonic() - self._loaded_at >= self.ttl:
                items, after = [], 0
                for _ in range(MAX_PAGES):
                    rows = self.source.page(after, PAGE_SIZE)
                    items += [listing for row in rows if (listing := from_record(row))]
                    if len(rows) < PAGE_SIZE:
                        break
                    after = int(rows[-1]["id"])
                self._items, self._loaded_at = items, time.monotonic()
            return self._items

    def get_many(self, ids):
        rows = self.source.get_many([str(item) for item in ids])
        found = {int(pid): from_record(row) for pid, row in rows.items()}
        return [found[int(item)] for item in ids if found.get(int(item))]

    def get(self, pid):
        found = self.get_many([pid])
        return found[0] if found else None

    def peers(self, listing, enough=3):
        """Tin cùng hình thức, cùng loại, có đủ giá và diện tích. Trong quận không đủ thì mở ra toàn thành phố."""
        similar = [item for item in self.all() if item.id != listing.id and item.per_m2 and
                   (item.kind, item.category) == (listing.kind, listing.category)]
        nearby = [item for item in similar if item.district == listing.district]
        return (nearby, listing.district) if len(nearby) >= enough else (similar, "toàn thành phố")


def median(values):
    return statistics.median(sorted(values))
