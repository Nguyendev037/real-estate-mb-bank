# Design system — Nhà Thật

## Direction

- **THESIS:** Câu nhu cầu của người dùng chính là giao diện. Hệ thống gạch chân phần nó hiểu và nói thẳng phần nó chưa hiểu.
- **OWN-WORLD:** Nền trắng, mực xanh đen, một mảng cam đỏ phủ kín phần đầu trang chủ. Nét gạch 3px là dấu nhận diện duy nhất. Ảnh luôn là ảnh của tin thật.
- **STORY:** Nói nhu cầu → thấy tin → đối chiếu với câu đã nói → hỏi AI chỗ còn thiếu → nhắn người thật.
- **FIRST VIEWPORT:** Trang chủ: mảng cam đỏ, h1 trắng, ô hỏi trắng, ảnh tin mới nhất chạm mép. Trang thao tác: việc cần làm nằm ngay đầu, không có khối giới thiệu.
- **FORM:** Trang chủ là Persuade. Tìm kiếm, chi tiết, đã lưu, tài khoản, người bán là Operate. FAQ và điều khoản là Read.
- **FINISH:** Phẳng. Bóng chỉ cho thứ nổi. Bo góc 4, 8, 12, 16. Nút co lại 3% khi nhấn. Không hiệu ứng trang trí.
- **PHẠM VI:** Web làm trước; app mobile (Flutter) chưa đổi theo, làm sau qua `docs/handoffs/WEB_TO_MOBILE_HANDOFF.md`.
- Nguồn gốc hướng thiết kế: chọn tay; công cụ `impeccable concept-seed` không chạy.

seed: none (unavailable)

## Mode

- Trang chủ: Persuade vừa đủ, dẫn thẳng vào tìm kiếm.
- Tìm kiếm, chi tiết, đã lưu, tài khoản và người bán: Operate, ưu tiên tốc độ và độ rõ.
- FAQ và điều khoản: Read.

## Tokens

### Màu

| Token | Mã | Dùng cho việc gì | Tương phản |
|---|---|---|---|
| `--c-brand` | `#d43812` | Nền nút chính, nét gạch | Chữ trắng: 4.80 |
| `--c-brand-hover` | `#b92f0d` | Hover nền nút chính | Chữ trắng: 6.04 |
| `--c-brand-active` | `#9c270a` | Nhấn nền nút chính | Chữ trắng: 7.75 |
| `--c-brand-ink` | `#a82a0b` | Chữ và liên kết cam đỏ | 6.99 trên trắng; 6.30 trên brand-soft |
| `--c-brand-soft` | `#fff0eb` | Nền chip, nền mục đang chọn | Chữ brand-ink: 6.30 |
| `--c-brand-line` | `#f6b9a6` | Viền trang trí vùng brand-soft | — |
| `--c-on-brand` | `#ffffff` | Chữ trên nền brand | 4.80 trên brand |
| `--c-on-brand-muted` | `#ffe3da` | Chữ phụ trên nền brand, chỉ chữ từ 24px hoặc 18.66px đậm | 3.94 trên brand |
| `--c-bg` | `#ffffff` | Nền trang | — |
| `--c-bg-subtle` | `#f6f6f8` | Dải phân khu, ô ảnh trống | Chữ ink-2: 7.58 |
| `--c-bg-sunken` | `#edeef1` | Skeleton, rãnh tab | Chữ ink-3: 4.80 |
| `--c-ink` | `#1b1d24` | Chữ chính | 16.82 trên trắng |
| `--c-ink-2` | `#4a4f5c` | Chữ phụ | 8.18 trên trắng; 7.58 trên subtle |
| `--c-ink-3` | `#626878` | Chú thích, placeholder | 5.56 trên trắng; 4.80 trên sunken |
| `--c-line` | `#dfe1e7` | Kẻ trang trí; không dùng làm viền input | 1.30 |
| `--c-line-strong` | `#868c9b` | Viền input, nút phụ | 3.36 trên trắng; 3.11 trên subtle |
| `--c-night` / `--c-on-night` / `--c-on-night-2` | `#1b1d24` / `#ffffff` / `#c3c7d1` | Footer, nền xem ảnh / chữ / chữ phụ trên night | 16.82 / 9.94 |
| `--c-ok` / `--c-ok-soft` | `#0b6b5d` / `#e6f4f1` | Đã duyệt, khớp / nền trạng thái ok | 6.41 trên trắng; 5.67 trên ok-soft |
| `--c-warn` / `--c-warn-soft` | `#7a4b00` / `#fff4d9` | Chờ duyệt / nền trạng thái warn | 7.41 trên trắng; 6.77 trên warn-soft |
| `--c-info` / `--c-info-soft` | `#24508f` / `#eaf1fb` | Thông tin trung tính / nền thông tin | 8.01 trên trắng; 7.05 trên info-soft |
| `--c-danger` / `--c-danger-soft` | `#9b1048` / `#fdedf2` | Lỗi, xóa / nền lỗi | 8.19 trên trắng; 7.25 trên danger-soft |
| `--c-danger-hover` | `#7e0a39` | Hover lỗi, xóa | Chữ trắng: 10.55 |
| `--c-danger-line` | `#e9a9be` | Viền trang trí lỗi | 1.93 |
| `--c-focus` / `--c-focus-inverse` | `#1b1d24` / `#ffffff` | Vòng focus / focus trên nền night | 16.82 trên trắng; 3.50 trên brand |
| `--c-scrim` | `rgb(27 29 36 / 0.56)` | Lớp phủ | — |

