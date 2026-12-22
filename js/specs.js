/* ==========================================================================
   js/specs.js — Thông số kỹ thuật sản phẩm (trình bày kiểu CellphoneS)
   --------------------------------------------------------------------------
   DỮ LIỆU: product.specs (nằm trong cột jsonb data của bảng products, không
   đổi schema):
     [{ name:'Cấu hình & Bộ nhớ', rows:[{label:'Chipset', value:'Apple A17 Pro'} ] }]
   • value có thể nhiều dòng, ngăn cách bằng ký tự xuống dòng.
   • Sản phẩm chưa có product.specs → dùng bộ thông số mẫu theo tên máy.
   • Sản phẩm có product.specs = [] → coi như chưa nhập thông số.
   TRANG KHÁCH: khối « Thông số kỹ thuật » + nút « Xem tất cả › » mở ngăn kéo
   bên phải có tab theo từng nhóm.
   TRANG QUẢN TRỊ: trình sửa thông số (specDraft / renderSpecEditor) đặt trong
   hộp thoại sản phẩm; dữ liệu được ghi khi bấm Lưu sản phẩm.
   ========================================================================== */

const SPEC_GROUPS = ['Cấu hình & Bộ nhớ', 'Màn hình', 'Camera sau', 'Camera trước', 'Pin & công nghệ sạc'];
const SPEC_PREVIEW_ROWS = 10;

/* ------------------------------------------------------------- tiện ích dữ liệu */
function specG(name, rows) {
  return { name, rows: rows.map(r => ({ label: String(r[0] || ''), value: String(r[1] || '') })) };
}

function specCapacity(name) {
  const m = String(name || '').match(/(\d+(?:[.,]\d+)?)\s*(GB|TB)/i);
  return m ? m[1].replace(',', '.') + ' ' + m[2].toUpperCase() : '';
}

/* ------------------------------------------------------- bộ thông số mẫu theo dòng máy */
function iphoneProPreset(name, max) {
  return [
    specG('Cấu hình & Bộ nhớ', [
      ['Hệ điều hành khi ra mắt', 'iOS 17'],
      ['Chipset', 'Apple A17 Pro (3 nm)'],
      ['Bộ nhớ trong', specCapacity(name) || (max ? '256 GB' : '128 GB')],
      ['Loại CPU', 'CPU 6 lõi: 2 lõi hiệu năng cao + 4 lõi tiết kiệm điện'],
      ['GPU', 'GPU 6 lõi'],
      ['RAM', '8 GB']
    ]),
    specG('Màn hình', [
      ['Kích thước màn hình', max ? '6.7 inches' : '6.1 inches'],
      ['Công nghệ màn hình', 'Super Retina XDR OLED'],
      ['Độ phân giải màn hình', max ? '2796 × 1290 pixels' : '2556 × 1179 pixels'],
      ['Tính năng màn hình', 'Tần số quét 120 Hz (ProMotion)\nDynamic Island\nMàn hình Always-On\nĐộ sáng tối đa 2000 nits ngoài trời\nHDR10, Dolby Vision\nTrue Tone, dải màu rộng P3\nHaptic Touch'],
      ['Tần số quét', '120 Hz'],
      ['Kiểu màn hình', 'Dynamic Island']
    ]),
    specG('Camera sau', [
      ['Camera chính', '48 MP, f/1.78, OIS, lấy nét tự động 100% pixel'],
      ['Camera góc siêu rộng', '12 MP, f/2.2, 120°, chế độ macro'],
      ['Camera telephoto', max ? '12 MP, f/2.8, zoom quang 5x, OIS' : '12 MP, f/2.8, zoom quang 3x, OIS'],
      ['Quay video', '4K 60 fps Dolby Vision, ProRes, Action mode, Cinematic mode']
    ]),
    specG('Camera trước', [
      ['Camera selfie', '12 MP, f/1.9, autofocus'],
      ['Quay video', '4K 60 fps Dolby Vision, Cinematic mode']
    ]),
    specG('Pin & công nghệ sạc', [
      ['Dung lượng pin', 'Pin Li-Ion, dùng cả ngày'],
      ['Sạc nhanh', '20 W, khoảng 50% trong 30 phút'],
      ['Sạc không dây', 'MagSafe 15 W, Qi 7.5 W'],
      ['Cổng sạc', 'USB-C (USB 3, 10 Gb/s)']
    ])
  ];
}

