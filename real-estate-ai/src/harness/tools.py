"""Công cụ của trợ lý. Mọi con số do mã tính từ dữ liệu trên tin; mô hình chỉ chọn công cụ và diễn đạt."""

from dataclasses import dataclass, field
from datetime import datetime, timedelta, timezone
from decimal import Decimal
from typing import Literal
from uuid import uuid4

from pydantic import BaseModel, Field

from src.harness.catalog import PropertyCatalog, median, plain
from src.retrieval.criteria import SearchCriteria, district as district_key, normalize

VIETNAM = timezone(timedelta(hours=7))
STOP = set("toi can tim mua ban thue cho nha o tai duoi tren tu den gia khoang voi co va hoac mot cac nhung ty trieu quan phuong phong ngu can ho muon giup".split())


@dataclass
class ToolResult:
    data: dict | list
    summary: str
    artifact: dict | None = None
    cards: list = field(default_factory=list)
    proposal: dict | None = None


class ToolError(ValueError):
    """Lỗi nói được cho người dùng, ví dụ tin đã ẩn. Mô hình đọc câu này để trả lời tiếp."""


class Args(BaseModel):
    model_config = {"extra": "ignore"}


class SearchArgs(Args):
    transaction: Literal["sale", "rent"] | None = Field(None, description="sale là mua bán, rent là thuê")
    category: str | None = Field(None, max_length=60, description="Loại nhà, ví dụ: Căn hộ, Nhà riêng, Biệt thự, Đất nền, Văn phòng")
    district: str | None = Field(None, max_length=60, description="Quận hoặc huyện, ví dụ: Quận 7, Bình Thạnh")
    min_price_vnd: int | None = Field(None, ge=0, description="Giá thấp nhất, đơn vị đồng. Với tin thuê là giá mỗi tháng")
    max_price_vnd: int | None = Field(None, ge=0, description="Giá cao nhất, đơn vị đồng. Với tin thuê là giá mỗi tháng")
    bedrooms: int | None = Field(None, ge=0, le=20)
    min_area_m2: float | None = Field(None, ge=0)
    max_area_m2: float | None = Field(None, ge=0)
    direction: str | None = Field(None, max_length=30)
    keywords: str | None = Field(None, max_length=200, description="Ý thích khác để xếp hạng, ví dụ: gần trường học, yên tĩnh, ban công")
    sort: Literal["best", "price_asc", "price_desc", "per_m2_asc", "area_desc"] = "best"
    limit: int = Field(5, ge=1, le=10)


class PropertyArgs(Args):
    property_id: int = Field(ge=1, le=2_147_483_647, description="Mã tin")


class CompareArgs(Args):
    property_ids: list[int] = Field(min_length=2, max_length=4, description="Hai đến bốn mã tin")


class LoanArgs(Args):
    property_id: int | None = Field(None, ge=1, le=2_147_483_647, description="Mã tin, để lấy giá trên tin")
    price_vnd: int | None = Field(None, gt=0, description="Giá nhà nếu không có mã tin")
    loan_vnd: int | None = Field(None, gt=0, description="Số tiền vay khi người dùng nói thẳng muốn vay bao nhiêu")
    down_payment_percent: float = Field(30, ge=0, lt=100)
    years: int = Field(20, ge=1, le=35)
    yearly_rate_percent: float | None = Field(None, ge=0, le=40, description="Chỉ điền khi người dùng tự nói lãi suất")


class MoveInArgs(Args):
    property_id: int | None = Field(None, ge=1, le=2_147_483_647)
    monthly_rent_vnd: int | None = Field(None, gt=0, description="Tiền thuê mỗi tháng nếu không có mã tin")
    deposit_months: int = Field(1, ge=0, le=12)
    advance_months: int = Field(1, ge=0, le=12)


class ViewingArgs(PropertyArgs):
    date: str = Field(pattern=r"^\d{4}-\d{2}-\d{2}$", description="Ngày xem theo giờ Việt Nam, YYYY-MM-DD")
    time: str = Field(pattern=r"^([01]\d|2[0-3]):[0-5]\d$", description="Giờ xem, HH:mm")
    note: str = Field("", max_length=500)


