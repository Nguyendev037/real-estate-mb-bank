# Bảng chuẩn giao diện Nhà Thật

Nguồn gốc duy nhất: `real_estate_frontend-web/src/styles/tokens.css`. Mọi trang web công khai, khu người bán và trang quản trị (Admin) dùng chung một họ chữ `Hanken Grotesk` (`--font-sans`), tắt tự làm đậm giả (`font-synthesis: none`) và bật `font-variant-numeric: tabular-nums` cho mọi giá tiền, diện tích, mã tin, ngày giờ, số thống kê.

## 1. Bảng chuẩn chữ

| Vai trò | Token cỡ | Máy tính (1440px) | Điện thoại (390px) | Độ đậm | Giãn dòng / chữ | Màu | Dùng ở đâu | Không dùng ở đâu |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Logo nhận diện | SVG `viewBox="0 0 280 64"` | Cao `34px`, rộng tự động | Cao `34px`, rộng tự động | Nét vẽ riêng, không dùng font | Không áp dụng | Dấu ngôi nhà trong bong bóng `--c-brand`, chữ `currentColor`, dấu chấm `--c-brand` | Chữ "Nhà Thật" ở đầu trang, chân trang, cột trái, admin | Mọi tiêu đề, giá, nút, badge; không đặt cỡ/độ đậm chữ hay gạch chân cho logo |
| Tiêu đề hiển thị | `--fs-display` | `56px` | `34.55px` | `--fw-semibold` (`600`) | `--lh-display` (`1.12`) / `--ls-display` | `--c-on-brand` | Duy nhất `h1` hero trang chủ `/` | Trang danh sách, chi tiết, biểu mẫu, người bán, admin |
| `h1` trang | `--fs-3xl` | `26px` | `26px` | `--fw-semibold` (`600`) | `--lh-heading` (`1.25`) / `--ls-heading` | `--c-ink` | Tiêu đề chính mỗi trang web, người bán, admin (1 `h1`/trang) | Tiêu đề khối phụ, hộp thoại, thẻ tin |
| `h2` phần | `--fs-2xl` (trang chủ `--fs-4xl`) | `22px` (trang chủ `32px`) | `22px` (trang chủ `26px`) | `--fw-semibold` (`600`) | `--lh-heading` (`1.25`; trang chủ `1.18`) | `--c-ink` (nền tối `--c-on-night`) | Đầu mỗi mục lớn trang chi tiết, hồ sơ, pháp lý, người bán, admin | Tiêu đề thẻ tin, nhãn bộ lọc nhỏ, tiêu đề cột chân trang |
| `h3` | `--fs-xl` (cột hẹp `--fs-lg`) | `19px` (`17px` cột hẹp) | `19px` (`17px` cột hẹp) | `--fw-semibold` (`600`) | `--lh-heading` (`1.25`) / `--ls-heading` | `--c-ink` | Nhóm biểu mẫu, công cụ tính, tiêu đề hộp thoại, khung liên hệ | Tiêu đề trang hoặc tên tin trong lưới thẻ |
| Tiêu đề thẻ | `--fs-md` (thẻ thuê `--fs-lg`) | `15px` (thuê `17px`) | `15px` (thuê `17px`) | `--fw-medium` (`500`; thuê `600`) | `--lh-snug` (`1.4`) / `0` | `--c-ink` | Tên bất động sản trên `.property-card`, `.property-row`, `.rent-card` | Tiêu đề mục lớn; không cắt quá 2 dòng, không viết IN HOA |
| Giá trên thẻ | `--fs-lg` (thẻ thuê `--fs-2xl`) | `17px` (thuê `22px`) | `17px` (thuê `22px`) | `--fw-semibold` (`600`) | `--lh-heading` (`1.25`) / `--ls-heading` | `--c-brand-ink` (`/tháng`: `--c-ink-2`) | Giá trên thẻ lưới, hàng ngang, danh sách người bán, bảng admin | Giá đầu trang chi tiết hoặc chữ nhấn không phải tiền |
| Giá trang chi tiết | `--fs-4xl` (thanh đáy `--fs-lg`) | `32px` | `32px` (thanh đáy `17px`) | `--fw-semibold` (`600`) | `--lh-heading` (`1.25`) / `--ls-heading` | `--c-brand-ink` | Con số giá chính ở `/properties/:id` | Lưới nhiều thẻ hoặc bảng dày đặc |
| Thân chữ | `--fs-md` (câu dẫn `--fs-lg`) | `15px` (dẫn `17px`) | `15px` (dẫn `17px`) | `--fw-regular` (`400`) | `--lh-body` (`1.6`), rộng `<= 68ch` | `--c-ink` (đoạn phụ `--c-ink-2`) | Mô tả tin, điều khoản, hỏi đáp, nội dung chat, hộp thoại | Nút bấm, badge, nhãn ô nhập |
| Nhãn & chữ ô nhập | Nhãn `--fs-sm` / ô `--fs-input` | Nhãn `13px` / ô `15px` | Nhãn `13px` / ô `16px` | Nhãn `600` / ô `400` | `--lh-snug` (`1.4`) / `0` | `--c-ink` (gợi ý `--c-ink-3`) | `<label>`, `<legend>` và nội dung gõ trong `input, select, textarea` | Cấm để chữ ô nhập `< 16px` ở điện thoại hoặc đậm `600` trong ô |
| Ghi chú | `--fs-sm` (đáy hẹp `--fs-xs`) | `13px` (`12px` đáy hẹp) | `13px` (`12px` đáy hẹp) | `--fw-regular` (`400`) | `--lh-snug` (`1.4`) / `0` | `--c-ink-2` (trống `--c-ink-3`) | Địa chỉ thẻ, thông số `m²`/phòng, `.field-hint`, mã tin, mốc giờ | Đoạn văn dài nhiều câu hoặc thông báo lỗi chính |
| Nút | `--fs-md` (nhỏ `--fs-sm`) | `15px` (nhỏ `13px`) | `15px` (nhỏ `13px`) | `--fw-semibold` (`600`) | `--lh-snug` (`1.4`) / `0` | Theo vai trò nền nút | `.button`, `.button-small`, `.btn` trong admin | Văn bản nhiều dòng hoặc chữ IN HOA toàn bộ |
| Menu điều hướng | `--fs-md` (thanh đáy `--fs-xs`) | `15px` | `12px` thanh đáy / `17px` menu mở | `500` (đang chọn `600`) | `--lh-snug` (`1.4`; đáy `1.2`) | `--c-ink-2` / `--c-ink`, chọn `--c-brand-ink` (cột trái admin nền tối: `--c-on-night-2`, chọn nền `--c-brand` chữ `--c-on-brand`) | Đầu trang, cột trái người bán, cột trái admin, thanh dưới điện thoại | Nút hành động chính trên trang |
| Chữ trong bảng | `th` `--fs-sm` / `td` `--fs-md` | `13px`–`15px` (admin dày `13px`) | `13px`–`15px` (cuộn ngang) | Thường `400`, `th` & khác biệt `600` | `--lh-snug` (`1.4`)–`1.6` | `th` `--c-ink-2`, `td` `--c-ink` | Bảng `/compare`, bảng công cụ, mọi bảng danh sách và lịch trực admin | Cấm `text-transform: uppercase` cho tiêu đề cột tiếng Việt |
| Badge trạng thái | `--fs-sm` (trên ảnh `--fs-xs`) | `13px` (trên ảnh `12px`) | `13px` (trên ảnh `12px`) | `--fw-semibold` (`600`) | `--lh-snug` (`1.4`) / `0` | `--c-ink-2` trên `--c-bg-sunken` (neutral) hoặc cặp `--c-ok` / `--c-warn` / `--c-info` / `--c-danger` trên nền `-soft` cùng tông | `.status-badge` (luôn có icon 15px + chữ), `.property-type`, `.chat-unread-count` | Không dùng làm nút bấm, không bo viên thuốc, không dưới `12px` |
| Số liệu thống kê | `--fs-2xl` / `--fs-3xl` / `--fs-4xl` | `22px` / `26px` / `32px` | `22px` / `26px` / `32px` | `--fw-semibold` (`600`) | `--lh-heading` (`1.25`) | `--c-ink` (tiền `--c-brand-ink`) | `.seller-metrics dd`, `.admin-counts dd`, kết quả tính vay/ngân sách | Số đếm nằm lẫn trong câu văn thường |

