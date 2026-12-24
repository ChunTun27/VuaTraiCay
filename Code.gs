
// Cấu trúc mẫu 14 sheet. Mỗi cặp trong grids là [số cột, dòng cuối].
const CONFIG = {
  tz: 'Asia/Ho_Chi_Minh',
  grids: {
    'Nhật ký thao tác': [8, 1], // Chỉ kiểm tra tiêu đề, appendCells tự nối dòng.
    'Bán hàng': [6, 101], 'Doanh thu': [12, 733],
    'Phiếu nhập': [15, 3001], 'Trái cây': [13, 6001],
    'Đơn cần giao': [11, 3001], 'Hao hụt': [9, 3001],
    'Chủ vườn': [6, 1001], 'Khách hàng': [8, 3001],
    'Chi phí': [6, 3001], 'Thanh toán': [9, 10001],
    'Điều chỉnh kho': [11, 3001], 'Đơn bán': [14, 5001],
    'Lịch sử bán': [12, 14001]
  },
  units: ['kg','quả','hộp','túi','bó','phần','thùng'],
  methods: ['Tiền mặt','Chuyển khoản'],
  groups: ['Khách lẻ','Mối quen','Mối sỉ'],
  losses: ['Hư hỏng/thối','Dập nát','Hao cân','Loại bỏ khi phân loại','Khác'],
  expenses: ['Vận chuyển hàng nhập','Bao bì, túi đựng','Mặt bằng','Nhân công','Giao hàng','Điện nước','Khác']
};

const EXPECTED_HEADERS = {
  'Nhật ký thao tác': [
    'Thời gian', 'Người thực hiện', 'Vai trò', 'Thao tác',
    'Mã chứng từ / đối tượng', 'Giá trị cũ', 'Giá trị mới', 'Chi tiết'
  ],
  'Bán hàng': [
    'Mã lô', 'Trái cây', 'SL còn bán được', 'Số lượng mua',
    'Đơn giá (đ)', 'Thành tiền (đ)'
  ],
  'Doanh thu': [
    'Ngày', 'Số đơn hoàn tất', 'Doanh thu thuần (đ)', 'Giá vốn hàng bán (đ)',
    'Giá trị hao hụt (đ)', 'Chi phí vận hành (đ)', 'Chênh lệch kho (đ)', 'Lợi nhuận tạm tính (đ)',
    'Tiền mặt đầu ngày (đ)', 'Tiền mặt dự kiến (đ)', 'Tiền mặt thực tế (đ)', 'Chênh lệch tiền mặt (đ)'
  ],
  'Phiếu nhập': [
    'Mã phiếu nhập', 'Mã dòng nhập', 'Ngày nhập', 'Mã chủ vườn',
    'Tên trái cây', 'Đơn vị tính', 'SL dự kiến', 'SL thực nhận',
    'Giá nhập đơn vị (đ)', 'Thành tiền (đ)', 'SL đã phân loại', 'Hao hụt phân loại',
    'SL chờ phân loại', 'Trạng thái phiếu', 'Ghi chú'
  ],
  'Trái cây': [
    'Mã lô hàng', 'Mã dòng nhập', 'Ngày nhập', 'Tên trái cây',
    'Mẫu', 'Loại/cỡ', 'Đơn vị tính', 'SL nhập sau phân loại',
    'Giá nhập (đ)', 'Giá bán (đ)', 'Chủ vườn', 'Số lượng tồn',
    'Trạng thái'
  ],
  'Đơn cần giao': [
    'Mã đơn bán', 'Tên người nhận', 'Số điện thoại', 'Địa chỉ giao',
    'Ngày giờ hẹn giao', 'Số kiện hàng', 'Người giao', 'Trạng thái giao',
    'Giờ bàn giao', 'Giờ giao thành công', 'Ghi chú'
  ],
  'Hao hụt': [
    'Mã hao hụt', 'Ngày ghi nhận', 'Nguồn hao hụt', 'Số lượng hao hụt',
    'Đơn vị tính', 'Giá vốn đơn vị (đ)', 'Giá trị hao hụt (đ)', 'Lý do',
    'Ghi chú'
  ],
  'Chủ vườn': [
    'Mã chủ vườn', 'Tên chủ vườn', 'Số điện thoại', 'Địa chỉ',
    'Công nợ hiện tại (đ)', 'Ghi chú'
  ],
  'Khách hàng': [
    'Mã khách hàng', 'Tên khách hàng', 'Số điện thoại', 'Địa chỉ',
    'Nhóm khách hàng', 'Công nợ hiện tại (đ)', 'Hàng thường lấy', 'Ghi chú/Thỏa thuận'
  ],
  'Chi phí': [
    'Mã chi phí', 'Ngày phát sinh', 'Nhóm chi phí', 'Số tiền (đ)',
    'Mã chứng từ liên quan', 'Nội dung/Ghi chú'
  ],
  'Thanh toán': [
    'Mã thanh toán', 'Ngày giờ', 'Nhóm giao dịch', 'Mã chứng từ',
    'Mã đối tượng', 'Số tiền (đ)', 'Phương thức thanh toán', 'Mã tham chiếu',
    'Ghi chú'
  ],
  'Điều chỉnh kho': [
    'Mã phiếu điều chỉnh', 'Mã dòng điều chỉnh', 'Ngày giờ', 'Loại điều chỉnh',
    'Mã lô', 'SL điều chỉnh (+/−)', 'Đơn vị tính', 'Giá trị vốn điều chỉnh (đ)',
    'Giảm phải trả/được hoàn (đ)', 'Mã chứng từ liên quan', 'Lý do/Ghi chú'
  ],
  'Đơn bán': [
    'Mã đơn bán', 'Ngày giờ tạo', 'Ngày giờ hoàn tất', 'Mã khách hàng',
    'Hình thức nhận hàng', 'Loại giao dịch', 'Mã đơn gốc', 'Phí giao hàng (đ)',
    'Tổng thanh toán (đ)', 'Đã thanh toán (đ)', 'Còn phải thu/hoàn (đ)', 'Ngày hẹn thanh toán',
    'Trạng thái đơn', 'Ghi chú'
  ],
  'Lịch sử bán': [
    'Mã dòng bán', 'Mã đơn bán', 'Mã lô trái cây', 'Tên trái cây hiển thị',
    'Đơn vị tính', 'Số lượng giao dịch', 'Đơn giá bán thực tế (đ)', 'Giảm giá phân bổ (đ)',
    'Thành tiền thực tế (đ)', 'Giá vốn đơn vị (đ)', 'SL xuất kho ròng', 'Mã dòng bán gốc'
  ]
};

// Trả về trang Index với tiêu đề và khung nhìn dành cho điện thoại.
function doGet(e) {
  if (e?.parameter?.setup === 'pin') {
    const page = HtmlService.createHtmlOutputFromFile('Index').getContent();
    const setup = HtmlService.createHtmlOutputFromFile('Pin').getContent();
    return HtmlService.createHtmlOutput(page.replace('<body>', () => '<body>' + setup))
      .setTitle('PIN Chủ vựa')
      .addMetaTag('viewport', 'width=device-width, initial-scale=1');
  }
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('Vựa trái cây')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1, viewport-fit=cover');
}

// Tạo menu Vựa trái cây khi mở bảng tính.
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Vựa trái cây')
    .addItem('Kiểm tra kết nối', 'checkSetup')
    .addItem('Mở bán hàng (máy tính)', 'openSales')
    .addToUi();
}

// Mở màn hình bán hàng trong hộp thoại Google Sheets.
function openSales() {
  SpreadsheetApp.getUi().showModalDialog(
    HtmlService.createHtmlOutputFromFile('Index')
      .setWidth(1050)
      .setHeight(690),
    'Vựa trái cây'
  );
}

// Kiểm tra dịch vụ Sheets API và cấu trúc các trang tính.
function checkSetup() {
  must_(typeof Sheets !== 'undefined' && Sheets.Spreadsheets,
    'Hãy bật dịch vụ Google Sheets API v4 trong Apps Script.');
  const db = db_();
  const result = {
    ok: true,
    sheetCount: Object.keys(CONFIG.grids).length,
    spreadsheet: db.ss.getName()
  };
  console.log(JSON.stringify(result));
  return result;
}

// Dừng thao tác và báo lỗi nếu điều kiện không thỏa mãn.
function must_(cond, msg) {
  if (!cond) throw new Error(msg);
}

// Chuẩn hóa chuỗi và kiểm tra độ dài
function str_(x, max = 150) {
  const s = String(x ?? '').trim();
  must_(s.length <= max, 'Nội dung quá dài.');
  return s;
}

// Kiểm tra các trường bắt buộc
function req_(x, label, max = 150) {
  const s = str_(x, max);
  must_(s, label + ' không được trống.');
  return s;
}

// Chuyển về số và kiểm tra trong khoảng
function num_(x, label, min = 0, max = 1e12) {
  must_(typeof x === 'number' || (typeof x === 'string' && x.trim() !== ''), label + ' không hợp lệ.');
  const n = Number(x);
  must_(Number.isFinite(n) && n >= min && n <= max,
    label + ' không hợp lệ.');
  return n;
}

// Kiểm tra ô bắt buộc chứa số hữu hạn trước khi tính toán.
function numeric_(v) {
  must_(Number.isFinite(v),
    'Ô số bắt buộc bị trống hoặc không hợp lệ. Hãy kiểm tra dữ liệu và công thức Google Sheets.');
  return v;
}

// Kiểm tra số tiền là số nguyên đồng không âm.
function money_(x, label = 'Số tiền') {
  const n = num_(x, label);
  must_(Number.isSafeInteger(n), label + ' phải là số nguyên đồng.');
  return n;
}

// Kiểm tra số lượng có tối đa ba chữ số thập phân và điều kiện cho phép số 0.
function qty_(x, label = 'Số lượng', allowZero = false) {
  const n = num_(x, label, allowZero ? 0 : 0.001, 1e7);
  must_(Math.abs(n * 1000 - Math.round(n * 1000)) < 1e-5,
    label + ' tối đa 3 chữ số thập phân.');
  return n;
}

function units_(q, unit) {
  must_(unit === 'kg' || Number.isInteger(q), 'Số lượng ' + unit + ' phải nguyên.');
  return q;
}

function phoneKey_(phone) {
  return String(phone || '').trim().replace(/[.()\s-]/g, '').replace(/^\+84/, '0');
}

function phone_(x, required = false) {
  must_(x == null || typeof x === 'string', 'Số điện thoại phải là chuỗi.');
  const raw = str_(x, 30), phone = phoneKey_(raw);
  must_((!required && !raw) || /^0\d{9,10}$/.test(phone), 'Số điện thoại không hợp lệ.');
  return phone;
}
function id_(x, label) {
  must_(typeof x === 'string' && /^[A-Za-z0-9_-]+$/.test(x) && x.length <= 100,
    label + ' không hợp lệ.');
  return x;
}
function validQty_(q, unit, allowZero = false) {
  return CONFIG.units.includes(unit) && Number.isFinite(q) &&
    (allowZero ? q >= 0 : q > 0) && q <= 1e7 &&
    round3_(q) === q && (unit === 'kg' || Number.isInteger(q));
}
// ROUND của Sheets làm tròn nửa đồng ra xa số 0.
function lineCost_(q, cost) {
  const value = roundedCost_(numeric_(q), numeric_(cost));
  must_(Number.isSafeInteger(value), 'Giá trị dòng vượt độ chính xác cho phép.');
  return value;
}

// Làm tròn số lượng đến ba chữ số thập phân.
function round3_(x) {
  return Math.round(x * 1000) / 1000;
}

// Kiểm tra giá trị thuộc danh sách lựa chọn cho phép.
function one_(x, options, label) {
  must_(options.includes(x), label + ' không hợp lệ.');
  return x;
}

// Xác thực phương thức thanh toán theo cấu hình.
function method_(x) {
  return one_(x, CONFIG.methods, 'Phương thức thanh toán');
}

// Tạo mã từ tiền tố, mã yêu cầu và số thứ tự dòng nếu có.
function code_(p, t, idx) {
  must_(typeof t === 'string' && /^[A-Za-z0-9_-]{12,70}$/.test(String(t || '')),
    'Mã yêu cầu không hợp lệ. Vui lòng tải lại.');
  return p + '-' + t + (idx === undefined ? '' : '-' + idx);
}

// Lấy ngày theo múi giờ cửa hàng ở dạng YYYY-MM-DD.
function dateText_(d) {
  return Utilities.formatDate(d, CONFIG.tz, 'yyyy-MM-dd');
}

// Chuyển thời điểm sang số ngày của Google Sheets theo giờ cửa hàng.
function serial_(d) {
  const p = Utilities.formatDate(d, CONFIG.tz, 'yyyy-MM-dd HH:mm:ss')
    .match(/\d+/g).map(Number);
  return Date.UTC(p[0], p[1]-1, p[2], p[3], p[4], p[5])
    / 86400000 + 25569;
}

// Kiểm tra ngày, chặn ngày tương lai mặc định và trả về số ngày của Sheets.
function day_(v, allowFuture = false) {
  must_(typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v), 'Ngày không hợp lệ.');
  const [y, m, d] = v.split('-').map(Number);
  const utc = new Date(Date.UTC(y, m-1, d));
  must_(utc.toISOString().slice(0, 10) === v, 'Ngày không hợp lệ.');
  must_(allowFuture || v <= dateText_(new Date()),
    'Không được nhập ngày tương lai.');
  return utc.getTime() / 86400000 + 25569;
}

// Chuyển giờ hẹn giao sang số ngày có phần giờ, cho phép bỏ trống.
function dateTime_(s) {
  if (!s) return '';
  must_(typeof s === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(s),
    'Ngày giờ hẹn giao không hợp lệ.');
  const [d, t] = s.split('T');
  const [h, m] = t.split(':').map(Number);
  must_(h < 24 && m < 60, 'Giờ không hợp lệ.');
  const when = day_(d, true) + (h * 60 + m) / 1440;
  must_(Math.round(when * 1440) >= Math.floor(serial_(new Date()) * 1440),
    'Giờ hẹn giao không được trong quá khứ.');
  return when;
} 

