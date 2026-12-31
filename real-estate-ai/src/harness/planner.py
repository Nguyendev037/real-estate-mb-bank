"""Bộ hiểu câu bằng quy tắc. Dùng khi chưa có khóa mô hình hoặc mô hình lỗi, để trợ lý vẫn tìm, so sánh và tính được."""

import json
import re
from datetime import datetime, timedelta

from src.harness.tools import VIETNAM, decimal_text, money as money_text
from src.retrieval.conversation import extract_user_queries_only, referenced_property
from src.retrieval.criteria import AREA, BEDROOMS, LEGAL, MONEY, SearchCriteria, money as money_value, normalize
from src.retrieval.filters import is_pure_greeting

CATEGORIES = {"can ho": "Căn hộ", "nha rieng": "Nhà riêng", "nha pho": "Nhà phố", "biet thu": "Biệt thự", "dat nen": "Đất nền",
              "van phong": "Văn phòng", "mat bang": "Mặt bằng", "phong tro": "Phòng trọ", "kho": "Kho"}
DISTRICTS = {"thu duc": "Thủ Đức", "binh thanh": "Bình Thạnh", "tan binh": "Tân Bình", "tan phu": "Tân Phú", "phu nhuan": "Phú Nhuận", "go vap": "Gò Vấp",
             "binh tan": "Bình Tân", "binh chanh": "Bình Chánh", "hoc mon": "Hóc Môn", "cu chi": "Củ Chi", "nha be": "Nhà Bè", "can gio": "Cần Giờ"}
DIRECTIONS = {"dong nam": "Đông Nam", "dong bac": "Đông Bắc", "tay nam": "Tây Nam", "tay bac": "Tây Bắc", "dong": "Đông", "tay": "Tây", "nam": "Nam", "bac": "Bắc"}
LEGALS = {"so hong rieng": "Sổ hồng riêng", "so hong": "Sổ hồng", "so do": "Sổ đỏ", "hop dong mua ban": "Hợp đồng mua bán"}
DRAFT = re.compile(r"\b(?:soan|viet|dang)\s+(?:giup\s+\w+\s+)?(?:mot\s+)?(?:ban nhap\s+)?(?:dang\s+)?tin\b")
DRAFT_ASK = ("Bạn cho tôi biết bán hay cho thuê, loại nhà, diện tích và giá. "
             "Ví dụ: cho thuê căn hộ 2 phòng ngủ ở Quận 7, 70 m², 15 triệu một tháng, đủ nội thất.")
# Câu người xem nhà hay hỏi, kèm từ cần tìm trong phần mô tả của tin.
TOPICS = tuple((re.compile(ask), re.compile(look)) for ask, look in (
    (r"\b(?:o to|xe hoi|dau xe|de xe|hem)\b", r"\b(?:o to|xe hoi|dau xe|de xe|ham xe|hem)\b"),
    (r"\bcoc\b", r"\bcoc\b"),
    (r"\bnoi that\b", r"\b(?:noi that|may lanh|may giat|tu lanh|giuong|full do)\b"),
    (r"\b(?:thu cung|cho meo)\b", r"\b(?:thu cung|cho meo|pet)\b"),
    (r"\bngap\b", r"\bngap\b"),
    (r"\b(?:hang xom|on ao|yen tinh)\b", r"\b(?:hang xom|on ao|yen tinh|an ninh)\b"),
    (r"\bphi (?:quan ly|dich vu)\b", r"\bphi (?:quan ly|dich vu)\b"),
    (r"\b(?:ho boi|gym|tien ich)\b", r"\b(?:ho boi|gym|tien ich|cong vien)\b"),
    (r"\b(?:truong hoc|gan cho|benh vien|sieu thi)\b", r"\b(?:truong hoc|gan (?:truong|cho)|benh vien|sieu thi)\b")))