**Ba luật màu dễ sai**

1. Chữ cam đỏ cỡ thường trên nền sáng dùng `--c-brand-ink`, không dùng `--c-brand`. `--c-brand` chỉ đạt 4.80 trên trắng; trên `--c-bg-subtle` còn 4.44, trên `--c-brand-soft` còn 4.32, đều trượt 4.5.
2. Lỗi luôn đủ ba thứ: màu `--c-danger`, icon `CircleAlert`, câu chữ. Vẫn không phân biệt chỉ bằng màu.
3. Không có nút xóa nền đặc trong trang. Nút xóa là nút viền chữ đỏ mận kèm icon thùng rác. Nền đặc đỏ mận chỉ xuất hiện trong hộp xác nhận, nơi không có nút cam đỏ nào.

### Chữ

| Token | Giá trị | Dùng cho việc gì |
|---|---|---|
| `--font-sans` | `"Be Vietnam Pro", "Segoe UI", system-ui, -apple-system, Roboto, sans-serif` | Một họ duy nhất cho toàn bộ chữ |
| `--fw-regular` / `--fw-medium` / `--fw-semibold` / `--fw-bold` | `400` / `500` / `600` / `700` | Độ đậm chữ |
| `--fs-xs` | `0.75rem` (12px) | Chỉ nhãn trên ảnh, số đếm, nhãn thanh dưới |
| `--fs-sm` | `0.875rem` (14px) | Nhãn trường, dòng lỗi, chip |
| `--fs-md` | `1rem` (16px) | Thân chữ và mọi input |
| `--fs-lg` | `1.125rem` (18px) | Cỡ lớn |
| `--fs-xl` | `1.25rem` (20px) | Giá trên card, h3 |
| `--fs-2xl` | `1.5rem` (24px) | h2 trang thao tác |
| `--fs-3xl` | `1.875rem` (30px) | h1 trang thao tác |
| `--fs-4xl` | `2.375rem` (38px) | h2 trang chủ, giá trang chi tiết |
| `--fs-display` | `clamp(2.375rem, 1.55rem + 3.6vw, 4.5rem)` | Chỉ h1 trang chủ |
| `--lh-display` | `1.16` | Đủ chỗ cho dấu chồng: Ấ, Ỗ, Ự |
| `--lh-heading` / `--lh-snug` / `--lh-body` | `1.25` / `1.4` / `1.6` | Tiêu đề / gọn / thân chữ |
| `--ls-display` / `--ls-heading` | `-0.03em` / `-0.015em` | Giãn chữ display / tiêu đề |
| `--measure` | `68ch` | Độ dài dòng đo |

Dùng Be Vietnam Pro 400, 500, 600, 700. Không trộn họ font khác.

### Khoảng cách (bậc 4px)

