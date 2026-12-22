/* ==========================================================================
   js/variant-editor.js — PHIÊN BẢN & MÀU SẮC RIÊNG CHO TỪNG SẢN PHẨM
   --------------------------------------------------------------------------
   Mỗi sản phẩm có thể tự đặt danh sách phiên bản (dung lượng, cấu hình…)
   và màu sắc riêng, giống cách CellphoneS hiển thị từng máy một:

       iPhone 15 Pro   → 128 GB · 256 GB · 512 GB · 1 TB
       AirPods Pro 2   → AirPods 4 · AirPods 4 ANC · AirPods Pro 3 2025

   LƯU TRỮ: product.variants.configs / product.variants.colors (nằm trong cột
   jsonb `data` của bảng products — KHÔNG đổi schema). Ảnh riêng của từng màu
   và từng phiên bản vẫn ở product.variants.photos (xem js/upload.js).

   • Chưa tùy chỉnh  → dùng bộ gợi ý suy ra theo dòng máy (js/variants.js).
   • Sửa/thêm/xóa    → ghi danh sách vào product.variants khi bấm Lưu sản phẩm.
   • « Nạp gợi ý »   → bỏ tùy chỉnh, quay về bộ suy ra theo tên sản phẩm.
   Giá bán thực tế của một lựa chọn = giá phiên bản + chênh lệch của màu.
   ========================================================================== */

let variantDraft = { configs: [], colors: [] };
let variantDraftStored = false;  // sản phẩm đã có configs/colors tùy chỉnh đã lưu
let variantDraftDirty = false;   // quản trị vừa sửa trong phiên này
let variantDraftReset = false;   // chọn quay về bộ gợi ý (bỏ tùy chỉnh đã lưu)

const VE_HEX_RE = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;

function veCopyConfigs(list) {
  return (Array.isArray(list) ? list : []).map((c, i) => ({
    key: String(c.key || pdpSlug(c.label || 'phien-ban-' + (i + 1))),
    label: String(c.label || c.key || 'Phiên bản ' + (i + 1)),
    price: Math.max(0, Math.round(Number(c.price) || 0)),
    old: Number.isFinite(Number(c.old)) && Number(c.old) > 0 ? Math.round(Number(c.old)) : null
  }));
}

function veCopyColors(list) {
  return (Array.isArray(list) ? list : []).map((c, i) => ({
    key: String(c.key || pdpSlug(c.label || 'mau-' + (i + 1))),
    label: String(c.label || c.key || 'Màu ' + (i + 1)),
    hex: VE_HEX_RE.test(String(c.hex || '')) ? String(c.hex) : '#d0d4da',
    delta: Number.isFinite(Number(c.delta)) ? Math.round(Number(c.delta)) : 0
  }));
}

/* Sản phẩm tạm dựng từ các ô đang nhập (chưa có variants tùy chỉnh) */
function veFormProduct() {
  const id = typeof editingProduct !== 'undefined' ? Number(editingProduct) || 0 : 0;
  const base = (typeof p === 'function' && id && p(id)) || {};
  const field = (elId, fallback) => {
    const el = document.getElementById(elId);
    return el ? el.value : fallback;
  };
  return {
    ...base,
    id,
    name: String(field('fmName', base.name || '')).trim(),
    cat: field('fmCat', base.cat || 'iPhone') || 'iPhone',
    price: Number(field('fmPrice', base.price || 0)) || 0,
    old: base.old ?? null,
    variants: null
  };
}

function veDerivedDraft() {
  const derived = pdpDerivedVariants(veFormProduct());
  return { configs: veCopyConfigs(derived.configs), colors: veCopyColors(derived.colors) };
}