**Logo:** `src/components/brand/Logo.tsx` vẽ toàn bộ bằng SVG `viewBox="0 0 280 64"`, chữ "Nhà Thật" là các nét vẽ riêng, không dùng font và không gạch chân. Bên trái là dấu ngôi nhà nằm trong bong bóng lời nói màu `--c-brand`; chữ lấy `currentColor`; cuối chữ có dấu chấm `--c-brand`. CSS đặt `.logo svg` cao `34px`, rộng tự động; `.logo` có vùng chạm tối thiểu `--control-h-sm`.

## 2. Khoảng cách, bo góc, chiều cao điều khiển và màu theo vai trò

### Khoảng cách và khung bố cục (bậc `4px`)
| Nhóm | Token và giá trị | Quy tắc dùng |
| --- | --- | --- |
| Nhịp trong phần tử | `--sp-1` (`4px`), `--sp-2` (`8px`), `--sp-3` (`12px`), `--sp-4` (`16px`), `--sp-5` (`20px`) | Khoảng hở icon-chữ (`4`–`8px`), đệm ô nhập (`12px 16px`), khoảng cách giữa các trường (`16`–`20px`) |
| Nhịp giữa các khối | `--sp-6` (`24px`), `--sp-8` (`32px`), `--sp-10` (`40px`), `--sp-12` (`48px`), `--sp-16` (`64px`), `--section-y` (`48`–`96px`) | Đệm trong khung thẻ/panel (`24px`), khoảng cách lưới thẻ (`32`–`40px`), tách mục lớn (`48`–`96px`) |
| Khung trang | `--container` (`1280px`), `--container-narrow` (`720px`), `--gutter` (`16`–`32px`), `--header-h` (`64px` / `60px` mobile) | Cột đọc dài giới hạn `--measure` (`68ch`); cột trái người bán rộng `16rem` (`256px`, dưới `1100px` còn `13.5rem` = `216px`); cột trái admin rộng `16.5rem` (`264px`, dưới `1000px` thành ngăn kéo tối đa `18rem` hoặc `86vw`) |