| Token | Giá trị | Ghi chú |
|---|---|---|
| `--sp-1` / `--sp-2` / `--sp-3` / `--sp-4` | `0.25rem` / `0.5rem` / `0.75rem` / `1rem` | 4 / 8 / 12 / 16px |
| `--sp-5` / `--sp-6` / `--sp-8` / `--sp-10` | `1.25rem` / `1.5rem` / `2rem` / `2.5rem` | 20 / 24 / 32 / 40px |
| `--sp-12` / `--sp-16` / `--sp-20` / `--sp-24` | `3rem` / `4rem` / `5rem` / `6rem` | 48 / 64 / 80 / 96px |
| `--section-y` | `clamp(3rem, 2rem + 4vw, 6rem)` | Khoảng cách dọc giữa các phần |

### Khung

- Kích thước: `--container: 80rem`; `--container-narrow: 45rem`; `--gutter: clamp(1rem, 0.5rem + 2.2vw, 2rem)`; `--assistant-w: 25rem`.
- Chiều cao: `--header-h: 4.5rem` (từ 767px trở xuống: `3.75rem`); `--bottom-nav-h: 4rem`; `--control-h: 3rem` (48px); `--control-h-sm: 2.75rem` (44px, mức chạm nhỏ nhất).
- Lớp: `--z-sticky: 20`; `--z-header: 30`; `--z-bottom-nav: 40`; `--z-assistant: 50`; `--z-overlay: 60`; `--z-toast: 70`.
- Nét gạch: `--mark-w: 3px`; `--mark-gap: 0.18em`.

### Bo góc

| Token | Giá trị | Dùng cho việc gì |
|---|---|---|
| `--r-xs` | `4px` | Nhãn trên ảnh, badge |
| `--r-sm` | `8px` | Nút, input, chip |
| `--r-md` | `12px` | Card, ảnh |
| `--r-lg` | `16px` | Dialog, sheet, ô hỏi lớn |
| `--r-round` | `50%` | Chỉ avatar và nút lưu trên ảnh |

Không có dạng viên thuốc.

### Bóng

| Token | Giá trị | Dùng cho việc gì |
|---|---|---|
| `--sh-1` | `0 1px 2px rgb(27 29 36 / 0.1), 0 2px 6px rgb(27 29 36 / 0.06)` | Lớp nổi nhẹ trên trang |
| `--sh-2` | `0 4px 12px rgb(27 29 36 / 0.1), 0 12px 28px rgb(27 29 36 / 0.1)` | Toast; lớp nổi trên trang |
| `--sh-3` | `0 8px 20px rgb(27 29 36 / 0.12), 0 24px 56px rgb(27 29 36 / 0.18)` | Lớp nổi lớn trên trang |

Chỉ cho thứ nổi trên trang. Đã có bóng thì không thêm viền.

### Chuyển động

| Token | Giá trị | Dùng cho việc gì |
|---|---|---|
| `--motion-fast` | `140ms` | Đổi màu, đổi viền |
| `--motion-press` | `160ms` | Nhấn nút, `scale(0.97)` |
| `--motion-state` | `200ms` | Menu, toast, chip |
| `--motion-panel` | `280ms` | Drawer, dialog, trợ lý AI |
| `--motion-route` | `320ms` | Chuyển trang, ảnh card sang ảnh chi tiết |
| `--motion-auth` | `400ms` | Luồng xác thực |
| `--ease-arrive` | `cubic-bezier(0.16, 1, 0.3, 1)` | Đường cong vào |
| `--ease-travel` | `cubic-bezier(0.65, 0, 0.35, 1)` | Đường cong di chuyển |
| `--ease-drawer` | `cubic-bezier(0.32, 0.72, 0, 1)` | Dialog mở 280ms |

- Nhấn chỉ co nút; không nhấc nút khi hover. Mọi hiệu ứng hover đặt trong `@media (hover: hover) and (pointer: fine)`.
- Reduced motion: bỏ chuyển động không thiết yếu; skeleton đứng yên.

## Signature move

- Nét gạch chân cam đỏ dày 3px (`--mark-w`, `--mark-gap`). Nghĩa duy nhất: "đã hiểu, đã khớp, đang ở đây".
- Dùng cho từ đã hiểu, mục điều hướng đang chọn, chữ "Thật" trong logo.
- Nền trắng là nền của mọi trang. Cam đỏ phủ kín đúng một chỗ: phần đầu trang chủ. Các trang còn lại chỉ có một nút cam đỏ mỗi vùng.
- Màu phụ: mực xanh đen cho chữ và footer; xanh két cho "đã duyệt, đã khớp"; đỏ mận cho lỗi.
- Hình: chỉ dùng ảnh của tin có thật. Bỏ toàn bộ ảnh Unsplash.
- Không dùng gradient, kính mờ, số 01/02/03, dạng viên thuốc, hình robot, hình lấp lánh, bong bóng chat ở góc.
- Card tin không khung, không nền, không bóng. Ảnh 4:3 `--r-md`; dưới là giá, tiêu đề, khu vực, thông số. Thiếu thông số nào bỏ hẳn thông số đó, không hiện "—"; diện tích dùng icon `Ruler`.