/* Mở bản nháp cho sản phẩm đang sửa (hoặc sản phẩm mới) */
function startVariantDraft(x) {
  variantDraftDirty = false;
  variantDraftReset = false;
  const raw = x && x.variants && typeof x.variants === 'object' ? x.variants : null;
  const hasConfigs = !!(raw && Array.isArray(raw.configs) && raw.configs.length);
  const hasColors = !!(raw && Array.isArray(raw.colors) && raw.colors.length);
  variantDraftStored = hasConfigs || hasColors;
  if (variantDraftStored && typeof productVariants === 'function') {
    const v = productVariants(x);
    variantDraft = { configs: veCopyConfigs(v.configs), colors: veCopyColors(v.colors) };
  } else if (x) {
    const derived = pdpDerivedVariants(x);
    variantDraft = { configs: veCopyConfigs(derived.configs), colors: veCopyColors(derived.colors) };
  } else {
    /* Sản phẩm mới: bộ gợi ý được nạp lại ngay sau khi hộp thoại hiện ra */
    variantDraft = { configs: [], colors: [] };
  }
}

/* Khóa duy nhất (slug ASCII) cho một nhãn trong danh sách */
function veUniqueKey(base, list, skipIndex) {
  const used = new Set((list || []).filter((_, i) => i !== skipIndex).map(item => item.key));
  const root = pdpSlug(base || 'muc');
  let key = root, n = 2;
  while (used.has(key)) key = root + '-' + (n++);
  return key;
}

/* Phiên bản trong tên sản phẩm là mốc giá gốc */
function veNameBaseKey(configs, name) {
  const flat = pdpFlat(name);
  const hit = configs.find(c => c.label && flat.includes(pdpFlat(c.label)));
  return (hit || configs[0]).key;
}

/* ---------------------------------------------------------------------------
   Dữ liệu ghi lên máy chủ
   --------------------------------------------------------------------------- */
function variantDraftPayload() {
  return {
    configs: variantDraft.configs.map(c => ({
      key: c.key,
      label: String(c.label || '').trim(),
      price: Math.max(0, Math.round(Number(c.price) || 0)),
      old: c.old != null && Number(c.old) > 0 ? Math.round(Number(c.old)) : null
    })),
    colors: variantDraft.colors.map(c => ({
      key: c.key,
      label: String(c.label || '').trim(),
      hex: VE_HEX_RE.test(String(c.hex || '')) ? String(c.hex) : '#d0d4da',
      delta: Math.round(Number(c.delta) || 0)
    }))
  };
}

/* null = không đụng tới configs/colors đã lưu; {reset:true} = xóa tùy chỉnh */
function variantDraftState() {
  if (variantDraftDirty) return variantDraftPayload();
  if (variantDraftReset) return { reset: true };
  return null;
}

/* Gắn bộ biến thể đang nháp vào sản phẩm tạm (dùng cho danh sách ảnh) */
function applyVariantDraft(x) {
  const raw = x && x.variants && typeof x.variants === 'object' ? x.variants : null;
  if (variantDraftReset) {
    /* Sẽ bỏ tùy chỉnh khi lưu: danh sách quay về bộ gợi ý theo dòng máy */
    return { ...x, variants: raw && raw.photos ? { photos: raw.photos } : null };
  }
  if (!variantDraftDirty) return x;
  const payload = variantDraftPayload();
  return { ...x, variants: { ...(raw || {}), configs: payload.configs, colors: payload.colors } };
}

/* Giá bán / giá gốc của phiên bản trùng tên sản phẩm (đồng bộ với ô Giá) */
function variantDraftBasePrice() {
  if (!variantDraftDirty || !variantDraft.configs.length) return null;
  const nameField = document.getElementById('fmName');
  const key = veNameBaseKey(variantDraft.configs, nameField ? nameField.value : '');
  const hit = variantDraft.configs.find(c => c.key === key) || variantDraft.configs[0];
  return { price: Math.max(0, Math.round(Number(hit.price) || 0)), old: hit.old || null };
}