// Chuẩn hóa ngày giờ từ Sheets thành chuỗi để gửi về giao diện.
function iso_(v) {
  if (v instanceof Date) {
    return Utilities.formatDate(v, CONFIG.tz, "yyyy-MM-dd'T'HH:mm");
  }
  if (typeof v === 'number') {
    return new Date(Math.round((v - 25569) * 86400000))
      .toISOString().slice(0, 16);
  }
  return String(v || '');
}

// Kiểm tra cấu trúc bảng tính và tạo bộ đọc có lưu tạm dữ liệu từng sheet.
function db_(snapshotSheets) {
  // Web app cần SPREADSHEET_ID nếu không có bảng tính đang hoạt động.
  const id = PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID')?.trim();
  if (snapshotSheets) {
    const spreadsheetId = id || SpreadsheetApp.getActiveSpreadsheet()?.getId();
    must_(spreadsheetId, 'Hãy đặt SPREADSHEET_ID trong Thuộc tính tập lệnh.');
    try {
      return snapshotDb_(spreadsheetId, snapshotSheets);
    } catch (error) {
      // Nếu dịch vụ Sheets API tạm thời không khả dụng, dùng bộ đọc cũ.
      console.warn('Không đọc gộp được, chuyển sang SpreadsheetApp', error.message);
    }
  }
  const ss = id ? SpreadsheetApp.openById(id) : SpreadsheetApp.getActiveSpreadsheet();
  must_(ss, 'Hãy đặt SPREADSHEET_ID trong Thuộc tính tập lệnh.');
  const map = {}, cache = {};

  Object.keys(CONFIG.grids).forEach(n => {
    const sh = ss.getSheetByName(n);
    const [cols, rows] = CONFIG.grids[n];

    must_(sh && sh.getMaxColumns() >= cols
      && sh.getMaxRows() >= rows,
      'Thiếu hoặc sai cấu trúc sheet ' + n);

    const heads = sh.getRange(1, 1, 1, cols).getValues()[0];
    const expected = EXPECTED_HEADERS[n];
    must_(expected && expected.length === cols, 'Sai cấu hình cột của sheet ' + n);
    heads.forEach((h, i) => must_(h === expected[i],
      'Sheet ' + n + ', cột ' + (i + 1) + ' cần tiêu đề “' + expected[i] + '”.'));
    map[n] = sh;
  });

  return {
    ss, map,
    // Đọc các dòng có mã và lưu kết quả cho những lần đọc tiếp theo trong cùng truy vấn.
    rows(n) {
      if (!cache[n]) {
        const [cols, cap] = CONFIG.grids[n];
        const sh = map[n];
        const last = sh.getLastRow();
        must_(last <= cap, 'Dữ liệu vượt phạm vi cấu hình của ' + n);
        const values = last > 1
          ? sh.getRange(2, 1, last - 1, cols).getValues()
          : [];

        cache[n] = parseRows_(n, values);
      }
      return cache[n];
    }
  };
}

// Chỉ dùng cho màn hình đọc. Giao dịch vẫn kiểm tra đầy đủ cấu trúc và công thức.
function snapshotDb_(id, names) {
  const ranges = names.map(n => "'" + n + "'!A:" + String.fromCharCode(64 + CONFIG.grids[n][0]));
  const result = Sheets.Spreadsheets.Values.batchGet(id, {
    ranges, valueRenderOption: 'UNFORMATTED_VALUE', dateTimeRenderOption: 'SERIAL_NUMBER'
  });
  const cache = {};
  return {rows(n) {
    if (cache[n]) return cache[n];
    const values = result.valueRanges[names.indexOf(n)]?.values;
    const [width, cap] = CONFIG.grids[n];
    must_(values && EXPECTED_HEADERS[n].every((h, j) => values[0]?.[j] === h),
      'Thiếu hoặc sai tiêu đề sheet ' + n);
    must_(values.length <= cap, 'Dữ liệu vượt phạm vi cấu hình của ' + n);
    // Sheets API bỏ ô trống ở cuối dòng. Giữ nguyên số dòng khi có khoảng trống.
    const rows = values.slice(1);
    while (rows.length && rows[rows.length - 1].every(x => x === '' || x == null)) rows.pop();
    for (const row of rows) while (row.length < width) row.push('');
    return cache[n] = parseRows_(n, rows);
  }};
}

function parseRows_(n, values) {
  values.forEach((v, i) => {
    if (v[0] === '' || v[0] === null) {
      must_(v.every(x => x === '' || x === null), n + ' dòng ' + (i + 2) + ' thiếu mã.');
    }
  });
  const parsed = values
    .map((v, i) => ({ r: i + 2, v }))
    .filter(x => x.v[0] !== '' && x.v[0] !== null);
  const key = keyColumn_(n);
  const seen = new Set();
  for (const {v, r} of parsed) {
    const id = key_(v[key]);
    must_(id && !seen.has(id), n + ' dòng ' + r + ' thiếu hoặc trùng mã.');
    seen.add(id);
  }
  return parsed;
}

// Tìm dòng theo giá trị cột chỉ định, mặc định là cột mã đầu tiên.
function keyColumn_(name) {
  return ['Phiếu nhập', 'Điều chỉnh kho'].includes(name) ? 1 : 0;
}

function key_(id) {
  return String(id ?? '').trim().toLowerCase();
}

function find_(db, n, id, c = 0) {
  return db.rows(n).find(x => key_(x.v[c]) === key_(id));
}

// Lấy dòng theo mã và báo lỗi nếu không tìm thấy.
function get_(db, n, id, c = 0) {
  const r = find_(db, n, id, c);
  must_(r, 'Không tìm thấy ' + n + ': ' + id);
  must_(r.v[c] === id, 'Mã không khớp chính xác: ' + id);
  return r;
}

// Các cột còn tính động sau khi lưu giá trị kho tại thời điểm ghi.
const FORMULA_COLUMNS = {
  'Phiếu nhập': 'JKLMN', 'Trái cây': 'CDGIKLM', 'Đơn bán': 'IJK',
  'Khách hàng': 'F', 'Chủ vườn': 'E', 'Doanh thu': 'BCDEFGHJL'
};

function checkFormulas_(name, row, formulas, template) {
  for (const col of FORMULA_COLUMNS[name] || '') {
    const j = col.charCodeAt(0) - 65;
    must_(formulas[j], name + ' thiếu công thức ' + col + row);
    must_(!template || formulas[j] === template[j], name + ' sai công thức ' + col + row);
  }
}

function requestHash_(p) {
  // Giữ thứ tự dòng hàng, bỏ qua thứ tự trường và phiên đăng nhập.
  function stable(value) {
    if (Array.isArray(value)) return value.map(stable);
    if (!value || typeof value !== 'object') return value;
    return {fields: Object.keys(value).sort().map(k => [k, stable(value[k])])};
  }
  const {adminToken, ...payload} = p;
  return Utilities.base64EncodeWebSafe(Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256, JSON.stringify(stable(payload)), Utilities.Charset.UTF_8));
}

// Ghi thay đổi và nhật ký trong cùng một yêu cầu Sheets API.
function tx_(db, p) {
  const keys = {}, touched = new Set();
  let signature = '';
  let audit = null;
  const requests = [], nextRow = {}, templates = {}, patches = [];
  // Chuyển giá trị sang kiểu ô tương ứng của Sheets API.
  function val(x) {
    if (x === null || x === undefined || x === '') return {};
    const key = typeof x === 'number' ? 'numberValue'
      : typeof x === 'boolean' ? 'boolValue' : 'stringValue';
    return {
      userEnteredValue: {
        [key]: key === 'stringValue' ? String(x) : x
      }
    };
  }

  // Đưa thay đổi của một dãy ô liên tiếp vào hàng đợi ghi.
  function set(n, row, start, values) {
    must_(CONFIG.grids[n] && row >= 2 && row <= CONFIG.grids[n][1] &&
      start >= 1 && start + values.length - 1 <= CONFIG.grids[n][0], 'Vùng ghi không hợp lệ.');
    must_(values.every((_, i) => !(FORMULA_COLUMNS[n] || '').includes(String.fromCharCode(64 + start + i))),
      'Không được ghi đè cột công thức của ' + n);
    touched.add(n);
    patches.push({n, row, start, values: values.slice()});
    requests.push({updateCells: {
      start: {
        sheetId: db.map[n].getSheetId(),
        rowIndex: row - 1,
        columnIndex: start - 1
      },
      rows: [{values: values.map(val)}],
      fields: 'userEnteredValue'
    }});
  }

  // Chọn dòng trống tiếp theo và kiểm tra giới hạn của sheet.
  function reserve(n) {
    const i = nextRow[n] ??
      (db.rows(n).reduce((max, x) => Math.max(max, x.r), 1) + 1);
    const [cols, cap] = CONFIG.grids[n];

    must_(i <= cap, 'Sheet ' + n + ' đã đầy.');
    const range = db.map[n].getRange(i, 1, 1, cols);
    const values = range.getValues()[0];
    const formulas = range.getFormulasR1C1()[0];
    if (FORMULA_COLUMNS[n] && !templates[n]) {
      templates[n] = i === 2 ? formulas : db.map[n].getRange(2, 1, 1, cols).getFormulasR1C1()[0];
    }

    must_(values.every((v, j) => v === '' || v === null
      || formulas[j] !== ''), 'Dòng ' + i + ' có dữ liệu chưa hoàn tất.');

    checkFormulas_(n, i, formulas, templates[n]);
    nextRow[n] = i + 1;
    return i;
  }

  return {
    set,
    // Cột E là mã chứng từ, cột H chứa dấu xác nhận của lần tạo.
    replay(id, exists) {
      signature = ' [req:v1:' + requestHash_(p) + ']';
      const sheet = db.map['Nhật ký thao tác'];
      const count = sheet.getLastRow() - 1;
      const matches = count > 0 ? sheet.getRange(2, 5, count, 1)
        .createTextFinder(id).matchEntireCell(true).matchCase(false).findAll() : [];
      const created = matches.map(cell => String(sheet.getRange(cell.getRow(), 8).getValue()))
        .filter(detail => / \[req:v1:[A-Za-z0-9_-]+=*\]$/.test(detail));
      if (exists === undefined) exists = matches.length > 0;
      if (!exists && !matches.length) return false;
      must_(exists && created.length === 1 && created[0].endsWith(signature),
        'Mã yêu cầu đã dùng hoặc thiếu nhật ký xác minh. Hãy kiểm tra chứng từ ' + id);
      return true;
    },
    // Giữ chỗ cho một dòng mới và xếp các nhóm cột cần ghi vào hàng đợi.
    add(n, segments) {
      const col = keyColumn_(n);
      const id = key_(segments[0][1][col]);
      if (!keys[n]) keys[n] = new Set(db.rows(n).map(x => key_(x.v[col])));
      must_(id && !keys[n].has(id), 'Thiếu hoặc trùng mã ' + n + ': ' + id);
      keys[n].add(id);
      const r = reserve(n);
      segments.forEach(([col, values]) => set(n, r, col, values));
      return r;
    },
    // Lưu nội dung nhật ký cho giao dịch đang xử lý.
    log(action, id, before = '', after = '', detail = '') {
      must_(!audit, 'Giao dịch đã có nhật ký.');
      audit = [action, String(id), before, after, detail + signature];
    },
    // Gửi các thay đổi và nhật ký theo lô rồi đồng bộ bảng tính.
    commit(adminToken) {
      if (requests.length) {
        must_(audit, 'Giao dịch thiếu nhật ký.');
        // Đối chiếu dữ liệu nguồn trước khi gửi bất kỳ thay đổi nào.
        const conflicts = [];
        auditRelations_(db, conflicts, touched);
        must_(!conflicts.length, 'Dữ liệu hiện tại không nhất quán: ' + conflicts[0]);
        // Kiểm tra trạng thái dự kiến từ dữ liệu gốc, không ghi đè công thức.
        const projected = [];
        auditRelations_(projectDb_(db, patches), projected, touched);
        must_(!projected.length, 'Giao dịch sẽ gây dữ liệu không nhất quán: ' + projected[0]);
        // Ghi cùng lô với giao dịch. Chỉ lưu mã người dùng tạm thời do Google cấp.
        const values = [
          Utilities.formatDate(new Date(), CONFIG.tz, 'yyyy-MM-dd HH:mm:ss'),
          Session.getTemporaryActiveUserKey(),
          isAdmin_(adminToken) ? 'Quản lý' : 'Nhân viên',
          ...audit
        ];
        requests.push({appendCells: {
          sheetId: db.map['Nhật ký thao tác'].getSheetId(),
          rows: [{values: values.map(val)}], fields: 'userEnteredValue'
        }});
        Sheets.Spreadsheets.batchUpdate({requests}, db.ss.getId());
      }
      SpreadsheetApp.flush();
    }
  };
}

// Khóa thao tác ghi đồng thời, chạy nghiệp vụ và ghi kết quả khi thành công.
function mutate_(p, fn) {
  const lock = LockService.getScriptLock();
  must_(lock.tryLock(25000),
    'Đang có giao dịch khác. Vui lòng thử lại.');

  try {
    const db = db_();
    const tx = tx_(db, p);
    const out = fn(db, tx);
    tx.commit(p.adminToken);
    return out;
  } finally {
    lock.releaseLock();
  }
}

// Thêm giao dịch thu hoặc chi vào lô ghi, bỏ qua số tiền bằng 0.
function payment_(tx, id, type, doc, party, amount, method, note = '') {
  if (amount === 0) return;

  tx.add('Thanh toán', [[1, [
    id, serial_(new Date()), type,
    doc || '', party || '',
    money_(amount), method_(method), '', str_(note, 400)
  ]]]);
}

