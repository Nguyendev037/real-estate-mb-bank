# Google Stitch Prompt — "Nhà Thật" Unified Design System & 3 Core Screens

Copy and paste either the **Full Multi-Screen Prompt** below or each individual screen prompt coupled with the **Shared Design System Block** into Google Stitch.

---

## Shared Design System Block (Include in every Stitch generation)

```text
Design a cohesive Vietnamese real-estate platform named "Nhà Thật" where the public buyer experience, rental search, and internal admin moderation workspace look unmistakably like ONE product built from a single token sheet.

TYPOGRAPHY (STRICT — NO OTHER FONTS OR WEIGHTS):
- Font family: "Hanken Grotesk" exclusively across headings, body, inputs, tables, and admin controls, with full Vietnamese diacritic headroom (Ấ, Ỗ, Ự) and tabular numerals (`font-variant-numeric: tabular-nums`) on all prices, areas, counts, IDs, and timestamps.
- Allowed weights ONLY:
  - 400 (Regular): body copy, descriptions, text inputs, table cells, secondary notes.
  - 500 (Medium): top/side navigation links, standard property card titles, inactive filter chips.
  - 600 (Semibold): all headings (Display, H1, H2, H3), prices, KPI numbers, buttons, form labels, table headers, active navigation, status badges. (Never use 700 or 900.)
  - 650 (Bold): RESERVED EXCLUSIVELY for the "Nhà Thật" brand wordmark (`19px`, line-height `1`, tracking `-0.014em`), where "Thật" carries a `3px` solid `#d43812` underline offset by `0.18em`.