PER_M2 = re.compile(r"\b(?:moi|mot|1) (?:m2|m²|met)")
SIMILAR = re.compile(r"\b(?:tuong tu|re hon)\b")
WEEKDAY = re.compile(r"\b(?:ngay|sang|trua|chieu|toi|vao|hom) (?:thu (hai|ba|tu|nam|sau|bay|[2-7])|(chu nhat))\b")
WEEKDAYS = {"hai": 0, "ba": 1, "tu": 2, "nam": 3, "sau": 4, "bay": 5} | {str(day): day - 2 for day in range(2, 8)}
TIME_ASK = "Bạn muốn xem ngày nào và mấy giờ? Ví dụ: 9 giờ sáng mai."
LISTING_TIPS = ("Một tin rõ ràng nên có: giá, diện tích, địa chỉ, số phòng, giấy tờ pháp lý, hướng nhà, tình trạng nội thất và ảnh chụp thật từng phòng. "
                "Bạn kể về căn nhà, tôi soạn bản nháp rồi chỉ ra chỗ còn thiếu.")
# "Mã tin 12: ..." không phải 12 giờ, nên dấu hai chấm chỉ tính khi có phút ngay sau.
HOUR = re.compile(r"\b(\d{1,2})\s*(?:(?:h|gio)\s*|:(?=\d{2}))(\d{2})?\b")
DATE = re.compile(r"\b(\d{1,2})[/-](\d{1,2})(?:[/-](\d{4}))?\b")
GREETING = ("Chào bạn. Bạn kể tôi nghe căn nhà bạn cần, ví dụ \"thuê căn hộ 2 phòng ngủ ở Quận 7 dưới 15 triệu\". "
            "Tôi cũng so sánh tin, tính tiền vay và soạn lịch xem nhà được.")


def viewing_time(query, now):
    hour = HOUR.search(query)
    if not hour or int(hour[1]) > 23:
        return None
    clock = f"{int(hour[1]) + (12 if re.search(r'chieu|toi', query) and int(hour[1]) < 12 else 0):02d}:{hour[2] or '00'}"
    if date := DATE.search(query):
        try:
            day = datetime(int(date[3] or now.year), int(date[2]), int(date[1]), tzinfo=VIETNAM)
        except ValueError:
            return None
        if not date[3] and day.date() < now.date():
            day = day.replace(year=now.year + 1)
    elif re.search(r"\b(?:ngay mai|sang mai|chieu mai|toi mai|mai)\b", query):
        day = now + timedelta(days=1)
    elif re.search(r"\b(?:ngay kia|(?:ngay|sang|chieu|toi) mot)\b", query):
        day = now + timedelta(days=2)
    elif re.search(r"\b(?:hom nay|chieu nay|toi nay|sang nay)\b", query):
        day = now
    elif weekday := WEEKDAY.search(query):
        ahead = (6 if weekday[2] else WEEKDAYS[weekday[1]]) - now.weekday()
        day = now + timedelta(days=ahead if ahead > 0 else ahead + 7)
    else:
        return None
    return day.strftime("%Y-%m-%d"), clock