function variantDraftValidate() {
  if (!variantDraftDirty) return '';
  if (!variantDraft.configs.length) return 'Cần ít nhất một phiên bản cho sản phẩm';
  if (!variantDraft.colors.length) return 'Cần ít nhất một màu sắc cho sản phẩm';
  const usedConfig = new Set();
  for (const c of variantDraft.configs) {
    const label = String(c.label || '').trim();
    if (!label) return 'Có phiên bản chưa nhập tên';
    if (usedConfig.has(label.toLowerCase())) return 'Tên phiên bản bị trùng: ' + label;
    usedConfig.add(label.toLowerCase());
    if (!Number.isFinite(Number(c.price)) || Number(c.price) <= 0) {
      return 'Giá phiên bản « ' + label + ' » phải lớn hơn 0';
    }
    if (c.old != null && Number(c.old) > 0 && Number(c.old) < Number(c.price)) {
      return 'Giá gốc của « ' + label + ' » phải lớn hơn hoặc bằng giá bán';
    }
  }
  const usedColor = new Set();
  for (const c of variantDraft.colors) {
    const label = String(c.label || '').trim();
    if (!label) return 'Có màu sắc chưa nhập tên';
    if (usedColor.has(label.toLowerCase())) return 'Tên màu bị trùng: ' + label;
    usedColor.add(label.toLowerCase());
  }
  return '';
}

/* ---------------------------------------------------------------------------
   Di chuyển ảnh khi đổi tên: khóa ảnh lấy theo slug của nhãn
   --------------------------------------------------------------------------- */
function veMigratePhotos(kind, from, to) {
  if (from === to || typeof photoDraft === 'undefined' || !photoDraft) return;
  const store = kind === 'configs' ? photoDraft.configs : photoDraft.colors;
  if (!store || !Array.isArray(store[from])) return;
  if (!Array.isArray(store[to]) || !store[to].length) store[to] = store[from];
  delete store[from];
}

/* ---------------------------------------------------------------------------
   Giao diện trình sửa
   --------------------------------------------------------------------------- */
function veBadge() {
  if (variantDraftDirty) return '<span id="veBadge" class="ve-badge ve-badge-custom">✏️ Đang tùy chỉnh — bấm Lưu sản phẩm để áp dụng</span>';
  if (variantDraftReset) return '<span id="veBadge" class="ve-badge ve-badge-auto">↺ Sẽ dùng lại gợi ý theo dòng máy khi lưu</span>';
  if (variantDraftStored) return '<span id="veBadge" class="ve-badge ve-badge-saved">💾 Bộ phiên bản &amp; màu riêng đã lưu</span>';
  return '<span id="veBadge" class="ve-badge ve-badge-auto">✨ Đang dùng gợi ý theo dòng máy</span>';
}

function veRefreshBadge() {
  const box = document.getElementById('veBadge');
  if (box) box.outerHTML = veBadge();
}

function veMarkDirty() {
  if (!variantDraftDirty) {
    variantDraftDirty = true;
    variantDraftReset = false;
    veRefreshBadge();
  }
}

function veHex6(hex) {
  const raw = String(hex || '').replace('#', '');
  const full = raw.length === 3 ? raw.split('').map(c => c + c).join('') : raw;
  return VE_HEX_RE.test('#' + full) && full.length === 6 ? '#' + full.toLowerCase() : '#d0d4da';
}

function veActions(kind, i, total) {
  return `<span class="ve-actions">
      <button type="button" class="ve-btn" title="Đưa lên trước" aria-label="Đưa lên trước" onclick="veMove('${kind}',${i},-1)" ${i === 0 ? 'disabled' : ''}>↑</button>
      <button type="button" class="ve-btn" title="Đưa ra sau" aria-label="Đưa ra sau" onclick="veMove('${kind}',${i},1)" ${i === total - 1 ? 'disabled' : ''}>↓</button>
      <button type="button" class="ve-btn ve-del" title="Xóa dòng này" aria-label="Xóa dòng này" onclick="veRemove('${kind}',${i})" ${total <= 1 ? 'disabled' : ''}>×</button>
    </span>`;
}