// Tính số lượng giữ cho đơn giao và tồn khả dụng của từng lô trái cây.
function productRows_(db) {
  const reserved = new Map();

  for (const {v} of db.rows('Lịch sử bán')) {
    const lot = String(v[2]);
    const quantity = numeric_(v[5]);
    const net = v[10];

    if (net === '' || net === null) {
      reserved.set(lot, (reserved.get(lot) || 0) + quantity);
    }
  }

  return db.rows('Trái cây').map(({v}) => {
    const [id, receiptLine, date, name, color, size, unit,
      , cost, price, supplier, stock, status] = v;

    const qty = numeric_(stock);
    must_(qty >= round3_(reserved.get(String(id)) || 0),
      'Tồn âm hoặc giữ vượt tồn ở lô ' + id);
    return {
      id, receiptLine,
      date: iso_(date).slice(0, 10),
      name: String(name || ''),
      color: String(color || ''),
      size: String(size || ''),
      unit, qty, reserved: round3_(reserved.get(String(id)) || 0),
      available: round3_(Math.max(0,
        qty - (reserved.get(String(id)) || 0))),
      price: numeric_(price),
      cost: numeric_(cost),
      supplier, status
    };
  });
}

// Kiểm tra trạng thái lô và giá bán có cho phép bán hàng.
function validProduct_(p) {
  return p && ['Hàng mới', 'Hàng hôm qua', 'Hàng tồn nhiều ngày']
    .includes(p.status) && p.price > 0;
}

// Ghép tên, màu, loại và trạng thái thành tên hiển thị của lô.
function display_(p) {
  return [p.name, p.color, p.size, p.status]
    .filter(Boolean).join(' · ');
}

// Gom đơn gốc và phiếu trả hàng để tính tiền đã trả và số dư ròng.
function orderGroup_(db, id) {
  const o = get_(db, 'Đơn bán', id).v;
  const root = o[6] || o[0];
  const rows = [];
  let balance = 0, paid = 0;

  for (const x of db.rows('Đơn bán')) {
    const v = x.v;
    if (v[0] !== root && v[6] !== root) continue;

    rows.push(x);

    if (v[12] === 'Hoàn tất') {
      balance += numeric_(v[10]);
      paid += numeric_(v[9]);
    }
  }

  return {root, rows, balance, paid};
}

// Tổng hợp dữ liệu cho giao diện theo quyền nhân viên hoặc quản trị.
function getSnapshot(p = {}) {
  const admin = isAdmin_(typeof p === 'string' ? p : p?.adminToken);
  const names = ['Trái cây', 'Khách hàng', 'Đơn bán', 'Đơn cần giao', 'Lịch sử bán'];
  if (admin) {
    names.push('Chủ vườn', 'Phiếu nhập');
    if (p.includeCash || ['reports', 'finance'].includes(p.page)) names.push('Doanh thu', 'Thanh toán');
    if (['reports', 'finance'].includes(p.page)) names.push('Chi phí');
    if (p.page === 'reports') names.push('Hao hụt', 'Điều chỉnh kho');
  }
  const db = db_(names), today = dateText_(new Date());
  const products = productRows_(db);

  const customers = db.rows('Khách hàng').map(({v}) => ({
    id: v[0], name: v[1], phone: String(v[2] || ''),
    address: v[3] || '', group: v[4],
    debt: numeric_(v[5]), ...(admin ? {note: v[7] || ''} : {}), usual: v[6] || ''
  }));

  const suppliers = !admin ? [] : db.rows('Chủ vườn').map(({v}) => ({
    id: v[0], name: v[1], phone: String(v[2] || ''),
    address: v[3] || '', note: v[5] || '', debt: numeric_(v[4])
  }));

  const receipts = !admin ? [] : db.rows('Phiếu nhập').map(({v}) => ({
    id: v[0], line: v[1], date: iso_(v[2]).slice(0, 10),
    supplier: v[3], name: v[4], unit: v[5],
    expected: v[6], note: v[14] || '', received: numeric_(v[7]), cost: numeric_(v[8]),
    amount: numeric_(v[9]), classified: numeric_(v[10]),
    loss: numeric_(v[11]), pending: numeric_(v[12]), status: v[13]
  }));

  const all = db.rows('Đơn bán'), groupBalance = {};
  if (admin) all.forEach(({v}) => {
    if (v[12] === 'Hoàn tất') {
      const k = v[6] || v[0];
      groupBalance[k] = (groupBalance[k] || 0) + numeric_(v[10]);
    }
  });

  const deliveries = Object.fromEntries(
    db.rows('Đơn cần giao').map(({v}) => [v[0], v])
  );

  const lines = {};
  db.rows('Lịch sử bán').forEach(({v}) => {
    if (!lines[v[1]]) lines[v[1]] = [];
    lines[v[1]].push({
      id: v[0], lot: v[2], name: v[3], unit: v[4],
      quantity: numeric_(v[5]), price: numeric_(v[6]),
      total: numeric_(v[8]), net: v[10], original: v[11] || ''
    });
  });

  const orders = all.slice().reverse().map(({v}) => {
    const d = deliveries[v[0]] || [];
    return {
      id: v[0], created: iso_(v[1]), completed: iso_(v[2]),
      customer: v[3], mode: v[4], type: v[5], original: v[6] || '',
      total: numeric_(v[8]), paid: numeric_(v[9]), balance: numeric_(v[10]),
      shippingFee: numeric_(v[7]), ...(admin ? {dueDate: iso_(v[11]).slice(0, 10)} : {}),
      groupBalance: groupBalance[v[6] || v[0]] || 0,
      status: v[12], note: v[13] || '',
      delivery: d.length ? {
        name: d[1], phone: d[2], address: d[3], when: iso_(d[4]),
        packages: d[5], courier: d[6], status: d[7],
        handedOverAt: iso_(d[8]), deliveredAt: iso_(d[9]), note: d[10] || ''
      } : null,
      lines: lines[v[0]] || []
    };
  });

  if (!admin) {
    const active = orders.filter(o => o.mode === 'Giao hàng' &&
      ['Chờ giao', 'Đang giao', 'Chờ xử lý'].includes(o.status) && o.delivery);
    for (const o of active) {
      delete o.groupBalance;
      // Không để suy ra số còn phải thu từ tổng đơn và tiền đã trả.
      if (o.status !== 'Đang giao' || o.delivery.status !== 'Đang giao') {
        delete o.balance;
        delete o.paid;
      }
    }
    return {
      today,
      products: products.map(({cost, supplier, receiptLine, ...product}) => product),
      customers: customers.map(({debt, ...customer}) => customer),
      suppliers, receipts, orders: active,
      config: {units: CONFIG.units, methods: CONFIG.methods, groups: CONFIG.groups}
    };
  }

  const completedToday = orders.filter(x =>
    x.status === 'Hoàn tất' && x.completed.startsWith(today));

  const fund = {};
  if (p && p.includeCash === true) {
    try {
      fund.cash = cashBalance_(db);
    } catch (e) {
      fund.cashError = e.message;
    }
  }
  if (['reports', 'finance'].includes(p.page)) {
    const query = {adminToken: p.adminToken};
    if (p.page === 'reports') {
      const start = new Date(today + 'T00:00:00Z');
      if (p.period === '7 ngày') start.setUTCDate(start.getUTCDate() - 6);
      if (p.period === 'Tháng này') start.setUTCDate(1);
      query.from = start.toISOString().slice(0, 10);
      query.to = today;
    }
    const context = adminQuery_(query, db);
    const ledger = transactions_(query, context);
    fund.bankIn = ledger.transferIn;
    fund.bankOut = ledger.transferOut;
    if (p.page === 'reports') fund.report = reportData_(query, context);
    else {
      fund.transactions = ledger.transactions;
      fund.expenses = expenseData_(query, context).expenses;
    }
  }
  return {
    today, products, customers, suppliers, receipts, orders, ...fund,
    stats: {
      sales: completedToday.reduce((a, x) => a + x.total, 0),
      count: completedToday.filter(x => x.type === 'Bán hàng').length
    },
    config: {
      units: CONFIG.units, methods: CONFIG.methods,
      groups: CONFIG.groups, losses: CONFIG.losses, expenses: CONFIG.expenses
    }
  };
}

// Thêm khách hàng hoặc chủ vườn sau khi kiểm tra số điện thoại trùng.
function addContact(p) {
  return mutate_(p, (db, tx) => {
    const supplier = one_(p.kind ?? 'customer', ['supplier', 'customer'], 'Loại liên hệ') === 'supplier';
    if (supplier) requireAdmin_(p.adminToken);
    const n = supplier ? 'Chủ vườn' : 'Khách hàng';
    const id = code_(supplier ? 'CV' : 'KH', p.token);

    if (tx.replay(id, find_(db, n, id))) return {id, replayed: true};

    const name = req_(p.name, 'Tên');
    const phone = phone_(p.phone);
    const base = [id, name, phone, str_(p.address, 300)];

    must_(!phone || !db.rows(n).some(x => phoneKey_(x.v[2]) === phoneKey_(phone)),
      'Số điện thoại đã tồn tại. Chọn người có sẵn.');

    const segments = supplier
      ? [[1, base], [6, [str_(p.note, 400)]]]
      : [[1, [...base, one_(p.group || 'Khách lẻ', CONFIG.groups, 'Nhóm khách')]],
         [7, [str_(p.usual, 150), str_(p.note, 400)]]];

    tx.add(n, segments);
    tx.log(supplier ? 'Thêm chủ vườn' : 'Thêm khách hàng', id);
    return {id};
  });
}

// Tạo phiếu nhập nhiều dòng và ghi tiền đã trả cho chủ vườn.
function receiveGoods(p) {
  return mutate_(p, (db, tx) => {
    requireAdmin_(p.adminToken);
    const {token, supplier, lines} = p;
    const id = code_('PN', token);
    if (tx.replay(id, find_(db, 'Phiếu nhập', id))) return {id, replayed: true};

    get_(db, 'Chủ vườn', supplier);
    const date = day_(p.date);
    must_(Array.isArray(lines) && lines.length >= 1 && lines.length <= 40,
      'Cần từ 1 đến 40 dòng nhập.');

    let total = 0;
    const ids = lines.map((l, i) => {
      const lid = code_('DN', token, i + 1);
      const expected = qty_(l.expected, 'SL dự kiến', true);
      const received = qty_(l.received, 'SL thực nhận');
      const cost = money_(l.cost, 'Giá nhập');

      units_(expected, l.unit);
      units_(received, l.unit);
      total += lineCost_(received, cost);
      tx.add('Phiếu nhập', [[1, [id, lid, date, supplier,
        req_(l.name, 'Trái cây'), one_(l.unit, CONFIG.units, 'Đơn vị'),
        expected, received, cost]], [15, [str_(l.note, 400)]]]);
      return lid;
    });

    must_(Number.isSafeInteger(total), 'Tổng giá trị phiếu nhập vượt giới hạn.');
    const paid = money_(p.paid ?? 0);
    must_(paid <= total, 'Tiền trả vượt giá trị phiếu nhập.');
    payment_(tx, code_('TT', token), 'Chi nhập hàng',
      id, supplier, paid, p.method, p.note);

    tx.log('Nhập hàng', id, '', total, 'Chủ vườn: ' + supplier);
    return {id, lines: ids, total};
  });
}

// Chia hàng chờ phân loại thành lô bán và ghi nhận hao hụt.
function classifyGoods(p) {
  return mutate_(p, (db, tx) => {
    requireAdmin_(p.adminToken);
    const {token, line} = p;
    const id = code_('PL', token);
    const hhId = id + '-HH';

    if (tx.replay(id, find_(db, 'Trái cây', id + '-1')
      || find_(db, 'Hao hụt', hhId))) return {id, replayed: true};

    const receipt = get_(db, 'Phiếu nhập', line, 1).v;
    const pending = numeric_(receipt[12]);
    const lines = p.lines || [];
    const loss = qty_(p.loss ?? 0, 'Hao hụt', true);
    must_(Array.isArray(lines) && lines.length <= 40 && (lines.length || loss > 0),
      'Cần nhập ít nhất một loại hoặc hao hụt.');

    units_(loss, receipt[5]);
    const quantities = lines.map(l => units_(qty_(l.quantity, 'SL phân loại'), receipt[5]));
    const sum = quantities.reduce((a, q) => a + q, loss);
    must_(round3_(sum) <= pending, 'Tổng phân loại và hao hụt vượt số lượng còn chờ.');

    lines.forEach((l, i) => {
      const price = money_(l.price, 'Giá bán');
      must_(price > 0, 'Giá bán phải lớn hơn 0.');
      tx.add('Trái cây', [[1, [id + '-' + (i + 1), line]],
        [5, [str_(l.color, 80), str_(l.size, 80)]],
        [8, [quantities[i]]], [10, [price]]]);
    });

    if (loss) tx.add('Hao hụt', [[1, [hhId, serial_(new Date()), line, loss, receipt[5], receipt[8], lineCost_(loss, receipt[8])]],
      [8, ['Loại bỏ khi phân loại', str_(p.note, 400)]]]);

    tx.log('Phân loại', id, pending, round3_(pending - sum), 'Dòng nhập: ' + line);
    return {id, remaining: round3_(pending - sum)};
  });
}

// Cập nhật giá bán của một lô trái cây.
function updatePrice(p) {
  return mutate_(p, (db, tx) => {
    requireAdmin_(p.adminToken);
    const row = get_(db, 'Trái cây', p.lot);
    const price = money_(p.price, 'Giá bán');
    must_(price > 0, 'Giá bán phải lớn hơn 0.');
    const current = numeric_(row.v[9]);
    if (price === current) return {id: p.lot, unchanged: true};
    must_(money_(p.previousPrice, 'Giá cũ') === current,
      'Giá đã thay đổi. Vui lòng tải lại trước khi sửa.');
    tx.set('Trái cây', row.r, 10, [price]);
    tx.log('Sửa giá bán', row.v[0], row.v[9], price);
    return {id: p.lot};
  });
}