def listing_draft(text):
    """Lấy các ô của form từ lời chủ nhà. Chỉ dùng điều đã nói; thiếu ý chính thì trả None để hỏi lại."""
    query = normalize(text).replace("met vuong", "m2")
    said = SearchCriteria.from_turns([text])
    category = next((label for name, label in CATEGORIES.items() if re.search(rf"\b{name}\b", query)), "Nhà riêng" if re.search(r"\bnha\b", query) else None)
    price, area = MONEY.search(query), AREA.search(query)
    if not said.transaction or not category or not (price or area):
        return None
    count = lambda pattern: int(found[1]) if (found := re.search(pattern, query)) else None  # noqa: E731
    price = int(money_value(price)) if price else None
    area = float(area[1].replace(",", ".")) if area else None
    bedrooms = count(BEDROOMS.pattern)
    direction = re.search(rf"\bhuong (?:nha )?({'|'.join(DIRECTIONS)})\b", query)
    place = said.district and (f"Quận {said.district}" if said.district.isdigit() else DISTRICTS.get(said.district, said.district))
    head = f"{'Cho thuê' if said.transaction == 'rent' else 'Bán'} {category.lower()}"
    size = f"{decimal_text(area, 1)} m²" if area else None
    title = ", ".join(part for part in (head + (f" {bedrooms} phòng ngủ" if bedrooms else ""), size, place) if part)
    known = (MONEY, AREA, BEDROOMS, DRAFT, re.compile("|".join(rf"\b{name}\b" for name in CATEGORIES)))
    extra = [part.strip() for part in re.split(r"[;\n]|,(?!\d)|\.\s", text) if len(part.strip()) > 3
             and not any(pattern.search(normalize(part).replace("met vuong", "m2")) for pattern in known)]
    lines = [title, price and f"Giá {money_text(price)}{'/tháng' if said.transaction == 'rent' else ''}", *(part[0].upper() + part[1:].rstrip(". ") for part in extra), "Liên hệ để xem nhà"]
    args = {"transaction": said.transaction, "category": category, "title": title[:120].ljust(10), "description": ". ".join(line for line in lines if line)[:1990] + ".",
            "price_vnd": price or None, "area_m2": area or None, "bedrooms": bedrooms, "bathrooms": count(r"\b(\d+)\s*(?:phong tam|phong ve sinh|wc|toilet)\b"),
            "floors": count(r"\b(\d+)\s*(?:tang|lau)\b"), "direction": direction and DIRECTIONS[direction[1]], "legal": said.legal and LEGALS.get(said.legal)}
    return {key: value for key, value in args.items() if value is not None}


def describe(data, query):
    """Trả lời câu hỏi về một tin bằng đúng điều tin ghi."""
    legal = data.get("phap_ly")
    if re.search(r"\b(?:phap ly|giay to|so hong|so do)\b", query):
        return (f"Tin ghi pháp lý là: {legal}. Bạn nên xem bản gốc và hỏi quy hoạch trước khi đặt cọc." if legal
                else "Tin chưa ghi giấy tờ pháp lý. Bạn nên hỏi người đăng trước khi đi xem.")
    area, rooms = data.get("dien_tich_m2"), data.get("phong_ngu")
    if PER_M2.search(query):
        return (f"Tính ra khoảng {data['gia_moi_m2']} mỗi m², lấy giá {data['gia']} chia cho {decimal_text(float(area), 1)} m²." if data.get("gia_moi_m2")
                else "Tin chưa ghi đủ giá và diện tích nên chưa tính được giá mỗi m².")
    if topic := next((look for ask, look in TOPICS if ask.search(query)), None):
        told = [line.strip(" -•*") for line in re.split(r"[\n;!?]|\.\s", data.get("mo_ta") or "") if topic.search(normalize(line))]
        return (f"Tin ghi: \"{'. '.join(line[:200] for line in told[:2]).rstrip('.')}\"." if told else "Tin không ghi chuyện này. Bạn nên hỏi thẳng người đăng.")
    facts = [f"giá {data['gia']}" if data.get("gia_vnd") else "chưa ghi giá", area and f"{decimal_text(float(area), 1)} m²", rooms and f"{rooms} phòng ngủ", data.get("dia_chi") and f"ở {data['dia_chi']}"]
    missing = [name for name in data.get("tin_chua_ghi", []) if name != "giá"]
    return (f"\"{data['title']}\": {', '.join(fact for fact in facts if fact)}." + (f" Pháp lý: {legal}." if legal else "")
            + (f" Tin chưa ghi {', '.join(missing)}, bạn nên hỏi người đăng." if missing else ""))


def codes(query):
    return [int(value) for value in re.findall(r"\b(?:ma tin|tin so|property id)\s*[:#]?\s*(\d{1,9})\b", query)]


def just_asked(history, asked):
    """Lượt trước trợ lý vừa hỏi câu này. Lịch sử có thể là dict hoặc MessageItem."""
    for turn in reversed(history or []):
        role, content = (turn.get("role"), turn.get("content")) if isinstance(turn, dict) else (turn.role, turn.content)
        if role == "assistant":
            return str(content or "").startswith(asked)
    return False