## Interaction

- Focus ring 3px rõ bằng `--c-focus`; vùng chạm tối thiểu 44px.
- Hover chỉ đổi màu, viền hoặc ảnh `scale(1.02)`; không đổi layout.
- Drawer và dialog quản lý focus; Esc và bấm nền đều đóng, trừ khi `busy`; focus về nút đã mở.
- Loading dùng skeleton `--c-bg-sunken` đúng cỡ nội dung, độ mờ 1 → 0.55 trong 1.2s. Reduced motion: đứng yên.
- Thông báo lỗi dùng `State tone="error"` có nút "Thử lại". Lỗi không bao giờ chỉ nằm trong toast.
- Mọi trang trừ trang chủ tải theo route bằng `lazy` của React Router. Khi đang tải, hiện vạch 3px `--c-brand` ở mép trên.
- Ảnh card bay sang ảnh chi tiết bằng `useViewTransitionState` của React Router; chỉ ảnh chi tiết mang `viewTransitionName: "property-hero"`. `PropertyRow` không đặt tên này. Không trộn `<ViewTransition>` của React.
- Skip link "Tới nội dung chính" là phần tử đầu tiên, trỏ tới `<main id="main" tabIndex={-1}>`.

## Components

| Component | Quy cách | Trạng thái |
|---|---|---|
| Nút chính `.button-primary` | Cao 48px, đệm ngang 20px, `--r-sm`, chữ 16px `--fw-semibold`, nền `--c-brand` | Hover `--c-brand-hover`; nhấn `--c-brand-active` + `scale(0.97)`; disabled nền `--c-bg-sunken`, chữ `--c-ink-3`, `cursor: not-allowed` |
| Nút phụ `.button-secondary` | Nền trắng, viền 1px `--c-line-strong`, chữ `--c-ink` | Hover viền `--c-ink`, nền `--c-bg-subtle` |
| Nút trầm `.button-quiet` | Không nền, không viền, chữ `--c-ink` | Hover nền `--c-bg-subtle` |
| Nút xóa `.button-danger` | Nền trắng, viền `--c-danger`, chữ `--c-danger`, kèm icon; trong `ConfirmDialog` nền đặc `--c-danger`, chữ trắng | Hover nền `--c-danger-soft`; nền đặc hover `--c-danger-hover` |
| Nút nhỏ, nút icon | `.button-small` cao 44px, đệm 16px; `.icon-button` 44×44, `--r-sm`, icon 20px, luôn có `aria-label` | Như trên; icon hover nền `--c-bg-subtle` |
| Input, select, textarea | Cao 48px, viền `--c-line-strong`, `--r-sm`, chữ 16px; nhãn 14px `--fw-semibold` ở trên, cách 6px | Focus viền + outline 3px `--c-focus`; lỗi viền `--c-danger`, dòng lỗi 14px có `CircleAlert` ở dưới, nối bằng `aria-describedby`; disabled nền `--c-bg-subtle` |
| Chip tiêu chí `.chip` | Cao 44px, `--r-sm`, nền `--c-brand-soft`, chữ `--c-brand-ink` 14px; cả chip là một nút, icon `X` 16px | `aria-label="Bỏ tiêu chí Quận 7"`; hover viền `--c-brand-line` |
| Badge `StatusBadge` | Chữ 13px `--fw-semibold`, đệm 3px 8px, `--r-xs`, nền `-soft` cùng tông, icon 14px | Không bấm được; `tone`: `ok`, `warn`, `danger`, `info`, `neutral` |
| Card tin | Không khung, nền, bóng; ảnh 4:3 `--r-md`; dưới là giá, tiêu đề, khu vực, thông số | Hover ảnh `scale(1.02)`, tiêu đề gạch chân; focus vòng quanh cả card |
| State | Căn trái, icon 24px, h2 20px, một câu, một hành động; không khung | `tone="error"` icon `--c-danger`, `role="alert"` |
| Skeleton | Khối `--c-bg-sunken`, đúng cỡ nội dung sẽ thay | Mờ 1 → 0.55 trong 1.2s; reduced motion đứng yên; mỗi cái có `role="status"` và chữ ẩn "Đang tải…" |
| Toast | Nền `--c-night`, chữ trắng, `--r-sm`, `--sh-2`; desktop góc trái dưới, mobile nằm trên thanh dưới | Tự đóng sau 5s, dừng khi hover hoặc focus; chỉ báo việc đã xong; lỗi không chỉ nằm trong toast |
| Dialog, ConfirmDialog | Dùng thẻ `<dialog>` gốc và `showModal()`; giữa tối đa 480px `--r-lg`; phải 400px cao hết màn; dưới là sheet mobile tối đa 90dvh | Mở 280ms `--ease-drawer`, đóng 200ms; Esc và bấm nền đóng trừ khi `busy`; focus về nút đã mở |
| Phân trang `Pagination` | Ô 44×44; trang đang xem nền `--c-ink`, chữ trắng; dạng `1 … 4 5 6 … 12` | `aria-current="page"` |