// Sửa ghi chú đơn bán, dùng previousNote để phát hiện thay đổi từ máy khác.
function updateOrderNote(p) {
  return mutate_(p, (db, tx) => {
    requireAdmin_(p.adminToken);
    const id = req_(p.order, 'Mã đơn', 100);
    const row = get_(db, 'Đơn bán', id);
    must_(typeof p.note === 'string', 'Cần gửi nội dung ghi chú.');
    const note = str_(p.note, 400);
    const previous = String(row.v[13] ?? '');
    if (note === previous) return {id, unchanged: true};
    must_(p.previousNote === undefined || p.previousNote === previous,
      'Ghi chú đã thay đổi. Vui lòng tải lại đơn.');
    must_(note || (row.v[12] !== 'Đã hủy' && row.v[5] !== 'Trả hàng'),
      'Không được để trống lý do hủy hoặc trả hàng.');
    tx.set('Đơn bán', row.r, 14, [note]);
    tx.log('Sửa ghi chú đơn bán', id, previous, note);
    return {id, note};
  });
}

// Kiểm tra tồn khả dụng, tạo đơn bán, ghi thanh toán và thông tin giao nếu có.
function checkout(p) {
  return mutate_(p, (db, tx) => {
    const {token, lines} = p;
    const id = code_('DH', token);
    if (tx.replay(id, find_(db, 'Đơn bán', id))) return {id, replayed: true};

    const now = serial_(new Date());
    const mode = one_(p.mode, ['Tại vựa', 'Giao hàng'], 'Nhận hàng');
    const shipping = mode === 'Giao hàng';

    must_(Array.isArray(lines) && lines.length >= 1 && lines.length <= 60,
      'Đơn hàng cần từ 1 đến 60 mặt hàng.');
    const products = new Map(productRows_(db).map(x => [x.id, x]));
    const seen = new Set(), parsed = [];
    let subtotal = 0;

    for (const l of lines) {
      const lot = id_(l.lot, 'Mã lô'), key = key_(lot);
      must_(!seen.has(key), 'Mã lô bị lặp trong đơn.');
      seen.add(key);
      const product = products.get(lot);
      must_(validProduct_(product), 'Lô không bán được: ' + l.lot);

      const q = units_(qty_(l.quantity), product.unit);
      must_(q <= product.available, 'Không đủ tồn ' + product.name);

      let price = money_(l.price, 'Đơn giá');
      const amount = money_(l.total, 'Thành tiền');
      must_(amount > 0 ? price > 0 && l.gift !== true : l.gift === true,
        'Dòng 0 đồng phải xác nhận hàng tặng; đơn giá bán phải lớn hơn 0.');
      let gross = lineCost_(q, price);
      if (amount > gross) {
        price = Math.ceil(amount / q);
        gross = lineCost_(q, price);
      }
      const discount = gross - amount;
      must_(discount >= 0, 'Giảm giá không hợp lệ.');
      parsed.push({product, q, price, discount, amount});
      subtotal += amount;
    }

    const fee = money_(p.fee ?? 0, 'Phí giao hàng');
    must_(shipping || fee === 0, 'Đơn tại vựa không có phí giao.');
    const total = subtotal + fee, paid = money_(p.paid ?? 0);
    must_(Number.isSafeInteger(total) && paid <= total, 'Tổng đơn không hợp lệ hoặc thu vượt tổng đơn.');
    const customerId = str_(p.customer, 100);
    const customer = customerId ? get_(db, 'Khách hàng', customerId).v : null;
    must_(customer || (paid === total && !shipping),
      'Đơn nợ hoặc giao hàng phải chọn/tạo khách hàng.');
    if (paid < total || shipping) {
      req_(customer[1], 'Tên khách hàng');
      phone_(String(customer[2] || ''), true);
    }
    const due = p.due ? day_(p.due, true) : '';

    tx.add('Đơn bán', [[1, [id, now, shipping ? '' : now,
      customerId, mode, 'Bán hàng', '', fee]],
      [12, [due, shipping ? 'Chờ giao' : 'Hoàn tất', str_(p.note, 400)]]]);

    parsed.forEach((l, i) => tx.add('Lịch sử bán', [[1, [
      code_('DB', token, i + 1), id, l.product.id, display_(l.product),
      l.product.unit, l.q, l.price, l.discount, l.amount,
      l.product.cost, shipping ? '' : l.q, ''
    ]]]));

    if (shipping) {
      const receiver = req_(p.receiver || customer[1], 'Người nhận');
      const phone = phone_(p.phone || String(customer[2] || ''), true);
      const addr = req_(p.address || customer[3], 'Địa chỉ giao', 300);
      tx.add('Đơn cần giao', [[1, [id, receiver, phone, addr,
        dateTime_(req_(p.when, 'Giờ hẹn giao', 16)), units_(qty_(p.packages ?? 1, 'Số kiện'), 'kiện'),
        str_(p.courier), 'Chờ giao', '', '', str_(p.deliveryNote, 400)]]]);
    }

    payment_(tx, code_('TT', token), 'Thu bán hàng',
      id, customerId, paid, p.method, p.note);
    tx.log('Tạo đơn bán', id, '', total, mode + ' · Đã thu: ' + paid + ' · Hàng tặng: ' + parsed.filter(l => l.amount === 0).map(l => l.product.id).join(','));
    return {id, total, paid, balance: total - paid};
  });
}

// Ghi hao hụt của lô trong giới hạn tồn chưa giữ cho đơn giao.
function recordLoss(p) {
  return mutate_(p, (db, tx) => {
    requireAdmin_(p.adminToken);
    const id = code_('HH', p.token);
    if (tx.replay(id, find_(db, 'Hao hụt', id))) return {id, replayed: true};

    const q = qty_(p.quantity);
    const reason = one_(p.reason, CONFIG.losses, 'Lý do');
    const product = productRows_(db).find(x => x.id === p.lot);
    must_(product && q <= product.available,
      'Hao hụt vượt tồn chưa giữ cho đơn giao.');

    units_(q, product.unit);
    tx.add('Hao hụt', [[1, [id, serial_(new Date()), p.lot, q,
      product.unit, product.cost, lineCost_(q, product.cost)]],
      [8, [reason, str_(p.note, 400)]]]);
    tx.log('Ghi hao hụt', id, product.available, round3_(product.available - q), p.lot + ' · ' + reason);
    return {id};
  });
}

// Ghi điều chỉnh kho do kiểm kê, chuyển loại hoặc trả chủ vườn.
function adjustStock(p) {
  return mutate_(p, (db, tx) => {
    requireAdmin_(p.adminToken);
    const id = code_('DC', p.token);
    if (tx.replay(id, find_(db, 'Điều chỉnh kho', id))) return {id, replayed: true};

    const q = qty_(p.quantity);
    const type = one_(p.type, ['Kiểm kê thiếu', 'Kiểm kê thừa',
      'Chuyển loại', 'Trả chủ vườn'], 'Loại điều chỉnh');
    const note = req_(p.note, 'Lý do', 400);
    const products = productRows_(db);
    const product = products.find(x => x.id === p.lot);
    must_(product, 'Không tìm thấy lô.');

    units_(q, product.unit);
    const increase = type === 'Kiểm kê thừa';
    const supplierReturn = type === 'Trả chủ vườn';
    if (!increase) must_(q <= product.available, 'Tồn chưa giữ không đủ.');

    const delta = increase ? q : -q;
    const credit = supplierReturn ? money_(p.credit ?? 0) : 0;
    if (supplierReturn) must_(credit <= lineCost_(q, product.cost),
      'Số tiền giảm phải trả vượt giá vốn hàng trả.');

    const now = serial_(new Date());
    tx.add('Điều chỉnh kho', [[1, [id, id + '-1', now, type, product.id, delta,
      product.unit, lineCost_(delta, product.cost)]],
      [9, [credit, supplierReturn ? product.receiptLine : '', note]]]);

    if (type === 'Chuyển loại') {
      const target = products.find(x => x.id === p.target);
      must_(target && target.id !== product.id
        && target.receiptLine === product.receiptLine
        && target.unit === product.unit && target.cost === product.cost,
        'Lô đích phải cùng dòng nhập, đơn vị và giá vốn.');
      tx.add('Điều chỉnh kho', [[1, [id, id + '-2', now, type, target.id, q,
        target.unit, lineCost_(q, target.cost)]],
        [9, [0, '', note]]]);
    }
    tx.log(type, id, product.available, round3_(product.available + delta), product.id + ' · ' + note);
    return {id};
  });
}

// Chuyển trạng thái giao hàng và xử lý xuất kho, thu hoặc hoàn tiền tương ứng.
function changeDelivery(p) {
  return mutate_(p, (db, tx) => {
    if (p.action === 'Đã hủy') requireAdmin_(p.adminToken);
    const event = code_('GC', p.token), id = id_(p.order, 'Mã đơn');
    const order = get_(db, 'Đơn bán', id), v = order.v;
    const d = get_(db, 'Đơn cần giao', id), current = d.v[7];
    const action = one_(p.action, [...Object.keys(DELIVERY_STATES), 'Nhận lại hàng'], 'Trạng thái giao');
    if (tx.replay(event)) return {id, replayed: true};
    must_(v[4] === 'Giao hàng' && v[5] === 'Bán hàng' &&
      DELIVERY_STATES[current] === v[12], 'Trạng thái đơn và giao hàng không khớp.');
    must_(current !== action, 'Trạng thái đã được cập nhật bằng yêu cầu khác.');
    must_(!['Hoàn tất', 'Đã hủy'].includes(v[12]), 'Đơn đã kết thúc.');

    const now = serial_(new Date()), held = current === 'Chờ giao';
    const lines = db.rows('Lịch sử bán').filter(x => x.v[1] === id);
    must_(lines.length && lines.every(({v}) => held ? v[10] === '' || v[10] === null
      : current === 'Giao thất bại' ? validQty_(v[10], v[4], true) && v[10] <= v[5]
      : v[10] === v[5]), 'Đơn giao thiếu dòng hoặc sai số lượng xuất kho.');
    const remaining = new Map(lines.map(({v}) => [v[0], held ? 0 : numeric_(v[10])]));
    const setNet = value => lines.forEach(x => tx.set('Lịch sử bán', x.r, 11,
      [typeof value === 'function' ? value(x.v) : value]));
    let detail = 'Đơn: ' + id;
    // Ghi hao hụt từ hàng đã rời kho; đồng thời giảm xuất ròng tương ứng để không trừ kho hai lần.
    function loss(line, q, suffix, reason, note) {
      if (q === 0) return;
      requireAdmin_(p.adminToken);
      const x = line.v, i = lines.indexOf(line) + 1;
      tx.add('Hao hụt', [[1, [code_('HH', p.token, i + '-' + suffix), now, x[2],
        q, x[4], x[9], lineCost_(q, x[9]), reason, note]]]);
    }
    // Nhận lại từng dòng có thể nhiều lần. quantity là lượng thực nhận, sellable là lượng còn bán được.
    function receiveReturns() {
      must_(current === 'Giao thất bại', 'Chỉ nhận lại hàng của đơn giao thất bại.');
      must_(p.returnedQuantity === undefined, 'Hãy gửi returns theo mã từng dòng bán.');
      must_(p.returned !== true || p.returns === undefined,
        'Không gửi xác nhận nhận đủ cùng số lượng trả từng dòng.');
      if (p.returned === true) {
        for (const line of lines) {
          remaining.set(line.v[0], 0);
          tx.set('Lịch sử bán', line.r, 11, [0]);
        }
        detail += ' · Đã nhận đủ hàng bán được';
        return;
      }
      if (p.returns === undefined) return;
      must_(Array.isArray(p.returns) && p.returns.length >= 1 && p.returns.length <= lines.length,
        'Cần danh sách dòng nhận lại hợp lệ.');
      const seen = new Set();
      for (const item of p.returns) {
        const lineId = id_(item.line, 'Mã dòng bán');
        const line = lines.find(x => x.v[0] === lineId);
        must_(line && !seen.has(lineId), 'Dòng nhận lại không thuộc đơn hoặc bị lặp.');
        seen.add(lineId);
        const unit = line.v[4], q = units_(qty_(item.quantity, 'SL nhận lại'), unit);
        const sellable = units_(qty_(item.sellable ?? q, 'SL bán được', true), unit);
        must_(sellable <= q && q <= remaining.get(lineId), 'SL nhận lại vượt số hàng còn ngoài kho.');
        const damaged = round3_(q - sellable);
        if (damaged) {
          const reason = one_(item.reason || 'Khác', CONFIG.losses, 'Lý do hao hụt');
          loss(line, damaged, 'H', reason, req_(item.note || p.note, 'Lý do hàng không bán được', 400));
        }
        const left = round3_(remaining.get(lineId) - q);
        remaining.set(lineId, left);
        tx.set('Lịch sử bán', line.r, 11, [left]);
        detail += ' · ' + lineId + ': nhận ' + q + ', bán được ' + sellable;
      }
    }
    const outstanding = () => [...remaining.values()].some(q => q > 0);
    switch (action) {
      case 'Đang giao':
        must_(held, 'Cần ở trạng thái chờ giao trước khi bàn giao.');
        setNet(v => numeric_(v[5]));
        tx.set('Đơn cần giao', d.r, 7, [req_(p.courier || d.v[6], 'Người giao'), action, now]);
        tx.set('Đơn bán', order.r, 13, [action]);
        break;
      case 'Đã giao': {
        must_(current === 'Đang giao', 'Cần bàn giao trước khi báo đã giao.');
        const paid = money_(p.paid ?? 0);
        must_(paid <= numeric_(v[10]), 'Thu vượt số còn thiếu.');
        payment_(tx, code_('TT', p.token), 'Thu bán hàng', id, v[3], paid, p.method, p.note);
        const handed = d.v[8] instanceof Date ? serial_(d.v[8]) : d.v[8];
        tx.set('Đơn cần giao', d.r, 8, [action, handed, now]);
        tx.set('Đơn bán', order.r, 3, [now]);
        tx.set('Đơn bán', order.r, 13, ['Hoàn tất']);
        break;
      }
      case 'Giao thất bại':
        must_(current === 'Đang giao', 'Chỉ báo thất bại khi đang giao.');
        tx.set('Đơn cần giao', d.r, 8, [action]);
        tx.set('Đơn bán', order.r, 13, ['Chờ xử lý']);
        break;
      case 'Nhận lại hàng':
        must_(Array.isArray(p.returns) && p.returns.length > 0 || p.returned === true,
          'Cần nhập số lượng nhận lại.');
        receiveReturns();
        break;
      case 'Chờ giao':
        must_(current === 'Giao thất bại', 'Chỉ giao lại đơn giao thất bại.');
        receiveReturns();
        must_(!outstanding(), 'Phải xác nhận nhận lại hoặc xử lý dứt điểm toàn bộ hàng trước khi giao lại.');
        setNet('');
        tx.set('Đơn cần giao', d.r, 8, [action, '', '']);
        tx.set('Đơn bán', order.r, 13, [action]);
        detail += ' · Giữ lại toàn bộ số lượng đơn';
        break;
      case 'Đã hủy': {
        must_(held || current === 'Giao thất bại', 'Nếu đã bàn giao, cần báo giao thất bại trước.');
        if (!held) {
          receiveReturns();
          if (outstanding()) {
            must_(p.confirmLoss === true, 'Còn hàng ngoài kho. Hãy nhận lại hoặc xác nhận hao hụt phần thiếu.');
            const note = req_(p.note, 'Lý do hao hụt hàng chưa nhận lại', 400);
            for (const line of lines) loss(line, remaining.get(line.v[0]), 'M', 'Khác', note);
            detail += ' · Đã xác nhận hao hụt hàng không nhận lại';
          }
        }
        const refund = numeric_(v[9]), note = req_(p.note, 'Lý do hủy', 400);
        must_(refund >= 0, 'Cần kiểm tra thanh toán đơn.');
        payment_(tx, code_('TT', p.token), 'Chi hoàn tiền khách', id, v[3], refund, p.method, note);
        setNet(0);
        tx.set('Đơn cần giao', d.r, 8, [action]);
        tx.set('Đơn bán', order.r, 13, [action, note]);
        detail += ' · ' + note;
        break;
      }
    }
    tx.log('Cập nhật giao hàng', event, current, action, detail);
    return {id};
  });
}

