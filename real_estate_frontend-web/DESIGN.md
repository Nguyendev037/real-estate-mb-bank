# Design system - Nhà Thật

## Direction

- **THESIS:** Câu nhu cầu của người dùng chính là giao diện. Hệ thống gạch chân phần nó hiểu và nói thẳng phần nó chưa hiểu.
- **OWN-WORLD:** Nền trắng, mực xanh đen, một mảng cam đỏ phủ kín phần đầu trang chủ. Nét gạch 3px là dấu nhận diện duy nhất. Ảnh luôn là ảnh của tin thật.
- **STORY:** Nói nhu cầu → thấy tin → đối chiếu với câu đã nói → hỏi AI chỗ còn thiếu → nhắn người thật.
- **FIRST VIEWPORT:** Trang chủ: mảng cam đỏ, h1 trắng, ô hỏi trắng, dãy nhà phố từ tin thật. Trang thao tác: việc cần làm nằm ngay đầu, không có khối giới thiệu.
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
| `--c-brand-soft` | `#fff0eb` | Nền chip đang chọn, nền mục đang chọn | Chữ brand-ink: 6.30 |
| `--c-brand-line` | `#f6b9a6` | Viền trang trí vùng brand-soft | Không có |
| `--c-on-brand` | `#ffffff` | Chữ trên nền brand | 4.80 trên brand |
| `--c-on-brand-muted` | `#ffe3da` | Chữ phụ trên nền brand, chỉ chữ từ 24px hoặc 18.66px đậm | 3.94 trên brand |
| `--c-bg` | `#ffffff` | Nền trang | Không có |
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
| `--c-scrim` | `rgb(27 29 36 / 0.56)` | Lớp phủ | Không có |

**Ba luật màu dễ sai**

1. Chữ cam đỏ cỡ thường trên nền sáng dùng `--c-brand-ink`, không dùng `--c-brand`. `--c-brand` chỉ đạt 4.80 trên trắng; trên `--c-bg-subtle` còn 4.44, trên `--c-brand-soft` còn 4.32, đều trượt 4.5.
2. Lỗi luôn đủ ba thứ: màu `--c-danger`, icon `CircleAlert`, câu chữ. Vẫn không phân biệt chỉ bằng màu.
3. Không có nút xóa nền đặc trong trang. Nút xóa là nút viền chữ đỏ mận kèm icon thùng rác. Nền đặc đỏ mận chỉ xuất hiện trong hộp xác nhận, nơi không có nút cam đỏ nào.

### Chữ

| Token | Giá trị | Dùng cho việc gì |
|---|---|---|
| `--font-sans` | `"Hanken Grotesk", "Segoe UI", system-ui, -apple-system, Roboto, sans-serif` | Một họ duy nhất cho toàn bộ chữ; font tự lưu trong `public/fonts` |
| `--fw-regular` / `--fw-medium` / `--fw-semibold` / `--fw-bold` | `400` / `500` / `600` / `650` | Độ đậm chữ; `650` chỉ dùng cho chữ nét nhỏ `.ha-text` của hình nhà, logo là SVG nên không dùng font |
| `--fs-xs` | `0.75rem` (12px) | Chỉ nhãn trên ảnh, số đếm, nhãn thanh dưới |
| `--fs-sm` | `0.8125rem` (13px) | Địa chỉ, thông số, ghi chú, nhãn trường, dòng lỗi, chip |
| `--fs-md` | `0.9375rem` (15px) | Thân chữ, menu, nút, tiêu đề thẻ |
| `--fs-input` | `0.9375rem` (15px); từ 767px trở xuống hoặc con trỏ thô: `1rem` (16px) | Nội dung ô nhập để iPhone không tự phóng to |
| `--fs-lg` | `1.0625rem` (17px) | Giá trên card, câu dẫn |
| `--fs-xl` | `1.1875rem` (19px) | Giá thẻ ngang, h3 |
| `--fs-2xl` | `1.375rem` (22px) | h2 trang thao tác |
| `--fs-3xl` | `1.625rem` (26px) | h1 trang thao tác |
| `--fs-4xl` | `2rem` (32px) | h2 trang chủ, giá trang chi tiết |
| `--fs-display` | `clamp(2.125rem, 1.55rem + 2.5vw, 3.5rem)` | Chỉ h1 trang chủ |
| `--lh-display` | `1.12` | Đủ chỗ cho dấu chồng: Ấ, Ỗ, Ự |
| `--lh-heading` / `--lh-snug` / `--lh-body` | `1.25` / `1.4` / `1.6` | Tiêu đề / gọn / thân chữ |
| `--ls-display` / `--ls-heading` | `-0.028em` / `-0.014em` | Giãn chữ display / tiêu đề |
| `--measure` | `68ch` | Độ dài dòng đo |