### Bo góc, chiều cao nút/ô nhập và đổ bóng
| Thành phần | Token chuẩn | Máy tính (1440px) | Điện thoại / cảm ứng (390px) | Quy tắc bắt buộc |
| --- | --- | --- | --- | --- |
| Nhãn trên ảnh, badge | `--r-xs` | Bo góc `4px` | Bo góc `4px` | Không dùng dạng viên thuốc (`rounded-pill`) ở bất kỳ nút hay badge nào |
| Nút chính/phụ, ô nhập, `select` | `--r-sm`, `--control-h` | Bo `8px`, cao `44px` | Bo `8px`, cao `48px` | Ô nhập dùng viền `1px solid var(--c-line-strong)`, chữ `--fs-input` (`15px` / `16px`) |
| Nút nhỏ, chip, nút icon, phân trang | `--r-sm`, `--control-h-sm` | Bo `8px`, cao `38px` | Bo `8px`, cao `44px` | Đảm bảo vùng chạm tối thiểu `44×44px` trên điện thoại |
| Thẻ tin, khung ảnh, panel phẳng | `--r-md` | Bo góc `12px` | Bo góc `12px` | Khung nằm trên mặt trang dùng viền `1px solid var(--c-line)`, không đổ bóng |
| Hộp thoại, ngăn kéo đáy, ô hỏi hero | `--r-lg` | Bo góc `16px` | Bo góc `16px` (đáy `16px 16px 0 0`) | Hộp thoại dùng `--sh-3`; ô hỏi hero dùng bóng riêng; đã có bóng thì không thêm viền |
| Ảnh đại diện, nút lưu trên ảnh | `--r-round` | `50%` | `50%` | Chỉ dùng cho hình vuông tỷ lệ `1:1` |