// Khoản hoàn sau được ghi vào đơn gốc để công thức Đơn bán!J tính lại.
function refundCustomer(p) {
  return settleCustomer_(p, true);
}

function collectDebt(p) {
  return settleCustomer_(p, false);
}

function settleCustomer_(p, refund) {
  return mutate_(p, (db, tx) => {
    requireAdmin_(p.adminToken);
    const id = code_('TT', p.token);
    const o = get_(db, 'Đơn bán', p.order).v;
    must_(o[5] === 'Bán hàng' && o[12] === 'Hoàn tất' && o[3],
      'Cần đơn bán hoàn tất có khách hàng.');
    const amount = money_(p.amount);
    const type = refund ? 'Chi hoàn tiền khách' : 'Thu nợ khách';
    const existing = find_(db, 'Thanh toán', id);
    must_(!existing || existing.v[2] === type, 'Mã yêu cầu đã dùng cho loại thanh toán khác.');
    if (tx.replay(id, existing)) return {id, replayed: true};
    const {balance, paid} = orderGroup_(db, p.order);
    const limit = refund ? Math.min(-balance, paid) : balance;
    must_(amount > 0 && amount <= limit, 'Số tiền vượt số dư hoặc không dương.');
    payment_(tx, id, type, p.order, o[3], amount, p.method, p.note);
    tx.log(type, id, balance, balance + (refund ? amount : -amount), 'Đơn: ' + p.order);
    return {id};
  });
}

// Ghi tiền trả nợ hoặc thu hoàn tùy theo dấu công nợ chủ vườn.
function supplierPayment(p) {
  return mutate_(p, (db, tx) => {
    requireAdmin_(p.adminToken);
    const id = code_('TT', p.token);
    if (tx.replay(id, find_(db, 'Thanh toán', id))) return {id, replayed: true};
    const s = get_(db, 'Chủ vườn', p.supplier).v;
    const debt = numeric_(s[4]);
    const amount = money_(p.amount);
    must_(amount > 0 && amount <= Math.abs(debt),
      'Số tiền vượt công nợ.');

    const type = debt < 0 ? 'Thu hoàn từ chủ vườn' : 'Chi trả nợ chủ vườn';
    payment_(tx, id, type, '', p.supplier, amount, p.method, p.note);
    tx.log(type, id, debt, debt < 0 ? debt + amount : debt - amount, 'Chủ vườn: ' + p.supplier);
    return {id};
  });
}

// Ghi chi phí vận hành cùng giao dịch thanh toán tương ứng.
function recordExpense(p) {
  return mutate_(p, (db, tx) => {
    requireAdmin_(p.adminToken);
    const {token, method} = p;
    const id = code_('CP', token);
    if (tx.replay(id, find_(db, 'Chi phí', id))) return {id, replayed: true};

    const amount = money_(p.amount);
    must_(amount > 0, 'Chi phí phải lớn hơn 0.');
    const type = one_(p.type, CONFIG.expenses, 'Nhóm chi phí');
    const note = str_(p.note, 400);

    tx.add('Chi phí', [[1, [id, serial_(new Date()), type,
      amount, str_(p.reference), note]]]);
    const paid = money_(p.paid ?? amount);
    must_(paid <= amount, 'Tiền chi vượt chi phí phát sinh.');
    payment_(tx, code_('TT', token), 'Chi phí vận hành', id, '', paid, method, note);
    tx.log('Ghi chi phí', id, '', amount, type + ' · Đã chi: ' + paid);
    return {id, amount, paid, balance: amount - paid};
  });
}
// Thanh toán một phần hoặc toàn bộ phần chi phí còn thiếu.
function payExpense(p) {
  return mutate_(p, (db, tx) => {
    requireAdmin_(p.adminToken);
    const id = code_('TT', p.token);
    if (tx.replay(id, find_(db, 'Thanh toán', id))) return {id, replayed: true};
    const expense = get_(db, 'Chi phí', id_(p.expense, 'Mã chi phí')).v;
    const paid = db.rows('Thanh toán').filter(({v}) =>
      v[2] === 'Chi phí vận hành' && v[3] === expense[0])
      .reduce((sum, {v}) => sum + numeric_(v[5]), 0);
    const amount = money_(p.amount);
    must_(amount > 0 && amount <= numeric_(expense[3]) - paid, 'Chi vượt số tiền còn thiếu.');
    payment_(tx, id, 'Chi phí vận hành', expense[0], '', amount, p.method, p.note);
    tx.log('Thanh toán chi phí', id, paid, paid + amount, 'Chi phí: ' + expense[0]);
    return {id, balance: expense[3] - paid - amount};
  });
}
// Tính quỹ tiền mặt dự kiến từ mốc thực tế gần nhất và sổ thanh toán.
function cashBalance_(db) {
  const today = dateText_(new Date());
  const rows = db.rows('Doanh thu').map(({v}) => ({date: iso_(v[0]).slice(0, 10), v}))
    .filter(x => x.date && x.date <= today).sort((a,b) => a.date.localeCompare(b.date));
  must_(rows.some(x => x.date === today), 'Ngày hiện tại nằm ngoài phạm vi báo cáo quỹ.');
  const lastActual = rows.slice().reverse().find(x => x.date < today && Number.isFinite(x.v[10]));
  const opening = rows.find(x => Number.isFinite(x.v[8]));
  must_(lastActual || opening, 'Chưa nhập tiền mặt đầu ngày hoặc chốt quỹ thực tế.');
  const anchor = lastActual || opening;
  let balance = lastActual ? anchor.v[10] : anchor.v[8];
  must_(Number.isSafeInteger(balance) && balance >= 0, 'Mốc tiền mặt không hợp lệ.');
  for (const {v} of db.rows('Thanh toán')) {
    if (v[6] !== 'Tiền mặt') continue;
    const date = iso_(v[1]).slice(0, 10);
    must_(date, 'Thiếu ngày thanh toán ' + v[0]);
    if (date > today || (lastActual ? date <= anchor.date : date < anchor.date)) continue;
    const delta = numeric_(v[5]);
    must_(Number.isSafeInteger(delta) && delta > 0 && /^(Thu|Chi) /.test(v[2]),
      'Giao dịch quỹ không hợp lệ ' + v[0]);
    balance += v[2].startsWith('Thu ') ? delta : -delta;
  }
  must_(Number.isSafeInteger(balance), 'Số dư quỹ vượt giới hạn.');
  return balance;
}
// Bổ sung hoặc rút quỹ, không tạo doanh thu/chi phí.
function recordFund(p) {
  return mutate_(p, (db, tx) => {
    requireAdmin_(p.adminToken);
    const id = code_('TT', p.token);
    if (tx.replay(id, find_(db, 'Thanh toán', id))) return {id, replayed: true};
    const type = one_(p.type, ['Thu bổ sung quỹ', 'Chi rút quỹ'], 'Loại giao dịch quỹ');
    const amount = money_(p.amount), note = req_(p.note, 'Lý do', 400);
    must_(amount > 0, 'Số tiền phải lớn hơn 0.');
    const method = method_(p.method);
    if (type === 'Chi rút quỹ' && method === 'Tiền mặt') {
      must_(amount <= cashBalance_(db), 'Rút quỹ vượt tiền mặt dự kiến.');
    }
    payment_(tx, id, type, '', '', amount, method, note);
    tx.log(type, id, '', amount, note);
    return {id};
  });
}

// Giới hạn giá trị được trả từng phần theo số lượng thực tế và giá trị còn lại.
function returnLimit_(soldQty, soldValue, returned, credited, q) {
  if (!Number.isFinite(soldQty) || soldQty <= 0 ||
      !Number.isSafeInteger(soldValue) || soldValue < 0 ||
      !Number.isFinite(returned) || returned < 0 ||
      !Number.isSafeInteger(credited) || credited < 0 || credited > soldValue ||
      !Number.isFinite(q) || q <= 0 || round3_(returned + q) > soldQty) return -1;
  const remaining = soldValue - credited;
  return round3_(returned + q) === soldQty ? remaining
    : Math.min(remaining, Math.round(soldValue * q / soldQty));
}
// Tạo phiếu trả cho một dòng bán, xử lý hoàn tiền và nhập lại kho nếu có.
function returnSale(p) {
  return mutate_(p, (db, tx) => {
    requireAdmin_(p.adminToken);
    const id = code_('TH', p.token);
    if (tx.replay(id, find_(db, 'Đơn bán', id))) return {id, replayed: true};

    const origin = get_(db, 'Đơn bán', p.order).v;
    must_(origin[5] === 'Bán hàng' && origin[12] === 'Hoàn tất',
      'Chỉ trả hàng từ đơn bán hoàn tất.');
    const original = get_(db, 'Lịch sử bán', p.line).v;
    must_(original[1] === p.order, 'Dòng bán không thuộc đơn gốc.');

    let returned = 0, credited = 0;
    for (const {v} of db.rows('Lịch sử bán')) {
      if (v[11] !== p.line) continue;
      returned += numeric_(v[5]);
      credited -= numeric_(v[8]);
    }

    const q = units_(qty_(p.quantity), original[4]), amount = money_(p.amount);
    const refund = money_(p.refund ?? 0);
    const soldQty = numeric_(original[5]);
    const soldValue = numeric_(original[8]);
    must_(soldQty > 0 && soldValue >= 0 && credited >= 0 && credited <= soldValue, 'Sai dữ liệu dòng gốc hoặc trả hàng.');
    const newReturned = round3_(returned + q);

    must_(newReturned <= soldQty, 'Vượt lượng bán chưa trả.');
    const maxAmount = returnLimit_(soldQty, soldValue, returned, credited, q);
    must_(maxAmount >= 0 && amount <= maxAmount, 'Giá trị trả hàng vượt giá trị còn lại của dòng.');
    const {balance, paid} = orderGroup_(db, p.order);
    must_(refund <= amount && refund <= Math.max(0, paid)
      && refund <= Math.max(0, amount - balance), 'Hoàn tiền vượt số tiền phải hoàn.');
    if (!origin[3]) must_(refund === amount, 'Khách lẻ cần hoàn đủ tiền trả.');

    const now = serial_(new Date()), note = req_(p.note, 'Lý do trả', 400);
    tx.add('Đơn bán', [[1, [id, now, now, origin[3], origin[4],
      'Trả hàng', p.order, 0]], [12, ['', 'Hoàn tất', note]]]);

    const price = numeric_(original[6]);
    const disc = Math.max(0, lineCost_(q, price) - amount);
    tx.add('Lịch sử bán', [[1, [code_('DB', p.token), id, original[2],
      original[3], original[4], q, price, disc, -amount,
      numeric_(original[9]), p.restock === true ? -q : 0, p.line]]]);

    payment_(tx, code_('TT', p.token), 'Chi hoàn tiền khách',
      id, origin[3], refund, p.method, note);
    tx.log('Trả hàng', id, round3_(soldQty - returned), round3_(soldQty - newReturned), 'Đơn: ' + p.order + ' · Hoàn: ' + refund);
    return {id};
  });
}