class DraftArgs(Args):
    transaction: Literal["sale", "rent"]
    category: str = Field(max_length=60, description="Đúng tên loại nhà trong danh mục")
    title: str = Field(min_length=10, max_length=120, description="Tiêu đề trung thực, không viết hoa toàn bộ, không dùng từ giật gân")
    description: str = Field(min_length=20, max_length=2000, description="Chỉ viết điều người dùng đã nói, không thêm tiện ích hay lời hứa")
    price_vnd: int | None = Field(None, gt=0)
    area_m2: float | None = Field(None, gt=0)
    address: str | None = Field(None, max_length=200)
    bedrooms: int | None = Field(None, ge=0, le=50)
    bathrooms: int | None = Field(None, ge=0, le=50)
    floors: int | None = Field(None, ge=0, le=100)
    direction: str | None = Field(None, max_length=30)
    legal: str | None = Field(None, max_length=100)


def decimal_text(value, digits=2):
    text = f"{value:,.{digits}f}".rstrip("0").rstrip(".") if digits else f"{value:,.0f}"
    return text.replace(",", "_").replace(".", ",").replace("_", ".")


def money(value):
    if value is None:
        return "Chưa ghi giá"
    value = Decimal(value)
    if value >= 1_000_000_000:
        return f"{decimal_text(value / 1_000_000_000)} tỷ"
    if value >= 1_000_000:
        return f"{decimal_text(value / 1_000_000, 1)} triệu"
    return f"{decimal_text(value, 0)} đ"


def price_text(item):
    return money(item.price) + ("/tháng" if item.kind == "rent" and item.price else "")


def brief(item):
    return {"id": item.id, "title": item.title, "gia": price_text(item), "gia_vnd": plain(item.price), "gia_moi_m2": money(item.per_m2) if item.per_m2 else None,
            "dien_tich_m2": plain(item.area), "phong_ngu": item.bedrooms, "hinh_thuc": item.kind, "loai": item.category, "quan": item.district, "phap_ly": item.legal or None}