function veConfigRow(c, i) {
  return `<div class="ve-row">
      <span class="ve-idx">${i + 1}</span>
      <input class="ve-input" value="${esc(c.label)}" maxlength="60" placeholder="VD: 256 GB" oninput="veConfigInput(${i},'label',this.value)" onchange="veConfigLabelCommit(${i},this.value)" aria-label="Tên phiên bản ${i + 1}">
      <input class="ve-input ve-num" type="number" min="0" step="1000" value="${Number(c.price) || 0}" oninput="veConfigInput(${i},'price',this.value)" aria-label="Giá bán phiên bản ${i + 1}">
      <input class="ve-input ve-num" type="number" min="0" step="1000" value="${c.old ? Number(c.old) : ''}" placeholder="—" oninput="veConfigInput(${i},'old',this.value)" aria-label="Giá gốc phiên bản ${i + 1}">
      ${veActions('configs', i, variantDraft.configs.length)}
    </div>`;
}

function veColorRow(c, i) {
  const hex = VE_HEX_RE.test(String(c.hex || '')) ? String(c.hex) : '#d0d4da';
  return `<div class="ve-row ve-color-row">
      <span class="ve-idx">${i + 1}</span>
      <span class="ve-swatch-cell">
        <input type="color" class="ve-color-input" value="${veHex6(hex)}" oninput="veColorInput(${i},'hex',this.value)" onchange="veColorCommit()" aria-label="Chọn màu ${i + 1}">
        <input class="ve-hex" value="${esc(hex)}" maxlength="7" spellcheck="false" onchange="veColorHexText(${i},this.value)" aria-label="Mã màu hex ${i + 1}">
      </span>
      <input class="ve-input" value="${esc(c.label)}" maxlength="60" placeholder="VD: Titan Đen" oninput="veColorInput(${i},'label',this.value)" onchange="veColorLabelCommit(${i},this.value)" aria-label="Tên màu ${i + 1}">
      <input class="ve-input ve-num" type="number" step="1000" value="${Number(c.delta) || 0}" oninput="veColorInput(${i},'delta',this.value)" aria-label="Chênh lệch giá màu ${i + 1}">
      ${veActions('colors', i, variantDraft.colors.length)}
    </div>`;
}

function renderVariantEditor() {
  const box = document.getElementById('variantEditor');
  if (!box) return;
  /* Chưa tùy chỉnh → luôn lấy bộ gợi ý theo tên / danh mục / giá đang nhập */
  if (!variantDraftDirty && !variantDraftStored && !variantDraftReset
      && (!variantDraft.configs.length || !variantDraft.colors.length)) {
    variantDraft = veDerivedDraft();
  }
  box.innerHTML = `
    <div class="ve-head">
      <b>🧩 Phiên bản &amp; màu sắc riêng của sản phẩm</b>
      ${veBadge()}
    </div>
    <p class="image-help">Mỗi sản phẩm có danh sách phiên bản và màu sắc riêng (như CellphoneS): máy này có 256 GB / 512 GB, máy khác có AirPods 4 / AirPods Pro… Giá bán thực tế = <b>giá phiên bản + chênh lệch của màu</b>. Danh sách này dùng chung cho trang sản phẩm, giỏ hàng, đơn hàng và khối « Ảnh theo màu / theo phiên bản » bên dưới.</p>

    <div class="ve-group ve-group-configs">
      <div class="ve-group-head">
        <h5>📦 Phiên bản <small>(${variantDraft.configs.length})</small></h5>
        <button type="button" class="btn sm ghost" onclick="veResetDefaults()">↺ Nạp gợi ý theo dòng máy</button>
      </div>
      <div class="ve-row ve-row-head"><span>#</span><span>Tên phiên bản</span><span>Giá bán (₫)</span><span>Giá gốc (₫)</span><span></span></div>
      ${variantDraft.configs.map(veConfigRow).join('')}
      <button type="button" class="btn sm ghost ve-add" onclick="veAddConfig()">＋ Thêm phiên bản</button>
    </div>

    <div class="ve-group ve-group-colors">
      <div class="ve-group-head">
        <h5>🎨 Màu sắc <small>(${variantDraft.colors.length})</small></h5>
      </div>
      <div class="ve-row ve-row-head"><span>#</span><span>Màu &amp; mã hex</span><span>Tên màu</span><span>Chênh lệch (₫)</span><span></span></div>
      ${variantDraft.colors.map(veColorRow).join('')}
      <button type="button" class="btn sm ghost ve-add" onclick="veAddColor()">＋ Thêm màu</button>
    </div>`;
}