### Màu theo vai trò (chỉ dùng biến trong `tokens.css`)
| Vai trò | Biến chữ / viền | Biến nền | Quy tắc tương phản và phạm vi |
| --- | --- | --- | --- |
| Hành động chính & thương hiệu | `--c-on-brand` (`#ffffff`) | `--c-brand` (`#d43812`), hover `--c-brand-hover` (`#b92f0d`), nhấn `--c-brand-active` (`#9c270a`) | Nút chính mỗi vùng chỉ có 1 nút; nét gạch nhận diện dùng `--c-brand` dày `--mark-w` (`3px`) |
| Giá tiền, liên kết & mục đang chọn | `--c-brand-ink` (`#a82a0b`), viền trang trí `--c-brand-line` (`#f6b9a6`) | `--c-brand-soft` (`#fff0eb`) | Dùng cho chữ cam đỏ trên nền trắng (`6.99:1`) hoặc nền `--c-brand-soft` (`6.30:1`) |
| Mặt trang & phân cấp chữ | `--c-ink` (`#1b1d24`), phụ `--c-ink-2` (`#4a4f5c`), gợi ý `--c-ink-3` (`#626878`) | `--c-bg` (`#ffffff`), phân khu `--c-bg-subtle` (`#f6f6f8`), rãnh/skeleton `--c-bg-sunken` (`#edeef1`) | `--c-ink-3` chỉ dùng cho placeholder và trạng thái chưa ghi, không dùng cho nội dung chính |
| Đường kẻ & viền điều khiển | Kẻ chia `--c-line` (`#dfe1e7`), viền ô nhập/nút phụ `--c-line-strong` (`#868c9b`) | Focus `--c-focus` (`#1b1d24`), trên nền tối/đỏ `--c-focus-inverse` (`#ffffff`) | Cấm dùng `--c-line` (`1.30:1`) làm viền `input`, `select`, `textarea`, `.chip` |
| Khung tối (chân trang, xem ảnh) | `--c-on-night` (`#ffffff`), phụ `--c-on-night-2` (`#c3c7d1`) | `--c-night` (`#1b1d24`), màn mờ `--c-scrim` | Vòng focus đổi sang `--c-focus-inverse` |
| Trạng thái ngữ nghĩa | `--c-ok` (`#0b6b5d`), `--c-warn` (`#7a4b00`), `--c-info` (`#24508f`), `--c-danger` (`#9b1048`) | `--c-ok-soft` (`#e6f4f1`), `--c-warn-soft` (`#fff4d9`), `--c-info-soft` (`#eaf1fb`), `--c-danger-soft` (`#fdedf2`) | Nút xóa đặc dùng `--c-danger` / hover `--c-danger-hover` (`#7e0a39`); viền hộp lỗi `--c-danger-line` (`#e9a9be`) |

## 3. Bảng lệch chuẩn cần sửa

Ghi chú: các mục gắn `[Đang sửa]` thuộc trang Thuê (`/properties?typeId=2`), trợ lý AI và Admin đang có người chỉnh song song nên ghi nhận theo trạng thái đo hiện tại.

