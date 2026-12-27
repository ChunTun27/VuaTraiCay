// ============================================================================
// ZALO BOT NỘI BỘ VỰA TRÁI CÂY
// Bot nhận tin riêng tư, tạo nháp, kiểm tra quyền/quota rồi gọi nghiệp vụ Sheets.
// CẤU HÌNH SCRIPT PROPERTIES:
// - ZALO_BOT_TOKEN: token API Zalo.
// - ZALO_OWNER_IDS / ZALO_STAFF_IDS: danh sách ID Zalo, phân cách bằng dấu phẩy.
// - ZALO_QUOTA_MONTH / ZALO_QUOTA_USED: cấu hình hạn mức tháng ban đầu.
// - ZALO_NOTIFY: 1 để bật nhắc giao hàng và báo cáo chủ vựa.
// - ZALO_SETUP_ACTION: discover/start/stop khi chạy zaloManage().
// ============================================================================

// --------------------------------------------------------------------------
// NHÓM 1 - CẤU HÌNH VÀ TIỆN ÍCH CHUNG
// --------------------------------------------------------------------------
const ZB_ = Object.freeze({
  limit: 3000,
  warn: 2400,
  quiet: 2700,
  tz: 'Asia/Ho_Chi_Minh',
  web: [
    'https://script.google.com/macros/s/AKfycbyq16a0WzGlz_N1oUrYxCt1VkPNVv8sznrl9DIgcgb-q-',
    'uoD4NSro5ls90-EY0geDJs/exec',
  ].join(''),
  expiry: 24 * 3600000,
  maxRuntime: 40 * 60000,
});
// Lấy kho Properties của script.
const zbProps_ = () => PropertiesService.getScriptProperties();
// Định dạng tháng, ngày và chuẩn hóa dữ liệu văn bản.
const zbMonth_ = () => Utilities.formatDate(new Date(), ZB_.tz, 'yyyy-MM');
const zbDay_ = () => Utilities.formatDate(new Date(), ZB_.tz, 'yyyy-MM-dd');
const zbNorm_ = (x) =>
  String(x ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/gi, 'd')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ');
const zbMoneyText_ = (n) => Number(n).toLocaleString('vi-VN') + 'đ';
const zbKg_ = (n) => Number(n).toLocaleString('vi-VN', { maximumFractionDigits: 3 }) + 'kg';
const zbCheck_ = (ok, msg) => {
  if (!ok) throw new Error(msg);
};
const zbHash_ = (s) =>
  Utilities.base64EncodeWebSafe(
    Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(s), Utilities.Charset.UTF_8)
  ).replace(/=+$/, '');
const zbDraftKey_ = (u) => 'ZB_D_' + zbHash_(u).slice(0, 24);

// --------------------------------------------------------------------------
// NHÓM 2 - LOCK, CACHE, JSON VÀ PHÂN QUYỀN
// --------------------------------------------------------------------------
// Chỉ khóa ngắn để cập nhật trạng thái bot; tuyệt đối không gọi mutate_ khi đang giữ khóa.
function zbLock_(fn) {
  const l = LockService.getScriptLock();
  zbCheck_(l.tryLock(3000), 'Hệ thống đang bận; thử lại.');
  try {
    return fn(zbProps_());
  } finally {
    l.releaseLock();
  }
}
// Parse JSON an toàn; trả fallback nếu dữ liệu hỏng.
function zbJson_(x, fallback = null) {
  try {
    return x ? JSON.parse(x) : fallback;
  } catch (e) {
    return fallback;
  }
}
// Chỉ cache dữ liệu đọc ngắn hạn; không cache nháp, quota hoặc kết quả ghi.
function zbCacheRead_(key, seconds, fn) {
  try {
    const cache = CacheService.getScriptCache();
    const hit = cache.get(key);
    if (hit) return zbJson_(hit);
    const value = fn();
    cache.put(key, JSON.stringify(value), seconds);
    return value;
  } catch (e) {
    return fn();
  }
}
function zbIDs_(s) {
  return String(s || '')
    .split(/[\s,;]+/)
    .filter(Boolean);
}
// Xác định owner/staff/user ngoài dựa theo danh sách ID Zalo.
function zbRole_(id, props = zbProps_()) {
  if (zbIDs_(props.getProperty('ZALO_OWNER_IDS')).includes(id)) return 'owner';
  if (zbIDs_(props.getProperty('ZALO_STAFF_IDS')).includes(id)) return 'staff';
  return '';
}

// --------------------------------------------------------------------------
// NHÓM 3 - NHẬN TIN ZALO VÀ HẠN MỨC GỬI
// --------------------------------------------------------------------------
// Chỉ nhận sự kiện văn bản 1-1 từ API Zalo chính thức, không tin ID tự khai trong nội dung.
function zbEvent_(data) {
  const r = data && data.ok && data.result,
    m = r?.message;
  if (
    !m ||
    r.event_name !== 'message.text.received' ||
    m.message_type !== 'CHAT_TEXT' ||
    m.from?.is_bot ||
    m.chat?.chat_type !== 'PRIVATE' ||
    typeof m.text !== 'string' ||
    !m.from?.id ||
    m.from.id !== m.chat.id ||
    !m.message_id
  )
    return null;
  return {
    id: String(m.message_id),
    user: String(m.from.id),
    chat: String(m.chat.id),
    text: m.text.trim(),
    date: Number(m.date),
  };
}
// Hạn mức cứng: một lượt gọi sendMessage là một tin, kể cả lỗi/timeout.
function zaloApi_(method, data = {}) {
  zbCheck_(
    ['getMe', 'getUpdates', 'getWebhookInfo', 'setWebhook', 'testWebhook', 'deleteWebhook', 'sendMessage'].includes(method),
    'API không được phép.'
  );
  const token = zbProps_().getProperty('ZALO_BOT_TOKEN');
  zbCheck_(token, 'Chưa thiết lập ZALO_BOT_TOKEN.');
  try {
    const response = UrlFetchApp.fetch(
      'https://bot-api.zaloplatforms.com/bot' + token + '/' + method,
      {
        method: 'post',
        contentType: 'application/json',
        payload: JSON.stringify(data),
        muteHttpExceptions: true,
      }
    );
    const result = JSON.parse(response.getContentText());
    return result;
  } catch (e) {
    throw new Error('Kết nối Zalo thất bại; không tự gửi lại.');
  }
}
// Đọc hoặc khởi tạo bộ đếm tin theo từng tháng.
function zbQuota_(props, month = zbMonth_()) {
  const key = 'ZB_Q_' + month,
    raw = props.getProperty(key);
  if (raw !== null) {
    const n = Number(raw);
    zbCheck_(Number.isInteger(n) && n >= 0 && n <= ZB_.limit, 'Bộ đếm Zalo không hợp lệ.');
    return { key, used: n };
  }
  const all = props.getProperties();
  const prior = Object.keys(all).some((k) => /^ZB_Q_\d{4}-\d{2}$/.test(k) && k.slice(5) < month);
  const baseline = props.getProperty('ZALO_QUOTA_USED'),
    start = props.getProperty('ZALO_QUOTA_MONTH');
  zbCheck_(
    prior || (start === month && baseline !== null),
    'Cần cấu hình hạn mức tháng hiện tại trước khi bật Bot.'
  );
  const n = start === month && baseline !== null ? Number(baseline) : 0;
  zbCheck_(Number.isInteger(n) && n >= 0 && n <= ZB_.limit, 'Hạn mức bắt đầu phải từ 0 đến 3000.');
  props.setProperty(key, String(n));
  return { key, used: n };
}
function zbHeld_(properties, month = zbMonth_(), now = Date.now()) {
  return Object.entries(properties)
    .filter(([k]) => k.startsWith('ZB_D_'))
    .map(([, v]) => zbJson_(v))
    .filter(
      (d) => d && d.holdMonth === month && d.state === 'draft' && now - d.created < ZB_.expiry
    ).length;
}
function zbQuotaCan_(used, held, extra = 0, useHold = false, notification = false) {
  return (
    (!notification || used < ZB_.quiet) && used + held + 1 + extra - (useHold ? 1 : 0) <= ZB_.limit
  );
}
// Đặt trước lượt gửi và lưu nháp/cố định payload cùng lúc; không tự hoàn lượt lỗi.
function zbReserve_(key, plan, notification = false, lock = zbLock_) {
  return lock((props) => {
    const month = zbMonth_(),
      q = zbQuota_(props, month),
      all = props.getProperties(),
      old = key ? zbJson_(all[key]) : null;
    const held = zbHeld_(all, month),
      hasHold = !!(
        old &&
        old.state === 'draft' &&
        old.holdMonth === month &&
        Date.now() - old.created < ZB_.expiry
      ),
      useHold = !!(plan.consume && hasHold),
      extra = plan.next?.state === 'draft' && !hasHold ? 1 : 0;
    if (!zbQuotaCan_(q.used, held, extra, useHold, notification)) return null;
    const next = q.used + 1;
    let serialized = null;
    if (key && plan.next) {
      if (plan.next.state === 'draft') plan.next.holdMonth = month;
      else delete plan.next.holdMonth;
      serialized = JSON.stringify(plan.next);
      zbCheck_(
        Utilities.newBlob(serialized).getBytes().length < 8500,
        'Nháp lớn; hãy dùng Web App.'
      );
    }
    props.setProperty(q.key, String(next));
    if (serialized !== null) props.setProperty(key, serialized);
    return { used: next, month };
  });
}
function zbSendReserved_(chat, text, reservation, send = zaloApi_) {
  if (!reservation) return false;
  const warn =
    reservation.used === ZB_.warn
      ? '\n⚠ Đã dùng 80% hạn mức tháng.'
      : reservation.used === ZB_.quiet
        ? '\n⚠ Đã dùng 90%; tạm dừng thông báo tự động.'
        : '';
  const message = String(text || 'Đã xử lý.');
  const suffix = '\n… Xem đầy đủ trên Web App: ' + ZB_.web;
  const max = 2000 - warn.length;
  let out = message.length > max ? message.slice(0, max - suffix.length) + suffix : message;
  out += warn;
  const result = send('sendMessage', { chat_id: chat, text: out });
  return result?.ok === true;
}
// Chống trùng message_id; chia shard tránh vượt 9KB mỗi property. Tin quá 24 giờ không ghi.
function zbSeen_(event, lock = zbLock_) {
  if (
    !Number.isFinite(event.date) ||
    Date.now() - event.date > ZB_.expiry ||
    event.date - Date.now() > 5 * 60000
  )
    return false;
  const digest = zbHash_(event.id + '|' + event.user).slice(0, 22),
    day = Utilities.formatDate(new Date(event.date), ZB_.tz, 'yyyy-MM-dd'),
    key = 'ZB_S_' + day + '_' + digest[0];
  return lock((p) => {
    const xs = String(p.getProperty(key) || '')
      .split(',')
      .filter(Boolean);
    if (xs.includes(digest)) return false;
    zbCheck_(xs.length < 350, 'Hộp chống trùng đã đầy; dừng để an toàn.');
    xs.push(digest);
    p.setProperty(key, xs.join(','));
    return true;
  });
}
// Quyền chủ vựa lấy từ danh sách ID đã cài đặt.
// Phiên quản trị chỉ tồn tại trong một lệnh.
function zbAdmin_(user, fn) {
  zbCheck_(zbRole_(user) === 'owner', 'Chỉ Chủ vựa được thao tác.');
  const token = Utilities.base64EncodeWebSafe(
    Utilities.computeDigest(
      Utilities.DigestAlgorithm.SHA_256,
      Utilities.getUuid() + Utilities.getUuid(),
      Utilities.Charset.UTF_8
    )
  );
  const p = zbProps_(),
    k = 'ADMIN_SESSION_' + token;
  p.setProperty(k, String(Date.now() + 5 * 60000));
  try {
    return fn(token);
  } finally {
    p.deleteProperty(k);
  }
}
// Lấy snapshot Sheets theo quyền và cache tối đa 3 giây.
function zbSnapshot_(u, role, report = false) {
  const page = role === 'owner' ? (report ? 'reports' : 'sales') : 'orders';
  return zbCacheRead_('ZB_SNAPSHOT_' + role + '_' + page, 3, () =>
    role === 'owner'
      ? zbAdmin_(u, (t) => getSnapshot({ adminToken: t, page }))
      : getSnapshot({ page })
  );
}