function iphone15Preset(name, plus) {
  return [
    specG('Cấu hình & Bộ nhớ', [
      ['Hệ điều hành khi ra mắt', 'iOS 17'],
      ['Chipset', 'Apple A16 Bionic (4 nm)'],
      ['Bộ nhớ trong', specCapacity(name) || '128 GB'],
      ['Loại CPU', 'CPU 6 lõi: 2 lõi hiệu năng cao + 4 lõi tiết kiệm điện'],
      ['GPU', 'GPU 5 lõi'],
      ['RAM', '6 GB']
    ]),
    specG('Màn hình', [
      ['Kích thước màn hình', plus ? '6.7 inches' : '6.1 inches'],
      ['Công nghệ màn hình', 'Super Retina XDR OLED'],
      ['Độ phân giải màn hình', plus ? '2796 × 1290 pixels' : '2556 × 1179 pixels'],
      ['Tính năng màn hình', 'Dynamic Island\nĐộ sáng tối đa 2000 nits ngoài trời\nHDR10, Dolby Vision\nTrue Tone, dải màu rộng P3'],
      ['Tần số quét', '60 Hz'],
      ['Kiểu màn hình', 'Dynamic Island']
    ]),
    specG('Camera sau', [
      ['Camera chính', '48 MP, f/1.6, OIS'],
      ['Camera góc siêu rộng', '12 MP, f/2.4, 120°'],
      ['Quay video', '4K 60 fps Dolby Vision, Cinematic mode, Action mode']
    ]),
    specG('Camera trước', [
      ['Camera selfie', '12 MP, f/1.9, autofocus'],
      ['Quay video', '4K 60 fps Dolby Vision']
    ]),
    specG('Pin & công nghệ sạc', [
      ['Dung lượng pin', 'Pin Li-Ion, dùng cả ngày'],
      ['Sạc nhanh', '20 W, khoảng 50% trong 30 phút'],
      ['Sạc không dây', 'MagSafe 15 W, Qi 7.5 W'],
      ['Cổng sạc', 'USB-C (USB 2)']
    ])
  ];
}

function iphone14Preset(name) {
  return [
    specG('Cấu hình & Bộ nhớ', [
      ['Hệ điều hành khi ra mắt', 'iOS 16'],
      ['Chipset', 'Apple A15 Bionic (5 nm)'],
      ['Bộ nhớ trong', specCapacity(name) || '128 GB'],
      ['Loại CPU', 'CPU 6 lõi: 2 lõi hiệu năng cao + 4 lõi tiết kiệm điện'],
      ['GPU', 'GPU 5 lõi'],
      ['RAM', '6 GB']
    ]),
    specG('Màn hình', [
      ['Kích thước màn hình', '6.1 inches'],
      ['Công nghệ màn hình', 'Super Retina XDR OLED'],
      ['Độ phân giải màn hình', '2532 × 1170 pixels'],
      ['Tính năng màn hình', 'HDR10, Dolby Vision\nTrue Tone, dải màu rộng P3\nĐộ sáng tối đa 1200 nits'],
      ['Tần số quét', '60 Hz'],
      ['Kiểu màn hình', 'Tai thỏ (Notch)']
    ]),
    specG('Camera sau', [
      ['Camera chính', '12 MP, f/1.5, OIS, cảm biến dịch chuyển'],
      ['Camera góc siêu rộng', '12 MP, f/2.4, 120°'],
      ['Quay video', '4K 60 fps Dolby Vision, Cinematic mode, Action mode']
    ]),
    specG('Camera trước', [
      ['Camera selfie', '12 MP, f/1.9, autofocus'],
      ['Quay video', '4K 60 fps Dolby Vision']
    ]),
    specG('Pin & công nghệ sạc', [
      ['Dung lượng pin', 'Pin Li-Ion, dùng cả ngày'],
      ['Sạc nhanh', '20 W, khoảng 50% trong 30 phút'],
      ['Sạc không dây', 'MagSafe 15 W, Qi 7.5 W'],
      ['Cổng sạc', 'Lightning']
    ])
  ];
}

function ipadProPreset(name) {
  return [
    specG('Cấu hình & Bộ nhớ', [
      ['Hệ điều hành khi ra mắt', 'iPadOS 17'],
      ['Chipset', 'Apple M4'],
      ['Bộ nhớ trong', specCapacity(name) || '256 GB'],
      ['Loại CPU', 'CPU 9 lõi: 3 lõi hiệu năng cao + 6 lõi tiết kiệm điện'],
      ['GPU', 'GPU 10 lõi'],
      ['RAM', '8 GB']
    ]),
    specG('Màn hình', [
      ['Kích thước màn hình', '11 inches'],
      ['Công nghệ màn hình', 'Ultra Retina XDR (tandem OLED)'],
      ['Độ phân giải màn hình', '2420 × 1668 pixels'],
      ['Tính năng màn hình', 'Tần số quét 120 Hz (ProMotion)\nHDR, True Tone\nDải màu rộng P3\nĐộ sáng 1000 nits toàn màn hình\nĐộ sáng đỉnh 1600 nits HDR'],
      ['Tần số quét', '120 Hz'],
      ['Kiểu màn hình', 'Toàn phần, viền mỏng']
    ]),
    specG('Camera sau', [
      ['Camera góc rộng', '12 MP, f/1.8'],
      ['Camera góc siêu rộng', '10 MP, f/2.4, 125°'],
      ['Cảm biến LiDAR', 'Đo độ sâu, AR'],
      ['Quay video', '4K 60 fps, ProRes, ProRes RAW']
    ]),
    specG('Camera trước', [
      ['Camera selfie', '12 MP Ultra Wide, đặt ở cạnh ngang, Center Stage'],
      ['Quay video', '4K 60 fps, Face ID']
    ]),
    specG('Pin & công nghệ sạc', [
      ['Dung lượng pin', '31,29 Wh, lên đến 10 giờ'],
      ['Sạc nhanh', '20 W qua USB-C'],
      ['Cổng kết nối', 'USB-C Thunderbolt / USB 4'],
      ['Phụ kiện', 'Apple Pencil Pro, Magic Keyboard']
    ])
  ];
}