| Tọa độ (`file:dòng` hoặc trang + selector) | Giá trị đang có (đo thực tế) | Giá trị đúng theo chuẩn | Mức độ |
| --- | --- | --- | --- |
| `real-estate-backend/.../templates/layout/base.html:8,14`, `header.html:2`, `login.html:8,11`, `error/error.html:16` `[Đang sửa]` | Toàn bộ Admin dùng font `'Inter'` (trang lỗi `'Segoe UI'`), cỡ thân chữ `16px / lh 24px` | Nạp `@font-face` `Hanken Grotesk`, đặt `--bs-body-font-family: var(--font-sans)`, `--bs-body-font-size: var(--fs-md)` (`15px`), `--bs-body-line-height: var(--lh-body)` (`1.6`) | **Nặng** |
| `real-estate-backend/.../templates/layout/base.html:15,44,86,98`, `header.html:2`, `property/list.html:21,132,331`, `static/css/staff-workspace.css:3-6,29` `[Đang sửa]` | Hệ màu xanh navy `#1a2b4c`, nền `#f4f7f9`, chữ `#212529`, xanh `#254f88`, tím `#805ad5` (`index.html:59`), khác hẳn sản phẩm web | Nhúng `tokens.css`: nút chính `--c-brand`, chữ `--c-ink`, nền phụ `--c-bg-subtle`, menu đang chọn nền `--c-brand-soft` chữ `--c-brand-ink`, trạng thái dùng `--c-ok`/`--c-warn`/`--c-danger`/`--c-info` | **Nặng** |
| `real-estate-backend/.../templates/layout/base.html:19-36` (`.sidebar`, `.main-wrapper` ở `390px`) `[Đang sửa]` | Sidebar cố định `260px` không thu gọn dưới `991px` trên các trang ngoài `staff`; ở `390px` nội dung bị ép còn `130px`, `header h5` cao `144px` | Đưa responsive dưới `991px` từ `staff-workspace.css:165-171` lên `base.html` (`margin-left: 0`, thu gọn sidebar thành thanh ngang hoặc ngăn kéo) | **Nặng** |
| `real-estate-backend/.../templates/index.html:16,43`, `property/list.html:17`, `login.html:25`, `static/css/staff-workspace.css:18-20,69,103` `[Đang sửa]` | Loạn thẻ/cỡ tiêu đề (`h2` `32px`, `h3` `28px`, `h1` `26.4px`, `h4` `24px`, `h5` `20px`), chữ lẻ `14.4`–`10.4px`, độ đậm `700` và `900` tràn lan | Mỗi trang 1 `h1` `var(--fs-3xl)` (`26px`), mục `h2` `var(--fs-2xl)` (`22px`), khối con `h3` `var(--fs-xl)` (`19px`); bỏ mọi cỡ `< 12px`, đổi `700`/`900` về `var(--fw-semibold)` (`600`) | **Nặng** |
| `real-estate-backend/.../templates/property/list.html:43-126`, `property/edit.html:23-29`, `static/css/staff-workspace.css:35` (`.form-control`, `.form-select`, `.ts-control`) `[Đang sửa]` | Viền `#dee2e6`/`#cbd4df` tương phản `< 3:1`; ô lọc cao `38px` (`#search-ward` lộ `24px`), `staff-workspace` cao `42px` chữ `14px` ở `390px` | Dùng viền `1px solid var(--c-line-strong)` (`#868c9b`), `min-height: var(--control-h)` (`44px`/`48px`), cỡ chữ `var(--fs-input)` (`15px`/`16px`) | **Vừa** |
| `real-estate-backend/.../templates/layout/header.html:20`, `property/list.html:202-227`, `user/list.html:145-171`, `index.html:39,65,91` (`.btn-sm`, `.rounded-pill`) `[Đang sửa]` | Nút "Đăng xuất" và `.btn-sm` ("Giao", "Sửa", "Xóa") chỉ cao `31px` (`14px`); nút và badge dùng `rounded-pill` (`800px`) | Nút nhỏ dùng `min-height: var(--control-h-sm)` (`38px`/`44px`), chữ `var(--fs-sm)` (`13px`) `600`; bỏ `rounded-pill`, nút bo `--r-sm` (`8px`), badge bo `--r-xs` (`4px`) | **Vừa** |
| `real-estate-backend/.../templates/property/list.html:150-158`, `user/list.html:92-101`, `interaction/list.html:85-95`, `district/list.html:29-36` (`table thead th`) `[Đang sửa]` | `thead` ép `text-transform: uppercase; letter-spacing: 0.5px; font-size: 0.85rem (13.6px); fw: 700` khó đọc dấu tiếng Việt | Bỏ `uppercase` và `letter-spacing: 0.5px`; dùng `var(--fs-sm)` (`13px`) hoặc `var(--fs-xs)` (`12px`), `var(--fw-semibold)` (`600`), màu `var(--c-ink-2)` | **Vừa** |
| `real_estate_frontend-web/src/screens/support/SupportScreens.tsx:101` (`.legal-page > small`) | Chữ `<small>` đã đúng `--fs-sm` (`13px`) nhưng màu thừa hưởng `--c-ink` | Đặt `.legal-page > small { color: var(--c-ink-2); }` | **Nhẹ** |
| `real_estate_frontend-web/src/styles/admin.css:181` (`.price-track`) | Bo góc `3px` ngoài thang `--r-xs` (`4px`) | Đổi `border-radius: var(--r-xs)` (`4px`) | **Nhẹ** |
| `real-estate-backend/.../templates/index.html:24,50,76`, `property/list.html:26,147`, `user/list.html:26,88` (`.card.shadow-sm.rounded-4`) `[Đang sửa]` | Mọi khung phẳng trên trang Admin bo `16px` (`rounded-4`) kèm đổ bóng `shadow-sm` không viền | Khung trên mặt trang dùng `border: 1px solid var(--c-line)`, `border-radius: var(--r-md)` (`12px`), `box-shadow: none` | **Nhẹ** |
| `real-estate-backend/.../templates/login.html:36,59` & `layout/footer.html:3` `[Đang sửa]` | Lẫn chữ tiếng Anh `"Sign in"`, placeholder `"your@email.com"`, chân trang `"REAL ESTATE SYSTEM ADMIN"` | Việt hóa đồng nhất với web: `"Đăng nhập"`, `"Nhập tên tài khoản"`, `"© 2026 Nhà Thật · Trang quản trị"` | **Nhẹ** |