class Toolbox:
    def __init__(self, catalog: PropertyCatalog, now=lambda: datetime.now(VIETNAM)):
        self.catalog = catalog
        self.now = now

    def _listing(self, pid):
        item = self.catalog.get(pid)
        if not item:
            raise ToolError(f"Tin {pid} không còn hiển thị hoặc không tồn tại.")
        return item

    def search_properties(self, args: SearchArgs):
        if args.min_price_vnd and args.max_price_vnd and args.min_price_vnd > args.max_price_vnd:
            raise ToolError("Giá thấp nhất đang lớn hơn giá cao nhất.")
        optional = lambda value: None if value is None else Decimal(str(value))  # noqa: E731
        criteria = SearchCriteria(
            transaction=args.transaction, min_price=optional(args.min_price_vnd), max_price=optional(args.max_price_vnd),
            district=district_key(normalize(args.district)) if args.district else None, bedrooms=args.bedrooms,
            min_area=optional(args.min_area_m2), max_area=optional(args.max_area_m2))
        category, direction = normalize(args.category or ""), normalize(args.direction or "")
        found = [item for item in self.catalog.all() if criteria.matches(item.metadata)
                 and (not category or category in normalize(item.category) or normalize(item.category) in category)
                 and (not direction or direction == normalize(item.direction))]
        words = {word for word in normalize(args.keywords or "").split() if len(word) > 1 and word not in STOP}
        text = {item.id: normalize(f"{item.title} {item.description} {item.address}") for item in found} if words else {}
        hits = {pid: sum(word in body for word in words) for pid, body in text.items()}
        highest = Decimal("Infinity")
        order = {
            "best": lambda item: (-hits.get(item.id, 0), -item.id), "price_asc": lambda item: item.price or highest,
            "price_desc": lambda item: -(item.price or 0), "per_m2_asc": lambda item: item.per_m2 or highest, "area_desc": lambda item: -(item.area or 0),
        }
        shown = sorted(found, key=order[args.sort])[:args.limit]
        return ToolResult(
            {"tong_so_tin_khop": len(found), "tin": [brief(item) for item in shown]},
            f"Thấy {len(found)} tin khớp" if found else "Không có tin nào khớp hết", cards=[item.card() for item in shown])

    def get_property_detail(self, args: PropertyArgs):
        item = self._listing(args.property_id)
        data = brief(item) | {"dia_chi": item.address, "phong_tam": item.bathrooms, "so_tang": item.floors, "huong": item.direction or None, "mo_ta": item.description[:3000]}
        missing = [name for name, value in (("giá", item.price), ("diện tích", item.area), ("pháp lý", item.legal), ("hướng", item.direction), ("mô tả", item.description)) if not value]
        data["tin_chua_ghi"] = missing
        return ToolResult(data, f"Đã đọc tin {item.id}" + (f", còn thiếu {', '.join(missing)}" if missing else ""), cards=[item.card()])

    def compare_properties(self, args: CompareArgs):
        items = self.catalog.get_many(list(dict.fromkeys(args.property_ids)))
        if len(items) < 2:
            raise ToolError("Cần ít nhất hai tin còn hiển thị để so sánh.")
        blank = "Không ghi"
        rows = [
            ("Giá", [price_text(item) for item in items]), ("Mỗi m²", [money(item.per_m2) if item.per_m2 else "Chưa tính được" for item in items]),
            ("Diện tích", [f"{decimal_text(item.area, 1)} m²" if item.area else blank for item in items]),
            ("Phòng ngủ", [str(item.bedrooms) if item.bedrooms else blank for item in items]), ("Phòng tắm", [str(item.bathrooms) if item.bathrooms else blank for item in items]),
            ("Hướng", [item.direction or blank for item in items]), ("Pháp lý", [item.legal or blank for item in items]), ("Khu vực", [item.district or blank for item in items]),
        ]
        artifact = {"type": "comparison", "items": [{"property_id": str(item.id), "title": item.title} for item in items], "rows": [{"label": label, "values": values} for label, values in rows]}
        note = "Các tin khác hình thức (bán và thuê), không so giá trực tiếp được." if len({item.kind for item in items}) > 1 else None
        return ToolResult({"tin": [brief(item) for item in items], "luu_y": note}, f"Đã đặt {len(items)} tin cạnh nhau", artifact, [item.card() for item in items])

    def check_price(self, args: PropertyArgs):
        item = self._listing(args.property_id)
        if not item.per_m2:
            raise ToolError("Tin này chưa ghi đủ giá và diện tích nên chưa so được.")
        peers, area = self.catalog.peers(item)
        if len(peers) < 3:
            return ToolResult({"tin": brief(item), "so_tin_so_sanh": len(peers), "ket_luan": "Chưa đủ tin cùng loại để so."},
                              f"Mới có {len(peers)} tin cùng loại, chưa đủ để so", cards=[item.card()])
        middle = median([peer.per_m2 for peer in peers])
        gap = round((item.per_m2 / middle - 1) * 100)
        verdict = f"{'cao' if gap > 0 else 'thấp'} hơn mức giữa {abs(gap)}%" if gap else "ngang mức giữa"
        artifact = {"type": "breakdown", "title": "Giá so với tin cùng loại", "total": f"{verdict[0].upper()}{verdict[1:]}", "rows": [
            {"label": "Tin này, mỗi m²", "value": money(item.per_m2)}, {"label": f"Mức giữa của {len(peers)} tin", "value": money(middle)},
            {"label": "Thấp nhất", "value": money(min(peer.per_m2 for peer in peers))}, {"label": "Cao nhất", "value": money(max(peer.per_m2 for peer in peers))}],
            "note": f"So giá đang rao của {item.category.lower()} {'cho thuê' if item.kind == 'rent' else 'bán'}, phạm vi {area}. Đây không phải giá giao dịch hay định giá."}
        return ToolResult({"tin": brief(item), "so_tin_so_sanh": len(peers), "pham_vi": area, "chenh_lech_phan_tram": gap}, f"Giá {verdict} của {len(peers)} tin, {area}", artifact, [item.card()])

    def estimate_loan(self, args: LoanArgs):
        item = self._listing(args.property_id) if args.property_id else None
        if item and item.kind == "rent":
            raise ToolError("Đây là tin cho thuê, không cần tính vay mua.")
        price = Decimal(args.price_vnd) if args.price_vnd else item.price if item else None
        if not price and not args.loan_vnd:
            raise ToolError("Cần giá nhà hoặc số tiền vay để tính")
        if args.loan_vnd and price and args.loan_vnd > price:
            raise ToolError("Số tiền vay đang lớn hơn giá nhà")
        down = price - args.loan_vnd if price and args.loan_vnd else price * Decimal(str(args.down_payment_percent)) / 100 if price else None
        loan, months = Decimal(args.loan_vnd) if args.loan_vnd else price - down, args.years * 12

        def monthly(rate):
            step = Decimal(str(rate)) / 1200
            return loan / months if not step else loan * step / (1 - (1 + step) ** -months)

        rates = [args.yearly_rate_percent] if args.yearly_rate_percent is not None else [8, 10, 12]
        payments = {rate: monthly(rate) for rate in rates}
        rows = [{"label": "Giá nhà", "value": money(price)}, {"label": f"Trả trước {decimal_text(down / price * 100, 1)}%", "value": money(down)}] if price else []
        rows += [{"label": "Số tiền vay", "value": money(loan)}, {"label": "Thời hạn", "value": f"{args.years} năm"}]
        if len(rates) > 1:
            rows += [{"label": f"Nếu lãi {rate}%/năm", "value": f"{money(value)}/tháng"} for rate, value in payments.items()]
            total, note = f"{money(payments[8])} đến {money(payments[12])}/tháng", "Ba mức lãi chỉ để hình dung, không phải lãi suất của ngân hàng nào. Hỏi ngân hàng để có số đúng."
        else:
            total, note = f"{money(payments[rates[0]])}/tháng", f"Tính theo lãi {decimal_text(rates[0], 2)}%/năm bạn đưa, giữ nguyên suốt kỳ vay."
        return ToolResult({"can_vay": money(loan), "moi_thang": {f"{rate}%": money(value) for rate, value in payments.items()}, "luu_y": note},
                          f"Mỗi tháng khoảng {total.removesuffix('/tháng')}", {"type": "breakdown", "title": "Ước tính trả góp", "total": total, "rows": rows, "note": note}, [item.card()] if item else [])

    def estimate_move_in(self, args: MoveInArgs):
        item = self._listing(args.property_id) if args.property_id else None
        if item and item.kind != "rent":
            raise ToolError("Đây là tin bán, không có tiền thuê hằng tháng.")
        rent = Decimal(args.monthly_rent_vnd) if args.monthly_rent_vnd else item.price if item else None
        if not rent:
            raise ToolError("Cần tiền thuê mỗi tháng để tính.")
        total = rent * (args.deposit_months + args.advance_months)
        rows = [{"label": f"Đặt cọc {args.deposit_months} tháng", "value": money(rent * args.deposit_months)}, {"label": f"Trả trước {args.advance_months} tháng", "value": money(rent * args.advance_months)}]
        note = "Số tháng cọc do chủ nhà quyết định, chưa gồm phí quản lý, điện, nước. Xem nhà và ký hợp đồng rồi mới chuyển tiền."
        return ToolResult({"tong": money(total), "coc_thang": args.deposit_months, "tra_truoc_thang": args.advance_months}, f"Cần sẵn khoảng {money(total)}",
                          {"type": "breakdown", "title": "Tiền cần khi dọn vào", "total": money(total), "rows": rows, "note": note}, [item.card()] if item else [])

    @staticmethod
    def _proposal(action, title, fields, payload, notice):
        return {"confirmation_id": f"cfm_{uuid4().hex}", "action": action, "title": title, "fields": [{"label": label, "value": value} for label, value in fields], "payload": payload, "notice": notice}

    WAITING = {"trang_thai": "Đã soạn, CHƯA thực hiện. Người dùng phải bấm Đồng ý trên màn hình. Không được nói là đã xong."}

    def propose_save_property(self, args: PropertyArgs):
        item = self._listing(args.property_id)
        return ToolResult(self.WAITING, "Chờ bạn đồng ý lưu tin", cards=[item.card()], proposal=self._proposal(
            "save_property", "Lưu tin", [("Tin", item.title), ("Giá", price_text(item))], {"property_id": item.id}, None))

    def propose_viewing(self, args: ViewingArgs):
        item = self._listing(args.property_id)
        try:
            at = datetime.fromisoformat(f"{args.date}T{args.time}").replace(tzinfo=VIETNAM)
        except ValueError:
            raise ToolError("Ngày giờ không hợp lệ. Hãy hỏi lại người dùng.") from None
        if at <= self.now():
            raise ToolError("Giờ hẹn đã qua. Hãy hỏi người dùng giờ khác.")
        if at > self.now() + timedelta(days=90):
            raise ToolError("Chỉ nhận lịch trong 90 ngày tới.")
        fields = [("Tin", item.title), ("Địa chỉ", item.address), ("Ngày", at.strftime("%d/%m/%Y")), ("Giờ", args.time)] + ([("Ghi chú", args.note)] if args.note else [])
        return ToolResult(self.WAITING, "Chờ bạn đồng ý đặt lịch", cards=[item.card()], proposal=self._proposal(
            "book_viewing", "Đặt lịch xem nhà", fields, {"property_id": item.id, "date": args.date, "time": args.time, "note": args.note}, "Người đăng sẽ nhận được tin nhắn kèm lịch hẹn này."))

    def propose_listing_draft(self, args: DraftArgs):
        names = {normalize(item.category): item.category for item in self.catalog.all()}
        wanted = normalize(args.category)
        category = names.get(wanted) or next((name for key, name in names.items() if key.startswith(wanted + " ")), args.category)
        payload = {"type": args.transaction, "category": category, "title": args.title, "price": args.price_vnd, "area": args.area_m2, "address": args.address, "description": args.description,
                   "bedroomCount": args.bedrooms, "bathroomCount": args.bathrooms, "floorCount": args.floors, "direction": args.direction, "legal": args.legal}
        missing = [label for label, value in (("giá", args.price_vnd), ("diện tích", args.area_m2), ("địa chỉ", args.address), ("pháp lý", args.legal)) if not value] + ["ảnh"]
        price = f"{money(args.price_vnd)}{'/tháng' if args.transaction == 'rent' and args.price_vnd else ''}"
        fields = [("Hình thức", "Cho thuê" if args.transaction == "rent" else "Bán"), ("Loại nhà", category), ("Tiêu đề", args.title), ("Giá", price),
                  ("Diện tích", f"{decimal_text(args.area_m2, 1)} m²" if args.area_m2 else "Chưa có"), ("Mô tả", args.description)]
        return ToolResult(self.WAITING | {"con_thieu": missing}, f"Còn thiếu {', '.join(missing)}", proposal=self._proposal(
            "draft_listing", "Điền sẵn form đăng tin", fields, {key: value for key, value in payload.items() if value is not None}, "Bạn vẫn sửa được mọi ô. Tin chỉ gửi duyệt khi bạn tự bấm đăng."))