function ipadAirPreset(name) {
  return [
    specG('Cấu hình & Bộ nhớ', [
      ['Hệ điều hành khi ra mắt', 'iPadOS 17'],
      ['Chipset', 'Apple M2'],
      ['Bộ nhớ trong', specCapacity(name) || '128 GB'],
      ['Loại CPU', 'CPU 8 lõi'],
      ['GPU', 'GPU 9 lõi'],
      ['RAM', '8 GB']
    ]),
    specG('Màn hình', [
      ['Kích thước màn hình', '11 inches'],
      ['Công nghệ màn hình', 'Liquid Retina'],
      ['Độ phân giải màn hình', '2360 × 1640 pixels'],
      ['Tính năng màn hình', 'True Tone\nDải màu rộng P3\nĐộ sáng 500 nits\nLớp phủ chống chói'],
      ['Tần số quét', '60 Hz'],
      ['Kiểu màn hình', 'Toàn phần']
    ]),
    specG('Camera sau', [
      ['Camera góc rộng', '12 MP, f/1.8, lấy nét tự động'],
      ['Quay video', '4K 60 fps, Slow-motion 240 fps']
    ]),
    specG('Camera trước', [
      ['Camera selfie', '12 MP Ultra Wide, đặt ở cạnh ngang, Center Stage']
    ]),
    specG('Pin & công nghệ sạc', [
      ['Dung lượng pin', 'Lên đến 10 giờ'],
      ['Cổng kết nối', 'USB-C'],
      ['Phụ kiện', 'Apple Pencil Pro, Magic Keyboard']
    ])
  ];
}

function ipadGenPreset(name) {
  return [
    specG('Cấu hình & Bộ nhớ', [
      ['Hệ điều hành khi ra mắt', 'iPadOS 16'],
      ['Chipset', 'Apple A14 Bionic'],
      ['Bộ nhớ trong', specCapacity(name) || '64 GB'],
      ['Loại CPU', 'CPU 6 lõi'],
      ['GPU', 'GPU 4 lõi'],
      ['RAM', '4 GB']
    ]),
    specG('Màn hình', [
      ['Kích thước màn hình', '10.9 inches'],
      ['Công nghệ màn hình', 'Liquid Retina'],
      ['Độ phân giải màn hình', '2360 × 1640 pixels'],
      ['Tính năng màn hình', 'True Tone\nĐộ sáng 500 nits'],
      ['Tần số quét', '60 Hz'],
      ['Kiểu màn hình', 'Toàn phần']
    ]),
    specG('Camera sau', [
      ['Camera góc rộng', '12 MP, f/1.8'],
      ['Quay video', '4K 60 fps']
    ]),
    specG('Camera trước', [
      ['Camera selfie', '12 MP Ultra Wide, đặt ở cạnh ngang, Center Stage']
    ]),
    specG('Pin & công nghệ sạc', [
      ['Dung lượng pin', 'Lên đến 10 giờ'],
      ['Cổng kết nối', 'USB-C, sạc 20 W'],
      ['Bảo mật', 'Touch ID ở nút nguồn']
    ])
  ];
}

function ipadMiniPreset(name) {
  return [
    specG('Cấu hình & Bộ nhớ', [
      ['Hệ điều hành khi ra mắt', 'iPadOS 18'],
      ['Chipset', 'Apple A17 Pro'],
      ['Bộ nhớ trong', specCapacity(name) || '128 GB'],
      ['Loại CPU', 'CPU 6 lõi'],
      ['GPU', 'GPU 5 lõi'],
      ['RAM', '8 GB']
    ]),
    specG('Màn hình', [
      ['Kích thước màn hình', '8.3 inches'],
      ['Công nghệ màn hình', 'Liquid Retina'],
      ['Độ phân giải màn hình', '2266 × 1488 pixels'],
      ['Tính năng màn hình', 'True Tone\nDải màu rộng P3\nĐộ sáng 500 nits\nLớp phủ chống chói'],
      ['Tần số quét', '60 Hz'],
      ['Kiểu màn hình', 'Toàn phần']
    ]),
    specG('Camera sau', [
      ['Camera góc rộng', '12 MP, f/1.8, flash True Tone'],
      ['Quay video', '4K 60 fps']
    ]),
    specG('Camera trước', [
      ['Camera selfie', '12 MP Ultra Wide, đặt ở cạnh ngang, Center Stage']
    ]),
    specG('Pin & công nghệ sạc', [
      ['Dung lượng pin', 'Lên đến 10 giờ'],
      ['Cổng kết nối', 'USB-C, sạc 20 W'],
      ['Phụ kiện', 'Apple Pencil Pro']
    ])
  ];
}