**Hợp đồng component dùng chung**

- `StatusBadge`: `tone`, `icon?`, `children`; `PageHeader`: `title`, `description?`, `action?` (h1 mọi trang trừ trang chủ); `State`: `icon`, `title`, `text`, `action?`, `tone?`; `Pagination`: `page`, `totalPages`, `hrefFor`, `label`.
- `SkeletonCards` / `SkeletonRows` / `SkeletonBlock`: mặc định 6 card / 4 hàng; mỗi cái tự có `role="status"` và chữ ẩn "Đang tải…".
- `Dialog`: `open`, `onClose`, `title`, `side?`, `footer?`, `children`. `ConfirmDialog` thêm `onConfirm`, `confirmLabel`, `cancelLabel?`, `busy?`, `error?`.
- `toast(message, action?)`; `ToastHost` gắn một lần trong `App.tsx`. Hàm `formatMoney`, `formatDate`, `formatDay`, `formatArea`, `statusLabel`, `statusTone` ở `src/utils/format.ts`.
- `PropertyCard`: `property`, `priority?`, `children?` (children nằm dưới thông số). `PropertyRow`: `property`, `children?` (hàng ngang, ảnh 120×90).
- `AssistantContext` / `useAssistant`: `isOpen`, `ask({ question?, property?, send? })`, `close()`. `send` mặc định `false`: câu hỏi chỉ điền sẵn, người dùng tự bấm gửi.

## Seller listing form

- `/seller/post` dùng ba bước: thông tin, ảnh, xem lại và gửi.
- Giữ các trường được mount khi đổi bước để quay lại sửa vẫn còn bản nháp. Không hứa lưu sau khi tải lại trang.
- Gom thông tin bắt buộc thành nhóm giao dịch/giá và khu vực/pháp lý; thông số phụ mở khi cần.
- Hiện số VND chính xác cạnh ô giá. Xem trước ảnh đã chọn, thêm/xóa tệp, kiểm tra giới hạn 5 ảnh JPG/PNG trước khi gửi.
- Xem lại dùng giá trị hiện tại và ảnh đã chọn. Giải thích việc duyệt tin rõ ràng; chỉ xác nhận đã nhận sau khi API phản hồi.
- Chuyển focus tới tiêu đề bước khi đổi bước và tới ô liên quan khi kiểm tra lỗi. Khóa yêu cầu cuối bằng spinner tới khi xong.
- Desktop: form kèm cột hướng dẫn hẹp. Mobile: một cột, nút chính toàn chiều rộng.

## Responsive layout