// --------------------------------------------------------------------------
// NHÓM 4 - PARSER, CHUYỂN ĐỔI VÀ TÌM THỰC THỂ
// --------------------------------------------------------------------------
// Danh sách cú pháp hiển thị khi người dùng gõ MENU/HELP.
const zbHelp_ = () =>
  [
    'VỰA TRÁI CÂY',
    '• Lan mua 5kg xoài; 10kg mít',
    '• Đơn | KH0001 | 5kg xoài; 10kg mít | giao 16:00',
    '• Xem nháp / Sửa ND... | 8kg xoài / Hủy ND...',
    '• OK ND... | đủ tiền mặt / đủ CK / 100k tiền mặt / 0',
    '• Giá xoài / Tồn mít / Khách Lan / Đơn giao hôm nay',
    '• Đơn DH0001 / Đã giao CG0001 | DH0001:0',
    '• Lập chuyến DH0001 | Người giao / Bàn giao CG0001 | Người giao',
    '• Công nợ Lan / Thu nợ DH0001 | 200k | tiền mặt',
    '• Báo cáo hôm nay / Hàng sắp hết / Nhắc giao',
    '• Nhập CV0001 | xoài | 50kg | 15k | 0',
    '• Hao hụt PN... | 2kg | Hư hỏng/thối | lý do',
    '• Đổi giá PN... | 20k',
    '• Hạn mức',
  ].join('\n');