function verifyAdminPin_(pin, props, properties, now) {
  const blocked = Number(properties.ADMIN_BLOCK_UNTIL || 0);
  must_(now >= blocked, 'PIN bị khóa tạm thời.');

  const secret = properties.ADMIN_SECRET;
  const expected = properties.ADMIN_PIN_HASH;
  must_(secret && expected, 'Chưa cấu hình PIN.');

  const text = String(pin ?? '');
  const hash = /^\d{6,8}$/.test(text)
    ? Utilities.base64EncodeWebSafe(
        Utilities.computeHmacSha256Signature('pin:' + text, secret))
    : '';

  if (hash !== expected) {
    const count = (blocked ? 0 : Number(properties.ADMIN_FAILS || 0)) + 1;
    props.setProperties({
      ADMIN_FAILS: String(count),
      ADMIN_BLOCK_UNTIL: String(count >= 5 ? now + 300000 : 0)
    });
    throw new Error('PIN không đúng.');
  }

  return secret;
}

// Xác minh PIN và cấp phiên
function unlockAdmin(pin) {
  const lock = LockService.getScriptLock();
  must_(lock.tryLock(5000), 'Vui lòng thử lại.');

  try {
    const props = PropertiesService.getScriptProperties();
    const now = Date.now();
    const properties = props.getProperties();
    const secret = verifyAdminPin_(pin, props, properties, now);
    const token = Utilities.base64EncodeWebSafe(
      Utilities.computeHmacSha256Signature('session:' + Utilities.getUuid(), secret));
    const expires = now + 900000;
    // Dọn phiên hết hạn khi cấp phiên mới, trong cùng khóa ghi.
    for (const key of Object.keys(properties)) {
      if (key === 'ADMIN_SESSION' ||
          (key.startsWith('ADMIN_SESSION_') && !(Number(properties[key]) > now))) {
        props.deleteProperty(key);
      }
    }
    props.setProperties({
      ['ADMIN_SESSION_' + token]: String(expires),
      ADMIN_FAILS: '0', ADMIN_BLOCK_UNTIL: '0'
    });
    return {token, expires};
  } finally {
    lock.releaseLock();
  }
}

// Kiểm tra định dạng và thời hạn của mã phiên quản trị.
function isAdmin_(token) {
  if (typeof token !== 'string' || !/^[A-Za-z0-9_-]{43}=?$/.test(token)) return false;
  const expires = PropertiesService.getScriptProperties().getProperty('ADMIN_SESSION_' + token);
  return Date.now() < Number(expires);
}

// Dừng thao tác nếu chưa có phiên quản trị hợp lệ.
function requireAdmin_(token) {
  must_(isAdmin_(token), 'Cần mở khóa Quản lý.');
}

// Xóa phiên quản trị hiện tại để khóa quyền truy cập.
function lockAdmin(token) {
  const lock = LockService.getScriptLock();
  must_(lock.tryLock(5000), 'Vui lòng thử lại.');
  try {
    requireAdmin_(token);
    PropertiesService.getScriptProperties().deleteProperty('ADMIN_SESSION_' + token);
    return {ok: true};
  } finally {
    lock.releaseLock();
  }
}


// Kiểm tra quyền quản trị và tạo bộ đọc dữ liệu theo khoảng ngày.
function adminQuery_(p, sharedDb) {
  requireAdmin_(p.adminToken);
  if (p.from) day_(p.from, true);
  if (p.to) day_(p.to, true);
  must_(!p.from || !p.to || p.from <= p.to, 'Khoảng ngày không hợp lệ.');
  const db = sharedDb || db_();
  // Lọc dòng theo cột ngày, bao gồm cả ngày bắt đầu và kết thúc.
  function rows(name, column = 1) {
    return db.rows(name).filter(({v}) => {
      const date = iso_(v[column]).slice(0, 10);
      return (!p.from || date >= p.from) && (!p.to || date <= p.to);
    });
  }
  return {db, rows};
}

// So sánh hai bản ghi để đưa ngày giờ mới nhất lên trước.
function newest_(a, b) {
  return b.date.localeCompare(a.date);
}

// Lọc giao dịch và tổng hợp thu chi theo tiền mặt, chuyển khoản.
function getTransactions(p = {}) {
  return transactions_(p, adminQuery_(p));
}

function transactions_(p, context) {
  const {rows} = context;
  const result = {totalIncome: 0, totalExpense: 0, cashIn: 0, cashOut: 0,
    transferIn: 0, transferOut: 0, transactions: []};
  for (const {v} of rows('Thanh toán')) {
    const [id, date, type, doc, party, value, method, reference, note] = v;
    if ((p.type && type !== p.type) || (p.method && method !== p.method)
      || (p.party && party !== p.party) || (p.doc && doc !== p.doc)) continue;
    const amount = numeric_(value);
    must_(/^(Thu|Chi) /.test(type), 'Kiểm tra nhóm giao dịch ' + id);
    const income = type.startsWith('Thu ');
    result[income ? 'totalIncome' : 'totalExpense'] += amount;
    const channel = method_(method) === 'Tiền mặt' ? 'cash' : 'transfer';
    result[channel + (income ? 'In' : 'Out')] += amount;
    result.transactions.push({id, date: iso_(date), type, doc, party, amount, method, reference, note});
  }
  result.transactions.sort(newest_);
  return result;
}

// Lọc chi phí theo nhóm và sắp xếp từ mới đến cũ.
function expenses_(rows, type) {
  return rows('Chi phí').filter(({v}) => !type || type === v[2]).map(({v}) => ({
    id: v[0], date: iso_(v[1]), type: v[2], amount: numeric_(v[3]), reference: v[4], note: v[5]
  })).sort(newest_);
}

// Trả về danh sách và tổng chi phí theo khoảng ngày và nhóm chi.
function getExpenses(p = {}) {
  return expenseData_(p, adminQuery_(p));
}

function expenseData_(p, context) {
  const {db, rows} = context, paid = new Map();
  for (const {v} of db.rows('Thanh toán')) {
    if (v[2] === 'Chi phí vận hành') sumInto_(paid, v[3], numeric_(v[5]));
  }
  const expenses = expenses_(rows, p.type).map(x => ({
    ...x, paid: paid.get(x.id) ?? 0, balance: x.amount - (paid.get(x.id) ?? 0)
  }));
  return {expenses, total: expenses.reduce((sum, x) => sum + x.amount, 0),
    paid: expenses.reduce((sum, x) => sum + x.paid, 0),
    balance: expenses.reduce((sum, x) => sum + x.balance, 0)};
}

// Đọc hao hụt và điều chỉnh kho theo lô hoặc toàn kho.
function history_(rows, lot) {
  // Hao hụt phân loại có nguồn là dòng nhập, chưa thuộc lô bán.
  const losses = rows('Hao hụt').filter(({v}) => !lot || v[2] === lot).map(({v}) => ({
    id: v[0], date: iso_(v[1]), source: v[2], quantity: numeric_(v[3]), unit: v[4],
    cost: numeric_(v[5]), amount: numeric_(v[6]), reason: v[7], note: v[8]
  }));
  const adjustments = rows('Điều chỉnh kho', 2).filter(({v}) => !lot || v[4] === lot)
    .map(({v}) => ({
      id: v[0], line: v[1], date: iso_(v[2]), type: v[3], lot: v[4],
      quantity: numeric_(v[5]), unit: v[6], amount: numeric_(v[7]),
      credit: numeric_(v[8]), reference: v[9], note: v[10]
    }));
  return {losses: losses.sort(newest_), adjustments: adjustments.sort(newest_)};
}

// Trả lịch sử hao hụt và điều chỉnh kho theo ngày cho quản trị.
function getInventoryHistory(p = {}) {
  return history_(adminQuery_(p).rows, p.lot);
}

// Tính riêng tổng nợ và dư có của khách hàng và chủ vườn.
function debtTotals_(snapshot) {
  // Cộng các số dư cùng dấu và trả về tổng giá trị tuyệt đối.
  const sum = (list, sign) => list.reduce((n, x) => n + Math.max(0, sign * x.debt), 0);
  const groups = snapshot.orders.filter(o => o.customer && o.type === 'Bán hàng'
    && o.status === 'Hoàn tất').map(o => ({debt: o.groupBalance}));
  return {
    customerDebt: sum(groups, 1), customerCredit: sum(groups, -1),
    customerNet: sum(groups, 1) - sum(groups, -1),
    supplierDebt: sum(snapshot.suppliers, 1), supplierCredit: sum(snapshot.suppliers, -1)
  };
}

// Tổng hợp công nợ hiện tại và xác định đơn còn nợ đã quá hạn.
function getDebtReport(p = {}) {
  requireAdmin_(p.adminToken);
  const s = getSnapshot(p);
  // groupBalance đã bao gồm các phiếu trả hàng. Chỉ lấy đơn gốc một lần.
  const orders = s.orders.filter(o => o.status === 'Hoàn tất' && o.type === 'Bán hàng'
    && o.customer && o.groupBalance !== 0).map(o => ({
      id: o.id, customer: o.customer, completed: o.completed, balance: o.groupBalance,
      dueDate: o.dueDate, overdue: !!o.dueDate && o.dueDate < s.today
    }));
  const receivables = orders.filter(o => o.balance > 0);
  const credits = orders.filter(o => o.balance < 0).map(o => ({
    id: o.id, customer: o.customer, amount: -o.balance
  }));
  const active = new Set(orders.map(o => o.customer));
  const overdue = receivables.filter(o => o.overdue);
  return {today: s.today, ...debtTotals_(s), orders: receivables, credits, overdueCount: overdue.length,
    overdueAmount: overdue.reduce((n, o) => n + o.balance, 0),
    customers: s.customers.filter(x => x.debt || active.has(x.id)), suppliers: s.suppliers.filter(x => x.debt)};
}

// Tổng hợp doanh số hôm nay, công nợ, việc cần xử lý và lô sắp hết.
function getDashboard(p = {}) {
  requireAdmin_(p.adminToken);
  const s = getSnapshot(p);
  const thresholds = {kg: 10, ...p.thresholds};
  const lowStockItems = s.products.filter(x => x.available > 0 &&
    x.available < num_(thresholds[x.unit] ?? 0, 'Ngưỡng tồn kho'));
  // Đếm đơn giao hàng ở trạng thái được chọn.
  const count = status => s.orders.filter(o => o.mode === 'Giao hàng' && o.status === status).length;
  return {today: s.today, salesToday: s.stats.sales, ordersToday: s.stats.count,
    ...debtTotals_(s), pendingDeliveries: count('Chờ giao'), delivering: count('Đang giao'),
    failedDeliveries: count('Chờ xử lý'),
    pendingClassification: s.receipts.filter(x => x.pending > 0).length,
    lowStock: lowStockItems.length, lowStockItems, recentOrders: s.orders.slice(0, 5)};
}

// Báo cáo theo ngày hoàn tất, độc lập với dòng tiền và ngày thu nợ.
function getReports(p = {}) {
  return reportData_(p, adminQuery_(p));
}

function reportData_(p, context) {
  const {db, rows} = context;
  const days = new Map(), orders = new Map(), products = new Map(), customers = new Map();
  const expenses = new Map(), losses = new Map();
  // Khởi tạo các chỉ tiêu bằng 0 cho từng ngày hoặc toàn kỳ.
  const totals = () => ({orderCount: 0, revenue: 0, costOfGoods: 0,
    expenses: 0, losses: 0, stockAdjustment: 0, profit: 0});
  // Lấy hoặc tạo dòng báo cáo ứng với ngày phát sinh.
  function daily(value) {
    const date = iso_(value).slice(0, 10);
    must_(/^\d{4}-\d{2}-\d{2}$/.test(date), 'Thiếu ngày báo cáo.');
    if (!days.has(date)) days.set(date, {date, ...totals()});
    return days.get(date);
  }

  // Cộng dồn số tiền vào nhóm báo cáo theo khóa.
  function add(group, key, amount) {
    group.set(key, (group.get(key) || 0) + amount);
  }
  for (const {v} of rows('Đơn bán', 2)) {
    if (v[12] !== 'Hoàn tất') continue;
    const d = daily(v[2]);
    orders.set(v[0], d);
    if (v[5] === 'Bán hàng') d.orderCount++;
    d.revenue += numeric_(v[8]);
    if (v[3]) add(customers, v[3], v[8]);
  }
  const names = new Map(db.rows('Trái cây').map(({v}) => [v[0], v[3]]));
  for (const {v} of db.rows('Lịch sử bán')) {
    const d = orders.get(v[1]);
    if (!d) continue;
    // Hàng trả chỉ đảo giá vốn nếu thực sự nhập lại kho.
    d.costOfGoods += lineCost_(v[10], v[9]);
    const name = names.get(v[2]) || v[3], unit = v[4];
    const key = JSON.stringify([name, unit]);
    const item = products.get(key) || {name, unit, quantity: 0, revenue: 0};
    item.quantity = round3_(item.quantity + (v[11] ? -1 : 1) * numeric_(v[5]));
    item.revenue += numeric_(v[8]);
    products.set(key, item);
  }
  for (const x of expenses_(rows)) {
    daily(x.date).expenses += x.amount;
    // Giữ chỗ cho một dòng mới và xếp các nhóm cột cần ghi vào hàng đợi.
    add(expenses, x.type, x.amount);
  }
  const history = history_(rows);
  for (const x of history.losses) {
    daily(x.date).losses += x.amount;
    // Giữ chỗ cho một dòng mới và xếp các nhóm cột cần ghi vào hàng đợi.
    add(losses, x.reason, x.amount);
  }
  for (const x of history.adjustments) {
    // Giá trị kho có dấu, tiền được chủ vườn hoàn bù cho giá vốn xuất trả.
    daily(x.date).stockAdjustment += x.amount + x.credit;
  }
  const summary = totals();
  const dailyRevenue = [...days.values()].sort((a, b) => a.date.localeCompare(b.date));
  for (const d of dailyRevenue) {
    d.profit = d.revenue - d.costOfGoods - d.expenses - d.losses + d.stockAdjustment;
    for (const key of Object.keys(summary)) summary[key] += d[key];
  }

  // Chuyển bảng tổng tiền theo nhóm thành danh sách cho giao diện.
  const groups = map => [...map].map(([type, amount]) => ({type, amount}));
  // Sắp xếp sản phẩm hoặc khách hàng theo doanh thu giảm dần.
  const byRevenue = (a, b) => b.revenue - a.revenue;
  const clientNames = new Map(db.rows('Khách hàng').map(({v}) => [v[0], v[1]]));
  const topCustomers = [...customers].map(([id, revenue]) =>
    ({id, name: clientNames.get(id) || id, revenue})).sort(byRevenue);
  return {summary, dailyRevenue, topProducts: [...products.values()].sort(byRevenue),
    topCustomers, expenseGroups: groups(expenses), lossGroups: groups(losses)};
}