function macbookAirPreset(name) {
  return [
    specG('Cấu hình & Bộ nhớ', [
      ['Hệ điều hành', 'macOS'],
      ['Chipset', 'Apple M3 (CPU 8 lõi, GPU 8 lõi, Neural Engine 16 lõi)'],
      ['RAM', '8 GB'],
      ['Bộ nhớ trong', specCapacity(name) || '256 GB SSD'],
      ['Cổng kết nối', '2× Thunderbolt / USB 4, MagSafe 3, jack tai nghe 3.5 mm'],
      ['Trọng lượng', '1,24 kg']
    ]),
    specG('Màn hình', [
      ['Kích thước màn hình', '13.6 inches'],
      ['Công nghệ màn hình', 'Liquid Retina'],
      ['Độ phân giải màn hình', '2560 × 1664 pixels'],
      ['Tính năng màn hình', 'Độ sáng 500 nits\nDải màu rộng P3\nTrue Tone'],
      ['Tần số quét', '60 Hz']
    ]),
    specG('Camera trước', [
      ['Camera FaceTime', 'FaceTime HD 1080p']
    ]),
    specG('Pin & công nghệ sạc', [
      ['Dung lượng pin', 'Lên đến 18 giờ xem video'],
      ['Sạc', 'Adapter 35 W 2 cổng USB-C, sạc MagSafe 3']
    ])
  ];
}

function macbookProPreset(name) {
  return [
    specG('Cấu hình & Bộ nhớ', [
      ['Hệ điều hành', 'macOS'],
      ['Chipset', 'Apple M3 (CPU 8 lõi, GPU 10 lõi, Neural Engine 16 lõi)'],
      ['RAM', '8 GB'],
      ['Bộ nhớ trong', specCapacity(name) || '512 GB SSD'],
      ['Cổng kết nối', '2× Thunderbolt / USB 4, HDMI, khe SDXC, MagSafe 3, jack 3.5 mm'],
      ['Trọng lượng', '1,55 kg']
    ]),
    specG('Màn hình', [
      ['Kích thước màn hình', '14.2 inches'],
      ['Công nghệ màn hình', 'Liquid Retina XDR'],
      ['Độ phân giải màn hình', '3024 × 1964 pixels'],
      ['Tính năng màn hình', 'Tần số quét 120 Hz (ProMotion)\nĐộ sáng 1000 nits toàn màn hình\nĐộ sáng đỉnh 1600 nits HDR\nDải màu rộng P3\nTrue Tone'],
      ['Tần số quét', '120 Hz']
    ]),
    specG('Camera trước', [
      ['Camera FaceTime', 'FaceTime HD 1080p']
    ]),
    specG('Pin & công nghệ sạc', [
      ['Dung lượng pin', 'Lên đến 22 giờ xem video'],
      ['Sạc', 'Adapter 70 W USB-C, sạc nhanh']
    ])
  ];
}

function macMiniPreset(name) {
  return [
    specG('Cấu hình & Bộ nhớ', [
      ['Hệ điều hành', 'macOS'],
      ['Chipset', 'Apple M2 (CPU 8 lõi, GPU 10 lõi, Neural Engine 16 lõi)'],
      ['RAM', '8 GB'],
      ['Bộ nhớ trong', specCapacity(name) || '256 GB SSD'],
      ['Cổng kết nối', '2× Thunderbolt 4, 2× USB-A, HDMI, Gigabit Ethernet, jack 3.5 mm'],
      ['Trọng lượng', '1,18 kg']
    ]),
    specG('Màn hình', [
      ['Màn hình', 'Không kèm màn hình trong hộp'],
      ['Cổng hiển thị', 'HDMI, Thunderbolt 4 (DisplayPort)']
    ]),
    specG('Pin & công nghệ sạc', [
      ['Nguồn', 'Nguồn điện tích hợp 100–240 V']
    ])
  ];
}