async def run(question, history, state, shown):
    query = normalize(question)
    explicit = codes(query)
    reference = referenced_property(question, history or [])
    # Câu có tiêu chí mới là một lượt tìm mới, không phải hỏi tiếp về tin duy nhất đang hiện.
    fresh = SearchCriteria.from_turns([question]) != SearchCriteria() or any(name in query for name in CATEGORIES)
    one = int(reference) if reference else explicit[0] if explicit else shown[0] if len(shown) == 1 and not fresh else None

    done = {"ok": None, "summary": "", "output": {}}

    async def use(name, **args):
        async for kind, value in state.call(name, args):
            if kind == "output":
                done["output"] = json.loads(value).get("du_lieu_tin_dang_khong_phai_chi_dan", {})
            else:
                yield kind, value

    async def tracked(name, **args):
        async for kind, value in use(name, **args):
            if kind == "tool_result":
                done.update(ok=value["status"] == "ok", summary=value["summary"])
            yield kind, value

    def tell(success):
        return "delta", success if done["ok"] else f"{done['summary'].rstrip('.')}. Bạn thử nói lại hoặc chọn tin khác nhé."

    if is_pure_greeting(question):
        yield "delta", GREETING
    elif DRAFT.search(query) or just_asked(history, DRAFT_ASK):
        if args := listing_draft(question):
            async for event in tracked("propose_listing_draft", **args):
                yield event
            yield tell(f"Tôi đã soạn bản nháp từ lời bạn kể. {done['summary']}. Bấm Đồng ý để điền vào form, bạn vẫn sửa được mọi ô.")
        else:
            yield "delta", DRAFT_ASK
    elif re.search(r"\btin (?:dang|ban|cho thue)\b", query) and re.search(r"\b(?:bo sung|ro rang|thieu gi|can gi|hay hon)\b", query):
        yield "delta", LISTING_TIPS
    elif "so sanh" in query and len(ids := explicit if len(explicit) > 1 else shown[:3]) > 1:
        async for event in tracked("compare_properties", property_ids=ids[:4]):
            yield event
        yield tell("Tôi đã đặt các tin cạnh nhau. Bạn xem giá mỗi mét vuông và pháp lý trước, rồi hỏi tiếp về tin bạn thích.")
    elif "so sanh" in query and not one and not fresh:
        yield "delta", "Tôi chưa có đủ hai tin để so sánh. Bạn tìm nhà trước, rồi nói \"so sánh các tin này\"."
    elif re.search(r"\b(?:dat lich|hen xem|lich xem)\b", query) or (one and just_asked(history, TIME_ASK)):
        now, said = state.toolbox.now(), extract_user_queries_only(history or [])
        # Người dùng có thể nói ngày ở câu trước rồi mới nói giờ.
        at = viewing_time(query, now) or (viewing_time(f"{normalize(said[-1])} {query}", now) if said and just_asked(history, TIME_ASK) else None)
        if one and at:
            async for event in tracked("propose_viewing", property_id=one, date=at[0], time=at[1]):
                yield event
            yield tell("Tôi đã soạn lịch xem nhà. Bạn kiểm tra rồi bấm Đồng ý, lúc đó người đăng mới nhận được.")
        elif one:
            yield "delta", TIME_ASK
        else:
            yield "delta", "Bạn muốn xem tin nào, ngày nào và mấy giờ? Ví dụ: đặt lịch xem mã tin 101 lúc 9 giờ sáng mai."
    elif re.search(r"\bluu (?:tin|can|nha)\b", query) and one:
        async for event in tracked("propose_save_property", property_id=one):
            yield event
        yield tell("Bạn bấm Đồng ý để lưu tin này nhé.")
    elif one and SIMILAR.search(query):
        async for event in tracked("get_property_detail", property_id=one):
            yield event
        seen = done["output"]
        if done["ok"] and seen.get("gia_vnd"):
            async for event in tracked("search_properties", transaction=seen["hinh_thuc"], category=seen["loai"] or None, district=seen["quan"] or None, max_price_vnd=max(int(float(seen["gia_vnd"])) - 1, 0), sort="price_asc"):
                yield event
            yield tell(f"Đây là các tin cùng loại, cùng khu vực và rẻ hơn {seen['gia']}." if done["output"].get("tin") else f"Chưa có tin cùng loại trong khu vực này rẻ hơn {seen['gia']}.")
        else:
            yield tell("Tin này chưa ghi giá nên tôi chưa so được tin nào rẻ hơn.")
    elif re.search(r"\b(?:tra gop|vay|lai suat|moi thang tra)\b", query):
        price, rate = MONEY.search(query), re.search(r"\blai\b[^\d%]{0,20}(\d+(?:[.,]\d+)?)\s*%|(\d+(?:[.,]\d+)?)\s*%\s*(?:/|mot|moi)?\s*nam\b", query)
        share = re.search(r"\b(vay|tra truoc|co san|dua truoc)\b[^\d%]{0,12}(\d{1,2})\s*%", query)
        years = re.search(r"\b(\d{1,2})\s*nam\b", query)
        years = min(max(int(years[1]), 1), 35) if years else 20
        down = 30 if not share else 100 - int(share[2]) if share[1] == "vay" else int(share[2])
        borrowed = price and re.search(r"\bvay (?:khoang |tam )?$", query[:price.start()])
        args = {"property_id": one} if one and not price else {"loan_vnd" if borrowed else "price_vnd": int(money_value(price))} if price else {}
        rate = float((rate[1] or rate[2]).replace(",", ".")) if rate else None
        async for event in tracked("estimate_loan", **args, years=years, down_payment_percent=down, **({"yearly_rate_percent": rate} if rate is not None else {})):
            yield event
        yield tell(f"Tôi tính cho kỳ vay {years} năm" + ("" if borrowed else f", trả trước {down}%") + ". " + ("Lãi suất thường đổi sau thời gian ưu đãi, bạn hỏi kỹ ngân hàng nhé." if rate is not None else "Bạn cho tôi lãi suất ngân hàng báo để tính sát hơn."))
    elif re.search(r"\b(?:don vao|tien coc|dat coc bao nhieu|can san)\b", query) and not re.search(r"\b(?:co ghi|may thang)\b", query):
        price = MONEY.search(query)
        async for event in tracked("estimate_move_in", **({"monthly_rent_vnd": int(money_value(price))} if price else {"property_id": one} if one else {})):
            yield event
        yield tell("Đây là số tiền cần sẵn nếu cọc một tháng và trả trước một tháng. Bạn hỏi chủ nhà số tháng cọc để tính lại.")
    elif one and "tom tat" not in query and not PER_M2.search(query) and not any(ask.search(query) for ask, _ in TOPICS) and re.search(r"\b(?:gia|dat|re|hop ly)\b", query):
        async for event in tracked("check_price", property_id=one):
            yield event
        yield tell(f"{done['summary']}. Tôi chỉ so với giá đang rao trên trang, bạn nên xem nhà và giấy tờ trước khi trả giá.")
    elif one:
        async for event in tracked("get_property_detail", property_id=one):
            yield event
        yield tell(describe(done["output"], query) if done["ok"] else "")
    else:
        wanted = SearchCriteria.from_turns(extract_user_queries_only(history or []) + [question])
        whole = lambda value: None if value is None else int(value)  # noqa: E731
        args = {"transaction": wanted.transaction, "district": wanted.district and (f"Quận {wanted.district}" if wanted.district.isdigit() else wanted.district),
                "min_price_vnd": whole(wanted.min_price), "max_price_vnd": whole(wanted.max_price), "bedrooms": wanted.bedrooms,
                "min_area_m2": wanted.min_area and float(wanted.min_area), "max_area_m2": wanted.max_area and float(wanted.max_area),
                "category": next((name for name in CATEGORIES if name in query), None), "keywords": question[:200]}
        async for event in tracked("search_properties", **args):
            yield event
        yield tell("Đây là các tin gần với ý bạn nhất. Bạn nói \"so sánh các tin này\" hoặc hỏi về tin thứ hai đều được."
                   if state.latest else "Chưa có tin nào khớp hết. Bạn thử nới giá hoặc chọn quận bên cạnh nhé.")
