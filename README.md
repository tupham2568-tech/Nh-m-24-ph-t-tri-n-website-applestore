# Apple Store VN — Cửa hàng trực tuyến (static site + Supabase)

Trang bán hàng tĩnh (HTML/CSS/JS thuần) cho iPhone, iPad, Mac, Watch, AirPods, phụ kiện.
Dữ liệu nghiệp vụ (sản phẩm, đơn hàng, tài khoản, đánh giá, giỏ) nằm trên Supabase;
cấu hình kết nối ở `js/config.js`.

## Điểm vào

| Trang | Vai trò |
| --- | --- |
| `index.html` | Cửa hàng: danh sách, chi tiết sản phẩm, giỏ, thanh toán, đơn hàng, tài khoản |
| `admin.html` | Quản trị: báo cáo, sản phẩm, đơn hàng, khuyến mãi, khách hàng, dữ liệu & đồng bộ |
| `HUONG-DAN.html` | Hướng dẫn lưu dữ liệu cloud |
| `KIEM-THU.html` | Trang kiểm thử kỹ thuật |

Liên kết sâu tới sản phẩm: `index.html#sp-<id>` hoặc `index.html?sp=<id>`.

## Cấu trúc

- `css/style.css` — giao diện chung (nav, lưới sản phẩm, fiche produit, panier, quản trị).
- `css/specs.css` — bloc « Thông số kỹ thuật » kiểu CellphoneS + trình sửa trong quản trị.
- `js/data.js` — danh mục mặc định, phương thức/trạng thái thanh toán, vòng đời đơn.
- `js/store.js` — trạng thái trong bộ nhớ, `localStorage` cho giỏ khách.
- `js/ui.js` — `toast`, `closeModal`, `esc`, điều hướng `go()`.
- `js/auth.js`, `js/cloud.js` — đăng nhập Supabase, tải/ghi dữ liệu, tải ảnh Storage.
- `js/variants.js`, `js/pdp-visual.js` — biến thể dung lượng × màu, hình SVG/ảnh thật.
- `js/variant-editor.js` — trình sửa « Phiên bản & màu sắc riêng » của từng sản phẩm
  (trong hộp thoại sản phẩm ở `admin.html`).
- `js/specs.js` — thông số kỹ thuật: bộ mẫu theo dòng máy, khối xem trước, ngăn kéo
  « Xem tất cả › » có tab, trình sửa thông số trong hộp thoại sản phẩm.
- `js/shop.js`, `js/admin.js`, `js/promotions.js`, `js/upload.js`, `js/order-meta.js`.

## Phiên bản & màu sắc riêng của từng sản phẩm

- Mỗi sản phẩm có danh sách **phiên bản** (dung lượng, cấu hình…) và **màu sắc** riêng,
  kiểu CellphoneS (máy này 128 GB / 256 GB / 1 TB, máy kia AirPods 4 / AirPods Pro 3 2025).
- Lưu trong `product.variants` (cột jsonb `data` của bảng `products`, không đổi schema):
  `{ configs:[{key,label,price,old}], colors:[{key,label,hex,delta}] }`.
  Ảnh thật theo màu / theo phiên bản vẫn ở `product.variants.photos` (xem `js/upload.js`).
- Chưa tùy chỉnh → dùng bộ gợi ý suy ra theo dòng máy (`PDP_LADDERS`, `PDP_COLORS` trong
  `js/variants.js`). Hai phần độc lập: chỉ đổi màu vẫn giữ phiên bản mặc định và ngược lại.
- Giá bán thực tế = **giá phiên bản + chênh lệch của màu** (`colors[].delta`).
  Phiên bản trùng tên sản phẩm là giá gốc của sản phẩm: sửa ô « Giá (VND) » sẽ cập nhật
  phiên bản đó; sửa giá phiên bản đó cũng đồng bộ lại ô « Giá (VND) ».