Dùng Hanken Grotesk (tự lưu trong `public/fonts`, giấy phép OFL). Không trộn họ font khác. Logo vẽ bằng SVG nét, không dùng font; độ đậm 650 (`--fw-bold`) chỉ dùng cho chữ nét nhỏ `.ha-text` của hình nhà.

### Khoảng cách (bậc 4px)

| Token | Giá trị | Ghi chú |
|---|---|---|
| `--sp-1` / `--sp-2` / `--sp-3` / `--sp-4` | `0.25rem` / `0.5rem` / `0.75rem` / `1rem` | 4 / 8 / 12 / 16px |
| `--sp-5` / `--sp-6` / `--sp-8` / `--sp-10` | `1.25rem` / `1.5rem` / `2rem` / `2.5rem` | 20 / 24 / 32 / 40px |
| `--sp-12` / `--sp-16` / `--sp-20` / `--sp-24` | `3rem` / `4rem` / `5rem` / `6rem` | 48 / 64 / 80 / 96px |
| `--section-y` | `clamp(3rem, 2rem + 4vw, 6rem)` | Khoảng cách dọc giữa các phần |

### Khung

- Kích thước: `--container: 80rem`; `--container-narrow: 45rem`; `--gutter: clamp(1rem, 0.5rem + 2.2vw, 2rem)`; `--assistant-w: 25rem` (token gốc).
- Dải trợ lý bên trái: `.assistant-rail` rộng `calc(var(--sp-16) + var(--sp-2))` = `4.5rem` (72px); `#main` và `.site-footer` lùi vào `margin-inline-start: 4.5rem`. Khi bảng trợ lý mở thành cột, `--assistant-w` đặt lại `22.5rem` (360px) và lề này là `22.5rem`.
- Chiều cao: `--header-h: 4rem` (từ 767px trở xuống: `3.75rem`); `--bottom-nav-h: 4rem`; `--control-h: 2.75rem` (44px; cảm ứng hoặc từ 767px trở xuống: `3rem` = 48px); `--control-h-sm: 2.375rem` (38px; cảm ứng hoặc từ 767px trở xuống: `2.75rem` = 44px).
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

- Nhấn chỉ co nút; không nhấc nút khi hover. Phần lớn hiệu ứng hover đặt trong `@media (hover: hover)`; hover ảnh thẻ dùng thêm `(pointer: fine)`.
- Reduced motion: bỏ chuyển động không thiết yếu; skeleton đứng yên.

## Signature move

- Nét gạch chân cam đỏ dày 3px (`--mark-w`, `--mark-gap`). Nghĩa duy nhất: "đã hiểu, đã khớp, đang ở đây".
- Dùng cho từ đã hiểu, mục điều hướng đang chọn. Logo vẽ nét riêng, không dùng gạch chân.
- Nền trắng là nền của mọi trang. Nền cam đỏ phủ kín phần đầu trang chủ và khối cuối trang giới thiệu; các vùng còn lại chỉ có một nút cam đỏ chính.
- Màu phụ: mực xanh đen cho chữ và footer; xanh két cho "đã duyệt, đã khớp"; đỏ mận cho lỗi.
- Hình: chỉ dùng ảnh của tin có thật. Bỏ toàn bộ ảnh Unsplash.
- Gradient chỉ dùng cho cảnh trời, vỉa hè, lớp phủ trong cảnh và rãnh thanh kéo ở trang chủ và trang giới thiệu: `home.css` có `.street-strip` (vỉa hè) và `input[type="range"]` (rãnh kéo); `landing.css` có `.night-houses` (vỉa hè), `.desk-listing::after` (vệt sáng quét) và `.desk-listing [data-look]` (nền đánh dấu). Không dùng gradient cho chữ, nút, thẻ. Cấm kính mờ, số 01/02/03, dạng viên thuốc, hình robot, hình lấp lánh, bong bóng chat ở góc.
- Card tin không khung, không nền, không bóng. Ảnh 4:3 `--r-md`; dưới là giá, tiêu đề, khu vực, thông số. Thiếu thông số nào bỏ hẳn thông số đó, không hiện dấu gạch dài; diện tích dùng icon `Ruler`.