@dataclass(frozen=True)
class Tool:
    name: str
    args: type[Args]
    label: str
    description: str
    writes: bool = False


TOOLS = {tool.name: tool for tool in (
    Tool("search_properties", SearchArgs, "Tìm trong tin đang mở", "Tìm tin bất động sản đang hiển thị theo điều kiện. Dùng mỗi khi người dùng muốn tìm, lọc, xếp hạng tin."),
    Tool("get_property_detail", PropertyArgs, "Đọc tin", "Đọc đủ thông tin và mô tả của một tin theo mã tin."),
    Tool("compare_properties", CompareArgs, "Đặt các tin cạnh nhau", "So sánh hai đến bốn tin, có giá mỗi mét vuông."),
    Tool("check_price", PropertyArgs, "So giá với tin cùng loại", "So giá mỗi mét vuông của một tin với các tin cùng loại trong quận, hoặc toàn thành phố nếu quận ít tin. Dùng khi người dùng hỏi giá có hợp lý, đắt hay rẻ."),
    Tool("estimate_loan", LoanArgs, "Tính tiền trả góp", "Tính số tiền vay và trả góp hằng tháng khi mua nhà."),
    Tool("estimate_move_in", MoveInArgs, "Tính tiền cần khi dọn vào", "Tính tiền cọc và tiền trả trước khi thuê nhà."),
    Tool("propose_save_property", PropertyArgs, "Chuẩn bị lưu tin", "Soạn việc lưu một tin để người dùng bấm đồng ý.", True),
    Tool("propose_viewing", ViewingArgs, "Soạn lịch xem nhà", "Soạn lịch xem nhà để người dùng bấm đồng ý. Phải biết mã tin, ngày và giờ; thiếu thì hỏi lại.", True),
    Tool("propose_listing_draft", DraftArgs, "Soạn tin đăng", "Soạn bản nháp tin đăng từ lời kể của chủ nhà để điền sẵn vào form.", True),
)}