- Quản trị (`admin.html` → Sản phẩm → Sửa): khối « 🧩 Phiên bản & màu sắc riêng của sản phẩm » —
  thêm/xóa/đổi thứ tự dòng, sửa tên – giá bán – giá gốc của phiên bản, tên màu – mã hex
  (bộ chọn màu + ô hex) – chênh lệch giá. Nút « ↺ Nạp gợi ý theo dòng máy » bỏ tùy chỉnh.
- Đổi tên màu / phiên bản sẽ chuyển theo ảnh nháp của mục đó (khóa ảnh = slug của nhãn);
  xóa một dòng thì ảnh nháp của dòng đó bị bỏ. Dữ liệu chỉ ghi lên máy chủ khi bấm « Lưu sản phẩm ».
- Danh sách này dùng chung cho trang sản phẩm (nút chọn Phiên bản / Màu sắc), giỏ hàng,
  đơn hàng, thẻ sản phẩm và khối « Ảnh theo màu / theo phiên bản » ngay bên dưới.

## Thông số kỹ thuật

- Lưu trong `product.specs` (cột jsonb `data` của bảng `products`, không đổi schema):
  `[{ name:'Cấu hình & Bộ nhớ', rows:[{ label:'Chipset', value:'Apple A17 Pro' }] }]`.
- Giá trị nhiều dòng ngăn cách bằng xuống dòng; hiển thị mỗi dòng một hàng như mẫu.
- Sản phẩm chưa có `specs` → hiển thị bộ mẫu theo tên máy (iPhone 15 Pro Max/Pro/Plus/15,
  iPhone 14, iPad Pro/Air/mini/iPad, MacBook Air/Pro, Mac mini, Watch/Ultra, AirPods/Pro,
  Pencil, AirTag, MagSafe, Magic Mouse).
- `specs: []` = quản trị đã xóa hết thông số → khối hiển thị « Chưa có thông số kỹ thuật ».
- Trang khách: khối xem trước 10 dòng + nút « Xem tất cả › » mở ngăn kéo bên phải,
  tab theo nhóm, cuộn tự cập nhật tab đang xem, đóng bằng × / Esc / bấm nền.
- Quản trị: mục « Thông số kỹ thuật » trong hộp thoại thêm/sửa sản phẩm — chọn nhóm,
  nhập Tên thông số / Giá trị, thêm/xóa/đổi thứ tự dòng, « Nạp mẫu » điền theo tên máy.
  Dữ liệu chỉ ghi lên máy chủ khi bấm « Lưu sản phẩm » (và chỉ ghi khi có thay đổi).

## Lưu trữ

- Supabase Postgres + Storage (`product-images`): sản phẩm, đơn, hồ sơ, đánh giá, giỏ.
- `localStorage`: `applevn_cart_guest`, `applevn_choices`, `applevn_order_notes_v1`,
  `applevn_promotions_v1`.
- Ô giỏ, ghi chú đơn, khuyến mãi lưu trên trình duyệt như ghi chú trong mã nguồn.

## Việc còn lại

- Chưa có README gốc của dự án; nội dung trên được tạo trong lần chỉnh sửa này.
- Thông số mẫu là dữ liệu minh hoạ — nên rà lại trước khi dùng thật.
- Khối « Phiên bản / Màu sắc » trên trang khách hiển thị theo dữ liệu riêng của từng
  sản phẩm; danh sách phiên bản dài hơn 6 lựa chọn được thu gọn kèm nút
  « Xem thêm N phiên bản khác ▼ / Thu gọn phiên bản ▲ » (như CellphoneS).
- Cần cập nhật Supabase/hosting theo quy trình triển khai đã được duyệt để bản live nhận thay đổi.

## Việc ghi dữ liệu phiên bản / màu sắc

- `js/variants.js`: `pdpStored()` đọc `product.variants.configs/colors`;
  `pdpDerivedVariants()` tính bộ gợi ý; `productVariants()` gộp hai nguồn (riêng → gợi ý).
- `js/upload.js` → `buildVariantsPayload()` ghi `configs/colors/photos` khi lưu;
  khi « Nạp gợi ý » thì bỏ `configs/colors` (và `variants` = null nếu không còn gì).
- `js/cloud.js` → `saveProduct()` kiểm tra `variantDraftValidate()` trước khi ghi.