/* Tên / danh mục sản phẩm đổi → bộ gợi ý đổi theo (chỉ khi chưa tùy chỉnh) */
function syncVariantEditor() {
  if (variantDraftDirty) return;
  if (variantDraftStored && !variantDraftReset) return;
  variantDraft = veDerivedDraft();
  renderVariantEditor();
}

/* Quản trị sửa ô « Giá (VND) ».
   • Chưa tùy chỉnh  → tính lại bộ gợi ý với giá mới (không đóng băng danh sách).
   • Đã tùy chỉnh    → chỉ cập nhật giá của phiên bản trùng tên sản phẩm (mốc
     giá gốc), các phiên bản khác giữ nguyên giá riêng. */
function veOnPriceInput() {
  if (!variantDraftStored && !variantDraftDirty && !variantDraftReset) {
    variantDraft = veDerivedDraft();
    renderVariantEditor();
    return;
  }
  if (!variantDraft.configs.length) return;
  const priceEl = document.getElementById('fmPrice');
  const price = Number(priceEl ? priceEl.value : 0);
  if (!Number.isFinite(price) || price <= 0) return;
  const nameEl = document.getElementById('fmName');
  const key = veNameBaseKey(variantDraft.configs, nameEl ? nameEl.value : '');
  const hit = variantDraft.configs.find(c => c.key === key);
  if (!hit || Number(hit.price) === price) return;
  hit.price = price;
  veMarkDirty();
  renderVariantEditor();
  veSyncPhotoEditor();
}


/* --- Sự kiện trên các ô nhập --- */
function veSyncPhotoEditor() {
  if (typeof renderPhotoEditor === 'function') renderPhotoEditor();
}

function veConfigInput(i, field, value) {
  const c = variantDraft.configs[i];
  if (!c) return;
  if (field === 'label') c.label = value;
  else if (field === 'price') c.price = Number(value) || 0;
  else if (field === 'old') c.old = value === '' ? null : (Number(value) || null);
  veMarkDirty();
  if (field !== 'label') { veSyncPhotoEditor(); veSyncFormPrice(); }
}

/* Giá của phiên bản trùng tên sản phẩm là giá bán gốc → đồng bộ ô « Giá (VND) » */
function veSyncFormPrice() {
  if (!variantDraftDirty || typeof variantDraftBasePrice !== 'function') return;
  const base = variantDraftBasePrice();
  const priceEl = document.getElementById('fmPrice');
  if (base && base.price > 0 && priceEl && Number(priceEl.value) !== base.price) priceEl.value = base.price;
}

function veConfigLabelCommit(i, value) {
  const c = variantDraft.configs[i];
  if (!c) return;
  const label = String(value || '').trim();
  if (!label) {
    toast('Tên phiên bản không được để trống');
    renderVariantEditor();
    veSyncPhotoEditor();
    return;
  }
  c.label = label;
  const key = veUniqueKey(label, variantDraft.configs, i);
  if (key !== c.key) {
    veMigratePhotos('configs', c.key, key);
    c.key = key;
    veMarkDirty();
    renderVariantEditor();
  }
  veSyncPhotoEditor();
  veSyncFormPrice();
}

function veColorInput(i, field, value) {
  const c = variantDraft.colors[i];
  if (!c) return;
  if (field === 'label') c.label = value;
  else if (field === 'hex') {
    if (!VE_HEX_RE.test(String(value || ''))) return;
    c.hex = String(value);
    const hexEl = document.querySelectorAll('.ve-color-row .ve-hex')[i];
    if (hexEl) hexEl.value = c.hex;
  } else if (field === 'delta') c.delta = Number(value) || 0;
  veMarkDirty();
}

function veColorCommit() { veSyncPhotoEditor(); }

function veColorHexText(i, value) {
  const c = variantDraft.colors[i];
  if (!c) return;
  let raw = String(value || '').trim().toLowerCase();
  if (raw && raw[0] !== '#') raw = '#' + raw;
  if (!VE_HEX_RE.test(raw)) {
    toast('Mã màu phải có dạng #rgb hoặc #rrggbb');
    renderVariantEditor();
    return;
  }
  c.hex = raw;
  veMarkDirty();
  renderVariantEditor();
  veSyncPhotoEditor();
}