// Sửa thông tin khách hàng hoặc chủ vườn, giữ nguyên mã và công nợ.
function updateContact(p = {}) {
  return mutate_(p, (db, tx) => {
    requireAdmin_(p.adminToken);
    const supplier = one_(p.kind, ['customer', 'supplier'], 'Loại đối tác') === 'supplier';
    const sheet = supplier ? 'Chủ vườn' : 'Khách hàng';
    const id = req_(p.id, 'Mã đối tác');
    const {r, v} = get_(db, sheet, id);
    const phone = phone_(p.phone ?? String(v[2] || ''));
    must_(!phone || !db.rows(sheet).some(x => x.r !== r && phoneKey_(x.v[2]) === phoneKey_(phone)),
      'Số điện thoại đã tồn tại.');
    const base = [req_(p.name ?? v[1], 'Tên'), phone, str_(p.address ?? v[3], 300)];
    if (!supplier) base.push(one_(p.group ?? v[4], CONFIG.groups, 'Nhóm khách'));
    const tail = [str_(p.note ?? v[supplier ? 5 : 7], 400)];
    if (!supplier) tail.unshift(str_(p.usual ?? v[6], 150));
    const column = supplier ? 6 : 7;
    tx.set(sheet, r, 2, base);
    tx.set(sheet, r, column, tail);
    tx.log('Sửa ' + sheet, id, JSON.stringify([...v.slice(1, 1 + base.length),
      ...v.slice(column - 1)]), JSON.stringify([...base, ...tail]));
    return {id};
  });
}

// Sửa thông tin nhận hàng khi đơn chờ giao hoặc vừa giao thất bại.
function updateDeliveryInfo(p = {}) {
  return mutate_(p, (db, tx) => {
    requireAdmin_(p.adminToken);
    const id = req_(p.order, 'Mã đơn');
    const order = get_(db, 'Đơn bán', id).v;
    const {r, v} = get_(db, 'Đơn cần giao', id);
    must_(order[4] === 'Giao hàng' &&
      ((order[12] === 'Chờ giao' && v[7] === 'Chờ giao') ||
       (order[12] === 'Chờ xử lý' && v[7] === 'Giao thất bại')),
      'Chỉ sửa đơn chờ giao hoặc giao thất bại.');
    const fields = {
      receiver: [2, x => req_(x, 'Người nhận')],
      phone: [3, x => phone_(x, true)],
      address: [4, x => req_(x, 'Địa chỉ giao', 300)],
      when: [5, x => dateTime_(req_(x, 'Giờ hẹn giao', 16))],
      packages: [6, x => units_(qty_(x, 'Số kiện'), 'kiện')],
      courier: [7, x => str_(x)],
      deliveryNote: [11, x => str_(x, 400)]
    };
    const before = {}, after = {};
    for (const [key, [col, validate]] of Object.entries(fields)) {
      if (p[key] === undefined) continue;
      before[key] = col === 5 ? iso_(v[4]) : v[col - 1];
      after[key] = validate(p[key]);
      tx.set('Đơn cần giao', r, col, [after[key]]);
    }
    must_(Object.keys(after).length, 'Thiếu thông tin cần sửa.');
    tx.log('Sửa thông tin giao hàng', id, JSON.stringify(before), JSON.stringify(after));
    return {id};
  });
}

// Kiểm tra chỉ đọc. So sánh công thức theo vị trí tương đối giữa các dòng.
function auditDatabase(p = {}) {
  requireAdmin_(p.adminToken);
  const db = db_(), issues = [], capacity = {};
  for (const [name, [width, cap]] of Object.entries(CONFIG.grids)) {
    if (name === 'Nhật ký thao tác' || name === 'Bán hàng') continue;
    try {
      const rows = db.rows(name);
      const used = rows.length ? rows[rows.length - 1].r - 1 : 0;
      capacity[name] = {used, remaining: cap - 1 - used};
      if (name !== 'Doanh thu' && used >= 0.85 * (cap - 1)) issues.push(name + ' sắp đầy.');
      if (!FORMULA_COLUMNS[name]) continue;
      const formulas = db.map[name].getRange(2, 1, cap - 1, width).getFormulasR1C1();
      formulas.forEach((row, i) => {
        for (const col of FORMULA_COLUMNS[name]) {
          const j = col.charCodeAt(0) - 65;
          if (!row[j] || row[j] !== formulas[0][j]) {
            issues.push(name + '!' + col + (i + 2) + ' thiếu hoặc khác công thức mẫu.');
          }
        }
      });
    } catch (e) {
      issues.push(e.message);
    }
  }
  auditRelations_(db, issues);
  try {
    if (cashBalance_(db) < 0) issues.push('Quỹ tiền mặt dự kiến đang âm.');
  } catch (e) {
    issues.push('Kiểm tra quỹ: ' + e.message);
  }
  return {ok: !issues.length, capacity, count: issues.length, issues: issues.slice(0, 100)};
}

const DELIVERY_STATES = {
  'Chờ giao': 'Chờ giao', 'Đang giao': 'Đang giao', 'Giao thất bại': 'Chờ xử lý',
  'Đã giao': 'Hoàn tất', 'Đã hủy': 'Đã hủy'
};

// Mô phỏng giá trị sau khi áp dụng các ô đang chờ ghi.
// Chỉ phục vụ kiểm tra bất biến; Google Sheets vẫn là nơi tính và lưu công thức.
function projectDb_(db, patches) {
  const names = ['Phiếu nhập','Trái cây','Hao hụt','Điều chỉnh kho','Lịch sử bán',
    'Đơn bán','Đơn cần giao','Thanh toán','Khách hàng','Chủ vườn','Chi phí'];
  const tables = new Map(names.map(n => [n, new Map(db.rows(n).map(({r,v}) => [r, v.slice()]))]));
  for (const {n, row, start, values} of patches) {
    const table = tables.get(n);
    if (!table) continue;
    if (!table.has(row)) table.set(row, Array(CONFIG.grids[n][0]).fill(''));
    const v = table.get(row);
    values.forEach((x,i) => v[start - 1 + i] = x ?? '');
  }
  const rows = n => [...tables.get(n).values()];
  const index = (n,c = 0) => new Map(rows(n).map(v => [v[c],v]));
  const receipts = index('Phiếu nhập',1), suppliers = index('Chủ vườn');
  const classified = new Map(), lost = new Map(), stockDelta = new Map();
  const saleTotal = new Map(), orderPaid = new Map(), supplierPaid = new Map(), customerDebt = new Map();
  for (const v of rows('Trái cây')) sumInto_(classified,v[1],v[7]);
  for (const v of rows('Hao hụt')) {
    if (receipts.has(v[2])) sumInto_(lost,v[2],v[3]);
    else sumInto_(stockDelta,v[2],-v[3]);
  }
  for (const v of receipts.values()) {
    v[9] = roundedCost_(v[7],v[8]);
    v[10] = classified.get(v[1]) ?? 0;
    v[11] = lost.get(v[1]) ?? 0;
    v[12] = round3_(v[7]-v[10]-v[11]);
    sumInto_(supplierPaid,v[3],v[9]);
  }
  for (const v of rows('Điều chỉnh kho')) {
    sumInto_(stockDelta,v[4],v[5]);
    if (v[3] === 'Trả chủ vườn') sumInto_(supplierPaid,receipts.get(v[9])?.[3],-v[8]);
  }
  for (const v of rows('Lịch sử bán')) {
    sumInto_(saleTotal,v[1],v[8]);
    if (v[10] !== '' && v[10] !== null) sumInto_(stockDelta,v[2],-v[10]);
  }
  for (const v of rows('Trái cây')) {
    const source = receipts.get(v[1]);
    if (source) {
      v[2]=source[2]; v[3]=source[4]; v[6]=source[5]; v[8]=source[8];
      v[10]=suppliers.get(source[3])?.[1] ?? '';
    }
    v[11] = round3_(v[7]+(stockDelta.get(v[0]) ?? 0));
  }
  for (const v of rows('Thanh toán')) {
    const [, ,type,doc,party,amount] = v;
    if (['Thu bán hàng','Thu nợ khách','Chi hoàn tiền khách'].includes(type))
      sumInto_(orderPaid,doc,type === 'Chi hoàn tiền khách' ? -amount : amount);
    if (['Chi nhập hàng','Chi trả nợ chủ vườn','Thu hoàn từ chủ vườn'].includes(type))
      sumInto_(supplierPaid,party,type === 'Thu hoàn từ chủ vườn' ? amount : -amount);
  }
  for (const v of rows('Đơn bán')) {
    v[8] = (saleTotal.get(v[0]) ?? 0) + v[7];
    v[9] = orderPaid.get(v[0]) ?? 0;
    v[10] = v[8]-v[9];
    if (v[12] === 'Hoàn tất' && v[3]) sumInto_(customerDebt,v[3],v[10]);
  }
  for (const v of rows('Khách hàng')) v[5] = customerDebt.get(v[0]) ?? 0;
  for (const v of suppliers.values()) v[4] = supplierPaid.get(v[0]) ?? 0;
  return {rows(n) {
    return tables.has(n) ? [...tables.get(n)].map(([r,v]) => ({r,v})) : db.rows(n);
  }};
}
// Mỗi nhóm tự đọc các bảng cần thiết. Một bảng hỏng không chặn nhóm độc lập.
function auditRelations_(db, issues, touched) {
  const tables = new Map();
  function table(name) {
    if (!tables.has(name)) {
      const key = keyColumn_(name);
      tables.set(name, new Map(db.rows(name).map(({v}) => [v[key], v])));
    }
    return tables.get(name);
  }
  function check(fn) {
    try { fn(); }
    catch (e) { if (!issues.includes(e.message)) issues.push(e.message); }
  }
  const needs = (...names) => !touched || names.some(n => touched.has(n));
  if (needs('Đơn bán', 'Đơn cần giao', 'Lịch sử bán', 'Thanh toán', 'Khách hàng'))
    check(() => auditSales_(table, issues));
  if (needs('Trái cây', 'Phiếu nhập', 'Hao hụt', 'Điều chỉnh kho', 'Lịch sử bán', 'Chủ vườn'))
    check(() => auditStock_(table, issues));
  if (needs('Đơn bán', 'Thanh toán', 'Chi phí', 'Điều chỉnh kho', 'Phiếu nhập', 'Khách hàng', 'Chủ vườn'))
    check(() => auditPayments_(table, issues));
}

function sumInto_(map, key, value) {
  map.set(key, (map.get(key) ?? 0) + value);
}

// Dữ liệu sai phải được báo theo dòng thay vì làm dừng cả nhóm.
function roundedCost_(q, price) {
  if (!Number.isFinite(q) || !Number.isSafeInteger(price) || price < 0) return NaN;
  const value = Math.round(q * 1000) * price;
  return Number.isSafeInteger(value) ? Math.sign(value) * Math.round(Math.abs(value) / 1000) : NaN;
}