// Chuyển 200k/200.000 thành số tiền nguyên.
function zbAmount_(raw) {
  let s = zbNorm_(raw)
    .replace(/\s/g, '')
    .replace(/(?:dong|vnd|d|₫)$/, '');
  let n;
  if (/^\d+(?:[.,]\d+)?k$/.test(s)) n = Number(s.slice(0, -1).replace(',', '.')) * 1000;
  else if (/^\d{1,3}(?:\.\d{3})+$/.test(s)) n = Number(s.replace(/\./g, ''));
  else if (/^\d+$/.test(s)) n = Number(s);
  else throw new Error('Tiền không hợp lệ; dùng 200k hoặc 200.000.');
  zbCheck_(Number.isSafeInteger(n) && n >= 0 && n <= 1e12, 'Số tiền không hợp lệ.');
  return n;
}
function zbQty_(raw) {
  const m = String(raw)
    .trim()
    .match(/^(\d+(?:[.,]\d{1,3})?)\s*kg$/i);
  zbCheck_(m, 'Số lượng cần rõ đơn vị kg, tối đa 3 số lẻ.');
  return qty_(Number(m[1].replace(',', '.')));
}
function zbPayment_(s, total) {
  const n = zbNorm_(s);
  if (/^(0(?:d)?|chua thu|chua tra|ghi no)$/.test(n)) return { paid: 0, method: '' };
  const method = /\b(tien mat|tm)\b/.test(n)
    ? 'Tiền mặt'
    : /\b(chuyen khoan|ck)\b/.test(n)
      ? 'Chuyển khoản'
      : '';
  zbCheck_(method, 'Cần chọn Tiền mặt hoặc CK; nếu chưa thu ghi 0.');
  const raw = n.replace(/\b(tien mat|tm|chuyen khoan|ck)\b/g, '').trim(),
    paid = raw === 'du' ? total : zbAmount_(raw);
  zbCheck_(paid <= total, 'Tiền thu vượt tổng; ghi đúng thực thu sau tiền thối.');
  return { paid, method: paid ? method : '' };
}
function zbWhen_(s, today) {
  const v = zbNorm_(s);
  if (!v || v === 'ngay') return '';
  let m = v.match(/^(\d{1,2})[:h](\d{2})$/);
  if (m) {
    zbCheck_(+m[1] < 24 && +m[2] < 60, 'Giờ giao không hợp lệ.');
    return today + 'T' + String(m[1]).padStart(2, '0') + ':' + m[2];
  }
  m = v.match(/^(\d{4}-\d{2}-\d{2})[t ](\d{2}:\d{2})$/);
  if (m) {
    const d = m[1] + 'T' + m[2];
    dateTime_(d);
    return d;
  }
  throw new Error('Giờ giao cần HH:mm, ngày giờ YYYY-MM-DD HH:mm hoặc ghi giao ngay.');
}
function zbProductName_(p) {
  // Ghép tên lô, kích thước và màu thành nhãn hiển thị.
  return [p.name, p.size, p.color].filter(Boolean).join(' ');
}
// Tìm chính xác trước, rồi mới tìm tên chứa chuỗi.
function zbMatching_(items, query, labels) {
  const q = zbNorm_(query);
  if (!q) return [];
  const exact = items.filter((x) => labels(x).some((v) => zbNorm_(v) === q));
  return exact.length ? exact : items.filter((x) => labels(x).some((v) => zbNorm_(v).includes(q)));
}
function zbPick_(items, query, labels, desc) {
  const matches = zbMatching_(items, query, labels);
  zbCheck_(matches.length, 'Không tìm thấy ' + desc + ': ' + query);
  zbCheck_(
    matches.length === 1,
    'Có nhiều ' +
      desc +
      ': ' +
      matches
        .slice(0, 8)
        .map((x) => x.id + ' ' + (x.name || zbProductName_(x)))
        .join('; ') +
      '. Hãy dùng mã chính xác.'
  );
  return matches[0];
}
function zbCustomer_(s, q) {
  q = String(q).replace(/^(anh|chị|chi|cô|co|chú|chu|bác|bac)\s+/i, '');
  return zbPick_(s.customers, q, (x) => [x.id, x.name, x.phone], 'khách hàng');
}
function zbProduct_(s, q, forSale = false) {
  return zbPick_(
    s.products.filter((p) => !forSale || (validProduct_(p) && p.available > 0)),
    q,
    (p) => [p.id, p.name, zbProductName_(p)],
    'lô hàng'
  );
}
function zbOrder_(s, id) {
  const o = s.orders.find((x) => zbNorm_(x.id) === zbNorm_(id));
  zbCheck_(o, 'Không tìm thấy đơn đang được phép xem: ' + id);
  return o;
}
function zbTrip_(s, id) {
  const t = (s.trips || []).find((x) => zbNorm_(x.id) === zbNorm_(id));
  zbCheck_(t, 'Không tìm thấy chuyến đang được phép xem: ' + id);
  return t;
}
// --------------------------------------------------------------------------
// NHÓM 5 - NGHIỆP VỤ BÁN HÀNG, GIAO HÀNG VÀ QUẢN TRỊ
// --------------------------------------------------------------------------
// Tách lệnh hàng thành từng dòng, tìm lô và kiểm tra tồn kho.
function zbSaleLines_(text, s) {
  const parts = String(text)
    .split(/;|\n|,\s+/)
    .map((x) => x.trim())
    .filter(Boolean);
  zbCheck_(
    parts.length > 0 && parts.length <= 20,
    'Bot hỗ trợ tối đa 20 dòng; đơn lớn dùng Web App.'
  );
  const map = new Map();
  for (const l of parts) {
    const m = l.match(/^(\d+(?:[.,]\d{1,3})?)\s*kg\s+(.+)$/i);
    zbCheck_(m, 'Dòng thiếu số kg/tên lô: ' + l);
    const q = zbQty_(m[1] + 'kg'),
      p = zbProduct_(s, m[2], true),
      previous = map.get(p.id),
      quantity = round3_(q + (previous?.quantity || 0));
    zbCheck_(
      quantity <= p.available,
      'Không đủ tồn ' + zbProductName_(p) + ' (còn ' + zbKg_(p.available) + ')'
    );
    map.set(p.id, {
      lot: p.id,
      quantity,
      price: p.price,
      total: lineCost_(quantity, p.price),
      name: zbProductName_(p),
    });
  }
  return [...map.values()];
}
function zbSale_(text, s) {
  const norm = zbNorm_(text);
  let who,
    goods,
    ship = '',
    newCustomer = null;
  if (norm.startsWith('don moi |')) {
    const a = text.split('|').map((x) => x.trim());
    zbCheck_(
      a.length === 6 && zbNorm_(a[5]).startsWith('giao'),
      'Đơn mới | tên | SĐT | địa chỉ | 5kg xoài | giao 16:00'
    );
    newCustomer = {
      name: req_(a[1], 'Tên khách'),
      phone: phone_(a[2], true),
      address: req_(a[3], 'Địa chỉ', 300),
    };
    goods = a[4];
    ship = a[5];
  } else if (/^don\s*\|/.test(norm)) {
    const a = text.split('|').map((x) => x.trim());
    zbCheck_(a.length === 3 || a.length === 4, 'Đơn | khách | dòng hàng | giao 16:00');
    who = a[1];
    goods = a[2];
    ship = a[3] || '';
  } else {
    const m = text.match(/^(.+?)\s+(?:mua|lấy|lay|đặt|dat)\s+([\s\S]+)$/i);
    zbCheck_(m, 'Dùng: Lan mua 5kg xoài; 10kg mít.');
    who = m[1];
    goods = m[2];
    const d = goods.match(/^(.*?)(?:,|;)?\s+(giao(?:\s+.+)?)$/i);
    if (d) {
      goods = d[1].replace(/[,;]\s*$/, '');
      ship = d[2];
    }
  }
  const customer = newCustomer ? null : zbNorm_(who) === 'khach le' ? null : zbCustomer_(s, who);
  const shipping = !!ship;
  zbCheck_(
    !shipping || newCustomer || (customer && customer.phone && customer.address),
    'Đơn giao cần đủ khách, SĐT, địa chỉ.'
  );
  zbCheck_(!shipping || /^giao(?:\s|$)/.test(zbNorm_(ship)), 'Chế độ giao không hợp lệ.');
  const when = shipping ? zbWhen_(ship.trim().replace(/^giao\s*/i, ''), s.today) : '';
  const lines = zbSaleLines_(goods, s),
    total = lines.reduce((a, l) => a + l.total, 0);
  return {
    op: 'checkout',
    args: {
      customer: customer?.id || '',
      ...(newCustomer ? { newCustomer } : {}),
      mode: shipping ? 'Giao hàng' : 'Tại vựa',
      when,
      fee: 0,
      note: 'Zalo Bot',
      lines: lines.map(({ name, ...v }) => v),
    },
    label:
      (newCustomer?.name || customer?.name || 'Khách lẻ') +
      ' · ' +
      (shipping ? 'Giao ' + (when.replace('T', ' ') || 'ngay') : 'Tại vựa') +
      '\n' +
      lines
        .map(
          (l) => zbKg_(l.quantity) + ' ' + l.name + ' (' + l.lot + ') · ' + zbMoneyText_(l.total)
        )
        .join('\n') +
      '\nTổng ' +
      zbMoneyText_(total),
    total,
  };
}
// Chủ vựa: mỗi lệnh ghi đều vào nháp; dùng đúng payload của Code.gs.
function zbOwnerOp_(text, s) {
  const a = text.split('|').map((x) => x.trim()),
    n = zbNorm_(a[0]);
  let m;
  if ((m = n.match(/^doi gia\s+(.+)$/))) {
    zbCheck_(a.length === 2, 'Đổi giá <mã lô> | 20k');
    const p = zbProduct_(s, m[1]),
      price = zbAmount_(a[1]);
    zbCheck_(price > 0, 'Giá phải lớn hơn 0.');
    return {
      op: 'updatePrice',
      args: { lot: p.id, price, previousPrice: p.price },
      label:
        'Đổi giá ' +
        p.id +
        ' ' +
        zbProductName_(p) +
        ': ' +
        zbMoneyText_(p.price) +
        ' → ' +
        zbMoneyText_(price),
    };
  }
  if ((m = n.match(/^hao hut\s+(.+)$/))) {
    zbCheck_(a.length === 4, 'Hao hụt <mã lô> | 2kg | lý do loại | ghi chú');
    const p = zbProduct_(s, m[1]),
      quantity = zbQty_(a[1]),
      reason = s.config.losses.find((x) => zbNorm_(x) === zbNorm_(a[2]));
    zbCheck_(reason, 'Lý do phải là: ' + s.config.losses.join(', '));
    zbCheck_(quantity <= p.available, 'Hao hụt vượt tồn khả dụng.');
    return {
      op: 'recordLoss',
      args: { lot: p.id, quantity, reason, note: req_(a[3], 'Ghi chú', 400) },
      label: 'Hao hụt ' + p.id + ' ' + zbKg_(quantity) + ' · ' + reason,
    };
  }
  if ((m = n.match(/^nhap\s+(.+)$/))) {
    zbCheck_(
      a.length === 5 || a.length === 6,
      'Nhập CV0001 | trái cây | 50kg | 15k | 0 hoặc 500k tiền mặt'
    );
    const supplier = zbPick_(s.suppliers, m[1], (x) => [x.id, x.name, x.phone], 'chủ vườn'),
      received = zbQty_(a[2]),
      cost = zbAmount_(a[3]);
    zbCheck_(cost > 0, 'Giá nhập phải lớn hơn 0.');
    const total = lineCost_(received, cost),
      pay = zbPayment_(a[4] + (a[5] ? ' ' + a[5] : ''), total);
    return {
      op: 'receiveGoods',
      args: {
        supplier: supplier.id,
        date: s.today,
        lines: [{ name: req_(a[1], 'Trái cây'), unit: 'kg', expected: received, received, cost }],
        ...pay,
        note: 'Zalo Bot',
      },
      label:
        'Nhập ' +
        supplier.name +
        ' · ' +
        a[1] +
        ' ' +
        zbKg_(received) +
        ' · ' +
        zbMoneyText_(total) +
        ' · Trả ' +
        zbMoneyText_(pay.paid) +
        ' (chờ phân loại)',
    };
  }
  let order, paidText;
  if ((m = n.match(/^thu no\s+(dh\w+)$/))) {
    zbCheck_(a.length === 2 || a.length === 3, 'Thu nợ DH0001 | 200k | tiền mặt');
    order = zbOrder_(s, m[1]);
    paidText = a[1] + (a[2] ? ' ' + a[2] : '');
  } else if ((m = zbNorm_(text).match(/^(.+?)\s+tra\s+(.+)$/))) {
    const c = zbCustomer_(s, m[1]),
      orders = s.orders.filter(
        (o) =>
          o.customer === c.id &&
          o.type === 'Bán hàng' &&
          o.status === 'Hoàn tất' &&
          o.groupBalance > 0
      );
    zbCheck_(
      orders.length === 1,
      'Chọn đơn nợ cụ thể: ' +
        orders
          .slice(0, 10)
          .map((o) => o.id + ' ' + zbMoneyText_(o.groupBalance))
          .join('; ')
    );
    order = orders[0];
    paidText = m[2];
  } else return null;
  zbCheck_(
    order.status === 'Hoàn tất' && order.type === 'Bán hàng' && order.groupBalance > 0,
    'Đơn không có nợ phải thu.'
  );
  const p = zbPayment_(paidText, order.groupBalance);
  zbCheck_(p.paid > 0, 'Thu nợ phải lớn hơn 0.');
  return {
    op: 'collectDebt',
    args: { order: order.id, amount: p.paid, method: p.method, note: 'Zalo Bot' },
    label: 'Thu nợ ' + order.id + ' · ' + zbMoneyText_(p.paid) + ' · ' + p.method,
  };
}
// Giao nhiều đợt giữ nguyên mã DH; kết quả ghi theo chuyến và tiền của từng DH.
function zbDeliveryOp_(text, s) {
  const a = text.split('|').map((x) => x.trim()),
    n = zbNorm_(a[0]);
  let m;
  if ((m = n.match(/^lap chuyen\s+(dh\w+)$/))) {
    const o = zbOrder_(s, m[1]);
    zbCheck_(o.delivery && o.mode === 'Giao hàng', 'Không phải đơn giao.');
    const lines = o.lines
      .map((l) => ({
        order: o.id,
        line: l.id,
        quantity: o.managed ? Number(l.canPlan || 0) : o.status === 'Chờ giao' ? l.quantity : 0,
      }))
      .filter((l) => l.quantity > 0);
    zbCheck_(lines.length, 'Không còn lượng cần lập chuyến.');
    return {
      op: 'createDeliveryTrip',
      args: {
        lines,
        courier: a[1] || o.delivery.courier || '',
        when: o.delivery.when || '',
        dispatchNow: false,
        note: 'Zalo Bot',
      },
      label:
        'Lập chuyến ' +
        o.id +
        ' · ' +
        zbKg_(lines.reduce((x, l) => x + l.quantity, 0)) +
        ' · ' +
        (a[1] || o.delivery.courier || 'chưa gán'),
    };
  }
  if ((m = n.match(/^ban giao\s+(cg\w+)$/))) {
    const t = zbTrip_(s, m[1]);
    zbCheck_(t.status === 'Chờ giao', 'Chuyến không chờ giao.');
    const courier = req_(a[1] || t.courier, 'Người giao');
    return {
      op: 'changeDeliveryTrip',
      args: { trip: t.id, action: 'Bàn giao', courier },
      label: 'Bàn giao ' + t.id + ' cho ' + courier,
    };
  }
  if ((m = n.match(/^giao that bai\s+(cg\w+)$/))) {
    const t = zbTrip_(s, m[1]);
    zbCheck_(t.status === 'Đang giao', 'Chuyến chưa đang giao.');
    return {
      op: 'changeDeliveryTrip',
      args: { trip: t.id, action: 'Giao thất bại' },
      label: 'Báo thất bại ' + t.id + '; hàng vẫn ngoài kho',
    };
  }
  if (!(m = n.match(/^da giao\s+((?:cg|dh)\w+)$/))) return null;
  let t;
  const id = m[1];
  if (id.startsWith('dh')) {
    const o = zbOrder_(s, id);
    if (!o.managed) {
      zbCheck_(
        o.status === 'Đang giao' && Number.isFinite(o.balance),
        'Đơn chưa bàn giao hoặc chưa xác định tiền.'
      );
      const pay = o.balance === 0 ? { paid: 0, method: '' } : zbPayment_(a[1] || '', o.balance);
      return {
        op: 'changeDelivery',
        args: { order: o.id, action: 'Đã giao', ...pay },
        label: 'Giao đủ ' + o.id + ' · thu ' + zbMoneyText_(pay.paid),
      };
    }
    const ts = (s.trips || []).filter((x) =>
      x.lines.some((l) => l.order === o.id && l.outside > 0)
    );
    zbCheck_(
      ts.length === 1 && ts[0].lines.every((l) => l.order === o.id),
      'Chỉ xác nhận bằng mã CG cho chuyến gom/nhiều đợt.'
    );
    t = ts[0];
  } else t = zbTrip_(s, id);
  zbCheck_(['Đang giao', 'Giao thất bại'].includes(t.status), 'Chuyến chưa bàn giao.');
  const out = t.lines.filter((l) => l.outside > 0),
    ids = [...new Set(out.map((l) => l.order))];
  zbCheck_(out.length > 0, 'Không còn hàng ngoài kho.');
  const payEntries = String(a[1] || '')
      .split(';')
      .map((x) => x.trim())
      .filter(Boolean),
    byId = new Map();
  for (const entry of payEntries) {
    const b = entry.split(':').map((x) => x.trim());
    zbCheck_(
      b.length === 2 && !byId.has(zbNorm_(b[0])),
      'Tiền theo mẫu DH0001:200k tiền mặt; DH0002:0'
    );
    byId.set(zbNorm_(b[0]), b[1]);
  }
  zbCheck_(
    [...byId.keys()].every((k) => ids.some((i) => zbNorm_(i) === k)),
    'Có khoản tiền không thuộc chuyến.'
  );
  const payments = ids.map((i) => {
    const o = zbOrder_(s, i);
    zbCheck_(Number.isFinite(o.balance), 'Chưa xác định số cần thu ' + i);
    const raw = byId.get(zbNorm_(i));
    const p = o.balance === 0 && !raw ? { paid: 0, method: '' } : zbPayment_(raw || '', o.balance);
    return { order: i, amount: p.paid, method: p.method };
  });
  return {
    op: 'changeDeliveryTrip',
    args: {
      trip: t.id,
      action: 'Ghi kết quả',
      results: out.map((l) => ({ line: l.line, delivered: l.outside })),
      payments,
    },
    label:
      'Xác nhận giao đủ phần ngoài kho ' +
      t.id +
      ' · ' +
      zbKg_(out.reduce((x, l) => x + l.outside, 0)) +
      '\n' +
      payments.map((p) => p.order + ' thu ' + zbMoneyText_(p.amount)).join('\n'),
  };
}
function zbAlerts_(s) {
  const low = s.products.filter((p) => validProduct_(p) && p.available > 0 && p.available <= 10),
    old = s.products.filter((p) => p.available > 0 && p.date && p.date < s.today);
  return (
    'Sắp hết: ' +
    (low.length
      ? low
          .slice(0, 10)
          .map((p) => zbProductName_(p) + ' ' + zbKg_(p.available))
          .join('; ')
      : 'Không có') +
    '\nHàng cũ: ' +
    (old.length
      ? old
          .slice(0, 10)
          .map((p) => zbProductName_(p) + ' ' + zbKg_(p.available))
          .join('; ')
      : 'Không có')
  );
}
// Lọc đơn cần giao trong hôm nay hoặc trong 30 phút tới.
function zbDeliveryList_(s, soon = false) {
  const now = Utilities.formatDate(new Date(), ZB_.tz, "yyyy-MM-dd'T'HH:mm"),
    until = Utilities.formatDate(new Date(Date.now() + 30 * 60000), ZB_.tz, "yyyy-MM-dd'T'HH:mm");
  return s.orders
    .filter(
      (o) =>
        o.delivery &&
        ['Chờ giao', 'Đang giao', 'Chờ xử lý'].includes(o.status) &&
        (soon ? o.delivery.when && o.delivery.when <= until : o.delivery.when?.startsWith(s.today))
    )
    .sort((a, b) => String(a.delivery.when).localeCompare(String(b.delivery.when)));
}
function zbDeliveryText_(list) {
  return list.length
    ? list
        .slice(0, 12)
        .map(
          (o) =>
            o.id +
            ' · ' +
            o.status +
            ' · ' +
            o.delivery.name +
            ' · ' +
            String(o.delivery.when || '').replace('T', ' ') +
            ' · ' +
            o.delivery.address +
            (Number.isFinite(o.balance) && o.balance > 0
              ? ' · Cần thu ' + zbMoneyText_(o.balance)
              : '')
        )
        .join('\n') + (list.length > 12 ? '\nCòn ' + (list.length - 12) + ' đơn.' : '')
    : 'Không có đơn phù hợp.';
}
function zbReport_(s) {
  const r = s.report?.summary;
  return (
    'Hôm nay ' +
    s.today +
    '\nĐơn hoàn tất: ' +
    (r?.orderCount ?? s.stats?.count ?? 0) +
    '\nDoanh thu: ' +
    zbMoneyText_(r?.revenue ?? s.stats?.sales ?? 0) +
    (r
      ? '\nChi phí: ' +
        zbMoneyText_(r.expenses) +
        '\nHao hụt: ' +
        zbMoneyText_(r.losses) +
        '\nLợi nhuận: ' +
        zbMoneyText_(r.profit)
      : '')
  );
}
function zbRead_(text, s, role) {
  const n = zbNorm_(text);
  let m;
  if (
    (m = n.match(/^(?:gia|ton)\s+(.+)$/)) ||
    (m = n.match(/^(.+?)\s+gia bao nhieu$/)) ||
    (m = n.match(/^con bao nhieu\s+(.+)$/))
  ) {
    const price = n.startsWith('gia ') || n.endsWith('gia bao nhieu'),
      list = zbMatching_(
        s.products.filter((p) => validProduct_(p) && p.available > 0),
        m[1],
        (p) => [p.id, p.name, zbProductName_(p)]
      );
    return list.length
      ? list
          .slice(0, 12)
          .map(
            (p) =>
              p.id +
              ' · ' +
              zbProductName_(p) +
              ' · ' +
              (price ? zbMoneyText_(p.price) + '/kg' : 'Tồn ' + zbKg_(p.available))
          )
          .join('\n')
      : 'Không có lô còn bán phù hợp.';
  }
  if (n === 'don giao hom nay' || n === 'don can giao') return zbDeliveryText_(zbDeliveryList_(s));
  if (n === 'nhac giao') return zbDeliveryText_(zbDeliveryList_(s, true));
  // Câu mua hàng không phải truy vấn tên khách.
  const isSaleRequest = /\s+(?:mua|lay|dat)\s+\d+(?:[.,]\d{1,3})?\s*kg\s+\S/.test(n);
  if (!isSaleRequest && (m = n.match(/^khach\s+(.+)$/))) {
    const c = zbCustomer_(s, m[1]);
    return c.id + ' · ' + c.name + '\n' + c.phone + ' · ' + c.address;
  }
  if ((m = n.match(/^don\s+(dh\w+)$/))) {
    const o = zbOrder_(s, m[1]);
    return (
      o.id +
      ' · ' +
      o.status +
      ' · ' +
      zbMoneyText_(o.total) +
      '\n' +
      o.lines.map((l) => l.name + ' ' + zbKg_(l.quantity)).join('\n') +
      (Number.isFinite(o.balance)
        ? '\n' + (o.balance === 0 ? 'Đã thanh toán' : 'Cần thu ' + zbMoneyText_(o.balance))
        : '')
    );
  }
  if ((m = n.match(/^cong no\s+(.+)$/)) || (m = n.match(/^(.+?)\s+con no bao nhieu$/))) {
    zbCheck_(role === 'owner', 'Chỉ Chủ vựa được xem công nợ.');
    const c = zbCustomer_(s, m[1]);
    return (
      c.name +
      ' · Công nợ ' +
      zbMoneyText_(c.debt) +
      '\n' +
      s.orders
        .filter(
          (o) =>
            o.customer === c.id &&
            o.status === 'Hoàn tất' &&
            o.type === 'Bán hàng' &&
            o.groupBalance > 0
        )
        .slice(0, 12)
        .map((o) => o.id + ' · ' + zbMoneyText_(o.groupBalance))
        .join('\n')
    );
  }
  if (/^(bao cao hom nay|hom nay ban duoc bao nhieu|doanh thu hom nay)$/.test(n)) {
    zbCheck_(role === 'owner', 'Chỉ Chủ vựa được xem báo cáo.');
    return zbReport_(s);
  }
  if (/^(hang sap het|hang nao sap het|hang ton lau|canh bao ton)$/.test(n)) {
    zbCheck_(role === 'owner', 'Chỉ Chủ vựa được xem cảnh báo tổng hợp.');
    return zbAlerts_(s);
  }
  return null;
}
// --------------------------------------------------------------------------
// NHÓM 6 - NHÁP, PLAN, THỰC HIỆN NGHIỆP VỤ VÀ GỬI KẾT QUẢ
// --------------------------------------------------------------------------
// Tạo nội dung xem/sửa/hủy cho nháp.
function zbDescribe_(d) {
  return (
    d.id +
    ' · ' +
    d.label +
    '\n' +
    (d.op === 'checkout'
      ? 'OK ' + d.id + ' | đủ tiền mặt / đủ CK / 100k tiền mặt / 0'
      : 'OK ' + d.id) +
    '\nHủy ' +
    d.id
  );
}
function zbNewDraft_(event, op) {
  return {
    id:
      'ND' +
      zbHash_(event.id + '|' + event.user)
        .slice(0, 9)
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, 'X'),
    token: 'ZB-' + zbHash_(event.id + '|' + event.user),
    created: Date.now(),
    state: 'draft',
    ...op,
  };
}
function zbPlan_(event, role, s, draft) {
  const raw = event.text.trim(),
    n = zbNorm_(raw),
    a = raw.split('|').map((x) => x.trim());
  let m;
  const fresh = draft && Date.now() - draft.created < ZB_.expiry;
  if (n === 'help' || n === 'menu' || n === 'tro giup') return { text: zbHelp_() };
  if (n === 'xem nhap' || n === 'xem don nhap')
    return {
      text: fresh ? (draft.state === 'done' ? draft.result : zbDescribe_(draft)) : 'Không có nháp.',
    };
  if ((m = zbNorm_(a[0]).match(/^(ok|huy|sua)\s+(nd[a-z0-9]+)$/))) {
    zbCheck_(fresh && zbNorm_(draft.id) === m[2], 'Không tìm thấy nháp còn hiệu lực.');
    const cmd = m[1];
    if (draft.state === 'done') return { text: draft.result };
    if (cmd === 'huy') {
      zbCheck_(
        draft.state === 'draft',
        'Đã gửi lệnh ghi; kiểm tra Web App hoặc OK cùng mã trước khi hủy.'
      );
      return {
        text: 'Đã hủy ' + draft.id,
        consume: true,
        next: { ...draft, state: 'done', result: 'Đã hủy ' + draft.id },
      };
    }
    if (cmd === 'sua') {
      zbCheck_(
        draft.state === 'draft' && draft.op === 'checkout' && a.length === 2,
        'Chỉ sửa hàng của nháp chưa lưu: Sửa ND... | 8kg xoài'
      );
      const ls = zbSaleLines_(a[1], s),
        total = ls.reduce((x, l) => x + l.total, 0),
        next = {
          ...draft,
          args: { ...draft.args, lines: ls.map(({ name, ...v }) => v) },
          total,
          label:
            draft.label.split('\n')[0] +
            '\n' +
            ls
              .map((l) => zbKg_(l.quantity) + ' ' + l.name + ' · ' + zbMoneyText_(l.total))
              .join('\n') +
            '\nTổng ' +
            zbMoneyText_(total),
        };
      return { text: zbDescribe_(next), next };
    }
    const privileged = ['updatePrice', 'recordLoss', 'receiveGoods', 'collectDebt'].includes(
      draft.op
    );
    zbCheck_(!privileged || role === 'owner', 'Không có quyền quản trị.');
    let payload = draft.frozen;
    if (!payload) {
      payload = { ...draft.args, token: draft.token };
      if (draft.op === 'checkout') {
        zbCheck_(a.length === 2, 'Xác nhận: OK ' + draft.id + ' | số tiền và phương thức hoặc 0');
        const pay = zbPayment_(a[1], draft.total);
        zbCheck_(
          payload.customer || payload.newCustomer || pay.paid === draft.total,
          'Khách lẻ phải thanh toán đủ.'
        );
        Object.assign(payload, pay);
      }
    }
    const next = { ...draft, state: 'attempted', frozen: payload };
    return { action: draft.op, payload, next, consume: true };
  }
  const read = zbRead_(raw, s, role);
  if (read !== null) return { text: read };
  let op = zbDeliveryOp_(raw, s);
  if (!op && role === 'owner') op = zbOwnerOp_(raw, s);
  if (!op && (/^(don\s*\||don moi\s*\|)/.test(n) || /\s+(mua|lay|dat)\s+/.test(n)))
    op = zbSale_(raw, s);
  if (!op) return { text: 'Chưa hiểu lệnh. Nhắn MENU để xem cú pháp.' };
  zbCheck_(
    !fresh || draft.state === 'done',
    'Đang có ' + draft?.id + '. Xem, sửa, OK hoặc hủy trước khi tạo nháp khác.'
  );
  const next = zbNewDraft_(event, op);
  return { next, text: zbDescribe_(next) };
}
function zbExecute_(user, role, op, payload) {
  const allowed = {
    checkout,
    changeDelivery,
    createDeliveryTrip,
    changeDeliveryTrip,
    collectDebt,
    recordLoss,
    receiveGoods,
    updatePrice,
  };
  zbCheck_(Object.prototype.hasOwnProperty.call(allowed, op), 'Nghiệp vụ không hợp lệ.');
  const privileged = ['collectDebt', 'recordLoss', 'receiveGoods', 'updatePrice'].includes(op);
  zbCheck_(!privileged || role === 'owner', 'Không có quyền.');
  return privileged
    ? zbAdmin_(user, (t) => allowed[op]({ ...payload, adminToken: t }))
    : allowed[op](payload);
}
function zbReplyResult_(res, d) {
  return (
    '✅ ' +
    (res.id || d.id) +
    ' · ' +
    (res.replayed ? 'Đã ghi trước đó, không ghi trùng' : 'Đã ghi Google Sheets') +
    (d.op === 'checkout'
      ? '\nTổng ' +
        zbMoneyText_(d.total) +
        ' · Đã thu ' +
        zbMoneyText_(d.frozen.paid) +
        ' · Còn ' +
        zbMoneyText_(d.total - d.frozen.paid)
      : '')
  );
}
function zbProcess_(event) {
  const role = zbRole_(event.user);
  if (!role || !zbSeen_(event)) return false;
  const props = zbProps_(),
    key = zbDraftKey_(event.user),
    d = zbJson_(props.getProperty(key));
  let plan, reservation;
  try {
    const n = zbNorm_(event.text);
    if (n === 'han muc') {
      const q = zbLock_((p) => zbQuota_(p));
      plan = {
        text:
          'Đã dùng ' +
          q.used +
          '/' +
          ZB_.limit +
          ' tin tháng ' +
          zbMonth_() +
          ' (còn ' +
          (ZB_.limit - q.used) +
          ').',
      };
    } else {
      const report = /^(bao cao hom nay|hom nay ban duoc bao nhieu|doanh thu hom nay)$/.test(n);
      const simple = /^(help|menu|tro giup|xem nhap|xem don nhap|huy\s+nd\w+)$/.test(n);
      const s = simple ? {} : zbSnapshot_(event.user, role, report);
      plan = zbPlan_(event, role, s, d);
    }
  } catch (e) {
    plan = { text: '⚠ ' + String(e.message || 'Không xử lý được.').slice(0, 400) };
  }
  reservation = zbReserve_(key, plan);
  if (!reservation) return false;
  let text = plan.text;
  if (plan.action) {
    try {
      const result = zbExecute_(event.user, role, plan.action, plan.payload);
      text = zbReplyResult_(result, plan.next);
      const done = { ...plan.next, state: 'done', result: text };
      zbLock_((p) => p.setProperty(key, JSON.stringify(done)));
    } catch (e) {
      text =
        '⚠ Giao dịch chưa xác nhận thành công: ' +
        String(e.message || 'Lỗi').slice(0, 300) +
        '\nKiểm tra Web App; OK ' +
        plan.next.id +
        ' gửi lại đúng yêu cầu cũ, không tạo đơn mới.';
    }
  }
  try {
    return zbSendReserved_(event.chat, text, reservation);
  } catch (e) {
    return false;
  }
}
// --------------------------------------------------------------------------
// NHÓM 7 - POLLING, THÔNG BÁO VÀ DỌN DẸP
// --------------------------------------------------------------------------
// Một trình nhận duy nhất, không long polling 30s; không giữ khóa Sheets khi gọi Zalo.
function zbLease_() {
  return zbLock_((p) => {
    const now = Date.now(),
      lease = Number(p.getProperty('ZB_LEASE') || 0);
    if (lease > now || p.getProperty('WH_MAIN_ACTIVE') === '1' || p.getProperty('WH_MAIN_SWITCHING') === '1') return false;
    p.setProperty('ZB_LEASE', String(now + 6 * 60000));
    return true;
  });
}
// Giải phóng lease để trigger tiếp theo có thể chạy.
function zbRelease_() {
  zbLock_((p) => p.deleteProperty('ZB_LEASE'));
}
// Xóa dữ liệu chống trùng cũ và nháp hết hạn.
function zbClean_(p) {
  const cut = Date.now() - 3 * 86400000,
    all = p.getProperties();
  for (const [k, v] of Object.entries(all)) {
    if (k.startsWith('ZB_S_') && new Date(k.slice(5, 15) + 'T00:00:00+07:00').getTime() < cut)
      p.deleteProperty(k);
    if (k.startsWith('ZB_D_') && Date.now() - (zbJson_(v)?.created || 0) > ZB_.expiry)
      p.deleteProperty(k);
  }
}
// Nhắc đơn sắp giao và gửi báo cáo ngày (mặc định tắt).
// Mỗi đơn được nhắc tối đa một lần trong ngày.
function zbNotifications_() {
  const p = zbProps_();
  if (p.getProperty('ZALO_NOTIFY') !== '1') return;
  const q = zbLock_((x) => zbQuota_(x));
  if (q.used >= ZB_.quiet) return;
  const owner = zbIDs_(p.getProperty('ZALO_OWNER_IDS'))[0];
  if (!owner) return;
  const now = Utilities.formatDate(new Date(), ZB_.tz, 'HH:mm'),
    day = zbDay_(),
    bucket =
      now.slice(0, 2) + ':' + String(Math.floor(Number(now.slice(3)) / 15) * 15).padStart(2, '0');
  if (p.getProperty('ZB_NOTIFY_SLOT') === day + ' ' + bucket) return;
  p.setProperty('ZB_NOTIFY_SLOT', day + ' ' + bucket);
  const final = now >= '20:00' && now < '20:30' && p.getProperty('ZB_DAILY_REPORT') !== day;
  const s = zbSnapshot_(owner, 'owner', final),
    old = zbJson_(p.getProperty('ZB_REMIND'), { day: '', ids: [] }),
    ids = new Set(old.day === day ? old.ids : []);
  const reminders = zbDeliveryList_(s, true)
    .filter((o) => !ids.has(o.id))
    .slice(0, 10);
  const text = [
    reminders.length ? '⚠ Đơn đến giờ giao\n' + zbDeliveryText_(reminders) : '',
    final ? zbReport_(s) + '\n' + zbAlerts_(s) : '',
  ]
    .filter(Boolean)
    .join('\n\n');
  if (!text) return;
  const reserve = zbReserve_(null, {}, true);
  if (!reserve) return;
  for (const o of reminders) ids.add(o.id);
  p.setProperty('ZB_REMIND', JSON.stringify({ day, ids: [...ids].slice(-200) }));
  if (final) p.setProperty('ZB_DAILY_REPORT', day);
  try {
    zbSendReserved_(owner, text, reserve);
  } catch (e) {}
}
// Trigger chính: giới hạn thời gian, lấy tối đa vài tin rồi giải phóng lease.
function zaloPoll_(mode) {
  const start = Date.now(),
    p = zbProps_(),
    day = zbDay_(),
    rk = 'ZB_RUNTIME_' + day,
    manual = mode === 'menu-test';
  const budget = Math.min(manual ? 150000 : 4500, ZB_.maxRuntime - Number(p.getProperty(rk) || 0));
  if (
    p.getProperty('ZALO_PAUSED') === '1' ||
    !zbIDs_(p.getProperty('ZALO_OWNER_IDS')).length ||
    budget < 1000 ||
    !zbLease_()
  ) {
    if (manual) console.log('Chưa lấy được phiên nhận hoặc hết hạn mức chạy.');
    return;
  }
  try {
    const q = zbLock_((x) => zbQuota_(x));
    if (q.used >= ZB_.limit) return;
    const hook = zbHookState_(zaloApi_('getWebhookInfo'));
    if (!['empty', 'probe'].includes(hook)) {
      console.log(JSON.stringify({ hook, blocked: true }));
      return;
    }
    if (manual) console.log('Đang chờ MENU');
    for (let i = 0; i < (manual ? 12 : 3); i++) {
      const left = budget - (Date.now() - start);
      if (left < 1000 && i > 0) break;
      const data = zaloApi_('getUpdates', {
        timeout: String(manual ? Math.max(1, Math.min(15, Math.floor(left / 1000))) : 1),
      });
      if (!zbPollProof_(data)) {
        console.log(
          JSON.stringify({ hook, blocked: true, code: Number(data?.error_code) || null })
        );
        return;
      }
      if (!data.ok) {
        if (manual) continue;
        break;
      }
      const e = zbEvent_(data);
      if (!e) continue;
      const menu = zbNorm_(e.text) === 'menu',
        owner = zbRole_(e.user) === 'owner';
      const sent = zbProcess_(e);
      console.log(JSON.stringify({ menu, owner, sent, used: Number(p.getProperty(q.key)) }));
      if (manual && menu && owner) break;
    }
    if (!manual) zbNotifications_();
  } catch (e) {
    console.log('Zalo: lỗi nhận hoặc xử lý. Kiểm tra trạng thái trước khi thử lại.');
  } finally {
    try {
      zbLock_((x) => {
        x.setProperty(rk, String(Number(x.getProperty(rk) || 0) + Date.now() - start));
        if (x.getProperty('ZB_CLEAN') !== day) {
          zbClean_(x);
          x.setProperty('ZB_CLEAN', day);
        }
      });
    } finally {
      zbRelease_();
    }
  }
}
// --------------------------------------------------------------------------
// NHÓM 8 - CÀI ĐẶT, GHÉP CHỦ VỰA VÀ CHẨN ĐOÁN
// --------------------------------------------------------------------------
// Owner chạy trong editor; đăng ký ID bằng tin ID riêng tư, không ghi/đọc nội dung khác.
function zaloDiscover_() {
  const p = zbProps_(),
    code = p.getProperty('ZALO_PAIR_CODE'),
    start = Date.now();
  zbCheck_(
    /^\d{9}$/.test(code || '') && !zbIDs_(p.getProperty('ZALO_OWNER_IDS')).length,
    'Cần mã ghép 9 số và chưa có chủ vựa.'
  );
  const until = Number(p.getProperty('ZALO_PAIR_UNTIL') || 0);
  if (until < Date.now() || until > Date.now() + 20 * 60000 || !zbLease_()) return;
  try {
    for (let i = 0; i < 18 && Date.now() - start < 240000 && Date.now() < until; i++) {
      const data = zaloApi_('getUpdates', { timeout: '15' }),
        e = zbEvent_(data);
      if (!data?.ok && Number(data?.error_code) !== 408) {
        console.log('Lỗi nhận Zalo: ' + String(data?.error_code || 'không xác định'));
        return;
      }
      const match =
        !!e &&
        e.text.trim().replace(/^`|`$/g, '').replace(/\s+/g, ' ').toUpperCase() === 'ID ' + code;
      const dateOK =
        !!e &&
        Number.isFinite(e.date) &&
        e.date >= until - 20 * 60000 &&
        e.date <= Date.now() + 30000;
      if (data?.ok)
        console.log(
          JSON.stringify({
            pairEvent: !!e,
            match,
            dateOK,
            kind: String(data?.result?.event_name || '').slice(0, 60),
          })
        );
      if (!match || !dateOK) continue;
      zbLock_((x) => {
        zbCheck_(
          x.getProperty('ZALO_PAIR_CODE') === code &&
            !zbIDs_(x.getProperty('ZALO_OWNER_IDS')).length,
          'Mã ghép đã hết hạn.'
        );
        zbQuota_(x);
        x.setProperty('ZALO_OWNER_IDS', e.user);
        x.deleteProperty('ZALO_PAIR_CODE');
        x.deleteProperty('ZALO_PAIR_UNTIL');
      });
      zaloStart_(data);
      const text = 'Đã ghép tài khoản chủ vựa. Gõ MENU để xem chức năng.';
      const sent = zbSendReserved_(e.chat, text, zbReserve_(null, { text }));
      console.log(JSON.stringify({ paired: true, reply: sent }));
      return;
    }
    console.log('Đang chờ mã ghép.');
  } finally {
    zbRelease_();
  }
}
function zaloStart_(proof) {
  const p = zbProps_();
  zbCheck_(p.getProperty('WH_MAIN_ACTIVE') !== '1' && p.getProperty('WH_MAIN_SWITCHING') !== '1', 'Webhook đang bật; không khởi động polling.');
  zbCheck_(
    p.getProperty('ZALO_BOT_TOKEN') && zbIDs_(p.getProperty('ZALO_OWNER_IDS')).length,
    'Cần nhập token và ID Chủ vựa.'
  );
  zbLock_((x) => zbQuota_(x));
  const info = zaloApi_('getWebhookInfo');
  const hook = zbHookState_(info);
  zbCheck_(
    hook === 'empty' || (hook === 'probe' && zbPollProof_(proof)),
    'Chưa xác nhận webhook trống. Không chạy polling đồng thời webhook.'
  );
  p.deleteProperty('ZALO_PAUSED');
  try {
    const ts = ScriptApp.getProjectTriggers().filter((t) =>
      ['zaloPoll_', 'testReceiveZalo'].includes(t.getHandlerFunction())
    );
    ts.slice(1).forEach((t) => ScriptApp.deleteTrigger(t));
    if (!ts.length) ScriptApp.newTrigger('testReceiveZalo').timeBased().everyMinutes(1).create();
    console.log('Đã bật nhận tin mỗi phút.');
  } catch (e) {
    console.log(
      'Cấu hình hợp lệ. Tạo trigger testReceiveZalo mỗi phút trong màn hình Kích hoạt; ' +
        'không cần mở quyền Web App.'
    );
  }
}
function zaloStop_() {
  zbProps_().setProperty('ZALO_PAUSED', '1');
  try {
    ScriptApp.getProjectTriggers()
      .filter((t) => ['zaloPoll_', 'testReceiveZalo'].includes(t.getHandlerFunction()))
      .forEach((t) => ScriptApp.deleteTrigger(t));
  } catch (e) {}
  console.log('Đã dừng xử lý Zalo.');
}
// Entry point của trigger; có thể chuyển sang ghép tài khoản hoặc chạy polling.
function testReceiveZalo() {
  const p = zbProps_();
  if (p.getProperty('WH_MAIN_SWITCHING') === '1') return;
  if (p.getProperty('WH_MAIN_ACTIVE') === '1') {
    if (p.getProperty('ZALO_PAUSED') !== '1') zbWebhookNotifications_();
    return;
  }
  if (
    !zbIDs_(p.getProperty('ZALO_OWNER_IDS')).length &&
    p.getProperty('ZALO_PAIR_CODE') &&
    Number(p.getProperty('ZALO_PAIR_UNTIL') || 0) > Date.now()
  ) {
    zaloDiscover_();
    return;
  }
  zaloPoll_();
}
// Kiểm tra nhanh API Zalo bằng getMe.
function testZaloBot() {
  const r = zaloApi_('getMe');
  console.log('Kết nối Bot: ' + (r?.ok ? 'OK' : 'Lỗi ' + (r?.error_code || '')));
}
// 404 riêng lẻ không chứng minh rằng webhook trống. Cần bằng chứng getUpdates cùng phiên.
function zbHookState_(w) {
  if (w?.result?.url) return 'configured';
  if (w?.ok === true && w.result?.url === '') return 'empty';
  if (
    w?.ok === false &&
    Number(w.error_code) === 404 &&
    w.result == null &&
    String(w.description).trim().toLowerCase() === 'not found'
  )
    return 'probe';
  return 'unknown';
}
function zbPollProof_(data) {
  return (
    (data?.ok === true && !!data.result?.event_name) ||
    (data?.ok === false && Number(data.error_code) === 408)
  );
}
// Hiển thị trạng thái bot, webhook, trigger, pause và quota.
function checkZaloBot() {
  const me = zaloApi_('getMe'),
    w = zaloApi_('getWebhookInfo'),
    p = zbProps_();
  console.log(
    JSON.stringify({
      bot: me?.ok === true,
      ok: w?.ok === true,
      error_code: Number(w?.error_code) || null,
      hook: zbHookState_(w),
      ownerConfigured: !!zbIDs_(p.getProperty('ZALO_OWNER_IDS')).length,
      trigger: zbHasTrigger_(),
      paused: p.getProperty('ZALO_PAUSED') === '1',
      runtime: Number(p.getProperty('ZB_RUNTIME_' + zbDay_())),
      used: p.getProperty('ZB_Q_' + zbMonth_()),
    })
  );
}
// Kiểm tra có giới hạn từ trình biên tập, không cài trigger mới.
function zaloMenuTest() {
  zaloSelfTest();
  zaloIntegrationTest();
  checkZaloBot();
  zaloPoll_('menu-test');
  checkZaloBot();
}