- Mobile từ 360px: một cột. Header 60px chỉ còn logo, Tin nhắn và tài khoản hoặc "Đăng nhập"; bỏ nút ba gạch.
- BottomNav hiện dưới 768px, cao `--bottom-nav-h` cộng `env(safe-area-inset-bottom)`. Người mua: Trang chủ, Tìm nhà, Hỏi AI, Đã lưu, Tài khoản. Người bán: Tổng quan, Tin đăng, Đăng tin, Khách hàng, Tin nhắn. Mục đang chọn dùng chữ `--c-brand-ink` đậm + nét gạch, có `aria-current="page"`.
- Ẩn BottomNav ở `/login`, `/register`, `/sso-callback`, `/properties/:id`, `/seller/post`; `body` luôn có `padding-bottom` bằng chiều cao thanh đang hiện.
- Desktop từ 1024px: container tối đa 80rem; header sticky cao 72px, nền trắng, kẻ dưới `--c-line`; logo chữ "Nhà Thật" đậm 20px, chữ "Thật" có nét gạch; mục đang chọn có nét gạch 3px; "Mua" tới `/properties?typeId=1`, "Thuê" tới `/properties?typeId=2`, bỏ menu con.
- SellerLayout desktop: cột trái 240px nền trắng, kẻ phải; mục đang chọn nền `--c-brand-soft`, chữ `--c-brand-ink`; cuối cột có "Hỏi trợ lý AI" và "Về trang tìm nhà". Mobile bỏ khối menu 2 cột, dùng header mỏng và BottomNav.
- Footer nền `--c-night`, giữ nguyên link và thông tin liên hệ hiện có. Danh sách desktop có sidebar, grid 2–3 cột.
- Trang chủ desktop: phần đầu cam đỏ phủ hết chiều ngang, chia 7/5. Trái: h1 trắng "Nói một câu, thấy nhà thật.", câu phụ, ô hỏi trắng lớn (gõ tới đâu, phần hiểu được gạch chân tới đó), nút chính "Tìm nhà", nút phụ "Hỏi trợ lý AI", hai hoặc ba câu mẫu ghép từ quận có tin thật. Phải: ảnh tin mới nhất chạm mép phải màn hình kèm giá và quận thật; chưa tải xong để khối màu nhạt cùng cỡ; API lỗi hoặc không có tin thì bỏ cột, ô hỏi rộng 10 cột.
- Trang chủ desktop, các phần tiếp theo: "Tin vừa được duyệt" (một tin lớn trái, bốn tin dạng hàng phải, link "Xem tất cả tin", không lặp tin ở phần đầu); "Đang có nhà ở đâu" (quận dạng chữ lớn kèm số tin từ API, không ảnh thành phố); "Chưa rõ mình cần gì? Hỏi trước đã." (ba câu hỏi bấm được mở trợ lý AI, không dựng hội thoại giả); "Có nhà cần bán hoặc cho thuê?" (quy trình thật: nhập thông tin, thêm tối đa 5 ảnh, nhân viên duyệt; nút "Đăng tin"); footer nền mực.
- Trang chủ mobile từ 360px: thứ tự h1, câu phụ, ô hỏi, hai nút chia đôi hàng, câu mẫu, ảnh tin mới nhất tỉ lệ 16:11 chạm hai mép; BottomNav cao 64px.

## Nên làm và không nên làm

| Nên làm | Không nên làm |
|---|---|
| Giữ câu nhu cầu và phần đã hiểu xuyên suốt hành trình. | Không dùng gradient, kính mờ, số 01/02/03, dạng viên thuốc, hình robot, hình lấp lánh, bong bóng chat ở góc. |
| Dùng `--c-brand-ink` cho chữ và liên kết cam đỏ cỡ thường trên nền sáng; dùng `--c-brand` cho nền nút chính và nét gạch. | Không dùng `--c-brand` làm chữ cam đỏ cỡ thường trên nền sáng. |
| Dùng ảnh tin thật; thiếu dữ liệu thì bỏ thông số. | Không dùng ảnh Unsplash; không hiện "—" khi thiếu dữ liệu. |
| Lỗi đủ màu `--c-danger`, icon `CircleAlert`, câu chữ; luôn có hành động tiếp theo. | Không phân biệt lỗi chỉ bằng màu; lỗi không chỉ nằm trong toast; không nút xóa nền đặc trong trang. |
| Mỗi vùng chỉ một nút cam đỏ chính; hover chỉ đổi màu, viền hoặc ảnh; nhấn co nút. | Không nhấc nút khi hover; không hiệu ứng trang trí; không bỏ qua reduced motion. |
| Dùng token trong `tokens.css`; dùng Be Vietnam Pro 400, 500, 600, 700. | Không viết cứng mã màu, cỡ chữ, bo góc; không trộn họ font khác. |
| Web làm trước, ghi bàn giao sang Mobile. | Không tự sửa app Flutter khi đang làm web. |