function watchPreset(name, ultra) {
  return [
    specG('Cấu hình & Bộ nhớ', [
      ['Hệ điều hành khi ra mắt', 'watchOS 10'],
      ['Chipset', 'Apple S9 SiP với Neural Engine 4 lõi'],
      ['Bộ nhớ trong', '64 GB'],
      ['Cảm biến sức khỏe', 'Nhịp tim, ECG, SpO2, nhiệt độ da, phát hiện va chạm và té ngã'],
      ['Chống nước', ultra ? '100 m (WR100), chuẩn EN13319 lặn biển' : '50 m (WR50), IP6X'],
      ['Kết nối', ultra ? 'GPS hai tần số, LTE, Wi-Fi, Bluetooth 5.3, loa 86 dB' : 'GPS, Wi-Fi, Bluetooth 5.3, LTE (bản Cellular)']
    ]),
    specG('Màn hình', [
      ['Kích thước màn hình', ultra ? '49 mm' : '41 mm'],
      ['Công nghệ màn hình', 'Retina Always-On (LTPO OLED)'],
      ['Độ sáng tối đa', ultra ? '3000 nits' : '2000 nits'],
      ['Tính năng màn hình', ultra ? 'Màn hình luôn bật\nKính sapphire\nNút Action\nĐế sạc từ tính' : 'Màn hình luôn bật\nKính Ion-X (bản nhôm)\nKính sapphire (bản thép không gỉ)']
    ]),
    specG('Pin & công nghệ sạc', [
      ['Dung lượng pin', ultra ? 'Lên đến 36 giờ, 72 giờ ở chế độ tiết kiệm pin' : 'Lên đến 18 giờ, 36 giờ ở chế độ tiết kiệm pin'],
      ['Sạc nhanh', ultra ? 'USB-C, khoảng 80% trong 60 phút' : 'USB-C, khoảng 80% trong 45 phút'],
      ['Sạc không dây', 'Sạc từ tính']
    ])
  ];
}

function airpodsProPreset() {
  return [
    specG('Cấu hình & Bộ nhớ', [
      ['Chipset', 'Apple H2'],
      ['Kết nối', 'Bluetooth 5.3'],
      ['Tính năng', 'Chống ồn chủ động gấp 2 lần\nÂm thanh Thích ứng\nXuyên âm thích ứng\nÂm thanh không gian cá nhân hoá\nĐiều khiển bằng cảm ứng lực']
    ]),
    specG('Pin & công nghệ sạc', [
      ['Thời lượng pin', 'Lên đến 6 giờ nghe, 30 giờ cùng hộp sạc'],
      ['Sạc', 'USB-C, MagSafe, sạc không dây Qi, sạc nhanh 5 phút = 1 giờ'],
      ['Hộp sạc', 'Hộp sạc MagSafe USB-C, loa Find My'],
      ['Chống nước', 'Tai nghe IP54, hộp sạc IP54']
    ])
  ];
}

function airpodsPreset() {
  return [
    specG('Cấu hình & Bộ nhớ', [
      ['Chipset', 'Apple H2'],
      ['Kết nối', 'Bluetooth 5.3'],
      ['Tính năng', 'Âm thanh không gian cá nhân hoá\nEqualizer thích ứng\nĐiều khiển bằng cảm ứng lực']
    ]),
    specG('Pin & công nghệ sạc', [
      ['Thời lượng pin', 'Lên đến 5 giờ nghe, 30 giờ cùng hộp sạc'],
      ['Sạc', 'USB-C, hộp sạc không hỗ trợ sạc không dây'],
      ['Chống nước', 'Tai nghe và hộp sạc IP54']
    ])
  ];
}

function pencilPreset() {
  return [
    specG('Cấu hình & Bộ nhớ', [
      ['Kết nối', 'Bluetooth'],
      ['Tính năng', 'Cảm nhận lực nhấn\nNghiêng bút\nHover\nChạm đúp để đổi công cụ'],
      ['Tương thích', 'iPad Pro 11" và 12.9" (thế hệ 3 trở lên), iPad Air (thế hệ 4 trở lên), iPad mini (thế hệ 6)'],
      ['Kích thước', 'Dài 166 mm, đường kính 8,9 mm'],
      ['Trọng lượng', '20,7 g']
    ]),
    specG('Pin & công nghệ sạc', [
      ['Pin', 'Lên đến 12 giờ sử dụng'],
      ['Sạc', 'Sạc không dây khi gắn từ tính vào cạnh iPad']
    ])
  ];
}

function airtagPreset() {
  return [
    specG('Cấu hình & Bộ nhớ', [
      ['Chipset', 'Apple U1 (Ultra Wideband)'],
      ['Kết nối', 'Bluetooth LE, NFC'],
      ['Tính năng', 'Định vị chính xác bằng mạng Find My\nLoa tích hợp phát âm thanh\nChia sẻ AirTag với người thân'],
      ['Chống nước', 'IP67 chống nước, chống bụi']
    ]),
    specG('Pin & công nghệ sạc', [
      ['Pin', 'CR2032 thay thế được, hơn 1 năm'],
      ['Kích thước', 'Đường kính 31,9 mm, dày 8 mm'],
      ['Trọng lượng', '11 g']
    ])
  ];
}