## Interaction

- Focus ring toàn cục 3px bằng `--c-focus`; ô nhập `focus-visible` đổi viền sang `--c-focus` với outline 2px, offset 0. Vùng chạm tối thiểu 44px trên màn hình cảm ứng (38px với chuột).
- Hover chủ yếu đổi màu, viền, nền hoặc ảnh `scale(1.02)`; riêng mục khu vực trang chủ đổi `padding-left` sang `--sp-2`, nhà đổi cửa sổ sáng đèn; không nhấc nút.
- Drawer và dialog quản lý focus; Esc và bấm nền đều đóng, trừ khi `busy`; focus về nút đã mở.
- Loading dùng skeleton `--c-bg-sunken` đúng cỡ nội dung, độ mờ 1 → 0.55 trong 1.4s. Reduced motion: đứng yên.
- Thông báo lỗi dùng `State tone="error"` có nút "Thử lại". Lỗi không bao giờ chỉ nằm trong toast.
- Mọi trang trừ trang chủ tải theo route bằng `lazy` của React Router. Khi đang tải, hiện vạch 3px `--c-brand` ở mép trên.
- Ảnh card bay sang ảnh chi tiết bằng `useViewTransitionState` của React Router; chỉ ảnh chi tiết mang `viewTransitionName: "property-hero"`. `PropertyRow` không đặt tên này. Không trộn `<ViewTransition>` của React.
- Skip link "Tới nội dung chính" là phần tử đầu tiên, trỏ tới `<main id="main" tabIndex={-1}>`.

## Components