function veColorLabelCommit(i, value) {
  const c = variantDraft.colors[i];
  if (!c) return;
  const label = String(value || '').trim();
  if (!label) {
    toast('Tên màu không được để trống');
    renderVariantEditor();
    veSyncPhotoEditor();
    return;
  }
  c.label = label;
  const key = veUniqueKey(label, variantDraft.colors, i);
  if (key !== c.key) {
    veMigratePhotos('colors', c.key, key);
    c.key = key;
    veMarkDirty();
    renderVariantEditor();
  }
  veSyncPhotoEditor();
}

/* --- Thêm / xóa / đổi thứ tự --- */
function veAddConfig() {
  const last = variantDraft.configs[variantDraft.configs.length - 1];
  const priceField = document.getElementById('fmPrice');
  const label = 'Phiên bản mới';
  variantDraft.configs.push({
    key: veUniqueKey(label, variantDraft.configs, -1),
    label,
    price: last ? Number(last.price) || 0 : (Number(priceField ? priceField.value : 0) || 0),
    old: null
  });
  veMarkDirty();
  renderVariantEditor();
  veSyncPhotoEditor();
  veFocusLast(0);
}

function veAddColor() {
  const label = 'Màu mới';
  variantDraft.colors.push({
    key: veUniqueKey(label, variantDraft.colors, -1),
    label,
    hex: '#d0d4da',
    delta: 0
  });
  veMarkDirty();
  renderVariantEditor();
  veSyncPhotoEditor();
  veFocusLast(1);
}

function veFocusLast(groupIndex) {
  const group = document.querySelector('#variantEditor .ve-group-' + (groupIndex === 0 ? 'configs' : 'colors'));
  if (!group) return;
  const rows = group.querySelectorAll('.ve-row:not(.ve-row-head)');
  const row = rows[rows.length - 1];
  if (!row) return;
  const input = groupIndex === 0 ? row.querySelectorAll('.ve-input')[0] : row.querySelector('.ve-input');
  if (input) { input.focus(); if (input.select) input.select(); }
}

function veMove(kind, i, dir) {
  const list = kind === 'configs' ? variantDraft.configs : variantDraft.colors;
  const from = Number(i), to = from + Number(dir);
  if (from < 0 || from >= list.length || to < 0 || to >= list.length) return;
  const [item] = list.splice(from, 1);
  list.splice(to, 0, item);
  veMarkDirty();
  renderVariantEditor();
  veSyncPhotoEditor();
}

function veRemove(kind, i) {
  const list = kind === 'configs' ? variantDraft.configs : variantDraft.colors;
  if (list.length <= 1) return toast(kind === 'configs' ? 'Cần giữ ít nhất một phiên bản' : 'Cần giữ ít nhất một màu sắc');
  const [removed] = list.splice(Number(i), 1);
  /* Ảnh nháp của mục vừa xóa không còn chỗ dùng → bỏ khỏi bản nháp ảnh */
  if (removed && typeof photoDraft !== 'undefined' && photoDraft) {
    const store = kind === 'configs' ? photoDraft.configs : photoDraft.colors;
    if (store && removed.key in store) delete store[removed.key];
  }
  veMarkDirty();
  renderVariantEditor();
  veSyncPhotoEditor();
}

/* Bỏ tùy chỉnh, quay về bộ gợi ý theo dòng máy (giá/phiên bản tự tính lại) */
function veResetDefaults() {
  variantDraft = veDerivedDraft();
  if (variantDraftStored) {
    variantDraftDirty = false;
    variantDraftReset = true;
  } else {
    variantDraftDirty = false;
    variantDraftReset = false;
  }
  renderVariantEditor();
  veSyncPhotoEditor();
  toast(variantDraftReset ? 'Đã nạp gợi ý — bấm Lưu sản phẩm để bỏ tùy chỉnh đã lưu' : 'Đã nạp gợi ý theo dòng máy');
}