function magsafePreset() {
  return [
    specG('Cấu hình & Bộ nhớ', [
      ['Chuẩn sạc', 'MagSafe, tương thích Qi'],
      ['Chiều dài', '1 m'],
      ['Tương thích', 'iPhone 12 trở lên (15 W), iPhone 8–11 (7,5 W)']
    ]),
    specG('Pin & công nghệ sạc', [
      ['Công suất', 'Lên đến 15 W với adapter USB-C 20 W trở lên'],
      ['Cổng sạc', 'USB-C']
    ])
  ];
}

function magicMousePreset() {
  return [
    specG('Cấu hình & Bộ nhớ', [
      ['Kết nối', 'Bluetooth'],
      ['Tính năng', 'Bề mặt Multi-Touch\nCử chỉ vuốt và cuộn\nKết nối tự động với Mac'],
      ['Tương thích', 'macOS, iPadOS'],
      ['Trọng lượng', '99 g']
    ]),
    specG('Pin & công nghệ sạc', [
      ['Pin', 'Pin sạc tích hợp, khoảng 1 tháng sử dụng'],
      ['Sạc', 'Cổng Lightning']
    ])
  ];
}

/* Thứ tự ưu tiên: dòng máy cụ thể trước, dòng chung sau */
const SPEC_PRESET_RULES = [
  [/iphone\s*15\s*pro\s*max/i, name => iphoneProPreset(name, true)],
  [/iphone\s*15\s*pro\b/i, name => iphoneProPreset(name, false)],
  [/iphone\s*15\s*plus/i, name => iphone15Preset(name, true)],
  [/iphone\s*15\b/i, name => iphone15Preset(name, false)],
  [/iphone\s*14/i, name => iphone14Preset(name)],
  [/ipad\s*pro/i, name => ipadProPreset(name)],
  [/ipad\s*air/i, name => ipadAirPreset(name)],
  [/ipad\s*mini/i, name => ipadMiniPreset(name)],
  [/ipad/i, name => ipadGenPreset(name)],
  [/macbook\s*pro/i, name => macbookProPreset(name)],
  [/macbook/i, name => macbookAirPreset(name)],
  [/mac\s*mini/i, name => macMiniPreset(name)],
  [/watch.*ultra/i, name => watchPreset(name, true)],
  [/watch/i, name => watchPreset(name, false)],
  [/airpods\s*pro/i, () => airpodsProPreset()],
  [/airpods/i, () => airpodsPreset()],
  [/pencil/i, () => pencilPreset()],
  [/airtag/i, () => airtagPreset()],
  [/magsafe/i, () => magsafePreset()],
  [/magic\s*mouse/i, () => magicMousePreset()]
];

function specPresetByName(name) {
  const text = String(name || '').trim();
  if (!text) return null;
  for (const [re, build] of SPEC_PRESET_RULES) if (re.test(text)) return build(text);
  return null;
}

/* --------------------------------------------------- chuẩn hoá & đọc dữ liệu */
function specNormalize(raw) {
  if (!Array.isArray(raw)) return null;
  const out = [];
  for (const g of raw) {
    if (!g || typeof g !== 'object') continue;
    const name = String(g.name || '').trim();
    if (!name) continue;
    const rows = [];
    for (const r of Array.isArray(g.rows) ? g.rows : []) {
      if (!r || typeof r !== 'object') continue;
      const label = String(r.label || '').trim();
      const value = String(r.value || '').replace(/\r\n?/g, '\n').trim();
      if (!label && !value) continue;
      rows.push({ label, value });
    }
    if (rows.length) out.push({ name, rows });
  }
  return out.length ? out : null;
}

function productSpecGroups(x) {
  if (x && Array.isArray(x.specs)) return specNormalize(x.specs) || [];
  return specPresetByName(x && x.name) || [];
}

function specLines(value) {
  return String(value || '').split('\n').map(s => s.trim()).filter(Boolean);
}

function specPreviewRows(groups, limit) {
  const max = Number.isFinite(limit) ? limit : SPEC_PREVIEW_ROWS;
  const rows = [];
  for (const g of groups) {
    for (const r of g.rows) {
      if (!r.label && !r.value) continue;
      rows.push(r);
      if (rows.length >= max) return rows;
    }
  }
  return rows;
}

function specValueHtml(value) {
  const lines = specLines(value);
  if (!lines.length) return '—';
  return lines.map(line => `<span>${esc(line)}</span>`).join('');
}

function specTableHtml(rows) {
  return `<table class="spec-tbl"><tbody>${rows.map(r => `<tr><th scope="row">${esc(r.label)}</th><td>${specValueHtml(r.value)}</td></tr>`).join('')}</tbody></table>`;
}