## 4. Quy tắc ánh xạ Bootstrap 5 (`--bs-*`) của Admin sang token Web

Nạp chung file `tokens.css` (hoặc bản sao nguyên vẹn) trước stylesheet Admin và ghi đè ở `:root` cùng các lớp gốc của Bootstrap:

| Biến / lớp Bootstrap 5 | Ánh xạ sang token `tokens.css` | Hiệu lực đồng bộ |
| --- | --- | --- |
| `--bs-font-sans-serif`, `--bs-body-font-family` | `var(--font-sans)` | Toàn bộ Admin dùng `Hanken Grotesk` |
| `--bs-body-font-size`, `--bs-body-line-height`, `--bs-body-font-weight` | `var(--fs-md)` (`15px`), `var(--lh-body)` (`1.6`), `var(--fw-regular)` (`400`) | Khớp nhịp đọc với trang người bán |
| `--bs-body-color`, `--bs-emphasis-color`, `--bs-heading-color` | `var(--c-ink)` (`#1b1d24`) | Xóa màu xám đen `#212529` và xanh `#1a2b4c` |
| `--bs-secondary-color`, `--bs-tertiary-color` | `var(--c-ink-2)` (`#4a4f5c`), `var(--c-ink-3)` (`#626878`) | Chuẩn hóa `.text-muted`, chú thích và placeholder |
| `--bs-body-bg`, `--bs-secondary-bg`, `--bs-tertiary-bg` | `var(--c-bg-subtle)` (`#f6f6f8`) cho nền vỏ admin, `var(--c-bg)` cho panel, `var(--c-bg-sunken)` cho `thead`/rãnh | Bỏ màu nền lạnh `#f4f7f9` |
| `--bs-border-color`, viền `.form-control` / `.form-select` / `.ts-control` | Khung/bảng dùng `var(--c-line)` (`#dfe1e7`); ô nhập & nút phụ bắt buộc `var(--c-line-strong)` (`#868c9b`) | Đạt tương phản `>= 3.1:1` cho mọi ô nhập |
| `--bs-primary`, `--bs-link-color`, `--bs-link-hover-color` | Nút chính `--c-brand` (`#d43812`, hover `--c-brand-hover`); liên kết chữ `--c-brand-ink` (`#a82a0b`) | Đồng nhất màu hành động chính và liên kết |
| `--bs-success` / `-bg-subtle`, `--bs-warning` / `-bg-subtle`, `--bs-danger` / `-bg-subtle`, `--bs-info` / `-bg-subtle` | `--c-ok` / `--c-ok-soft`, `--c-warn` / `--c-warn-soft`, `--c-danger` / `--c-danger-soft`, `--c-info` / `--c-info-soft` | Trạng thái "Đang mở bán / Chờ duyệt / Từ chối" giống hệt `.status-badge` của người bán |
| `--bs-border-radius-sm`, `--bs-border-radius`, `--bs-border-radius-lg`, `--bs-border-radius-xl`, `--bs-border-radius-pill` | `var(--r-xs)` (`4px`), `var(--r-sm)` (`8px`), `var(--r-md)` (`12px`), `var(--r-lg)` (`16px`), khóa `--bs-border-radius-pill: var(--r-sm)` | Triệt tiêu hoàn toàn bo góc viên thuốc |
| `.fw-bold`, `b`, `strong`, `.btn`, `.form-label`, `.badge` | Ghi đè `.fw-bold, strong, b { font-weight: var(--fw-semibold) !important; }`; `.btn` cao `var(--control-h)`, `.btn-sm` cao `var(--control-h-sm)` | Xóa hẳn độ đậm `700` ngoài chuẩn, đảm bảo vùng chạm |