| Component | Quy cách | Trạng thái |
|---|---|---|
| Nút chính `.button-primary` | Cao `--control-h` (44px; cảm ứng 48px), đệm ngang 20px, `--r-sm`, chữ 15px `--fs-md` `--fw-semibold`, nền `--c-brand` | Hover `--c-brand-hover`; nhấn `--c-brand-active` + `scale(0.97)`; disabled nền `--c-bg-sunken`, chữ `--c-ink-3`, `cursor: not-allowed` |
| Nút phụ `.button-secondary` | Nền trắng, viền 1px `--c-line-strong`, chữ `--c-ink` | Hover viền `currentColor` (theo màu chữ), nền giữ `--c-bg` |
| Nút trầm `.button-quiet` | Không nền, không viền, chữ `--c-brand-ink` | Hover nền `--c-brand-soft` |
| Nút xóa `.button-danger` | Nền trắng, viền `--c-line-strong`, chữ `--c-danger`, kèm icon; trong `ConfirmDialog` nền đặc `--c-danger`, chữ trắng | Hover viền `currentColor` (theo `--c-danger`), nền giữ `--c-bg`; nền đặc hover `--c-danger-hover` |
| Nút nhỏ, nút icon | `.button-small` cao `--control-h-sm` (38px; cảm ứng 44px), đệm 16px; `.icon-button` 38×38 (cảm ứng 44×44), `--r-sm`, icon 20px, luôn có `aria-label` | Như trên; icon hover nền `--c-bg-sunken` |
| Input, select, textarea | Cao `--control-h` (44px; cảm ứng 48px), viền `--c-line-strong`, `--r-sm`, chữ 15px `--fs-input` (16px trên màn hình cảm ứng); nhãn 13px `--fs-sm` `--fw-semibold` ở trên, cách 8px | Focus viền `--c-focus` + outline 2px, offset 0; lỗi viền `--c-danger`, dòng lỗi 13px `--fs-sm` có `CircleAlert` ở dưới, nối bằng `aria-describedby`; disabled nền `--c-bg-subtle` |
| Chip tiêu chí `.chip` | Cao `--control-h-sm` (38px; cảm ứng 44px), `--r-sm`, viền `--c-line-strong`, nền trắng `--c-bg`, chữ `--c-ink` 13px `--fs-sm`; cả chip là một nút, icon `X` 16px | Khi chọn (`aria-pressed="true"` hoặc `.is-on`): viền `--c-brand`, nền `--c-brand-soft`, chữ `--c-brand-ink`, đậm `600`; hover viền `--c-ink`, chip đang chọn hover viền `--c-brand-ink`; `aria-label="Bỏ tiêu chí Quận 7"` |
| Badge `StatusBadge` | Chữ 13px `--fw-semibold`, đệm 3px 8px, `--r-xs`, icon 15px; `neutral` nền `--c-bg-sunken` chữ `--c-ink-2`, các tông còn lại nền `-soft` chữ cùng tông | Không bấm được; `tone`: `ok`, `warn`, `danger`, `info`, `neutral` |
| Card tin | Không khung, nền, bóng; ảnh 4:3 `--r-md`; dưới là giá, tiêu đề, khu vực, thông số | Hover ảnh `scale(1.02)`, tiêu đề gạch chân; focus vòng quanh cả card |
| State | Căn trái, icon 32px, h2 22px `--fs-2xl`, một câu, một hành động; không khung | `tone="error"` icon `--c-danger`, `role="alert"` |
| Skeleton | Khối `--c-bg-sunken`, đúng cỡ nội dung sẽ thay | Mờ 1 → 0.55 trong 1.4s; reduced motion đứng yên; mỗi cái có `role="status"` và chữ ẩn "Đang tải…" |
| Toast | Nền `--c-night`, chữ trắng, `--r-sm`, `--sh-3`; desktop giữa cạnh dưới, mobile nằm trên thanh dưới | Tự đóng sau 5s, dừng khi hover hoặc focus; chỉ báo việc đã xong; lỗi không chỉ nằm trong toast |
| Dialog, ConfirmDialog | Dùng thẻ `<dialog>` gốc và `showModal()`; giữa tối đa 480px `--r-lg`; phải 400px rộng, cao hết màn, không bo góc; dưới là sheet mobile tối đa 90dvh, bo trên `--r-lg` | Chuyển cảnh `transform` 280ms `--ease-drawer`, `opacity` 200ms; Esc và bấm nền đóng trừ khi `busy`; focus về nút đã mở |
| Phân trang `Pagination` | Ô `--control-h-sm` (38×38; cảm ứng 44×44); trang đang xem nền `--c-ink`, chữ trắng; dạng `1 … 4 5 6 … 12` | `aria-current="page"` |

**Hợp đồng component dùng chung**

- `StatusBadge`: `tone`, `icon?`, `children`; `PageHeader`: `title`, `description?`, `action?` (h1 mọi trang trừ trang chủ); `State`: `icon`, `title`, `text`, `action?`, `tone?`; `Pagination`: `page`, `totalPages`, `hrefFor`, `label`.
- `SkeletonCards` / `SkeletonRows` / `SkeletonBlock`: mặc định 6 card / 4 hàng; mỗi cái tự có `role="status"` và chữ ẩn "Đang tải…".
- `Dialog`: `open`, `onClose`, `title`, `side?`, `footer?`, `children`. `ConfirmDialog` thêm `onConfirm`, `confirmLabel`, `cancelLabel?`, `busy?`, `error?`.
- `toast(message, action?)`; `ToastHost` gắn một lần trong `App.tsx`. Hàm `formatMoney`, `formatDate`, `formatDay`, `formatArea`, `statusLabel`, `statusTone` ở `src/utils/format.ts`.
- `PropertyCard`: `property`, `priority?`, `children?` (children nằm dưới thông số). `PropertyRow`: `property`, `children?` (hàng ngang, ảnh 120×90; mobile 104×78).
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