// --------------------------------------------------------------------------
// NHÓM 9 - TEST TỰ ĐỘNG
// --------------------------------------------------------------------------
// Kiểm thử không gọi Zalo, không ghi Sheets, không sửa Script Properties.
function zaloSelfTest() {
  let count = 0;
  const assert = (ok, name) => {
      if (!ok) throw new Error('Fail: ' + name);
      count++;
    },
    reject = (f, name) => {
      let ok = false;
      try {
        f();
      } catch (e) {
        ok = true;
      }
      assert(ok, name);
    };
  const s = {
    today: '2026-12-26',
    products: [
      {
        id: 'L01',
        name: 'Xoài',
        size: '',
        color: '',
        status: 'Hàng mới',
        unit: 'kg',
        available: 20,
        price: 30000,
        date: '2026-12-26',
      },
      {
        id: 'L02',
        name: 'Mít',
        size: '',
        color: '',
        status: 'Hàng mới',
        unit: 'kg',
        available: 30,
        price: 20000,
        date: '2026-12-25',
      },
    ],
    customers: [{ id: 'KH0001', name: 'Lan', phone: '0901234567', address: 'Test', debt: 20000 }],
    suppliers: [{ id: 'CV0001', name: 'Vườn A' }],
    orders: [],
    trips: [],
    config: { losses: ['Hư hỏng/thối', 'Khác'] },
  };
  const e = { id: 'test-event-1', user: 'test', text: 'Lan mua 5kg xoài; 10kg mít' };
  assert(
    zbHookState_({ ok: false, error_code: 404, description: 'Not Found' }) === 'probe',
    '404 cần kiểm tra'
  );
  assert(zbHookState_({ ok: true, result: { url: 'active' } }) === 'configured', 'chặn webhook');
  assert(zbHookState_({ ok: true, result: { url: '' } }) === 'empty', 'trống');
  assert(zbHookState_({ ok: true }) === 'unknown', 'thiếu URL');
  assert(zbHookState_({ ok: false, error_code: 500 }) === 'unknown', 'lỗi API');
  assert(!zbPollProof_({ ok: false, error_code: 404 }), '404 không đủ');
  assert(zbPollProof_({ ok: false, error_code: 408 }), 'poll hết giờ');
  assert(!zbPollProof_({ ok: false, error_code: 409 }), 'xung đột');
  assert(zbPlan_({ ...e, text: 'MENU' }, 'owner', {}, null).text.includes('VỰA TRÁI CÂY'), 'menu');
  assert(!zbQuotaCan_(2999, 1), 'không dùng suất giữ');
  assert(
    !zbEvent_({
      ok: true,
      result: {
        event_name: 'message.text.received',
        message: {
          message_type: 'CHAT_TEXT',
          from: { id: 't' },
          chat: { id: 't', chat_type: 'GROUP' },
          text: 'MENU',
          message_id: 'm',
        },
      },
    }),
    'nhóm'
  );
  assert(zbQuotaCan_(2999, 0), 'tin 3000');
  assert(!zbQuotaCan_(3000, 0), 'chặn tin 3001');
  assert(!zbQuotaCan_(2999, 0, 1), 'nháp thiếu lượt xác nhận');
  assert(!zbQuotaCan_(2999, 1), 'giữ lượt xác nhận');
  assert(zbQuotaCan_(2999, 1, 0, true), 'dùng lượt giữ');
  assert(!zbQuotaCan_(2700, 0, 0, false, true), 'dừng tự động 90%');
  assert(zbAmount_('200k') === 200000, 'tiền k');
  assert(zbAmount_('200.000') === 200000, 'tiền dấu chấm');
  reject(() => zbAmount_('20abc'), 'tiền sai');
  assert(zbQty_('1,234kg') === 1.234, 'kg thập phân');
  reject(() => zbQty_('1.2345kg'), 'kg vượt độ chính xác');
  assert(zbPayment_('đủ CK', 100).paid === 100, 'thu đủ');
  assert(zbPayment_('0', 100).paid === 0, 'chưa thu');
  reject(() => zbPayment_('200 tiền mặt', 100), 'thu vượt');
  reject(() => zbPayment_('100', 100), 'thiếu phương thức');
  const draft = zbPlan_(e, 'staff', s, null).next;
  assert(draft.op === 'checkout' && draft.total === 350000, 'tạo nháp tự nhiên');
  assert(draft.args.customer === 'KH0001' && draft.args.lines.length === 2, 'khách và hàng');
  reject(() => zbSale_('Lan mua 21kg xoài', s), 'vượt tồn');
  const confirmation = zbPlan_(
    { ...e, text: 'OK ' + draft.id + ' | 150k tiền mặt' },
    'staff',
    s,
    draft
  );
  assert(
    confirmation.action === 'checkout' &&
      confirmation.payload.paid === 150000 &&
      confirmation.consume,
    'xác nhận'
  );
  assert(confirmation.next.state === 'attempted', 'payload cố định');
  const retry = zbPlan_({ ...e, text: 'OK ' + draft.id + ' | 0' }, 'staff', s, confirmation.next);
  assert(
    JSON.stringify(retry.payload) === JSON.stringify(confirmation.payload),
    'retry không đổi payload'
  );
  assert(
    zbPlan_({ ...e, text: 'Hủy ' + draft.id }, 'staff', {}, draft).next.state === 'done',
    'hủy nháp'
  );
  const ship = zbSale_('Đơn | KH0001 | 2kg mít | giao 16:00', s);
  assert(ship.args.mode === 'Giao hàng' && ship.args.when === '2026-12-26T16:00', 'giao giờ');
  reject(() => zbSale_('Lan mua 2kg mít giao chiều nay', s), 'không đoán giờ');
  assert(zbOwnerOp_('Đổi giá L01 | 35k', s).args.previousPrice === 30000, 'giá cũ');
  assert(zbOwnerOp_('Nhập CV0001 | xoài | 50kg | 15k | 0', s).args.paid === 0, 'nhập hàng');
  assert(zbOwnerOp_('Hao hụt L01 | 2kg | Khác | Test', s).args.quantity === 2, 'hao hụt');
  reject(() => zbRead_('Công nợ Lan', s, 'staff'), 'ẩn nợ nhân viên');
  assert(zbRead_('Giá xoài', s, 'staff').includes('30.000'), 'tra giá');
  assert(
    zbEvent_({
      ok: true,
      result: {
        event_name: 'message.text.received',
        message: {
          message_type: 'CHAT_TEXT',
          from: { id: 'u' },
          chat: { id: 'u', chat_type: 'PRIVATE' },
          text: 'x',
          message_id: '1',
          date: Date.now(),
        },
      },
    }).user === 'u',
    'private event'
  );
  assert(
    !zbEvent_({
      ok: true,
      result: {
        event_name: 'message.text.received',
        message: {
          message_type: 'CHAT_TEXT',
          from: { id: 'u' },
          chat: { id: 'g', chat_type: 'GROUP' },
          text: 'x',
          message_id: '1',
        },
      },
    }),
    'chặn nhóm'
  );
  const ds = {
    ...s,
    orders: [
      {
        id: 'DH0001',
        mode: 'Giao hàng',
        status: 'Đang giao',
        managed: true,
        balance: 20000,
        lines: [{ id: 'DH0001-01', quantity: 5, outside: 5 }],
      },
      {
        id: 'DH0002',
        mode: 'Giao hàng',
        status: 'Đang giao',
        managed: true,
        balance: 0,
        lines: [{ id: 'DH0002-01', quantity: 3, outside: 3 }],
      },
    ],
    trips: [
      {
        id: 'CG0001',
        status: 'Đang giao',
        lines: [
          { order: 'DH0001', line: 'DH0001-01', outside: 5 },
          { order: 'DH0002', line: 'DH0002-01', outside: 3 },
        ],
      },
    ],
  };
  const delivery = zbDeliveryOp_('Đã giao CG0001 | DH0001:20k CK', ds);
  assert(
    delivery.args.results.length === 2 &&
      delivery.args.payments[0].amount === 20000 &&
      delivery.args.payments[1].amount === 0,
    'COD độc lập hai DH'
  );
  reject(() => zbDeliveryOp_('Đã giao CG0001', ds), 'COD không mặc định');
  reject(() => zbDeliveryOp_('Đã giao DH0001 | 20k CK', ds), 'đơn gom không giao nhầm');
  reject(() => zbDeliveryOp_('Đã giao CG0001 | DH0001:30k CK', ds), 'COD vượt số còn thiếu');
  assert(
    zbDeliveryOp_('Giao thất bại CG0001', ds).args.action === 'Giao thất bại',
    'giao thất bại'
  );
  const dd = zbNewDraft_(e, { op: 'collectDebt', args: { order: 'DH0001' }, label: 'Thu nợ' });
  reject(() => zbPlan_({ ...e, text: 'OK ' + dd.id }, 'staff', s, dd), 'chặn xác nhận quản lý');
  const fake = { ZALO_QUOTA_MONTH: '2026-12', ZALO_QUOTA_USED: '2999' },
    fp = {
      getProperty: (k) => (Object.prototype.hasOwnProperty.call(fake, k) ? fake[k] : null),
      setProperty: (k, v) => {
        fake[k] = v;
      },
      getProperties: () => ({ ...fake }),
    };
  assert(zbQuota_(fp, '2026-12').used === 2999, 'khởi tạo đúng hạn mức đã dùng');
  assert(zbQuota_(fp, '2027-01').used === 0, 'tháng mới');
  assert(zbQuota_(fp, '2026-12').used === 2999, 'không reset tháng cũ');
  reject(
    () =>
      zbQuota_(
        { getProperty: () => null, getProperties: () => ({}), setProperty: () => {} },
        '2026-12'
      ),
    'không có baseline thì chặn'
  );
  // Bộ nhớ và mạng giả, không ghi dữ liệu hay tiêu lượt gửi thật.
  assert(
    zbRead_(
      'Đơn giao hôm nay',
      {
        ...s,
        orders: [
          {
            id: 'DH0001',
            status: 'Chờ giao',
            delivery: { name: 'Lan', address: 'Test', when: s.today + 'T10:00' },
          },
        ],
      },
      'staff'
    ).includes('DH0001'),
    'cần giao'
  );
  const memory = {},
    fakeStore = {
      getProperty: (k) => memory[k] ?? null,
      setProperty: (k, v) => {
        memory[k] = v;
      },
      getProperties: () => ({ ...memory }),
    },
    locked = (f) => f(fakeStore);
  const evt = { ...e, date: Date.now() },
    monthKey = 'ZB_Q_' + zbMonth_();
  memory[monthKey] = '2998';
  assert(zbSeen_(evt, locked) && !zbSeen_(evt, locked), 'bỏ tin trùng');
  assert(!zbSeen_({ ...evt, id: 'expired', date: Date.now() - ZB_.expiry - 1 }, locked), 'tin cũ');
  assert(!zbRole_('unknown', fakeStore), 'người ngoài');
  const changed = zbPlan_(
    { ...e, text: 'Sửa ' + draft.id + ' | 8kg xoài' },
    'staff',
    s,
    draft
  ).next;
  assert(changed.total === 240000 && changed.token === draft.token, 'sửa nháp');
  reject(
    () => zbPlan_({ ...e, text: 'OK ' + draft.id + ' | 0' }, 'staff', s, { ...draft, created: 0 }),
    'nháp cũ'
  );
  reject(
    () =>
      zbSaleLines_('5kg xoài', {
        ...s,
        products: [...s.products, { ...s.products[0], id: 'L03' }],
      }),
    'lô mơ hồ'
  );
  reject(() => zbSaleLines_(Array(21).fill('0,1kg mít').join(';'), s), '21 dòng');
  assert(zbRead_('Tồn mít', s, 'staff').includes('L02'), 'tồn');
  assert(zbRead_('Khách Lan', s, 'staff').includes('KH0001'), 'khách');
  assert(zbRead_('Công nợ Lan', s, 'owner').includes('20.000'), 'nợ chủ');
  const dk = 'ZB_D_mock',
    reserved = zbReserve_(dk, { next: { ...changed } }, false, locked);
  assert(reserved.used === 2999 && !zbReserve_(null, {}, false, locked), 'giữ suất cuối');
  const attempt = zbPlan_({ ...e, text: 'OK ' + changed.id + ' | 0' }, 'staff', s, changed);
  const last = zbReserve_(dk, attempt, false, locked);
  assert(last.used === 3000 && JSON.parse(memory[dk]).state === 'attempted', 'ghi trước gửi');
  let sends = 0;
  reject(
    () =>
      zbSendReserved_('test', 'test', last, () => {
        sends++;
        throw new Error('timeout');
      }),
    'mất mạng'
  );
  assert(
    sends === 1 && memory[monthKey] === '3000' && !zbReserve_(null, {}, false, locked),
    'không thử lại'
  );
  const done = { ...attempt.next, state: 'done', result: 'ok' };
  assert(!zbPlan_({ ...e, text: 'OK ' + done.id }, 'staff', s, done).action, 'không ghi lại');
  console.log(JSON.stringify({ ok: true, tests: count, readOnly: true }));
  return { ok: true, tests: count };
}