## 5. Đề xuất làm giao diện đẹp và liền mạch hơn

1. Trên `/admin/*`, bỏ thanh tiêu đề trên cùng nền tối để gộp thông tin tài khoản và nút đăng xuất vào cuối cột trái `16.5rem` (`264px`) nền trắng theo `admin.css`.
2. Trên `/admin/properties-list`, thay hàng `13` ô lọc dàn trải bằng dải chip trạng thái (`Tất cả`, `Chờ duyệt`, `Đang mở bán`, `Từ chối`) kèm một ô tìm nhanh và ngăn kéo "Bộ lọc nâng cao" giống `/properties`.
3. Trên `/admin/properties-list`, hiển thị ảnh đại diện `4:3` bo `8px` bên cạnh tiêu đề tin và định dạng giá thành `"7,8 tỷ"` / `"15,5 triệu/tháng"` màu `--c-brand-ink` thay vì dãy số thô `7,800,000,000` màu đỏ Bootstrap.
4. Trên `/admin/properties-edit-*`, đưa khối "Xét duyệt bài đăng" kèm ảnh thực tế và thông số tóm tắt lên khung dính bên phải giống `.listing-review-card` của `/seller/properties/:id` để nhân viên duyệt ngay không phải cuộn hết biểu mẫu.
5. Trên `/seller/properties` và `/seller/overview`, tô màu giá `.seller-row-side strong` bằng `--c-brand-ink` cỡ `--fs-lg` (`17px`) đậm `600` để khớp thị giác với thẻ tin bên trang mua thuê.
6. Trên `/account` và `/messages`, đồng bộ khung ảnh đại diện sang cùng một thành phần tròn nền `--c-brand-soft` chữ `--c-brand-ink` thay vì nơi dùng nền xám `--c-bg-sunken`, nơi dùng nền cam nhạt.
7. Trên `/compare`, ghim cố định thanh tiêu đề ảnh + tên căn ở đỉnh màn hình khi cuộn dọc bảng thông số dài để người xem không quên cột nào ứng với căn nào ở `390px` và `1440px`.
8. Trên `/admin/`, thay ba thẻ mở biểu đồ popup đơn lẻ bằng dải chỉ số nền `--c-bg-subtle` kiểu `.seller-metrics` kết hợp danh sách "Tin chờ duyệt ngay" để trang mở đầu phục vụ việc vận hành thực tế.