- Mobile từ 360px: một cột. Header 60px còn logo, nút thông báo tin nhắn, nút "Đăng nhập" khi chưa đăng nhập và nút mở menu ba gạch; ẩn nút "Hỏi trợ lý AI", "Tin đã lưu" và liên kết tài khoản.
- BottomNav hiện dưới 768px, cao `--bottom-nav-h` cộng `env(safe-area-inset-bottom)`. Người mua: Trang chủ, Tìm nhà, Hỏi AI, Đã lưu, Tài khoản. Người bán: Tổng quan, Tin đăng, Đăng tin, Khách hàng, Tin nhắn. Mục đang chọn dùng chữ `--c-brand-ink` đậm + nét gạch, có `aria-current="page"`.
- Ẩn BottomNav ở `/login`, `/register`, `/sso-callback`, `/properties/:id`, `/seller/post`; `body` luôn có `padding-bottom` bằng chiều cao thanh đang hiện.
- Desktop từ 1024px: container tối đa 80rem; header sticky cao 64px, nền trắng, kẻ dưới `--c-line`; logo SVG cao 34px, dấu ngôi nhà trong bong bóng `--c-brand`, chữ "Nhà Thật" là nét vẽ; mục đang chọn có nét gạch 3px; "Mua" tới `/properties?typeId=1`, "Thuê" tới `/properties?typeId=2`, bỏ menu con.
- SellerLayout desktop: cột trái rộng 16rem (256px; dưới 1100px còn 13.5rem = 216px) nền trắng, kẻ phải; mục đang chọn nền `--c-brand-soft`, chữ `--c-brand-ink`; cuối cột có "Hỏi trợ lý AI" và "Về trang tìm nhà". Mobile bỏ khối menu, dùng header mỏng và BottomNav.
- Footer nền `--c-night`, giữ nguyên link và thông tin liên hệ hiện có. Lưới desktop 4 cột (`1.6fr 1fr 1fr 1.2fr`); mobile 2 cột, mục đầu và mục cuối trải hết chiều ngang.
- Trang chủ desktop: `.hero` nền `--c-brand` phủ hết chiều ngang; `.hero-copy` căn giữa rộng tối đa 47rem, có h1 "Nói một câu, thấy nhà thật.", câu phụ, ô hỏi hero trắng, nút chính, nút phụ "Hỏi trợ lý AI" và tối đa 3 câu mẫu; dưới là `.street` dãy nhà ngang (vỉa hè `--walk: 14px`, nhà theo `--street-scale: 1.14`), mỗi nhà là một tin thật; chưa có tin thì khối rỗng cao 18rem.
- Trang chủ desktop, các phần tiếp theo: "Tin vừa được duyệt" lưới 4 cột (dưới 1099px còn 3 cột); "Bạn xem gần đây"; "Ngân sách này thì có gì?"; "Nhà đang có ở đâu" chia 7/5; "Đang xem căn nào, hỏi luôn căn đó."; công cụ tính chia 5/7; FAQ chia 4/8; "Thêm nhà của bạn vào phố" chia 6/6; footer nền mực.
- Trang chủ mobile từ 360px: `.street` thu còn `--street-scale: 0.82`, dải cao 15rem; `.latest-grid` và `.budget-results` thành dải vuốt ngang; các khối lớn xếp một cột; BottomNav cao 64px.

## Logo (dấu ngôi nhà trong lời nói)

`src/components/brand/Logo.tsx` vẽ logo bằng SVG `viewBox="0 0 280 64"`, không dùng chữ HTML nên không phụ thuộc font. Bên trái là dấu ngôi nhà nằm trong bong bóng lời nói, tô `--c-brand`. Chữ "Nhà Thật" là các nét vẽ riêng, lấy `currentColor` nên đổi màu theo nền, ví dụ `--c-on-night` trên nền tối của quản trị; cuối chữ có dấu chấm `--c-brand`. Liên kết có `aria-label="Nhà Thật, về trang chủ"`, SVG có `aria-hidden="true"`. CSS đặt `.logo svg` cao 34px, rộng tự động; `.logo` có vùng chạm tối thiểu `--control-h-sm`. Bản gốc ở `design/logo/c`.