// --------------------------------------------------------------------------
// NHÓM 10 - TRẠNG THÁI VÀ QUẢN LÝ TỪ EDITOR
// --------------------------------------------------------------------------
// Trả về trạng thái cấu hình để kiểm tra nhanh từ editor.
function zaloSetupStatus_() {
  const p = zbProps_(),
    month = zbMonth_(),
    base = p.getProperty('ZALO_QUOTA_USED');
  console.log(
    JSON.stringify({
      tokenConfigured: !!p.getProperty('ZALO_BOT_TOKEN'),
      ownerConfigured: zbIDs_(p.getProperty('ZALO_OWNER_IDS')).length > 0,
      staffCount: zbIDs_(p.getProperty('ZALO_STAFF_IDS')).length,
      quotaConfigured:
        p.getProperty('ZB_Q_' + month) !== null ||
        (p.getProperty('ZALO_QUOTA_MONTH') === month && base !== null),
      trigger: zbHasTrigger_(),
    })
  );
}

// Các hàm quản lý chạy từ editor; hành động một lần chỉ nhận từ Script Properties.
function zbHasTrigger_() {
  try {
    return ScriptApp.getProjectTriggers().some((t) =>
      ['zaloPoll_', 'testReceiveZalo'].includes(t.getHandlerFunction())
    );
  } catch (e) {
    return null;
  }
}
// Hàm tiện ích trả trạng thái cài đặt.
function zaloStatus() {
  zaloSetupStatus_();
}
// Đọc ZALO_SETUP_ACTION một lần rồi chạy discover/start/stop.
function zaloManage() {
  const action = zbLock_((p) => {
    const a = p.getProperty('ZALO_SETUP_ACTION');
    zbCheck_(
      ['discover', 'start', 'stop'].includes(a),
      'Cần đặt ZALO_SETUP_ACTION=discover, start hoặc stop trong Script Properties.'
    );
    p.deleteProperty('ZALO_SETUP_ACTION');
    return a;
  });
  if (action === 'discover') zaloDiscover_();
  else if (action === 'start') zaloStart_();
  else zaloStop_();
}
// Kiểm tra dữ liệu snapshot của nhân viên không bị lộ giá nhập hoặc công nợ.
function zaloIntegrationTest() {
  const s = getSnapshot({ page: 'orders' });
  zbCheck_(
    Array.isArray(s.products) &&
      Array.isArray(s.customers) &&
      Array.isArray(s.orders) &&
      Array.isArray(s.trips),
    'Snapshot không hợp lệ'
  );
  zbCheck_(
    s.products.every((p) => !Object.prototype.hasOwnProperty.call(p, 'cost')) &&
      s.customers.every((c) => !Object.prototype.hasOwnProperty.call(c, 'debt')),
    'Lộ thông tin quản lý'
  );
  console.log(JSON.stringify({ ok: true, staffSnapshot: true, readOnly: true }));
}