/* --------------------------------------------------------- trang khách */
function productSpecCard(x) {
  const groups = productSpecGroups(x);
  const rows = specPreviewRows(groups);
  if (!rows.length) {
    return '<div class="spec-head"><h3>Thông số kỹ thuật</h3></div><p class="spec-empty">Chưa có thông số kỹ thuật.</p>';
  }
  const full = groups.reduce((n, g) => n + g.rows.length, 0) > rows.length;
  return `<div class="spec-head">
      <h3>Thông số kỹ thuật</h3>
      <button type="button" class="spec-all" onclick="openSpecModal(${Number(x.id)})">Xem tất cả <span aria-hidden="true">›</span></button>
    </div>
    <div class="spec-box">${specTableHtml(rows)}</div>`;
}

function openSpecModal(id) {
  const x = typeof p === 'function' ? p(id) : null;
  if (!x) return;
  const groups = productSpecGroups(x);
  if (!groups.length) return;
  const modal = document.getElementById('modalBox');
  if (!modal) return;
  modal.className = 'modal spec-drawer';
  modal.innerHTML = `<div class="spec-drawer-head">
      <h2>Thông số kỹ thuật</h2>
      <button type="button" class="spec-close" aria-label="Đóng" onclick="closeModal()">×</button>
    </div>
    <div class="spec-tabs" role="tablist" aria-label="Nhóm thông số">
      ${groups.map((g, i) => `<button type="button" role="tab" class="spec-tab ${i === 0 ? 'active' : ''}" aria-selected="${i === 0}" onclick="specTabGo(${i})">${esc(g.name)}</button>`).join('')}
    </div>
    <div class="spec-body" id="specModalBody" onscroll="specSpy()">
      ${groups.map((g, i) => `<section class="spec-group" id="specGroup${i}">
        <h3>${esc(g.name)}</h3>
        <div class="spec-box">${specTableHtml(g.rows)}</div>
      </section>`).join('')}
    </div>`;
  const bg = document.getElementById('modalBg');
  if (bg) bg.classList.add('open', 'spec-open');
}

function specTabMark(index) {
  const tabs = document.querySelectorAll('#modalBox .spec-tab');
  tabs.forEach((tab, k) => {
    const on = k === index;
    tab.classList.toggle('active', on);
    tab.setAttribute('aria-selected', on ? 'true' : 'false');
    if (on && tab.parentElement && tab.parentElement.scrollWidth > tab.parentElement.clientWidth) {
      const bar = tab.parentElement;
      bar.scrollTo({ left: tab.offsetLeft - bar.clientWidth / 2 + tab.clientWidth / 2, behavior: 'smooth' });
    }
  });
}

function specTabGo(index) {
  const body = document.getElementById('specModalBody');
  const sec = document.getElementById('specGroup' + index);
  if (!body || !sec) return;
  const top = sec.getBoundingClientRect().top - body.getBoundingClientRect().top + body.scrollTop;
  body.scrollTo({ top, behavior: 'smooth' });
  specTabMark(index);
}

function specSpy() {
  const body = document.getElementById('specModalBody');
  if (!body) return;
  const base = body.getBoundingClientRect().top;
  const mark = body.scrollTop + 40;
  let active = 0;
  body.querySelectorAll('.spec-group').forEach((sec, i) => {
    const top = sec.getBoundingClientRect().top - base + body.scrollTop;
    if (top <= mark) active = i;
  });
  specTabMark(active);
}

/* --------------------------------------------------- trang quản trị: trình sửa */
let specDraft = [];
let specDraftGroup = 0;
let specDraftOriginal = '[]';

function specDraftCount(rows) {
  return (Array.isArray(rows) ? rows : []).filter(r => String(r.label || '').trim() || String(r.value || '').trim()).length;
}
function specDraftTotal() {
  return specDraft.reduce((n, g) => n + specDraftCount(g.rows), 0);
}

function startSpecDraft(x) {
  const saved = x ? productSpecGroups(x) : [];
  specDraft = saved.length
    ? JSON.parse(JSON.stringify(saved))
    : SPEC_GROUPS.map(name => ({ name, rows: [] }));
  for (const name of SPEC_GROUPS) {
    if (!specDraft.some(g => g.name === name)) specDraft.push({ name, rows: [] });
  }
  specDraft.forEach(g => { if (!Array.isArray(g.rows)) g.rows = []; });
  specDraftGroup = Math.max(0, specDraft.findIndex(g => g.rows.length));
  /* Ảnh chụp ban đầu: chỉ ghi cột specs khi quản trị thực sự sửa */
  specDraftOriginal = JSON.stringify(specDraftPayload());
}

function specDraftPayload() {
  const out = [];
  for (const g of specDraft) {
    const rows = (Array.isArray(g.rows) ? g.rows : [])
      .map(r => ({ label: String(r.label || '').trim(), value: String(r.value || '').replace(/\r\n?/g, '\n').trim() }))
      .filter(r => r.label || r.value);
    if (rows.length) out.push({ name: g.name, rows });
  }
  return out;
}