## Khung quản trị

- Menu trái nền tối `--c-night`, rộng `16.5rem`, dính trên desktop; mục đang chọn nền `--c-brand`, chữ `--c-on-brand`. Dưới 1000px menu thành ngăn kéo rộng tối đa `18rem` hoặc 86vw, có thanh trên nền tối và lớp phủ `--c-scrim`; chuyển trang, bấm lớp phủ hoặc Esc thì đóng.
- Dưới 767px bảng `.admin-table.is-list` chuyển mỗi hàng thành thẻ: ẩn `thead`, hàng có viền và bo `--r-md`, mỗi ô hiện nhãn từ `data-label`; `DataTable` giữ `role="table"` để trình đọc màn hình hiểu cấu trúc bảng.
- Khối "Trực hôm nay" nằm cuối menu, lấy dữ liệu `workspace.today` của hai ca: hiện giờ ca, nhãn "Đang trực" cho ca hiện tại, tên và avatar người trực, dấu "Bạn" cho chính mình. Chưa có người thì quản trị viên thấy link xếp lịch, nhân viên thấy câu chưa có ai. Khi đang tải có khung giữ chỗ cao `11rem`.

## Trang giới thiệu

`/gioi-thieu` gồm các cảnh theo chiều cuộn: phố đêm chuyển dần sang cam đỏ bằng `color-mix` giữa `--c-night` và `--c-brand` theo biến `--dawn`, bàn đọc tin nền trắng, việc trợ lý làm được nền `--c-brand-soft`, xây nhà nền trắng và khối cuối nền cam đỏ chữ trắng với mặt đường trắng. `scroll.ts` ghi tiến độ từng cảnh dính vào biến CSS `--p` từ 0 đến 1; `--p` điều khiển chữ gõ, tách bộ lọc, đèn nhà sáng, xe máy chạy và trời chuyển màu.

Khi người dùng chọn giảm chuyển động, CSS bỏ ghim cảnh, bỏ trượt và đặt `--p: 1`; `usePinned` trả ngay nấc cuối, không gắn sự kiện cuộn, nên trang thành bản tĩnh đã kể xong.

## Nên làm và không nên làm

| Nên làm | Không nên làm |
|---|---|
| Giữ câu nhu cầu và phần đã hiểu xuyên suốt hành trình. | Không dùng gradient cho chữ, nút, thẻ; gradient chỉ ở cảnh trời, vỉa hè, lớp phủ trang chủ/trang giới thiệu và rãnh thanh kéo. Không dùng kính mờ, số 01/02/03, dạng viên thuốc, hình robot, hình lấp lánh, bong bóng chat ở góc. |
| Dùng `--c-brand-ink` cho chữ và liên kết cam đỏ cỡ thường trên nền sáng; dùng `--c-brand` cho nền nút chính và nét gạch. | Không dùng `--c-brand` làm chữ cam đỏ cỡ thường trên nền sáng. |
| Dùng ảnh tin thật; thiếu dữ liệu thì bỏ thông số. | Không dùng ảnh Unsplash; không hiện dấu gạch dài khi thiếu dữ liệu. |
| Lỗi đủ màu `--c-danger`, icon `CircleAlert`, câu chữ; luôn có hành động tiếp theo. | Không phân biệt lỗi chỉ bằng màu; lỗi không chỉ nằm trong toast; không nút xóa nền đặc trong trang. |
| Mỗi vùng chỉ một nút cam đỏ chính; hover đổi màu, viền, nền hoặc ảnh; nhấn co nút. | Không nhấc nút khi hover; không hiệu ứng trang trí; không bỏ qua reduced motion. |
| Dùng token trong `tokens.css`; dùng Hanken Grotesk 400, 500, 600; 650 chỉ cho chữ nét nhỏ `.ha-text` của hình nhà. | Không viết cứng mã màu, cỡ chữ, bo góc; không trộn họ font khác; không dùng font cho logo. |
| Web làm trước, ghi bàn giao sang Mobile. | Không tự sửa app Flutter khi đang làm web. |