- Type scale (Desktop 1440px / Mobile 390px):
  - Display Hero H1 (Home hero only): 56px desktop / 34.5px mobile, weight 600, line-height 1.12, letter-spacing -0.028em.
  - Page H1: 26px, weight 600, line-height 1.25, letter-spacing -0.014em.
  - Home Section H2 & Detail Main Price: 32px desktop (26px mobile for Home H2), weight 600, line-height 1.18–1.25.
  - Workspace Section H2, Horizontal Rent Card Price & KPI Number: 22px, weight 600, line-height 1.25.
  - H3 Subsection: 19px (17px inside narrow side panels), weight 600, line-height 1.25.
  - Lead Copy, Grid Card Price & Horizontal Rent Card Title: 17px (600 in #a82a0b for grid price; 600 in #1b1d24 for rent card title; 400 for hero lead).
  - Body, Nav, Primary Button & Grid Card Title: 15px (line-height 1.6 for body max 68ch; 1.4 for buttons, nav, and 2-line card titles). Text inputs are 15px on desktop and 16px on mobile (weight 400, line-height 1.4).
  - Form Label, Address/Facts, Secondary Note, Compact Button, Chip & Status Badge: 13px (line-height 1.4; weight 600 for labels, buttons, badges; weight 400 in #4a4f5c for metadata).
  - Image Overlay Tag & Mobile Bottom Nav Label: 12px (weight 600 for image tag; 500/600 for bottom nav, line-height 1.2).
  - Never use ALL-CAPS (`text-transform: uppercase`) on Vietnamese headings or table headers.

COLOR TOKENS (LIGHT MODE ONLY):
- Brand Primary: `#d43812` (hover `#b92f0d`, active `#9c270a`), text on brand `#ffffff`, large muted text on brand `#ffe3da`.
- Brand Ink (all property prices, active nav text, inline action links): `#a82a0b`.
- Brand Soft Surface (selected nav item, active chip fill, featured warm bands): `#fff0eb` with decorative border `#f6b9a6`.
- Neutrals: Page background `#ffffff`, subtle section/admin canvas `#f6f6f8`, sunken track/skeleton `#edeef1`, primary ink `#1b1d24`, secondary ink `#4a4f5c`, placeholder/missing ink `#626878`.
- Borders: Decorative divider `#dfe1e7` (1px hairline for cards, headers, table rows — NEVER use on inputs); interactive control border `#868c9b` (1px solid on all inputs, selects, secondary buttons, and chips).
- Night Surface (public footer & dark AI showcase band): `#1b1d24` with `#ffffff` and `#c3c7d1` text.
- Semantic Status Pairs (always icon + Vietnamese label, 4px radius):
  - Approved / Matched: text `#0b6b5d` on `#e6f4f1`
  - Pending Review: text `#7a4b00` on `#fff4d9`
  - Neutral Info: text `#24508f` on `#eaf1fb`
  - Rejected / Danger: text `#9b1048` (solid button hover `#7e0a39`) on `#fdedf2`, border `#e9a9be`

SPACING, RADII, CONTROLS & ELEVATION:
- 4px spacing scale: 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 96px. Max content container: 1280px with 32px desktop / 16px mobile gutters.
- Corner radii (STRICTLY NO PILL SHAPES ANYWHERE):
  - `4px`: status badges, photo category tags.
  - `8px`: all buttons, inputs, selects, filter chips, segmented controls, sidebar nav links.
  - `12px`: property cards, photo thumbnails, flat admin panels, metric strips.
  - `16px`: hero natural-language prompt box, modal dialogs, bottom sheets.
  - `50%`: circular user avatars and circular bookmark icon buttons over photos ONLY.
- Control heights: `44px` desktop / `48px` mobile for standard buttons and all form inputs/selects; `38px` desktop / `44px` mobile for small buttons, filter chips, and icon buttons.
- Elevation rule: In-page cards and admin panels are FLAT (`1px solid #dfe1e7`, zero drop shadow). Shadows are used ONLY on floating overlays, popovers, dialogs, and the elevated hero prompt box.
```

---

## Screen 1: Home (`/` — Trang chủ Nhà Thật)

```text
Using the "Nhà Thật" Shared Design System above, design the Desktop (1440px) and Mobile (390px) Home screen (`/`). All UI text must be in natural, concise Vietnamese.

1. STICKY HEADER (64px height, `#ffffff` background, `1px solid #dfe1e7` bottom border):
   - Left: Brand house icon in `#d43812` + wordmark "Nhà Thật" (`19px` Hanken Grotesk, weight `650`, `3px` `#d43812` underline beneath "Thật"), followed by primary nav links (`15px`, weight `500`, `#1b1d24`): "Mua", "Thuê", "Người bán", "Hỗ trợ".
   - Right: Compact secondary button "Hỏi trợ lý AI" (`38px` height, `8px` radius, `1px solid #868c9b`, `13px` weight `600`), bookmark icon button (`38×38px`), message bell icon with `12px` `#d43812` unread dot, and circular `32px` user avatar `#fff0eb`/`#a82a0b` with username "khach1". (On 390px mobile: 60px header with logo + menu button, plus fixed 64px 5-item bottom tab bar: "Trang chủ" active with `3px` `#d43812` top bar, "Tìm nhà", "Hỏi AI", "Đã lưu", "Tài khoản" in `12px`).

2. HERO — NATURAL-LANGUAGE SEARCH & LIVING VIETNAMESE STREETSCAPE (`#d43812` background, `#ffffff` text):
   - Centered copy column (max-width 752px):
     - Display H1 (`56px` desktop / `34.5px` mobile, weight `600`, line-height `1.12`): "Nói một câu, thấy nhà thật." with crisp white underline under "thật".
     - Lead (`17px`, weight `400`, line-height `1.5`): "Mỗi ngôi nhà trên phố này là một tin đang hiển thị. Gõ điều bạn cần, nhà hợp ý sẽ sáng đèn."
     - Elevated white prompt container (`16px` radius, `#ffffff` background, warm umber shadow): 2-line input (`17px` `#1b1d24`) showing "Mua căn hộ 2 phòng ngủ ở Quận 7, dưới 5 tỷ, từ 70 m²" where recognized entities ("Mua", "căn hộ", "2 phòng ngủ", "Quận 7", "dưới 5 tỷ", "từ 70 m²") have `3px` `#d43812` underlines; helper status line (`13px` `#4a4f5c`) "Đã hiểu 6 tiêu chí · 14 tin khớp" on the bottom-left, and two action buttons on the bottom-right: quiet button "Hỏi AI" and primary `#d43812` button "Tìm nhà" (`44px` height, `8px` radius).
     - Quick sample row (`13px`): "Thử:" followed by `38px`-tall `8px`-radius translucent white-bordered buttons: "Thuê nhà riêng ở Gò Vấp", "Mua căn hộ ở Quận 1", "Thuê căn hộ ở Thủ Đức".
   - Bottom of Hero: Flat vector Vietnamese streetscape standing on a `14px` `#ffffff` sidewalk strip — rows of tube houses (nhà ống), apartments, and pitched-roof villas grouped by blue Vietnamese street-name signs (`#24508f` badge with white border, `12px` weight `600`: "Quận 7", "Bình Thạnh", "Thủ Đức"). Matching houses glow with warm `#ffc94f` lit windows and a dark `#1b1d24` `4px`-radius price flag ("4,85 tỷ") above one hovered house with a floating white preview card (`12px` radius, 72×72px photo, `#a82a0b` price, title, district).

3. RECENTLY APPROVED LISTINGS ("Tin vừa được duyệt", `#ffffff` background, 72px vertical section padding):
   - Heading row: H2 "Tin vừa được duyệt" (`32px` desktop / `26px` mobile, weight `600`), `#edeef1` segmented control (`Tất cả` active on `#ffffff` card, `Mua`, `Thuê`), right-aligned `#a82a0b` link "Xem tất cả →".
   - 4-column grid (horizontal snap carousel on 390px mobile) of borderless editorial Property Cards:
     - `4:3` photo (`12px` radius), bottom-left `4px`-radius white tag (`12px` weight `600`: "Mua bán" or "Cho thuê"), top-right `38×38px` circular white bookmark button.
     - Card body (`12px` top padding): Price in `#a82a0b` (`17px`, weight `600`, tabular-nums): "4,85 tỷ", "14,5 triệu/tháng" (`/tháng` in `13px` `#4a4f5c` weight `400`), "8,2 tỷ", "3,95 tỷ"; 2-line title (`15px`, weight `500`, `#1b1d24`) e.g. "Căn hộ 2 phòng ngủ ban công hướng Nam tại Tân Phong", "Nhà riêng 1 trệt 2 lầu hẻm ô tô Nguyễn Văn Đậu"; single-line place (`13px` `#4a4f5c`) "Phường Tân Phong, Quận 7"; facts row (`13px` `#4a4f5c`) "74 m² · 2 PN · 2 WC".

4. BUDGET EXPLORER ("Ngân sách này thì có gì?", `#fff0eb` background):
   - 5:7 two-column split: left side has `32px` H2, `Mua | Thuê` segmented switch, large `#a82a0b` readout "Đến 5,5 tỷ" (`32px` weight `600`), 28-bar price distribution histogram (`#f6b9a6` inactive bars, `#d43812` active bars) above a custom range slider, quick summary stats (`Rộng nhất: 96 m²`, `Nhiều tin nhất ở: Quận 7`), and `#d43812` button "Xem 19 tin →"; right side displays 3 portrait-aspect (`3:4` photo) closest-matching property cards.

5. DISTRICT EXPLORER, DARK AI BAND, TOOLS & FOOTER:
   - "Nhà đang có ở đâu": 7-row interactive district directory (`Quận 7 · Mua từ 3,4 tỷ · Thuê từ 9,5 triệu/tháng · 24 tin`) next to a `16px`-radius featured district photo card.
   - Dark `#1b1d24` band "Đang xem căn nào, hỏi luôn căn đó." with white listing card + 4 clickable Vietnamese AI question bubbles ("Pháp lý ghi trên tin là gì?", "Hẻm trước nhà ô tô vào được không?").
   - "Tính trước khi đi xem": interactive monthly mortgage slider ("18,4 triệu mỗi tháng" in `32px` `#a82a0b` with principal/interest split bar) alongside a 2-listing side-by-side comparison table where differing rows are `600` semibold.
   - `#1b1d24` footer with "Nhà Thật" logo, 3 link columns ("Khám phá", "Hỗ trợ", "Liên hệ": `support@nhtr.id.vn`, `0967 294 349`), and `"© 2026 Nhà Thật"`.
```

---

## Screen 2: Rental Search Page (`/properties?typeId=2` — Trang Thuê)

```text
Using the "Nhà Thật" Shared Design System above, design the Desktop (1440px) and Mobile (390px) Rental Search screen (`/properties?typeId=2`). All UI copy must be in Vietnamese.

1. HEADER & COLLAPSED AI RAIL:
   - Top sticky `64px` `#ffffff` header (`1px solid #dfe1e7`): "Nhà Thật" logo (`19px`, weight `650`), nav link "Thuê" active (`600` weight with `3px` `#d43812` bottom indicator bar), "Hỏi trợ lý AI" button, bookmark, notifications, user "khach1".
   - Desktop left edge below header: `72px`-wide collapsible AI Assistant Rail (`1px solid #dfe1e7` right border) with `#fff0eb` launch button ("Trợ lý AI") and quick action icons ("Tìm giúp", "So giá thuê", "Hỏi hợp đồng") in `12px` `#4a4f5c`.

2. WARM RENTAL TOP BAND (`#fff0eb` background, `1px solid #f6b9a6` bottom border, 32px top padding):
   - Heading baseline row: Page H1 "Nhà cho thuê" (`26px`, weight `600`, `#1b1d24`) + subtitle "Giá trên tin là giá mỗi tháng. Đang có từ 6,5 triệu đến 42 triệu." (`15px`, `#4a4f5c`).
   - Natural-language search bar (`#ffffff` input container, `8px` radius, `1px solid #868c9b`, `48px` height): `"Thuê căn hộ 2 phòng ngủ ở Thảo Điền, dưới 18 triệu, có ban công"` with `3px` `#d43812` underlines under matched phrases, paired with "Tìm nhà" (`#d43812` primary button) and "Hỏi AI" secondary button.
   - Illustrated Category Tabs strip (`.kind-tabs`) sitting flush along the bottom border: horizontal tabs with small flat architectural house illustrations above `15px` title and `13px` `#4a4f5c` count — "Tất cả (48 tin)", "Căn hộ (28 tin)" active (`#a82a0b` `600` text + lit `#ffc94f` windows + `3px` `#d43812` bottom bar), "Nhà riêng (13 tin)", "Văn phòng (7 tin)".

3. TWO-COLUMN SEARCH WORKSPACE (1280px container, `264px` sticky left filter rail + fluid right results column):
   - LEFT FILTER RAIL (hidden into a bottom sheet triggered by "Bộ lọc (3)" button on 390px mobile):
     - Segmented switch (`#edeef1` track, `8px` radius): `Tất cả | Mua | Thuê` ("Thuê" active `#ffffff`).
     - "Tiền thuê mỗi tháng" (`15px` weight `600`): compact `#f6b9a6`/`#d43812` price histogram + range slider + readout "Đến 18 triệu/tháng" (`18 triệu` in `#a82a0b` `600`).
     - "Phòng ngủ": 6-column button row (`38px` height, `8px` radius, `1px solid #868c9b`) — `Bất kỳ`, `1`, `2` (active: `#fff0eb` fill, `#d43812` border, `#a82a0b` `600`), `3`, `4`, `5`.
     - "Khu vực": checkbox list (`18×18px` `4px`-radius `#868c9b` checkbox, `#d43812` fill when checked) with right-aligned tabular counts — `☑ Thành phố Thủ Đức (16)`, `☐ Quận 7 (12)`, `☐ Quận Bình Thạnh (9)`, `☐ Quận 1 (6)`, `☐ Quận Phú Nhuận (5)`, plus `#a82a0b` link "Thêm 4 khu vực".
     - Compact secondary button "Lọc chi tiết hơn" (`38px` height, `8px` radius, `1px solid #868c9b`).

   - RIGHT RESULTS COLUMN:
     - Active Filter Chip Bar: status text `"16 tin, mới nhất trước"` (`15px` weight `500`), removable chips (`38px` height, `8px` radius, `1px solid #868c9b`, `13px`): `"Cho thuê ×"`, `"Thành phố Thủ Đức ×"`, `"2 phòng ngủ ×"`, `"Đến 18 triệu ×"`, and right-aligned `"Xem bản đồ"` toggle button.
     - Vertical stack of HORIZONTAL RENT CARDS (`.rent-card`, separated by `1px solid #dfe1e7` dividers, `24px` vertical spacing; stacks into single column on 390px mobile):
       - Left photo mosaic (`400px` wide × `232px` tall, `12px` outer radius, `4px` inner gap): 1 large main photo on the left (`2.2fr`) + 2 stacked room photos on the right (`1fr`), bottom-left `4px`-radius white tag `"Căn hộ"` (`12px` `600`).
       - Right body column (flex column, top-right circular `38×38px` bookmark button with `1px solid #dfe1e7` border):
         - Monthly price row: `"15,5 triệu"` (`22px` `#a82a0b` weight `600`, tabular-nums) + `"/tháng"` (`15px` `#4a4f5c` weight `400`) + `"215 nghìn mỗi m²"` (`13px` `#4a4f5c` weight `400`).
         - Listing title (`17px` `#1b1d24` weight `600`, line-height `1.4`): `"Căn hộ Masteri Thảo Điền 2 phòng ngủ, ban công thoáng nhìn sông"`.
         - Location (`13px` `#4a4f5c`): `"Xa lộ Hà Nội, Phường Thảo Điền, Thành phố Thủ Đức"`.
         - Full facts row (`13px` `#1b1d24` with 16px outline icons): `"72 m² · 2 phòng ngủ · 2 phòng tắm · Tầng 18 · Đông Nam · Hợp đồng thuê"`.
         - 2-line description excerpt (`13px` `#4a4f5c`): `"Nhà mới sơn lại, có sẵn máy lạnh Daikin, tủ lạnh, máy giặt sấy và bếp từ. Phí quản lý 16.000đ/m², nhận nhà đầu tháng."`
         - Need-match line (`13px` `#0b6b5d`): `"✓ Có ban công: Ban công phòng khách hướng Đông Nam thoáng gió"`.
         - Bottom action row: `"☐ So sánh"` checkbox (`13px` `#4a4f5c`, `#d43812` accent) and `"Hỏi AI về tin này"` underlined `#a82a0b` text link (`13px` weight `600`).
     - Show 3 realistic horizontal Rent Cards (`15,5 triệu/tháng` Masteri Thảo Điền 72 m²; `12,8 triệu/tháng` Chung cư Mỹ Đức Bình Thạnh 68 m²; `17,5 triệu/tháng` Nhà riêng nguyên căn Hiệp Bình Chánh 95 m²), a floating sticky bottom Compare Bar (`12px` radius, `--sh-2` shadow: `"Đã chọn 2/3 tin để so sánh"` + `"So sánh ngay"` `#d43812` button), and clean `38px` numeric pagination (`1`, `2`, `3`).
```

---

## Screen 3: Admin Listing Moderation (`/admin/properties-list` — Admin duyệt tin)

```text
Using the "Nhà Thật" Shared Design System above, design the Desktop (1440px) and Mobile (390px) Admin Listing Moderation screen (`/admin/properties-list` with an inline/side quick-moderation inspection panel). It MUST share the exact same `Hanken Grotesk` typography, `#d43812`/`#a82a0b`/`#fff0eb` brand tokens, `#1b1d24` ink, `#868c9b` control borders, and `4px/8px/12px` corner radii as the public web app — NO navy blue, NO Bootstrap default blue, NO pill badges, and NO ALL-CAPS Vietnamese table headers.

1. UNIFIED LEFT SIDEBAR (`256px` fixed width on 1440px; collapses into a `60px` top bar + slide-over drawer on 390px mobile so main content always has 100% viewport width):
   - `#ffffff` background, `1px solid #dfe1e7` right border (matching the Seller workspace shell).
   - Top brand header: "Nhà Thật" logo (`19px`, weight `650`, `#d43812` house mark + `3px` `#d43812` underline under "Thật") alongside a subtle `4px`-radius `#edeef1` tag `"Quản trị"` (`12px` `#4a4f5c` weight `600`).
   - Navigation list (`44px` item height, `8px` radius, `15px` weight `500` `#4a4f5c`, 20px outline icons):
     - "Tổng quan"
     - "Tin đăng (BĐS)" — ACTIVE (`#fff0eb` background, `#a82a0b` weight `600` text, trailing `4px`-radius `#fff4d9`/`#7a4b00` count badge `12`)
     - "Nhân viên & phân ca"
     - "Thời khóa biểu trực"
     - "Tài khoản"
     - "Lịch sử liên hệ"
     - "Danh mục khu vực & phân khúc"
   - Bottom sidebar footer (`1px solid #dfe1e7` top divider): current duty shift note `"Ca 1 · 08:00 – 12:00"` (`13px` `#0b6b5d`), admin profile `"Nguyễn Quản Trị (@admin)"` (`13px` `600` `#1b1d24`), and compact secondary button `"Đăng xuất"` (`38px` height, `8px` radius, `1px solid #868c9b`).

2. MAIN WORKSPACE HEADER & SUMMARY METRICS (`#ffffff` background, generous 32px padding):
   - Page Header: H1 `"Duyệt và quản lý tin đăng"` (`26px`, weight `600`, `#1b1d24`), subtitle `"Kiểm tra thông tin, hình ảnh và pháp lý trước khi hiển thị lên phố Nhà Thật."` (`15px`, `#4a4f5c`), right-aligned primary `#d43812` button `"+ Đăng tin mới"` (`44px` height, `8px` radius, `15px` weight `600`).
   - 4-column metric strip (`#f6f6f8` background, `12px` radius, `20px` padding, tabular-nums):
     - `"Chờ duyệt"` (`13px` `#4a4f5c`) → `"12"` (`22px` weight `600` `#7a4b00`)
     - `"Đang mở bán"` (`13px` `#4a4f5c`) → `"124"` (`22px` weight `600` `#0b6b5d`)
     - `"Bị từ chối"` (`13px` `#4a4f5c`) → `"9"` (`22px` weight `600` `#9b1048`)
     - `"Đã duyệt hôm nay"` (`13px` `#4a4f5c`) → `"18"` (`22px` weight `600` `#1b1d24`)

3. COMPACT FILTER BAR (replaces sprawling multi-row Bootstrap inputs):
   - Status filter chips (`38px` height, `8px` radius, `13px`): `"Chờ duyệt (12)"` active (`#fff0eb` fill, `1px solid #d43812`, `#a82a0b` weight `600`), `"Tất cả (148)"`, `"Đang mở bán (124)"`, `"Từ chối (9)"`, `"Đã xóa (3)"`.
   - Single clean row of `44px`-tall inputs (`8px` radius, `1px solid #868c9b`, `15px` desktop / `16px` mobile weight `400` above `13px` `600` labels): Search box `"Mã tin, tiêu đề hoặc người đăng…"`, Select `"Quận / Huyện: Tất cả"`, Select `"Giao dịch: Mua bán & Cho thuê"`, Select `"Phụ trách: Ca trực của tôi"`, and compact button `"Bộ lọc nâng cao"`.

4. MASTER–DETAIL MODERATION SPLIT (Left fluid moderation table + Right `380px` sticky Quick-Review Panel):
   - LEFT MODERATION TABLE (`12px` radius `#ffffff` flat panel, `1px solid #dfe1e7`, horizontal scroll container on 390px):
     - Table header (`#f6f6f8` background, sentence-case `13px` weight `600` `#4a4f5c`, NEVER uppercase): `Mã`, `Tin đăng`, `Giá & diện tích`, `Người đăng`, `Phụ trách`, `Trạng thái`, `Thao tác`.
     - 5 realistic Vietnamese rows (`1px solid #dfe1e7` row dividers, selected row `#108` highlighted with `#fff0eb` tint):
       1. `#108` (Selected) | `64×48px` `8px`-radius house photo + `"Nhà riêng 1 trệt 2 lầu hẻm ô tô Nguyễn Văn Đậu"` (`15px` `600` `#1b1d24`) + `"Phường 11, Quận Bình Thạnh · Sổ hồng riêng"` (`13px` `#4a4f5c`) | `"6,45 tỷ"` (`15px` `600` `#a82a0b`, tabular-nums) + `"68 m²"` (`13px` `#4a4f5c`) | `"Trần Minh Bán (@seller1)"` + `"25 phút trước"` | `"Lê Kiểm Duyệt"` | Badge `[⏱ Chờ duyệt]` (`4px` radius, `13px` `600`, `#7a4b00` on `#fff4d9`) | `"Đang xem"`
       2. `#107` | `"Căn hộ Vinhomes Central Park 2PN tầng trung"` + `"Phường 22, Quận Bình Thạnh · HĐMB"` | `"19 triệu/tháng"` (`#a82a0b`) + `"81 m²"` | `"Phạm Thu Hà"` + `"1 giờ trước"` | `"Chưa giao"` | Badge `[⏱ Chờ duyệt]` (`#7a4b00` on `#fff4d9`) | Buttons `"Giao"` & `"Duyệt"` (`38px` height, `8px` radius)
       3. `#106` | `"Căn hộ Masteri Thảo Điền 2 phòng ngủ thoáng mát"` + `"Phường Thảo Điền, TP. Thủ Đức · Hợp đồng thuê"` | `"15,5 triệu/tháng"` + `"72 m²"` | `"Nguyễn Hoàng Nam"` + `"Hôm qua"` | `"Lê Kiểm Duyệt"` | Badge `[✓ Đang mở bán]` (`#0b6b5d` on `#e6f4f1`) | `"Sửa"`
       4. `#105` | `"Đất nền mặt tiền đường số 8 gần chợ Thủ Đức"` + `"Phường Linh Tây, TP. Thủ Đức · Chưa ghi pháp lý"` | `"4,2 tỷ"` + `"60 m²"` | `"Lý Quốc Bảo"` + `"Hôm qua"` | `"Lê Kiểm Duyệt"` | Badge `[! Từ chối]` (`#9b1048` on `#fdedf2`) | `"Xem lý do"`
       5. `#104` | `"Nhà phố thương mại khu Sala Đại Quang Minh"` + `"Phường An Lợi Đông, TP. Thủ Đức · Sổ hồng"` | `"28,5 tỷ"` + `"112 m²"` | `"Trần Minh Bán (@seller1)"` + `"29/12/2026"` | `"Nguyễn Quản Trị"` | Badge `[✓ Đang mở bán]` (`#0b6b5d` on `#e6f4f1`) | `"Sửa"`

   - RIGHT STICKY QUICK-REVIEW PANEL (`380px` wide, `12px` radius, `1px solid #dfe1e7`, `24px` padding; opens as a bottom/right sheet on 390px):
     - Header: `"Xét duyệt mã tin #108"` (`19px` H3 weight `600`) + `[⏱ Chờ duyệt]` badge + close icon button (`38×38px`).
     - 3-photo strip (`8px` radius thumbnails) showing street facade, living room, and land-title document preview.
     - Key verification definition list (`13px` `#4a4f5c` labels, `15px` `500` `#1b1d24` values, tabular-nums): `Loại giao dịch: Mua bán · Nhà riêng`, `Giá đăng: 6,45 tỷ (~94,8 triệu/m²)`, `Diện tích & kết cấu: 68 m² · 3 tầng · 3 PN · 3 WC`, `Pháp lý: Sổ hồng riêng chính chủ`, `Kiểm tra tự động: ✓ Không chứa số điện thoại rác hay từ khóa vi phạm`.
     - Rejection reason field (`13px` `600` label `"Lý do từ chối (bắt buộc nếu từ chối)"`, `8px`-radius `#868c9b`-bordered textarea `15px` weight `400` with placeholder `"Nêu rõ điểm cần sửa để người đăng bổ sung rồi gửi lại…"`).
     - Action footer: two `44px`-tall `8px`-radius buttons — `"Từ chối"` (`1px solid #868c9b` secondary danger button with `#9b1048` text) and `"Phê duyệt tin"` (solid `#0b6b5d` or primary `#d43812` button with `#ffffff` `600` text), plus secondary link `"Mở biểu mẫu chỉnh sửa đầy đủ →"` (`13px` `#a82a0b` `600`).
```