// Trigger thông báo dùng lease riêng, không giữ khóa khi gửi Zalo.
function zbWebhookNotifications_() {
  const acquired = zbLock_(p => {
    if (p.getProperty('WH_MAIN_ACTIVE') !== '1' || p.getProperty('WH_MAIN_SWITCHING') === '1' ||
        p.getProperty('ZALO_PAUSED') === '1' || Number(p.getProperty('WH_NOTIFY_LEASE') || 0) > Date.now()) return false;
    p.setProperty('WH_NOTIFY_LEASE', String(Date.now() + 6 * 60000));
    return true;
  });
  if (!acquired) return;
  try { zbNotifications_(); }
  finally { zbLock_(p => p.deleteProperty('WH_NOTIFY_LEASE')); }
}
// Chuyển bot chính: chỉ chạy từ editor sau khi Worker đã mở tuyến MAIN.
function zaloEnableMainWebhook() {
  const p = zbProps_();
  const url = 'https://vtc-zalo-relay-test.trungtuanphanag.workers.dev/zalo-main';
  const secret = p.getProperty('WH_MAIN_ZALO_SECRET');
  zbCheck_(secret && secret.length >= 32 && p.getProperty('WH_GATE_KEY_MAIN'), 'Chưa cấu hình khóa MAIN.');
  const info = zaloApi_('getWebhookInfo');
  const state = zbHookState_(info);
  if (state === 'configured' && info.result.url === url && p.getProperty('WH_MAIN_ACTIVE') === '1') {
    const verification = zaloApi_('testWebhook');
    console.log(JSON.stringify({ok:verification?.ok === true && verification.result?.ok === true, alreadyMain:true, matched:verification.result?.url === url}));
    return;
  }
  zbCheck_(['empty', 'probe'].includes(state), 'Webhook cũ khác hoặc chưa xác minh; dừng để an toàn.');
  zbLock_(props => {
    zbCheck_(props.getProperty('ZALO_PAUSED') !== '1', 'Bot đang tạm dừng.');
    zbCheck_(Number(props.getProperty('ZB_LEASE') || 0) <= Date.now(), 'Polling đang xử lý; chờ kết thúc.');
    zbCheck_(props.getProperty('WH_MAIN_ACTIVE') !== '1' && props.getProperty('WH_MAIN_SWITCHING') !== '1', 'Đang chuyển chế độ.');
    props.setProperties({WH_MAIN_SWITCHING:'1', WH_MAIN_ACTIVE:'1'}, false);
  });
  let result, after, verified = false;
  try {
    result = zaloApi_('setWebhook', {url, secret_token:secret});
    after = zaloApi_('getWebhookInfo');
    verified = result?.ok === true && after?.ok === true && after.result?.url === url &&
      result.result?.verification?.ok === true;
    if (!verified && after?.ok === true && after.result?.url === url) {
      const test = zaloApi_('testWebhook');
      verified = test?.ok === true && test.result?.ok === true && test.result?.url === url;
    }
  } catch (_) { /* Không ghi token hoặc payload ra log. */ }
  if (verified) {
    zbLock_(props => props.deleteProperty('WH_MAIN_SWITCHING'));
    console.log(JSON.stringify({ok:true, webhookMain:true, verified:true, pollingBlocked:true}));
    return;
  }
  // Nếu xác thực không thành công nhưng webhook đã lưu, không tự bật polling.
  if (!after) { try { after = zaloApi_('getWebhookInfo'); } catch (_) {} }
  const finalState = zbHookState_(after);
  if (['empty','probe'].includes(finalState)) {
    zbLock_(props => {props.setProperty('WH_MAIN_ACTIVE','0');props.deleteProperty('WH_MAIN_SWITCHING');});
    console.log(JSON.stringify({ok:false,webhookMain:false,pollingRestored:true}));
  } else {
    console.log(JSON.stringify({ok:false,webhookMain:after?.result?.url===url,pollingBlocked:true,manualReview:true}));
  }
}
// Đọc trạng thái chỉ bằng boolean, không lộ secret hoặc dữ liệu người dùng.
function zaloMainWebhookStatus() {
  const p = zbProps_();
  const info = zaloApi_('getWebhookInfo');
  const expected = 'https://vtc-zalo-relay-test.trungtuanphanag.workers.dev/zalo-main';
  console.log(JSON.stringify({mainActive:p.getProperty('WH_MAIN_ACTIVE')==='1',switching:p.getProperty('WH_MAIN_SWITCHING')==='1',webhookMatches:info?.ok===true&&info.result?.url===expected,hookState:zbHookState_(info),pollingLease:Number(p.getProperty('ZB_LEASE')||0)>Date.now(),notifications:p.getProperty('ZALO_NOTIFY')==='1'}));
}