function auditSales_(table, issues) {
  const orders = table('Đơn bán'), lines = table('Lịch sử bán'), lots = table('Trái cây');
  const totals = new Map(), returned = new Map(), credits = new Map();
  for (const [id, v] of lines) {
    const order = orders.get(v[1]), lot = lots.get(v[2]);
    if (!order || !lot) {
      issues.push('Dòng bán thiếu đơn hoặc lô ' + id);
      continue;
    }
    const q = v[5], net = v[10], isReturn = order[5] === 'Trả hàng';
    sumInto_(totals, v[1], v[8]);
    if (!Number.isFinite(q) || q <= 0 || round3_(q) !== q ||
        (v[4] !== 'kg' && !Number.isInteger(q)) || v[4] !== lot[6] || v[9] !== lot[8] ||
        ![v[6], v[7], v[9]].every(n => Number.isSafeInteger(n) && n >= 0) ||
        !Number.isSafeInteger(v[8])) issues.push('Sai số lượng, đơn vị hoặc giá dòng bán ' + id);
    if (isReturn) {
      const source = lines.get(v[11]);
      if (!source || source[1] !== order[6] || source[2] !== v[2] || source[9] !== v[9] ||
          v[8] > 0 || (net !== 0 && net !== -q)) issues.push('Sai dòng trả hàng ' + id);
      if (source) {
        const limit = returnLimit_(source[5], source[8], returned.get(v[11]) ?? 0,
          credits.get(v[11]) ?? 0, q);
        if (limit < 0 || -v[8] > limit) issues.push('Giá trị trả vượt tỷ lệ dòng bán ' + id);
      }
      sumInto_(returned, v[11], q);
      sumInto_(credits, v[11], -v[8]);
    } else {
      const expected = order[12] === 'Đã hủy' ? 0 : order[12] === 'Chờ giao' ? '' : q;
      const netValid = order[12] === 'Chờ xử lý'
        ? validQty_(net, v[4], true) && net <= q
        : expected === '' ? net === '' || net === null : net === expected;
      if (v[11] || !netValid || v[8] < 0 ||
          roundedCost_(q, v[6]) - v[7] !== v[8])
        issues.push('Sai xuất kho hoặc thành tiền dòng bán ' + id);
    }
  }
  for (const [id, q] of returned) {
    const original = lines.get(id);
    if (original && (round3_(q) > original[5] || credits.get(id) > original[8]))
      issues.push('Trả vượt dòng bán ' + id);
  }
  const deliveries = table('Đơn cần giao'), customers = table('Khách hàng');
  for (const [id, v] of orders) {
    const origin = orders.get(v[6]), delivery = deliveries.get(id);
    const shipping = v[4] === 'Giao hàng' && v[5] === 'Bán hàng';
    if (!totals.has(id) || totals.get(id) + v[7] !== v[8] ||
        !Number.isSafeInteger(v[7]) || v[7] < 0 || (!shipping && v[7] !== 0) ||
        !['Tại vựa', 'Giao hàng'].includes(v[4]) || !['Bán hàng', 'Trả hàng'].includes(v[5]) ||
        (v[3] && !customers.has(v[3])) || (!v[3] && (shipping || v[10] !== 0)) ||
        (v[3] && (shipping || (v[5] === 'Bán hàng' && v[10] > 0)) &&
          !/^0\d{9,10}$/.test(phoneKey_(customers.get(v[3])?.[2]))) ||
        Boolean(v[2]) !== (v[12] === 'Hoàn tất')) issues.push('Kiểm tra đơn ' + id);
    if (v[5] === 'Trả hàng' ? !origin || origin[5] !== 'Bán hàng' ||
        origin[12] !== 'Hoàn tất' || origin[3] !== v[3] : Boolean(v[6]))
      issues.push('Sai liên kết đơn gốc ' + id);
    if (shipping ? !delivery || !delivery[4] || !/^0\d{9,10}$/.test(phoneKey_(delivery[2])) ||
        DELIVERY_STATES[delivery[7]] !== v[12] ||
        (['Đang giao','Giao thất bại','Đã giao'].includes(delivery[7]) && !delivery[8]) :
        delivery || v[12] !== 'Hoàn tất') issues.push('Sai trạng thái giao hàng ' + id);
  }
  for (const id of deliveries.keys()) if (!orders.has(id)) issues.push('Giao hàng thiếu đơn ' + id);
}

function auditStock_(table, issues) {
  const receipts = table('Phiếu nhập'), lots = table('Trái cây'), suppliers = table('Chủ vườn');
  const groups = new Map(), classified = new Map(), waste = new Map(), changes = new Map();
  const reserved = new Map(), transfers = new Map();
  for (const [id, v] of lots) {
    const source = receipts.get(v[1]);
    if (!source || iso_(source[2]).slice(0, 10) !== iso_(v[2]).slice(0, 10) || source[5] !== v[6] || source[8] !== v[8] || source[4] !== v[3] || suppliers.get(source[3])?.[1] !== v[10] ||
        !validQty_(v[7], v[6]) || !Number.isSafeInteger(v[9]) || v[9] <= 0)
      issues.push('Lô thiếu dòng nhập hoặc sai thông tin ' + id);
    sumInto_(classified, v[1], v[7]);
  }
  for (const [id, v] of table('Hao hụt')) {
    const receipt = receipts.get(v[2]), lot = lots.get(v[2]);
    if (Boolean(receipt) === Boolean(lot) || !validQty_(v[3], v[4]) ||
        v[4] !== (receipt ? receipt[5] : lot[6]) || v[5] !== (receipt || lot)[8] ||
        v[6] !== roundedCost_(v[3], v[5]))
      issues.push('Sai nguồn hoặc giá trị hao hụt ' + id);
    if (receipt) sumInto_(waste, v[2], v[3]);
    else sumInto_(changes, v[2], -v[3]);
  }
  for (const [id, v] of receipts) {
    const group = JSON.stringify([iso_(v[2]).slice(0, 10), v[3]]);
    if (groups.has(v[0]) && group !== groups.get(v[0])) issues.push('Phiếu khác ngày hoặc chủ vườn ' + v[0]);
    groups.set(v[0], group);
    const done = round3_(classified.get(id) ?? 0), lost = round3_(waste.get(id) ?? 0);
    if (!suppliers.has(v[3]) || !validQty_(v[6], v[5], true) || !validQty_(v[7], v[5]) ||
        !Number.isSafeInteger(v[8]) || v[8] < 0 || v[9] !== roundedCost_(v[7], v[8]) ||
        !Number.isFinite(v[10]) || !Number.isFinite(v[11]) || done !== round3_(v[10]) || lost !== round3_(v[11]) ||
        round3_(v[7] - done - lost) !== v[12] || v[12] < 0) issues.push('Kiểm tra dòng nhập ' + id);
  }
  for (const [id, v] of table('Điều chỉnh kho')) {
    const lot = lots.get(v[4]), q = v[5], type = v[3];
    const transfer = type === 'Chuyển loại';
    if (!lot || lot[6] !== v[6] || !validQty_(Math.abs(q), v[6]) ||
        !['Kiểm kê thừa','Kiểm kê thiếu','Trả chủ vườn','Chuyển loại'].includes(type) ||
        (!transfer && (q > 0) !== (type === 'Kiểm kê thừa')) ||
        v[7] !== roundedCost_(q, lot[8]) ||
        !Number.isSafeInteger(v[8]) || v[8] < 0 ||
        (type === 'Trả chủ vườn' ? v[9] !== lot[1] || v[8] > -v[7] : v[8] !== 0))
      issues.push('Sai điều chỉnh kho ' + id);
    if (transfer) {
      if (!transfers.has(v[0])) transfers.set(v[0], []);
      transfers.get(v[0]).push(v);
    }
    sumInto_(changes, v[4], q);
  }
  for (const [id, rows] of transfers) {
    const [a,b] = rows;
    if (rows.length !== 2 || a[4] === b[4] || a[5] !== -b[5] ||
        lots.get(a[4])?.[1] !== lots.get(b[4])?.[1]) issues.push('Sai cặp chuyển loại ' + id);
  }
  for (const v of table('Lịch sử bán').values()) {
    if (v[10] === '' || v[10] === null) sumInto_(reserved, v[2], v[5]);
    else sumInto_(changes, v[2], -v[10]);
  }
  for (const [id, v] of lots) {
    const stock = round3_(v[7] + (changes.get(id) ?? 0));
    if (!validQty_(stock, v[6], true) || stock !== v[11] || stock < round3_(reserved.get(id) ?? 0)) issues.push('Sai tồn hoặc giữ vượt tồn ' + id);
  }
}

function auditPayments_(table, issues) {
  const orders = table('Đơn bán'), suppliers = table('Chủ vườn'), expenses = table('Chi phí');
  const receipts = table('Phiếu nhập'), invoice = new Map(), payable = new Map();
  const paid = new Map(), debts = new Map(), expensePaid = new Map(), received = new Map(), groupPaid = new Map(), saleReceipts = new Map();
  const timeline = new Map();
  // Gom sự kiện cùng giây, không giả định thứ tự giữa các sheet khi thời gian trùng.
  function supplierEvent(party, date, type, amount) {
    const time = date instanceof Date ? serial_(date) : date;
    if (!Number.isFinite(time) || !Number.isSafeInteger(amount) || amount < 0) {
      issues.push('Sai ngày hoặc giá trị sự kiện công nợ chủ vườn ' + party);
      return;
    }
    if (!timeline.has(party)) timeline.set(party, new Map());
    const events = timeline.get(party), key = Math.round(time * 86400);
    if (!events.has(key)) events.set(key, {receipt:0, direct:0, credit:0, repay:0, refund:0});
    events.get(key)[type] += amount;
  }
  for (const v of receipts.values()) {
    invoice.set(v[0], v[3]);
    sumInto_(payable, v[3], v[9]);
    sumInto_(received, v[0], v[9]);
    supplierEvent(v[3], v[2], 'receipt', v[9]);
  }
  for (const v of table('Điều chỉnh kho').values()) {
    if (v[3] !== 'Trả chủ vườn') continue;
    const party = receipts.get(v[9])?.[3];
    sumInto_(payable, party, -v[8]);
    supplierEvent(party, v[2], 'credit', v[8]);
  }
  for (const [id, v] of table('Thanh toán')) {
    const [, , type, doc, party, amount, method] = v;
    const order = orders.get(doc);
    let valid = Number.isSafeInteger(amount) && amount > 0 && CONFIG.methods.includes(method);
    switch (type) {
      case 'Thu bán hàng':
      case 'Thu nợ khách':
      case 'Chi hoàn tiền khách':
        valid = valid && order && order[3] === party &&
          (type === 'Chi hoàn tiền khách' || order[5] === 'Bán hàng') &&
          (type !== 'Thu nợ khách' || (party && order[12] === 'Hoàn tất'));
        sumInto_(paid, doc, type === 'Chi hoàn tiền khách' ? -amount : amount);
        if (type !== 'Chi hoàn tiền khách') sumInto_(saleReceipts, doc, amount);
        break;
      case 'Chi nhập hàng':
        valid = valid && invoice.get(doc) === party && suppliers.has(party);
        sumInto_(received, doc, -amount);
        sumInto_(payable, party, -amount);
        supplierEvent(party, v[1], 'direct', amount);
        break;
      case 'Chi trả nợ chủ vườn':
      case 'Thu hoàn từ chủ vườn':
        valid = valid && !doc && suppliers.has(party);
        sumInto_(payable, party, type === 'Thu hoàn từ chủ vườn' ? amount : -amount);
        supplierEvent(party, v[1], type === 'Thu hoàn từ chủ vườn' ? 'refund' : 'repay', amount);
        break;
      case 'Chi phí vận hành':
        valid = valid && !party && expenses.has(doc);
        sumInto_(expensePaid, doc, amount);
        break;
      case 'Thu bổ sung quỹ':
      case 'Chi rút quỹ':
        valid = valid && !doc && !party && Boolean(String(v[8] || '').trim());
        break;
      default: valid = false;
    }
    if (!valid) issues.push('Sai thanh toán hoặc chứng từ ' + id);
  }
  for (const [party, events] of timeline) {
    let balance = 0;
    for (const [time, e] of [...events].sort((a,b) => a[0]-b[0])) {
      const before = balance + e.receipt;
      // Chi nhập hàng đối chiếu riêng từng phiếu; công nợ thường đối chiếu theo thời điểm.
      if (e.repay > Math.max(0, before)) issues.push('Chi trả nợ vượt công nợ chủ vườn ' + party);
      if (e.refund > Math.max(0, e.credit + e.direct + e.repay - before))
        issues.push('Thu hoàn vượt dư có chủ vườn ' + party);
      balance = before - e.credit - e.direct - e.repay + e.refund;
    }
  }
  for (const [id, amount] of received) if (amount < 0) issues.push('Chi vượt phiếu nhập ' + id);
  for (const [id, v] of expenses) {
    if (!Number.isSafeInteger(v[3]) || v[3] <= 0 || (expensePaid.get(id) ?? 0) > v[3]) issues.push('Sai thanh toán chi phí ' + id);
  }
  for (const [id, v] of orders) {
    const amount = paid.get(id) ?? 0, balance = v[8] - amount;
    if (amount !== v[9] || balance !== v[10] || (v[12] === 'Đã hủy' && amount !== 0) ||
        (v[5] === 'Bán hàng' && (amount < 0 || amount > v[8] ||
          (saleReceipts.get(id) ?? 0) > v[8])) ||
        (v[5] === 'Trả hàng' && (amount > 0 || -amount > -v[8]))) issues.push('Sai thanh toán đơn ' + id);
    if (v[12] === 'Hoàn tất') {
      sumInto_(groupPaid, v[6] || id, amount);
      if (v[3]) sumInto_(debts, v[3], balance);
    }
  }
  for (const [id, amount] of groupPaid) {
    if (amount < 0) issues.push('Hoàn tiền vượt tổng đã thu nhóm đơn ' + id);
  }
  for (const [id, v] of table('Khách hàng')) {
    if ((debts.get(id) ?? 0) !== v[5]) issues.push('Sai dư nợ khách ' + id);
  }
  for (const [id, v] of suppliers) {
    if ((payable.get(id) ?? 0) !== v[4]) issues.push('Sai công nợ chủ vườn ' + id);
  }
}

// Giữ executionApi và webapp ở MYSELF. Đổi PIN cần xác thực lại.
function configureAdminPin(current, pin) {
  const email = Session.getActiveUser().getEmail();
  must_(email && email === Session.getEffectiveUser().getEmail(), 'Không có quyền.');
  must_(typeof pin === 'string' && /^\d{6,8}$/.test(pin), 'PIN cần từ 6 đến 8 chữ số.');
  const props = PropertiesService.getScriptProperties();
  const lock = LockService.getScriptLock();
  must_(lock.tryLock(5000), 'Hệ thống đang bận. Vui lòng thử lại.');
  try {
    const properties = props.getProperties();
    if (properties.ADMIN_PIN_HASH) {
      must_(current, 'Cần nhập PIN hiện tại.');
      verifyAdminPin_(current, props, properties, Date.now());
    }
    const secret = Utilities.getUuid();
    const hash = Utilities.base64EncodeWebSafe(
      Utilities.computeHmacSha256Signature('pin:' + pin, secret));
    for (const key of Object.keys(properties)) {
      if (key === 'ADMIN_SESSION' || key.startsWith('ADMIN_SESSION_')) props.deleteProperty(key);
    }
    props.setProperties({
      ADMIN_SECRET: secret, ADMIN_PIN_HASH: hash, ADMIN_FAILS: '0', ADMIN_BLOCK_UNTIL: '0'
    });
    return true;
  } finally {
    lock.releaseLock();
  }
}