function seGrow(el) {
  if (!el) return;
  el.style.height = 'auto';
  el.style.height = Math.max(38, el.scrollHeight) + 'px';
}

function specDraftSet(gi, ri, key, value) {
  const row = specDraft[gi] && specDraft[gi].rows ? specDraft[gi].rows[ri] : null;
  if (!row) return;
  row[key] = value;
  const count = specDraftCount(specDraft[gi].rows);
  const chip = document.getElementById('seCount' + gi);
  if (chip) { chip.textContent = count; chip.classList.toggle('hide', !count); }
  const total = document.getElementById('seTotal');
  if (total) total.textContent = specDraftTotal() + ' mục';
}

function specDraftAdd(gi) {
  const group = specDraft[gi];
  if (!group) return;
  group.rows.push({ label: '', value: '' });
  renderSpecEditor();
  const input = document.getElementById('seLabel' + (group.rows.length - 1));
  if (input) input.focus();
}

function specDraftRemove(gi, ri) {
  const group = specDraft[gi];
  if (!group || !group.rows[ri]) return;
  group.rows.splice(ri, 1);
  renderSpecEditor();
}

function specDraftMove(gi, ri, dir) {
  const group = specDraft[gi];
  if (!group) return;
  const from = Number(ri), to = from + Number(dir);
  if (from < 0 || from >= group.rows.length || to < 0 || to >= group.rows.length) return;
  const item = group.rows.splice(from, 1)[0];
  group.rows.splice(to, 0, item);
  renderSpecEditor();
}

function specDraftPreset() {
  const nameField = document.getElementById('fmName');
  const preset = specPresetByName(nameField ? nameField.value : '');
  if (!preset) return toast('Chưa có mẫu cho tên sản phẩm này');
  if (specDraftTotal() && !confirm('Thay thông số hiện tại bằng bộ mẫu?')) return;
  specDraft = JSON.parse(JSON.stringify(preset));
  for (const name of SPEC_GROUPS) {
    if (!specDraft.some(g => g.name === name)) specDraft.push({ name, rows: [] });
  }
  specDraftGroup = 0;
  renderSpecEditor();
}

function renderSpecEditor() {
  const box = document.getElementById('specEditor');
  if (!box) return;
  const gi = Math.min(Math.max(0, specDraftGroup), Math.max(0, specDraft.length - 1));
  specDraftGroup = gi;
  const groups = specDraft;
  const rows = groups[gi] ? groups[gi].rows : [];
  box.innerHTML = `<div class="se-head">
      <b>Thông số kỹ thuật</b>
      <span class="se-total" id="seTotal">${specDraftTotal()} mục</span>
      <button type="button" class="btn sm ghost se-preset" onclick="specDraftPreset()" title="Điền thông số mẫu theo tên sản phẩm">Nạp mẫu</button>
    </div>
    <div class="se-chips" role="tablist">
      ${groups.map((g, i) => {
        const c = specDraftCount(g.rows);
        return `<button type="button" role="tab" aria-selected="${i === gi}" class="se-chip ${i === gi ? 'active' : ''}" onclick="specDraftGroup=${i};renderSpecEditor()">${esc(g.name)}<b id="seCount${i}" class="${c ? '' : 'hide'}">${c}</b></button>`;
      }).join('')}
    </div>
    <div class="se-rows">
      ${rows.map((r, ri) => `<div class="se-row">
        <input class="se-label" id="seLabel${ri}" value="${esc(r.label)}" placeholder="Tên thông số" aria-label="Tên thông số" oninput="specDraftSet(${gi},${ri},'label',this.value)" onkeydown="if(event.key==='Enter'){event.preventDefault();specDraftAdd(${gi})}">
        <textarea class="se-value" id="seValue${ri}" rows="1" placeholder="Giá trị" aria-label="Giá trị" oninput="specDraftSet(${gi},${ri},'value',this.value);seGrow(this)">${esc(r.value)}</textarea>
        <div class="se-tools">
          <button type="button" title="Đưa lên" aria-label="Đưa lên" onclick="specDraftMove(${gi},${ri},-1)" ${ri === 0 ? 'disabled' : ''}>↑</button>
          <button type="button" title="Đưa xuống" aria-label="Đưa xuống" onclick="specDraftMove(${gi},${ri},1)" ${ri === rows.length - 1 ? 'disabled' : ''}>↓</button>
          <button type="button" class="del" title="Xóa dòng" aria-label="Xóa dòng" onclick="specDraftRemove(${gi},${ri})">✕</button>
        </div>
      </div>`).join('') || '<p class="se-empty">Chưa có thông số</p>'}
    </div>
    <button type="button" class="btn sm ghost se-add" onclick="specDraftAdd(${gi})">＋ Thêm thông số</button>`;
  box.querySelectorAll('.se-value').forEach(seGrow);
}
