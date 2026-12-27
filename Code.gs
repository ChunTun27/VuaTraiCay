// Cấu hình hệ thống; grids = [số cột, dòng cuối].
const CONFIG = {
  tz: 'Asia/Ho_Chi_Minh',
  grids: {
    'Nhật ký thao tác': [8, 1], // Chỉ kiểm tra tiêu đề, appendCells tự nối dòng.
    'Doanh thu': [12, 733],
    'Phiếu nhập': [15, 3001], 'Trái cây': [13, 6001],
    'Đơn cần giao': [11, 3001], 'Hao hụt': [9, 3001],
    'Chủ vườn': [6, 1001], 'Khách hàng': [8, 3001],
    'Chi phí': [6, 3001], 'Thanh toán': [9, 10001],
    'Điều chỉnh kho': [11, 3001], 'Đơn bán': [14, 5001],
    'Lịch sử bán': [12, 14001],
    'Chuyến giao': [12, 5001], 'Chi tiết giao': [10, 50001]
  },
  units: ['kg'],
  methods: ['Tiền mặt','Chuyển khoản'],
  groups: ['Khách lẻ','Mối quen','Mối sỉ'],
  losses: ['Hư hỏng/thối','Dập nát','Hao cân','Loại bỏ khi phân loại','Khác'],
  expenses: ['Vận chuyển hàng nhập','Bao bì, túi đựng','Mặt bằng','Nhân công','Giao hàng','Điện nước','Khác']
};

// Tiêu đề cột chuẩn của từng sheet.
const EXPECTED_HEADERS = {
  'Chuyến giao': ['Mã chuyến','Ngày giờ tạo','Mã khách hàng','Người nhận','Điện thoại','Địa chỉ giao','Ngày giờ hẹn','Người giao','Trạng thái chuyến','Giờ bàn giao','Giờ kết thúc','Ghi chú'],
  'Chi tiết giao': ['Mã sự kiện','Mã chuyến','Mã đơn bán','Mã dòng bán','Mã lô','Sự kiện','Số kg','Ngày giờ','Mã hao hụt','Ghi chú'],
  'Nhật ký thao tác': [
    'Thời gian', 'Người thực hiện', 'Vai trò', 'Thao tác',
    'Mã chứng từ / đối tượng', 'Giá trị cũ', 'Giá trị mới', 'Chi tiết'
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

// Ánh xạ tiền tố mã với sheet dữ liệu.
const ID_SHEETS_={DH:'Đơn bán',TH:'Đơn bán',PN:'Phiếu nhập',KH:'Khách hàng',CV:'Chủ vườn',TT:'Thanh toán',HH:'Hao hụt',DC:'Điều chỉnh kho',CP:'Chi phí',CG:'Chuyến giao'};

// Dấu xác thực mẫu công thức A1 đã kiểm chứng.
const FAST_FORMULA_HASHES_=new Set(["senW3IjZmOhQWJwitun8PUt9jV9Jy3Xz1Zkx2MJFtY0=","RVBdoDQgCzzlQ13Ws8X4zKRpkQ4PQiqSjulg8BIWZrQ=","fP_9OceJoYnakFVhaZJP3mjkOUC-E9c6D_KKcBEv7LQ=","EJslxnon2mZR2yBev3fPpnufQXaUReMItCoTNXaoWIk=","O06hneTxOlLeU6oSFk3zqufeXFk-syOgAx61aHBqpn8=","vwbZIWnZp-0UIKHwZIYC7HSGthY6XqFjt2hBSV74_Vo=","ajCzbkr1nWjD8NTc3KJbFsvMn83YAY0sqyDrnLWutZ8=","rK9JwKV4LAqD3c1srpIo33Oz3EIeXvddmJbg1bZabEA=","Y5x9Oie0w_KIa8zkKfEe1REQ-Hqem-7EObs4tf9uLZI=","KqzOHyKCKxmhg1Wtl3QAiNlThHMImDQ-zrJ3vDAEYOo=","474HfDnfKD_pyqarG6W0sz4ZUB-pcLZadHpVG0CRQ84=","kKKgn91O-8q6IIziPAEo9jaw59Mecsc0FXC3iXQBXBA=","oEW5Af7CbAVL-JBao-0-tomvlCqKDn_5BImL2lozxAc=","_N32WVzxXLsm6ug2ASBasgeHWs1WSfTREtR4tqf4roU=","5WRDzBqUQKTSOQ43TZxzrnnez-kMdBrqFL5TcBHRGII=","M87R7PbaN_B3yPUcq8_-AqCKUo8MelEBgFq6nkZvHVI=","CC-epm-7zVpBpclXCpJYA8gabTD0mmV0AG3VR_oaKSY=","GJY5X-giiym07AItzGylIFA7TAOkmak493xshjNvjko=","iVMcSs3iqlqOjwR9zrS-_aBR5VwW6t9Z6Ghz2hK-3Yw=","79jGfn-TGN2Zy2fKzEX5UY13LV8fJn_wrH9qCi-k23c=","-cy6yW7mvCSUQ2F4IrMBYKl3e71c_5Ca4x-usjQJOz4=","8Rr52J4GSoj1-bt0KFJqRR1MLfxiA6zcMfkDFC4JtMo=","zhoOidoRWfud1wl3W1P_m0xrZZrd7JELlmHHntO10kw=","5emBGKVKWXsv2K7b7DRcbInKmGlqt5D4NNgecgTYOAI=","jVuSjYGAdO9fU08sZoAM3zav7k0L9QTbb06EJTBL5WI=","_n5hDp-MK8riFwBTL2vMLorH0bGpxsYZRXGdS00vPaM=","Dg0HRo6y2gi7-IhwwuUvx2IEIu6In81a8LTzp-_Zz5o=","Q5tdi8RVkytRMDGUNyO2dicu8m5dGZ6ySS13YyjD9xk=","JvbXQasZZq1mukDdgR73n5HVvZFfM0gqWXqzipSJ-_A=","eI5FqBwU3ioRvwOZrhqATVh9Hca22hJclWmTHysYjmM=","-Zn0WvuxWXTbVKVycIcHd7arBX4GyrD3F7JnNyrBlM8=","V9Zo5j_1l3sw49CDzkl9vU9p7CSjIE4wYNsQx6PJgW8=","kXQX2wMUW_7gtaLwaeQg4J5BHPQTOTqR-BBiaLQGyek=","_hH5cY3mBVyZ0BHsTiXf3ypyiiRfjZXLG1h6tXghYoQ="]);

// Các cột công thức không được ghi đè.
const FORMULA_COLUMNS = {
  'Phiếu nhập': 'JKLMN', 'Trái cây': 'CDGIKLM', 'Đơn bán': 'IJK',
  'Khách hàng': 'F', 'Chủ vườn': 'E', 'Doanh thu': 'BCDEFGHJL'
};

// Các trạng thái giao hàng hợp lệ.
const DELIVERY_STATES = {
  'Chờ giao': 'Chờ giao', 'Đang giao': 'Đang giao', 'Giao thất bại': 'Chờ xử lý',
  'Đã giao': 'Hoàn tất', 'Đã hủy': 'Đã hủy'
};

// Chỉ mục theo từng mảng dữ liệu, không cache qua giao dịch.
const ROW_INDEX_=new WeakMap();

// ========== 1. ĐỌC DỮ LIỆU ==========

// Trả giao diện Web App hoặc trang cấu hình PIN.
function doGet(e) {
  if (e?.parameter?.setup === 'pin') {
    const page = HtmlService.createHtmlOutputFromFile('Index').getContent();
    const setup = HtmlService.createHtmlOutputFromFile('Pin').getContent();
    return HtmlService.createHtmlOutput(page.replace('<body>', () => '<body>' + setup))
      .setTitle('PIN Chủ vựa')
      .addMetaTag('viewport', 'width=device-width, initial-scale=1');
  }
  const length = PropertiesService.getScriptProperties().getProperty('ADMIN_PIN_LENGTH');
  const pinLength = /^[678]$/.test(length) ? length : '0';
  const html = HtmlService.createHtmlOutputFromFile('Index').getContent();
  const page = HtmlService.createHtmlOutput(html.replace('<body>', '<body data-pin-length="' + pinLength + '">'));
  return page.setTitle('Vựa trái cây').addMetaTag('viewport','width=device-width, initial-scale=1, viewport-fit=cover');
}

// Tạo menu Vựa trái cây khi mở bảng tính.
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Vựa trái cây')
    .addItem('Kiểm tra kết nối', 'checkSetup')
    .addItem('Mở bán hàng (máy tính)', 'openSales')
    .addToUi();
}

// Mở giao diện bán hàng trong Google Sheets.
function openSales() {
  SpreadsheetApp.getUi().showModalDialog(
    HtmlService.createHtmlOutputFromFile('Index')
      .setWidth(1050)
      .setHeight(690),
    'Vựa trái cây'
  );
}

// Kiểm tra kết nối Sheets API và cấu trúc dữ liệu.
function checkSetup() {
  must_(typeof Sheets!=='undefined'&&Sheets.Spreadsheets,'Hãy bật dịch vụ Google Sheets API v4 trong Apps Script.');
  let result;
  try {
    const id=PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID')?.trim()||SpreadsheetApp.getActiveSpreadsheet()?.getId();
    must_(id,'Hãy đặt SPREADSHEET_ID trong Thuộc tính tập lệnh.');
    const names=Object.keys(CONFIG.grids),ranges=names.map(n=>"'"+n+"'!A1:"+a1Column_(CONFIG.grids[n][0])+"1");
    const meta=Sheets.Spreadsheets.get(id,{ranges,includeGridData:true,fields:'properties(title),sheets(properties(title,gridProperties(rowCount,columnCount)),data(startRow,startColumn,rowData(values(effectiveValue))))'});
    const map=new Map((meta.sheets||[]).map(sh=>[sh.properties.title,sh]));
    for(const n of names){
      const sh=map.get(n),[width,cap]=CONFIG.grids[n], expected=EXPECTED_HEADERS[n];
      must_(sh&&sh.properties.gridProperties.columnCount>=width&&sh.properties.gridProperties.rowCount>=cap,'Thiếu hoặc sai cấu trúc sheet '+n);
      const block=sh.data?.[0], cells=block?.rowData?.[0]?.values||[];
      must_(block&&!(block.startRow||0)&&!(block.startColumn||0)&&expected.length===width&&expected.every((h,i)=>cells[i]?.effectiveValue?.stringValue===h),'Sai tiêu đề '+n);
    }
    result={ok:true,sheetCount:names.length,spreadsheet:meta.properties.title};
  }catch(e){const db=db_();result={ok:true,sheetCount:Object.keys(CONFIG.grids).length,spreadsheet:db.ss.getName()};}
  console.log(JSON.stringify(result));return result;
}

// Mở bảng tính, kiểm tra cấu trúc và tạo bộ đọc dự phòng.
function db_(snapshotSheets) {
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
    // Đọc và lưu tạm dòng có mã trong truy vấn.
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

// Đọc dữ liệu giao dịch bằng Sheets API trong khóa ghi.
function transactionDb_(readNames) {
  const id = PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID')?.trim()
    || SpreadsheetApp.getActiveSpreadsheet()?.getId();
  must_(id, 'Hãy đặt SPREADSHEET_ID trong Thuộc tính tập lệnh.');
  const names = Object.keys(CONFIG.grids);
  const meta = Sheets.Spreadsheets.get(id, {fields:'properties(title,timeZone),sheets(properties(sheetId,title,gridProperties(rowCount,columnCount)))'});
  if (![CONFIG.tz, 'Asia/Saigon'].includes(meta.properties.timeZone)) return db_();
  const structures = new Map((meta.sheets || []).map(s => [s.properties.title, s.properties]));
  const map = {}, ids = {}, cache = {}, sheets = {};
  let ss;
  for (const n of names) {
    const [cols, cap] = CONFIG.grids[n], prop = structures.get(n);
    must_(prop && prop.gridProperties.columnCount >= cols && prop.gridProperties.rowCount >= cap,
      'Thiếu hoặc sai cấu trúc sheet ' + n);
    ids[n] = prop.sheetId;
    Object.defineProperty(map, n, {enumerable:true, get() { if (!ss) ss = SpreadsheetApp.openById(id); if (!sheets[n]) sheets[n] = ss.getSheetByName(n); return sheets[n]; }});
  }
  const logName = 'Nhật ký thao tác', smallLog = structures.get(logName).gridProperties.rowCount <= 20000;
  const optional = new Set(readNames ? names.filter(n=>!readNames.includes(n)) : ['Doanh thu']);
  let overflow, journalCache;
  // Kiểm tra giới hạn dữ liệu.
  function withinCap(n,cap){
    if(n!==logName&&!optional.has(n)){
      if(overflow===undefined){try{overflow=overflowMap_(id,names.filter(x=>x!==logName&&!optional.has(x)),structures);}catch(e){overflow=null;console.warn('Kiểm tra gộp lỗi, dùng getLastRow: '+e.message);}}
      if(overflow?.has(n))return !overflow.get(n);
    }
    return map[n].getLastRow()<=cap;
  }
  const rangeFor = (n, cap) => "'"+n+"'!A1:"+String.fromCharCode(64+CONFIG.grids[n][0])+cap;
  const ranges = names.map(n => rangeFor(n, !readNames && n===logName && smallLog ? structures.get(n).gridProperties.rowCount : optional.has(n) ? 1 : CONFIG.grids[n][1]));
  const result = Sheets.Spreadsheets.Values.batchGet(id, {ranges, valueRenderOption:'UNFORMATTED_VALUE', dateTimeRenderOption:'SERIAL_NUMBER',fields:'valueRanges(values)'});
  const data = {};
  names.forEach((n,i) => {
    const [cols] = CONFIG.grids[n], expected = EXPECTED_HEADERS[n];
    const values = result.valueRanges[i]?.values || [];
    must_(expected && expected.length === cols, 'Sai cấu hình cột của sheet ' + n);
    expected.forEach((h,j) => must_(values[0]?.[j] === h,
      'Sheet ' + n + ', cột ' + (j + 1) + ' cần tiêu đề “' + h + '”.'));
    data[n] = values.slice(1);
  });
  return {ss:{getId:()=>id, getName:()=>meta.properties.title}, map, ids,
  // Tra dấu xác nhận giao dịch theo mã.
  replayDetails(doc) {
    if (!smallLog || typeof doc !== 'string' || !/^[A-Za-z0-9_-]+$/.test(doc)) return null;
    const rows = data[logName];
    if (rows.length>5000) return null;
    if (rows.some(v => v[4] != null && v[4] !== '' && (typeof v[4] !== 'string' || !/^[A-Za-z0-9_-]+$/.test(v[4])))) return null;
    const key=doc.toLowerCase();
    return rows.filter(v=>typeof v[4]==='string' && v[4].toLowerCase()===key).map(v=>String(v[7]??''));
  },
  // Trả dòng nhật ký từ dữ liệu giao dịch.
  idJournalRows() {return smallLog && !readNames ? data[logName] : (journalCache || (journalCache=journalRows_({map})));},
  // Đọc gộp ô đặt chỗ và mẫu công thức.
  reserveGrid(groups) {
    const specs=Object.entries(groups).map(([n,rs])=>({n,first:rs[0],len:rs.length,w:CONFIG.grids[n][0]}));
    const ranges=specs.map(({n,first,len,w})=>"'"+n+"'!A"+first+":"+a1Column_(w)+(first+len-1));
    // Đọc thêm dòng mẫu chỉ của sheet có công thức, trong cùng lô GridData.
    for(const {n,first,w} of specs)if(FORMULA_COLUMNS[n]&&first>2)ranges.push("'"+n+"'!A2:"+a1Column_(w)+"2");
    const got=Sheets.Spreadsheets.get(id,{ranges,includeGridData:true,fields:'sheets(properties(title),data(startRow,startColumn,rowData(values(userEnteredValue,effectiveValue))))'});
    const byName=new Map((got.sheets||[]).map(s=>[s.properties.title,s.data]));
    const out={};
    for(const {n,first,len,w} of specs){
      const blocks=byName.get(n)||[];
      const block=blocks.find(b=>(b.startRow||0)===first-1&&(b.startColumn||0)===0);
      must_(block,'Thiếu vùng kiểm tra '+n);
      const rows=block.rowData||[];
      const cells=Array.from({length:len},(_,r)=>Array.from({length:w},(_,c)=>rows[r]?.values?.[c]||{}));
      out[n]={values:cells.map(row=>row.map(cell=>{
        const x=cell.effectiveValue||cell.userEnteredValue||{};
        if('stringValue' in x)return x.stringValue;
        if('numberValue' in x)return x.numberValue;
        if('boolValue' in x)return x.boolValue;
        if('errorValue' in x)return '#ERROR';
        return '';
      })),formulas:cells.map(row=>row.map(cell=>cell.userEnteredValue?.formulaValue||''))};
      if(FORMULA_COLUMNS[n]){
        const template=first===2?block:blocks.find(b=>(b.startRow||0)===1&&(b.startColumn||0)===0);
        if(template)out[n].template=Array.from({length:w},(_,j)=>template.rowData?.[0]?.values?.[j]?.userEnteredValue?.formulaValue||'');
      }
    }
    return out;
  },
  // Đọc gộp giá trị các dòng đặt chỗ.
  reserveValues(groups) {
    const specs=Object.entries(groups).map(([n,rs])=>({n,first:rs[0],len:rs.length,w:CONFIG.grids[n][0]}));
    const ranges=specs.map(({n,first,len,w})=>"'"+n+"'!A"+first+":"+String.fromCharCode(64+w)+(first+len-1));
    const got=Sheets.Spreadsheets.Values.batchGet(id,{ranges,valueRenderOption:'UNFORMATTED_VALUE'});
    const out={}; specs.forEach(({n,len,w},i)=>{
      const vs=got.valueRanges[i]?.values||[];
      out[n]=Array.from({length:len},(_,r)=>Array.from({length:w},(_,c)=>vs[r]?.[c]??''));
    }); return out;
  },
  // Đọc dòng theo sheet, kiểm tra giới hạn.
  rows(n) {
    if (cache[n]) return cache[n];
    const [cols, cap] = CONFIG.grids[n];
    // Khi lưới vượt cap, kiểm tra cả ô ngoài phạm vi (kể cả công thức trả trống).
    if (structures.get(n).gridProperties.rowCount > cap)
      must_(withinCap(n,cap), 'Dữ liệu vượt phạm vi cấu hình của ' + n);
    // Báo cáo và bảng bán hàng chỉ đọc khi nghiệp vụ thật sự cần.
    if (optional.has(n)) {
      const values=Sheets.Spreadsheets.Values.batchGet(id,{ranges:[rangeFor(n,cap)],valueRenderOption:'UNFORMATTED_VALUE',dateTimeRenderOption:'SERIAL_NUMBER'}).valueRanges[0]?.values||[];
      EXPECTED_HEADERS[n].forEach((h,j)=>must_(values[0]?.[j]===h,'Tiêu đề đã thay đổi '+n));
      data[n]=values.slice(1);
    }
    const rows = data[n];
    for (const row of rows) while (row.length < cols) row.push('');
    return cache[n] = parseRows_(n, rows);
  }};
}

// Đọc gộp các sheet cần cho giao diện.
function snapshotDb_(id, names) {
  const ranges = names.map(n => "'" + n + "'!A:" + String.fromCharCode(64 + CONFIG.grids[n][0]));
  const result = Sheets.Spreadsheets.Values.batchGet(id, {
    ranges, valueRenderOption: 'UNFORMATTED_VALUE', dateTimeRenderOption: 'SERIAL_NUMBER', fields:'valueRanges(values)'
  });
  must_(Array.isArray(result.valueRanges)&&result.valueRanges.length===names.length,'Thiếu dữ liệu snapshot.');
  const cache = {}, index=Object.fromEntries(names.map((n,i)=>[n,i]));
  return {rows(n) {
    if (cache[n]) return cache[n];
    const values = result.valueRanges[index[n]]?.values;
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

// Đổi chỉ số cột thành ký hiệu A1.
function a1Column_(i) {
  let s=''; for(;i>0;i=Math.floor((i-1)/26)) s=String.fromCharCode(65+(i-1)%26)+s;
  return s;
}

// Kiểm tra dữ liệu vượt giới hạn cấu hình.
function overflowMap_(id,names,structures) {
  const specs=names.filter(n=>structures.get(n).gridProperties.rowCount>CONFIG.grids[n][1]).map(n=>{
    const g=structures.get(n).gridProperties,cap=CONFIG.grids[n][1];
    return {n,range:"'"+n.replace(/'/g,"''")+"'!A"+(cap+1)+":"+a1Column_(g.columnCount)+g.rowCount};
  });
  if(!specs.length)return new Map();
  const result=Sheets.Spreadsheets.Values.batchGet(id,{ranges:specs.map(x=>x.range),valueRenderOption:'FORMULA',fields:'valueRanges(values)'});
  must_(Array.isArray(result.valueRanges)&&result.valueRanges.length===specs.length,'Thiếu phản hồi kiểm tra vùng ngoài giới hạn.');
  return new Map(specs.map((s,i)=>[s.n,(result.valueRanges[i].values||[]).some(row=>row.some(v=>v!==''&&v!==null&&v!==undefined))]));
}

// Chuẩn hóa dòng, kiểm tra mã duy nhất và lập chỉ mục khóa chính.
function parseRows_(n, values) {
  for(let i=0;i<values.length;i++){
    const v=values[i];
    if(v[0]===''||v[0]===null) must_(v.every(x=>x===''||x===null),n+' dòng '+(i+2)+' thiếu mã.');
  }
  const parsed=[], index=new Map(), key=keyColumn_(n);
  for(let i=0;i<values.length;i++){
    const v=values[i];
    if(v[0]===''||v[0]===null)continue;
    const id=key_(v[key]), r=i+2;
    must_(id&&!index.has(id),n+' dòng '+r+' thiếu hoặc trùng mã.');
    const row={r,v};index.set(id,row);parsed.push(row);
  }
  ROW_INDEX_.set(parsed,index);
  return parsed;
}

// Đọc nhật ký thao tác để tra mã và token.
function journalRows_(db){
  if(db.idJournalRows) return db.idJournalRows();
  const sh=db.map['Nhật ký thao tác'], last=sh.getLastRow();
  return last>1?sh.getRange(2,1,last-1,8).getValues():[];
}

// Xác định cột khóa chính của từng sheet.
function keyColumn_(name) {
  return ['Phiếu nhập', 'Điều chỉnh kho'].includes(name) ? 1 : 0;
}

// Tra khóa chính qua Map; tìm tuần tự khi dùng cột khác.
function find_(db, n, id, c = 0) {
  const rows=db.rows(n);
  if(!rows.length)return undefined;
  const target=key_(id);
  const index=c===keyColumn_(n)?ROW_INDEX_.get(rows):null;
  return index?index.get(target):rows.find(x=>key_(x.v[c])===target);
}

// Lấy dòng theo mã, báo lỗi nếu không tồn tại.
function get_(db, n, id, c = 0) {
  const r = find_(db, n, id, c);
  must_(r, 'Không tìm thấy ' + n + ': ' + id);
  must_(r.v[c] === id, 'Mã không khớp chính xác: ' + id);
  return r;
}

// Đọc dữ liệu giao diện theo quyền và màn hình.
function getSnapshot(p = {}) {
  const admin = isAdmin_(typeof p === 'string' ? p : p?.adminToken);
  const names = ['Trái cây', 'Khách hàng', 'Đơn bán', 'Đơn cần giao', 'Lịch sử bán','Chuyến giao','Chi tiết giao'];
  if (admin) {
    names.push('Chủ vườn', 'Phiếu nhập');
    if (p.includeCash || ['reports', 'finance'].includes(p.page)) names.push('Doanh thu', 'Thanh toán');
    if (['reports', 'finance'].includes(p.page)) names.push('Chi phí');
    if (p.page === 'reports') names.push('Hao hụt', 'Điều chỉnh kho');
  }
  return snapshotFromDb_(p,db_(names),admin);
}

// Tạo bộ đọc quản trị và lọc theo khoảng ngày.
function adminQuery_(p, sharedDb, names) {
  requireAdmin_(p.adminToken);
  if (p.from) day_(p.from, true);
  if (p.to) day_(p.to, true);
  must_(!p.from || !p.to || p.from <= p.to, 'Khoảng ngày không hợp lệ.');
  const db = sharedDb || transactionDb_(names);
  // Lọc dòng theo khoảng ngày bao gồm hai đầu.
  function rows(name, column = 1) {
    return db.rows(name).filter(({v}) => {
      const date = iso_(v[column]).slice(0, 10);
      return (!p.from || date >= p.from) && (!p.to || date <= p.to);
    });
  }
  return {db, rows};
}

// Đọc giao dịch thu chi theo bộ lọc.
function getTransactions(p = {}) {
  return transactions_(p, adminQuery_(p, null, ['Thanh toán']));
}

// Đọc danh sách và tổng chi phí.
function getExpenses(p = {}) {
  return expenseData_(p, adminQuery_(p, null, ['Chi phí','Thanh toán']));
}

// Đọc lịch sử hao hụt và điều chỉnh kho.
function getInventoryHistory(p = {}) {
  return history_(adminQuery_(p, null, ['Hao hụt','Điều chỉnh kho']).rows, p.lot);
}

// Đọc công nợ từ ba sheet cần thiết, tính theo nhóm đơn.
function getDebtReport(p = {}) {
  requireAdmin_(p.adminToken);
  const db=db_(['Đơn bán','Khách hàng','Chủ vườn']), today=dateText_(new Date());
  const all=db.rows('Đơn bán'), groupBalance={};
  for(const {v} of all)if(v[12]==='Hoàn tất'){
    const k=v[6]||v[0];groupBalance[k]=(groupBalance[k]||0)+numeric_(v[10]);
  }
  const s={today,
    customers:db.rows('Khách hàng').map(({v})=>({id:v[0],name:v[1],phone:String(v[2]||''),address:v[3]||'',group:v[4],debt:numeric_(v[5]),note:v[7]||'',usual:v[6]||''})),
    suppliers:db.rows('Chủ vườn').map(({v})=>({id:v[0],name:v[1],phone:String(v[2]||''),address:v[3]||'',note:v[5]||'',debt:numeric_(v[4])})),
    orders:all.slice().reverse().filter(({v})=>v[5]==='Bán hàng'&&v[12]==='Hoàn tất'&&v[3]).map(({v})=>({id:v[0],customer:v[3],completed:iso_(v[2]),type:v[5],status:v[12],groupBalance:groupBalance[v[6]||v[0]]||0,dueDate:iso_(v[11]).slice(0,10)}))
  };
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

// Đọc số liệu tổng quan và việc cần xử lý.
function getDashboard(p = {}) {
  requireAdmin_(p.adminToken);
  const s=snapshotFromDb_({},db_(['Trái cây','Khách hàng','Đơn bán','Đơn cần giao','Lịch sử bán','Chủ vườn','Phiếu nhập','Chuyến giao','Chi tiết giao']),true);
  const thresholds = {kg: 10, ...p.thresholds};
  const lowStockItems = s.products.filter(x => x.available > 0 &&
    x.available < num_(thresholds[x.unit] ?? 0, 'Ngưỡng tồn kho'));
  const count = status => s.orders.filter(o => o.mode === 'Giao hàng' && o.status === status).length;
  return {today: s.today, salesToday: s.stats.sales, ordersToday: s.stats.count,
    ...debtTotals_(s), pendingDeliveries: count('Chờ giao'), delivering: count('Đang giao'),
    failedDeliveries: count('Chờ xử lý'),
    pendingClassification: s.receipts.filter(x => x.pending > 0).length,
    lowStock: lowStockItems.length, lowStockItems, recentOrders: s.orders.slice(0, 5)};
}

// Đọc báo cáo doanh thu, giá vốn và chi phí.
function getReports(p = {}) {
  return reportData_(p, adminQuery_(p, null, ['Đơn bán','Trái cây','Lịch sử bán','Chi phí','Hao hụt','Điều chỉnh kho','Khách hàng']));
}

// Đọc và kiểm tra tính nhất quán của toàn bộ dữ liệu.
function auditDatabase(p = {}) {
  requireAdmin_(p.adminToken);
  let db;
  try {db=transactionDb_(Object.keys(CONFIG.grids).filter(n=>n!=='Nhật ký thao tác'));} catch(e){db=db_();}
  const issues=[], capacity={};
  for (const [name, [width, cap]] of Object.entries(CONFIG.grids)) {
    if (name === 'Nhật ký thao tác') continue;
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

// ========== 2. XỬ LÝ DỮ LIỆU ==========

// Báo lỗi khi điều kiện không thỏa mãn.
function must_(cond, msg) {
  if (!cond) throw new Error(msg);
}

// Chuẩn hóa chuỗi và giới hạn độ dài.
function str_(x, max = 150) {
  const s = String(x ?? '').trim();
  must_(s.length <= max, 'Nội dung quá dài.');
  return s;
}

// Kiểm tra trường bắt buộc không trống.
function req_(x, label, max = 150) {
  const s = str_(x, max);
  must_(s, label + ' không được trống.');
  return s;
}

// Chuyển sang số và kiểm tra khoảng hợp lệ.
function num_(x, label, min = 0, max = 1e12) {
  must_(typeof x === 'number' || (typeof x === 'string' && x.trim() !== ''), label + ' không hợp lệ.');
  const n = Number(x);
  must_(Number.isFinite(n) && n >= min && n <= max,
    label + ' không hợp lệ.');
  return n;
}

// Kiểm tra ô số hữu hạn, không thay lỗi bằng 0.
function numeric_(v) {
  must_(Number.isFinite(v),
    'Ô số bắt buộc bị trống hoặc không hợp lệ. Hãy kiểm tra dữ liệu và công thức Google Sheets.');
  return v;
}

// Kiểm tra số tiền nguyên đồng không âm.
function money_(x, label = 'Số tiền') {
  const n = num_(x, label);
  must_(Number.isSafeInteger(n), label + ' phải là số nguyên đồng.');
  return n;
}

// Kiểm tra số lượng tối đa ba chữ số thập phân.
function qty_(x, label = 'Số lượng', allowZero = false) {
  const n = num_(x, label, allowZero ? 0 : 0.001, 1e7);
  must_(Math.abs(n * 1000 - Math.round(n * 1000)) < 1e-5,
    label + ' tối đa 3 chữ số thập phân.');
  return n;
}

// Kiểm tra hàng chỉ sử dụng đơn vị kg.
function units_(q, unit) {
  must_(unit === 'kg', 'Chỉ sử dụng đơn vị kg.');
  return q;
}

// Chuẩn hóa khóa so sánh số điện thoại.
function phoneKey_(phone) {
  return String(phone || '').trim().replace(/[.()\s-]/g, '').replace(/^\+84/, '0');
}

// Kiểm tra định dạng số điện thoại.
function phone_(x, required = false) {
  must_(x == null || typeof x === 'string', 'Số điện thoại phải là chuỗi.');
  const raw = str_(x, 30), phone = phoneKey_(raw);
  must_((!required && !raw) || /^0\d{9,10}$/.test(phone), 'Số điện thoại không hợp lệ.');
  return phone;
}

// Chuẩn hóa và kiểm tra mã định danh.
function id_(x, label) {
  must_(typeof x === 'string' && /^[A-Za-z0-9_-]+$/.test(x) && x.length <= 100,
    label + ' không hợp lệ.');
  return x;
}

// Kiểm tra số lượng theo đơn vị mà không ném lỗi.
function validQty_(q, unit, allowZero = false) {
  return unit === 'kg' && Number.isFinite(q) &&
    (allowZero ? q >= 0 : q > 0) && q <= 1e7 && round3_(q) === q;
}

// Tính giá vốn, làm tròn theo quy tắc Sheets.
function lineCost_(q, cost) {
  const value = roundedCost_(numeric_(q), numeric_(cost));
  must_(Number.isSafeInteger(value), 'Giá trị dòng vượt độ chính xác cho phép.');
  return value;
}

// Làm tròn số đến ba chữ số thập phân.
function round3_(x) {
  return Math.round(x * 1000) / 1000;
}

// Kiểm tra giá trị thuộc danh sách cho phép.
function one_(x, options, label) {
  must_(options.includes(x), label + ' không hợp lệ.');
  return x;
}

// Kiểm tra phương thức thanh toán.
function method_(x) {
  return one_(x, CONFIG.methods, 'Phương thức thanh toán');
}

// Chuẩn hóa khóa dùng để so sánh mã.
function key_(id) {
  return String(id ?? '').trim().toLowerCase();
}

// Tạo mã cũ từ token để tương thích và chống trùng.
function code_(p, t, idx) {
  must_(typeof t === 'string' && /^[A-Za-z0-9_-]{12,70}$/.test(String(t || '')),
    'Mã yêu cầu không hợp lệ. Vui lòng tải lại.');
  return p + '-' + t + (idx === undefined ? '' : '-' + idx);
}

// Cấp mã tuần tự và nhận diện mã theo token trong khóa ghi.
function sequentialIds_(db){
  let journal, journalMax, primary='', tokenMarker='', maxima={}, lots={}, usedLots={};
  const log=()=>journal||(journal=journalRows_(db));
  // Quét nhật ký một lần để tìm số lớn nhất của mọi tiền tố.
  function logMax(){
    if(journalMax)return journalMax;
    journalMax={};
    const see=id=>{const m=/^([A-Z]+)(\d{4,})$/.exec(String(id));if(m)journalMax[m[1]]=Math.max(journalMax[m[1]]||0,Number(m[2]));};
    for(const v of log()){see(v[4]);const hits=String(v[7]||'').match(/\[seq:v2:[A-Z]+[0-9]+\]/g)||[];for(const x of hits)see(x.slice(8,-1));}
    return journalMax;
  }
  // Cấp số tiếp theo theo tiền tố.
  function serial(prefix){
    if(maxima[prefix]===undefined){
      let m=logMax()[prefix]||0;const re=new RegExp('^'+prefix+'(\\d{4,})$');
      const see=id=>{const x=re.exec(String(id));if(x)m=Math.max(m,Number(x[1]));};
      if(ID_SHEETS_[prefix])db.rows(ID_SHEETS_[prefix]).forEach(({v})=>see(v[0]));
      maxima[prefix]=m;
    }
    const n=++maxima[prefix];must_(Number.isSafeInteger(n),'Hết mã '+prefix);return prefix+String(n).padStart(4,'0');
  }
  // Tìm mã từ token hoặc cấp mã mới.
  function named(prefix,t){
    const legacy=code_(prefix,t);
    const marker='[id-token:v2:'+prefix+':'+t+']';
    const tokenKey=t.toLowerCase(), markerKey=marker.toLowerCase(), prefixKey=prefix.toLowerCase(), legacyKey=key_(legacy);
    must_(!primary,'Mỗi giao dịch chỉ có một mã chính.');primary=prefix;tokenMarker=marker+(prefix==='DH'?' [order-token:v1:'+t+']':'');
    const ids=new Set();
    for(const v of log()){
      const d=String(v[7]||'').toLowerCase();
      for(const m of d.matchAll(/\[id-token:v2:([a-z]+):([a-z0-9_-]{12,70})\]/g))if(m[2]===tokenKey)must_(m[1]===prefixKey,'Mã yêu cầu đã dùng cho nghiệp vụ khác.');
      if(d.includes(markerKey)||key_(v[4])===legacyKey||(prefix==='DH'&&v[3]==='Tạo đơn bán'&&d.includes('[order-token:v1:'+tokenKey+']')))ids.add(String(v[4]));
    }
    if(ID_SHEETS_[prefix]&&find_(db,ID_SHEETS_[prefix],legacy))ids.add(legacy);
    if(prefix==='DH'){
      const stem=key_(code_('DB',t)+'-');
      for(const {v} of db.rows('Lịch sử bán')){const k=key_(v[0]);if(k.startsWith(stem)&&/^[1-9]\d*$/.test(k.slice(stem.length)))ids.add(String(v[1]));}
    }
    if(prefix==='PL'&&(find_(db,'Trái cây',legacy+'-1')||find_(db,'Hao hụt',legacy+'-HH')))ids.add(legacy);
    must_(ids.size<=1,'Mã yêu cầu có nhiều chứng từ, cần đối chiếu.');
    return ids.size?[...ids][0]:serial(prefix);
  }
  // Tạo mã lô theo dòng phiếu nhập.
  function lot(line){
    if(lots[line]===undefined){
      let max=0;const head=line+'-L';
      const see=id=>{id=String(id);if(id.startsWith(head)&&/^\d+$/.test(id.slice(head.length)))max=Math.max(max,Number(id.slice(head.length)));};
      db.rows('Trái cây').forEach(({v})=>see(v[0]));
      log().forEach(v=>(String(v[7]||'').match(/\[lot:v2:[^\]]+\]/g)||[]).forEach(x=>see(x.slice(8,-1))));
      lots[line]=max;
    }
    const n=++lots[line];must_(Number.isSafeInteger(n),'Hết mã lô');const id=line+'-L'+String(n).padStart(2,'0');usedLots[id]=true;return id;
  }
  // Tạo dấu nhật ký mã đã cấp.
  function detail(){return (tokenMarker?' '+tokenMarker:'')+Object.entries(maxima).map(([p,n])=>' [seq:v2:'+p+String(n).padStart(4,'0')+']').join('')+Object.keys(usedLots).map(id=>' [lot:v2:'+id+']').join('');}
  return {serial,named,lot,detail};
}

// Ánh xạ mã cũ sang mã mới từ nhật ký chuyển đổi.
function idAliases_(db){
  const aliases=new Map(), prefix='Bảng ánh xạ ID (cũ → mới): ';
  for(const v of journalRows_(db)){
    if(v[3]!=='Chuẩn hóa mã ID'||v[4]!=='MIG-ID-20261225')continue;
    const detail=String(v[7]||'');must_(detail.startsWith(prefix),'Sai nhật ký ánh xạ ID');
    const json=detail.slice(prefix.length).split(/ \[(?:seq|lot):v2:/)[0];
    const pairs=JSON.parse(json);must_(Array.isArray(pairs),'Sai ánh xạ ID');
    for(const [a,b] of pairs){must_(!aliases.has(a)||aliases.get(a)===b,'Mã cũ có nhiều mã mới');aliases.set(a,b);}
  }
  return id=>{const visited=new Set();while(aliases.has(id)){must_(!visited.has(id),'Vòng lặp ánh xạ ID');visited.add(id);id=aliases.get(id);}return id;};
}

// Tạo mã dòng từ mã chứng từ và số thứ tự.
function childId_(id,i){return id+'-'+String(i).padStart(2,'0');}

// Tạo dấu vân tay yêu cầu để chống ghi lặp.
function requestHash_(p) {
  // Giữ thứ tự dòng hàng, bỏ qua thứ tự trường và phiên đăng nhập.
  // Sắp xếp trường để tạo chuỗi ổn định.
  function stable(value) {
    if (Array.isArray(value)) return value.map(stable);
    if (!value || typeof value !== 'object') return value;
    return {fields: Object.keys(value).sort().map(k => [k, stable(value[k])])};
  }
  const {adminToken, ...payload} = p;
  return Utilities.base64EncodeWebSafe(Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256, JSON.stringify(stable(payload)), Utilities.Charset.UTF_8));
}

// Định dạng ngày theo múi giờ cửa hàng.
function dateText_(d) {
  return Utilities.formatDate(d, CONFIG.tz, 'yyyy-MM-dd');
}

// Chuyển thời điểm về số ngày của Google Sheets.
function serial_(d) {
  const p = Utilities.formatDate(d, CONFIG.tz, 'yyyy-MM-dd HH:mm:ss')
    .match(/\d+/g).map(Number);
  return Date.UTC(p[0], p[1]-1, p[2], p[3], p[4], p[5])
    / 86400000 + 25569;
}

// Kiểm tra ngày và chuyển sang số ngày Sheets.
function day_(v, allowFuture = false) {
  must_(typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v), 'Ngày không hợp lệ.');
  const [y, m, d] = v.split('-').map(Number);
  const utc = new Date(Date.UTC(y, m-1, d));
  must_(utc.toISOString().slice(0, 10) === v, 'Ngày không hợp lệ.');
  must_(allowFuture || v <= dateText_(new Date()),
    'Không được nhập ngày tương lai.');
  return utc.getTime() / 86400000 + 25569;
}

// Kiểm tra ngày giờ hẹn giao và chuyển đổi.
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

// Chuẩn hóa ngày giờ để gửi về giao diện.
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

// Tính tồn khả dụng sau khi trừ hàng giữ cho đơn giao.

// Sổ sự kiện giao hàng theo gram, duy trì một mã DH.
function tripMilli_(q,zero=false){must_(validQty_(q,'kg',zero),'SL giao không hợp lệ');return Math.round(q*1000);}
function tripFacts_(db){const f={sales:new Map(db.rows('Lịch sử bán').map(x=>[x.v[0],x])),orders:new Map(db.rows('Đơn bán').map(x=>[x.v[0],x])),trips:new Map(),lines:new Map(),byOrder:new Map(),losses:new Map()};for(const x of db.rows('Chuyến giao')){must_(!f.trips.has(x.v[0]),'Trùng chuyến giao');f.trips.set(x.v[0],{r:x.r,v:x.v.slice(),details:new Map()});}const ids=new Set();for(const {v} of db.rows('Chi tiết giao')){must_(!ids.has(v[0]),'Trùng sự kiện giao');ids.add(v[0]);tripEventApply_(f,v);}return f;}
function tripEventApply_(f,v){const [eid,trip,order,line,lot,type,kg,at,ref]=v,x=f.sales.get(line),o=f.orders.get(order),q=tripMilli_(kg);
  must_(eid&&at&&x&&o&&o.v[4]==='Giao hàng'&&o.v[5]==='Bán hàng'&&x.v[1]===order&&x.v[2]===lot&&x.v[4]==='kg','Sai liên kết sự kiện giao '+eid);
  let l=f.lines.get(line);if(type==='INIT'){must_(!l&&!trip&&!ref&&q===tripMilli_(x.v[5]),'Sai giữ hàng ban đầu '+eid);l={line,order,lot,Q:q,R:q,P:0,O:0,D:0,loss:0,details:[]};f.lines.set(line,l);if(!f.byOrder.has(order))f.byOrder.set(order,[]);f.byOrder.get(order).push(l);return l;}
  must_(l,'Thiếu giữ hàng ban đầu '+eid);if(type==='REHOLD'){must_(!trip&&!ref&&q<=l.Q-l.D-l.O-l.R,'Giữ bù vượt nhu cầu '+eid);l.R+=q;}else if(type==='RELEASE'){must_(!trip&&!ref&&q<=l.R-l.P,'Bỏ giữ vượt lượng chưa xếp '+eid);l.R-=q;}else{const t=f.trips.get(trip);must_(t,'Thiếu chuyến giao '+trip);let a=t.details.get(line);
    if(type==='PLAN'){must_(!a&&!ref&&q<=l.R-l.P,'SL xếp chuyến vượt giữ hàng hoặc trùng dòng '+eid);a={trip,line,order,lot,plan:q,pending:q,handed:0,delivered:0,returned:0,damaged:0,missing:0,outside:0};t.details.set(line,a);l.details.push(a);l.P+=q;}
    else{must_(a,'Dòng chưa được xếp chuyến '+eid);if(type==='ABORT'){must_(!ref&&a.handed===0&&q===a.pending,'Chỉ hủy toàn bộ phần chưa bàn giao');a.pending-=q;l.P-=q;}else if(type==='HANDOFF'){must_(!ref&&a.handed===0&&q===a.pending&&q<=l.R,'SL bàn giao không hợp lệ');a.pending=0;a.handed+=q;a.outside+=q;l.P-=q;l.R-=q;l.O+=q;}else{must_(['DELIVER','RETURN','DAMAGE','LOSS'].includes(type)&&q<=a.outside,'SL kết quả vượt hàng ngoài kho '+eid);
      if(type==='DELIVER'||type==='RETURN')must_(!ref,'Sai tham chiếu sự kiện');else must_(ref&&!f.losses.has(ref),'Thiếu hoặc trùng mã hao hụt '+eid);a.outside-=q;l.O-=q;if(type==='DELIVER'){a.delivered+=q;l.D+=q;}else if(type==='RETURN')a.returned+=q;else{f.losses.set(ref,{lot,quantity:q/1000,cost:x.v[9]});if(type==='DAMAGE')a.damaged+=q;else a.missing+=q;l.loss+=q;}}}}
  must_(l.R>=l.P&&l.P>=0&&l.O>=0&&l.D>=0&&l.R+l.O+l.D<=l.Q,'Sai tổng giữ/giao '+line);return l;}
function tripOrderStatus_(f,id){const ls=f.byOrder.get(id)||[];must_(ls.length,'Đơn chưa có chi tiết giao');if(ls.every(l=>l.D===l.Q&&l.O===0&&l.R===0))return 'Hoàn tất';if(ls.some(l=>l.details.some(a=>a.outside>0&&f.trips.get(a.trip).v[8]==='Đang giao')))return 'Đang giao';if(ls.some(l=>l.O>0||l.Q-l.D-l.O-l.R>0))return 'Chờ xử lý';return 'Chờ giao';}
function tripState_(t){const rows=[...t.details.values()];return {pending:rows.reduce((n,a)=>n+a.pending,0),outside:rows.reduce((n,a)=>n+a.outside,0),handed:rows.reduce((n,a)=>n+a.handed,0),delivered:rows.reduce((n,a)=>n+a.delivered,0)};}
function tripReserved_(db,f=tripFacts_(db)){const reserved=new Map();for(const {v} of db.rows('Lịch sử bán')){const l=f.lines.get(v[0]);const q=l?l.R/1000:v[10]===''||v[10]===null?numeric_(v[5]):0;if(q)sumInto_(reserved,String(v[2]),q);}return reserved;}
function tripSnapshot_(f,visibleIds,admin){const out=[];for(const [id,t] of f.trips){const v=t.v;if(!admin&&['Hoàn tất','Đã hủy'].includes(v[8]))continue;const details=[...t.details.values()].filter(a=>!visibleIds||visibleIds.has(a.order)).map(a=>({trip:id,line:a.line,order:a.order,lot:a.lot,name:f.sales.get(a.line).v[3],quantity:a.plan/1000,pending:a.pending/1000,handed:a.handed/1000,delivered:a.delivered/1000,returned:a.returned/1000,damaged:a.damaged/1000,missing:a.missing/1000,outside:a.outside/1000}));if(details.length)out.push({id,created:iso_(v[1]),customer:v[2],receiver:v[3],phone:String(v[4]||''),address:v[5],when:iso_(v[6]),courier:v[7],status:v[8],handoff:iso_(v[9]),closed:iso_(v[10]),note:v[11]||'',lines:details});}return out.reverse();}
function auditTripLedger_(db,f,issues){const ds=new Map(db.rows('Đơn cần giao').map(({v})=>[v[0],v])),hh=new Map(db.rows('Hao hụt').map(({v})=>[v[0],v]));for(const [id,t] of f.trips){const state=tripState_(t),v=t.v,s=v[8];if(!t.details.size||!v[1]||!v[2]||!v[3]||!v[4]||!v[5]||!v[6]||!['Chờ giao','Đang giao','Giao thất bại','Hoàn tất','Đã hủy'].includes(s)||(s==='Chờ giao'?state.pending<=0||state.handed!==0:s==='Đã hủy'?state.pending!==0||state.handed!==0:s==='Hoàn tất'?state.pending!==0||state.outside!==0||!state.handed||!v[10]:state.pending!==0||state.outside<=0||!v[9]||!v[7]))issues.push('Sai trạng thái chuyến '+id);for(const a of t.details.values()){const o=f.orders.get(a.order)?.v;if(!o||o[3]!==v[2])issues.push('Chuyến sai khách hàng '+id);}}
  for(const [id,ls] of f.byOrder){const o=f.orders.get(id)?.v,d=ds.get(id);if(!o||!d||[...f.sales.values()].filter(x=>x.v[1]===id).length!==ls.length)issues.push('Đơn thiếu chi tiết giao '+id);else if(o[12]==='Đã hủy'?ls.some(l=>l.D||l.O||l.R||l.P):o[12]!==tripOrderStatus_(f,id))issues.push('Sai trạng thái tổng hợp '+id);}
  for(const [id,x] of f.losses){const h=hh.get(id);if(!h||h[2]!==x.lot||h[3]!==x.quantity||h[5]!==x.cost)issues.push('Hao hụt chuyến không khớp '+id);}
  for(const {v} of db.rows('Thanh toán'))if(/^CG\d{4,}$/.test(String(v[7]||''))){const t=f.trips.get(v[7]);if(!t||v[2]!=='Thu bán hàng'||![...t.details.values()].some(a=>a.order===v[3]))issues.push('Thu tiền sai chuyến '+v[0]);}}

function productRows_(db, reserved) {
  if (!reserved) reserved=tripReserved_(db);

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

// Kiểm tra lô đủ điều kiện bán.
function validProduct_(p) {
  return p && p.unit === 'kg' && ['Hàng mới', 'Hàng hôm qua', 'Hàng tồn nhiều ngày']
    .includes(p.status) && p.price > 0;
}

// Ghép tên trái cây, loại/cỡ và mẫu để hiển thị.
function display_(p) {
  return [p.name, p.size, p.color].map(x => String(x ?? '').trim()).filter(Boolean).join(' ');
}

// Gom đơn gốc và phiếu trả để tính công nợ ròng.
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

// Tính số dư tiền mặt dự kiến từ sổ thanh toán.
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

// Tính giới hạn giá trị hàng được trả.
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

// So sánh thời điểm để sắp xếp mới nhất trước.
function newest_(a, b) {
  return b.date.localeCompare(a.date);
}

// Tổng hợp dữ liệu và ẩn thông tin ngoài quyền truy cập.
function snapshotFromDb_(p,db,admin) {
  const today=dateText_(new Date());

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

  // Nhân viên thấy đơn giao đang xử lý và đơn tại vựa trong ngày còn được chuyển giao.
  const hasReturn=new Set(all.filter(({v})=>v[6]).map(({v})=>v[6]));
  const canConvert=v=>v[4]==='Tại vựa'&&v[5]==='Bán hàng'&&v[12]==='Hoàn tất'&&iso_(v[2]).slice(0,10)===today&&!hasReturn.has(v[0])&&!deliveries[v[0]];
  const visibleOrders = admin ? all : all.filter(({v}) => canConvert(v)||(v[4] === 'Giao hàng' && ['Chờ giao','Đang giao','Chờ xử lý'].includes(v[12]) && deliveries[v[0]]?.length));
  const visibleIds = admin ? null : new Set(visibleOrders.map(({v}) => String(v[0])));
  const facts=tripFacts_(db),lines={},reserved=tripReserved_(db,facts);
  db.rows('Lịch sử bán').forEach(({v}) => {
    const f=facts.lines.get(v[0]);
    if (visibleIds && !visibleIds.has(String(v[1]))) return;
    if (!lines[v[1]]) lines[v[1]] = [];
    lines[v[1]].push({
      id: v[0], lot: v[2], name: v[3], unit: v[4],
      quantity: numeric_(v[5]), price: numeric_(v[6]),
      total: numeric_(v[8]), net: v[10], original: v[11] || '', ...(f?{managed:true,delivered:f.D/1000,outside:f.O/1000,held:f.R/1000,planned:f.P/1000,canPlan:(f.Q-f.D-f.O-f.P)/1000,shortage:(f.Q-f.D-f.O-f.R)/1000}:{})
    });
  });

  const products=productRows_(db,reserved);
  const orders = visibleOrders.slice().reverse().map(({v}) => {
    const d = deliveries[v[0]] || [];
    return {
      id: v[0], created: iso_(v[1]), completed: iso_(v[2]),
      customer: v[3], mode: v[4], type: v[5], original: v[6] || '',
      total: numeric_(v[8]), paid: numeric_(v[9]), balance: numeric_(v[10]),
      managed:facts.byOrder.has(v[0]),canConvert:canConvert(v), shippingFee: numeric_(v[7]), ...(admin ? {dueDate: iso_(v[11]).slice(0, 10)} : {}),
      groupBalance: groupBalance[v[6] || v[0]] || 0,
      status: v[12], note: v[13] || '',
      delivery: d.length ? {
        name: d[1], phone: d[2], address: d[3], when: iso_(d[4]),
        courier: d[6], status: d[7],
        handedOverAt: iso_(d[8]), deliveredAt: iso_(d[9]), note: d[10] || ''
      } : null,
      lines: lines[v[0]] || []
    };
  });

  if (!admin) {
    const active = orders.filter(o => o.canConvert||(o.mode === 'Giao hàng' &&
      ['Chờ giao', 'Đang giao', 'Chờ xử lý'].includes(o.status) && o.delivery));
    for (const o of active) {
      delete o.groupBalance;
      // Không để suy ra số còn phải thu từ tổng đơn và tiền đã trả.
      if (!o.delivery || (!o.managed && (o.status !== 'Đang giao' || o.delivery.status !== 'Đang giao')) || (o.managed&&!o.lines.some(l=>l.outside>0))) {
        delete o.balance;
        delete o.paid;
      }
    }
    return {
      today,
      products: products.map(({cost, supplier, receiptLine, ...product}) => product),
      customers: customers.map(({debt, ...customer}) => customer),
      suppliers, receipts, orders: active,trips:tripSnapshot_(facts,visibleIds,false),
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
      Object.assign(query, reportRange_(today, p));
    }
    const context = adminQuery_(query, db);
    const ledger = transactions_(query, context);
    fund.bankIn = ledger.transferIn;
    fund.bankOut = ledger.transferOut;
    if (p.page === 'reports') {
      const {from, to} = query;
      const previous = {
        adminToken: p.adminToken,
        from: shiftDay_(from, -((Date.parse(to) - Date.parse(from)) / 86400000 + 1)),
        to: shiftDay_(from, -1)
      };
      fund.report = {...reportData_(query, context), from, to,
        previous: {from: previous.from, to: previous.to,
          summary: reportData_(previous, adminQuery_(previous, db), true).summary}};
    }
    else {
      fund.transactions = ledger.transactions;
      fund.expenses = expenseData_(query, context).expenses;
    }
  }
  return {
    today, products, customers, suppliers, receipts, orders,trips:tripSnapshot_(facts,null,true), ...fund,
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

// Lọc và tổng hợp thu chi theo phương thức thanh toán.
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

// Lọc chi phí theo nhóm và sắp xếp mới nhất.
function expenses_(rows, type) {
  return rows('Chi phí').filter(({v}) => !type || type === v[2]).map(({v}) => ({
    id: v[0], date: iso_(v[1]), type: v[2], amount: numeric_(v[3]), reference: v[4], note: v[5]
  })).sort(newest_);
}

// Tổng hợp dữ liệu báo cáo chi phí.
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

// Chuẩn hóa lịch sử hao hụt và điều chỉnh kho.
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

// Tổng hợp nợ và dư có của khách hàng, chủ vườn.
function debtTotals_(snapshot) {
  const sum = (list, sign) => list.reduce((n, x) => n + Math.max(0, sign * x.debt), 0);
  const groups = snapshot.orders.filter(o => o.customer && o.type === 'Bán hàng'
    && o.status === 'Hoàn tất').map(o => ({debt: o.groupBalance}));
  return {
    customerDebt: sum(groups, 1), customerCredit: sum(groups, -1),
    customerNet: sum(groups, 1) - sum(groups, -1),
    supplierDebt: sum(snapshot.suppliers, 1), supplierCredit: sum(snapshot.suppliers, -1)
  };
}

// Tổng hợp doanh thu, giá vốn, chi phí theo kỳ.
function shiftDay_(date, offset) {
  return new Date(Date.parse(date) + offset * 86400000).toISOString().slice(0, 10);
}

function reportRange_(today, p) {
  const month = today.slice(0, 7) + '-01';
  switch (p.period) {
    case 'Hôm qua': return {from: shiftDay_(today, -1), to: shiftDay_(today, -1)};
    case '7 ngày': return {from: shiftDay_(today, -6), to: today};
    case 'Tháng này': return {from: month, to: today};
    case 'Tháng trước': {
      const to = shiftDay_(month, -1);
      return {from: to.slice(0, 7) + '-01', to};
    }
    case 'Năm nay': return {from: today.slice(0, 4) + '-01-01', to: today};
    case 'Tùy chọn': {
      const days = day_(p.to) - day_(p.from) + 1;
      must_(days > 0 && days <= 366, 'Chọn khoảng từ 1 đến 366 ngày.');
      return {from: p.from, to: p.to};
    }
    default: return {from: today, to: today};
  }
}

function reportData_(p, context, summaryOnly = false) {
  const {db, rows} = context;
  const days = new Map(), orders = new Map(), products = new Map(), customers = new Map();
  const expenses = new Map(), losses = new Map();
  const totals = () => ({orderCount: 0, revenue: 0, costOfGoods: 0,
    expenses: 0, losses: 0, stockAdjustment: 0, profit: 0});
  // Lấy hoặc tạo số liệu theo ngày.
  function daily(value) {
    const date = iso_(value).slice(0, 10);
    must_(/^\d{4}-\d{2}-\d{2}$/.test(date), 'Thiếu ngày báo cáo.');
    if (!days.has(date)) days.set(date, {date, ...totals()});
    return days.get(date);
  }

  // Cộng số tiền vào nhóm báo cáo.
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
  const inventory = new Map();
  if (!summaryOnly) {
    for (const {v} of db.rows('Trái cây')) inventory.set(v[0], v);
  }

  function productLot(id, fallback, unit) {
    const row = inventory.get(id);
    const name = row?.[3] || fallback;
    const key = JSON.stringify([name, unit]);
    const empty = () => ({quantity: 0, revenue: 0, cost: 0, grossProfit: 0, perKg: null, loss: 0, stock: 0});
    const item = products.get(key) || {...empty(), name, unit, lots: new Map()};
    const lot = item.lots.get(id) || {...empty(), id, stock: row ? numeric_(row[11]) : null};
    item.lots.set(id, lot);
    products.set(key, item);
    return [item, lot];
  }

  for (const {v} of db.rows('Lịch sử bán')) {
    const d = orders.get(v[1]);
    if (!d) continue;
    // Hàng trả chỉ đảo giá vốn nếu thực sự nhập lại kho.
    const cost = lineCost_(v[10], v[9]);
    d.costOfGoods += cost;
    if (summaryOnly) continue;
    const unit = v[4];
    for (const entry of productLot(v[2], v[3], unit)) {
      entry.quantity = round3_(entry.quantity + (v[11] ? -1 : 1) * numeric_(v[5]));
      entry.revenue += numeric_(v[8]);
      entry.cost += cost;
      entry.grossProfit = entry.revenue - entry.cost;
      entry.perKg = unit === 'kg' && entry.quantity > 0 ? entry.grossProfit / entry.quantity : null;
    }
  }
  for (const x of expenses_(rows)) {
    daily(x.date).expenses += x.amount;
    add(expenses, x.type, x.amount);
  }
  const history = history_(rows);
  for (const x of history.losses) {
    daily(x.date).losses += x.amount;
    add(losses, x.reason, x.amount);
    if (inventory.has(x.source)) {
      for (const entry of productLot(x.source, x.source, x.unit)) entry.loss += x.amount;
    }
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

  if (summaryOnly) return {summary};
  for (const v of inventory.values()) {
    const item = products.get(JSON.stringify([v[3], v[6]]));
    if (item) item.stock = round3_(item.stock + numeric_(v[11]));
  }
  for (const item of products.values()) item.lots = [...item.lots.values()];
  const groups = map => [...map].map(([type, amount]) => ({type, amount}));
  const byRevenue = (a, b) => b.revenue - a.revenue;
  const clientNames = new Map(db.rows('Khách hàng').map(({v}) => [v[0], v[1]]));
  const topCustomers = [...customers].map(([id, revenue]) =>
    ({id, name: clientNames.get(id) || id, revenue})).sort(byRevenue);
  return {summary, dailyRevenue, topProducts: [...products.values()].sort(byRevenue),
    topCustomers, expenseGroups: groups(expenses), lossGroups: groups(losses)};
}

// Xác thực PIN và giới hạn số lần nhập sai.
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

// Xác thực PIN, cấp phiên quản trị có thời hạn.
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
    const expires = now + 900000000;
    // Dọn phiên hết hạn khi cấp phiên mới, trong cùng khóa ghi.
    for (const key of Object.keys(properties)) {
      if (key === 'ADMIN_SESSION' ||
          (key.startsWith('ADMIN_SESSION_') && !(Number(properties[key]) > now))) {
        props.deleteProperty(key);
      }
    }
    props.setProperties({
      ['ADMIN_SESSION_' + token]: String(expires),
      ADMIN_PIN_LENGTH: String(String(pin).length),
      ADMIN_FAILS: '0', ADMIN_BLOCK_UNTIL: '0'
    });
    return {token, expires};
  } finally {
    lock.releaseLock();
  }
}

// Kiểm tra phiên quản trị còn hiệu lực.
function isAdmin_(token) {
  if (typeof token !== 'string' || !/^[A-Za-z0-9_-]{43}=?$/.test(token)) return false;
  const expires = PropertiesService.getScriptProperties().getProperty('ADMIN_SESSION_' + token);
  return Date.now() < Number(expires);
}

// Chặn thao tác khi thiếu quyền quản trị.
function requireAdmin_(token) {
  must_(isAdmin_(token), 'Cần mở khóa Quản lý.');
}

// Thu hồi phiên quản trị hiện tại.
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

// Thiết lập hoặc đổi PIN sau khi xác thực chủ tài khoản.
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
      ADMIN_SECRET: secret, ADMIN_PIN_HASH: hash, ADMIN_PIN_LENGTH: String(pin.length),
      ADMIN_FAILS: '0', ADMIN_BLOCK_UNTIL: '0'
    });
    return true;
  } finally {
    lock.releaseLock();
  }
}

// Dịch mẫu công thức A1 theo số dòng.
function shiftKnownFormula_(formula,row){
  return formula.replace(/"(?:[^"]|"")*"|'(?:[^']|'')*'|\$?[A-Z]{1,3}\$?\d+/g,part=>{
    const m=/^(\$?[A-Z]{1,3})(\$?)(\d+)$/.exec(part);
    return !m||m[2]?part:m[1]+(Number(m[3])+row-2);
  });
}

// Đối chiếu mẫu đã biết; dùng R1C1 khi không khớp.
function fastFormulaMatch_(n,rows,grid){
  if(!grid?.template || !FORMULA_COLUMNS[n])return false;
  for(const col of FORMULA_COLUMNS[n]){
    const j=col.charCodeAt(0)-65, template=grid.template[j];
    if(!template||!FAST_FORMULA_HASHES_.has(Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,template,Utilities.Charset.UTF_8))))return false;
    for(let i=0;i<rows.length;i++){
      const expected=shiftKnownFormula_(template,rows[i]);
      if(expected===null||grid.formulas[i][j]!==expected)return false;
    }
  }
  return true;
}

// Kiểm tra công thức bắt buộc và mẫu chuẩn của dòng.
function checkFormulas_(name, row, formulas, template) {
  for (const col of FORMULA_COLUMNS[name] || '') {
    const j = col.charCodeAt(0) - 65;
    must_(formulas[j], name + ' thiếu công thức ' + col + row);
    must_(!template || formulas[j] === template[j], name + ' sai công thức ' + col + row);
  }
}

// Mô phỏng trạng thái sau ghi để kiểm tra trước khi lưu.
function projectDb_(db, patches) {
  const names = ['Phiếu nhập','Trái cây','Hao hụt','Điều chỉnh kho','Lịch sử bán',
    'Đơn bán','Đơn cần giao','Thanh toán','Khách hàng','Chủ vườn','Chi phí','Chuyến giao','Chi tiết giao'];
  const derived=new Set(['Phiếu nhập','Trái cây','Đơn bán','Khách hàng','Chủ vườn']);
  const tables=new Map();
  for(const n of names){const copy=derived.has(n), table=new Map();for(const {r,v} of db.rows(n))table.set(r,copy?v.slice():v);tables.set(n,table);}
  // Chỉ sao chép dòng thô khi có lệnh thay đổi; không sửa dữ liệu nguồn.
  for (const {n, row, start, values} of patches) {
    const table = tables.get(n);
    if (!table) continue;
    if (!table.has(row)) table.set(row, Array(CONFIG.grids[n][0]).fill(''));
    const v = table.get(row).slice();
    table.set(row,v);
    values.forEach((x,i) => v[start - 1 + i] = x ?? '');
  }
  const rows=n=>tables.get(n).values();
  const index=(n,c=0)=>{const m=new Map();for(const v of rows(n))m.set(v[c],v);return m;};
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
  const cache=new Map();
  return {rows(n){if(!tables.has(n))return db.rows(n);if(!cache.has(n)){const out=[];for(const [r,v] of tables.get(n))out.push({r,v});cache.set(n,out);}return cache.get(n);}};
}

// Kiểm tra quan hệ bán hàng, tồn kho và thanh toán.
function auditRelations_(db, issues, touched) {
  const tables = new Map();
  // Tạo chỉ mục dữ liệu theo mã của bảng.
  function table(name) {
    if (!tables.has(name)) {
      const key = keyColumn_(name);
      const index=new Map();for(const {v} of db.rows(name))index.set(v[key],v);tables.set(name,index);
    }
    return tables.get(name);
  }
  // Thu lỗi kiểm tra, tiếp tục nhóm độc lập.
  function check(fn) {
    try { fn(); }
    catch (e) { if (!issues.includes(e.message)) issues.push(e.message); }
  }
  const needs = (...names) => !touched || names.some(n => touched.has(n));
  const tripNeeded=needs('Chuyến giao','Chi tiết giao','Đơn bán','Đơn cần giao','Lịch sử bán','Thanh toán','Khách hàng','Trái cây','Phiếu nhập','Hao hụt','Điều chỉnh kho','Chủ vườn');let facts;
  if(tripNeeded)check(()=>{facts=tripFacts_(db);auditTripLedger_(db,facts,issues)});
  if (needs('Đơn bán','Đơn cần giao','Lịch sử bán','Thanh toán','Khách hàng','Chuyến giao','Chi tiết giao'))
    check(() => auditSales_(table, issues,facts));
  if (needs('Trái cây','Phiếu nhập','Hao hụt','Điều chỉnh kho','Lịch sử bán','Chủ vườn','Chuyến giao','Chi tiết giao'))
    check(() => auditStock_(table, issues,facts));
  if (needs('Đơn bán', 'Thanh toán', 'Chi phí', 'Điều chỉnh kho', 'Phiếu nhập', 'Khách hàng', 'Chủ vườn'))
    check(() => auditPayments_(table, issues));
}

// Cộng giá trị vào nhóm theo khóa.
function sumInto_(map, key, value) {
  map.set(key, (map.get(key) ?? 0) + value);
}

// Tính giá vốn đã làm tròn phục vụ kiểm toán.
function roundedCost_(q, price) {
  if (!Number.isFinite(q) || !Number.isSafeInteger(price) || price < 0) return NaN;
  const value = Math.round(q * 1000) * price;
  return Number.isSafeInteger(value) ? Math.sign(value) * Math.round(Math.abs(value) / 1000) : NaN;
}

// Đối chiếu đơn bán, giao hàng, dòng bán và hàng trả.
function auditSales_(table, issues,facts) {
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
    if (!validQty_(q, v[4]) || v[4] !== lot[6] || v[9] !== lot[8] ||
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
      const managed=facts?.lines.get(id);
      const netValid = managed ? net===(managed.D+managed.O)/1000 : order[12] === 'Chờ xử lý'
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

// Đối chiếu nhập hàng, phân loại và biến động tồn kho.
function auditStock_(table, issues,facts) {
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
    const managed=facts?.lines.get(v[0]);
    if(managed)sumInto_(reserved,v[2],managed.R/1000);
    else if(v[10] === '' || v[10] === null)sumInto_(reserved,v[2],v[5]);
    if(v[10]!==''&&v[10]!==null)sumInto_(changes,v[2],-v[10]);
  }
  for (const [id, v] of lots) {
    const stock = round3_(v[7] + (changes.get(id) ?? 0));
    if (!validQty_(stock, v[6], true) || stock !== v[11] || stock < round3_(reserved.get(id) ?? 0)) issues.push('Sai tồn hoặc giữ vượt tồn ' + id);
  }
}

// Đối chiếu giao dịch thu chi và công nợ.
function auditPayments_(table, issues) {
  const orders = table('Đơn bán'), suppliers = table('Chủ vườn'), expenses = table('Chi phí');
  const receipts = table('Phiếu nhập'), invoice = new Map(), payable = new Map();
  const paid = new Map(), debts = new Map(), expensePaid = new Map(), received = new Map(), groupPaid = new Map(), saleReceipts = new Map();
  const timeline = new Map();
  // Gom sự kiện cùng giây, không giả định thứ tự giữa các sheet khi thời gian trùng.
  // Gom sự kiện công nợ chủ vườn theo thời điểm.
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

// ========== 3. GHI DỮ LIỆU ==========

// Điều phối thao tác ghi, trả xác nhận và tùy chọn tải lại dữ liệu.
function writeWithSnapshot(req = {}) {
  const operations={addContact,updateContact,receiveGoods,classifyGoods,updatePrice,updateOrderNote,checkout,recordLoss,adjustStock,changeDelivery,refundCustomer,collectDebt,supplierPayment,recordExpense,payExpense,recordFund,returnSale,updateDeliveryInfo,createDeliveryTrip,changeDeliveryTrip,convertToDelivery};
  must_(typeof req.name==='string' && Object.prototype.hasOwnProperty.call(operations,req.name) && req.payload && typeof req.payload==='object' && !Array.isArray(req.payload),'Thao tác ghi không hợp lệ.');
  const payload=req.payload, page=['sales','dash','stock','orders','order','receive','classify','contacts','finance','reports','more'].includes(req.page)?req.page:'sales';
  const result=operations[req.name](payload);
  // ACK chỉ xuất hiện khi nghiệp vụ đã commit thật; client khóa thao tác đến khi tải lại.
  if(req.deferSnapshot===true)return {result,page,refreshRequired:true};
  try {
    const {period, from, to} = req;
    const snapshot=getSnapshot({adminToken:payload.adminToken,page,period,from,to,includeCash:['reports','finance'].includes(page)});
    return {result,snapshot,page};
  } catch(error) {return {result,refreshError:error.message||'Không tải được snapshot.',page};}
}

// Khóa giao dịch, đọc dữ liệu, chạy nghiệp vụ rồi commit.
function mutate_(p, fn) {
  const lock = LockService.getScriptLock();
  must_(lock.tryLock(25000),
    'Đang có giao dịch khác. Vui lòng thử lại.');

  try {
    const db = transactionDb_();
    const tx = tx_(db, p);
    const out = fn(db, tx);
    tx.commit(p.adminToken);
    return out;
  } finally {
    lock.releaseLock();
  }
}

// Gộp các vùng ghi liền nhau nếu không chồng lấn; giữ nguyên thứ tự khi có xung đột.
function packUpdates_(requests) {
  const occupied=new Map(), groups=new Map();
  for(const request of requests){
    const u=request.updateCells, s=u?.start, row=u?.rows?.[0], w=row?.values?.length;
    if(!s||u.fields!=='userEnteredValue'||u.rows?.length!==1||!w)return requests;
    const k=s.sheetId+':'+s.rowIndex, lo=s.columnIndex, hi=lo+w;
    const spans=occupied.get(k)||[];
    if(spans.some(([a,b])=>lo<b&&a<hi))return requests;
    spans.push([lo,hi]);occupied.set(k,spans);
    const shape=s.sheetId+':'+lo+':'+w;
    if(!groups.has(shape))groups.set(shape,[]);
    groups.get(shape).push(u);
  }
  const out=[];
  for(const group of groups.values()){
    let block=null;
    for(const u of group){
      if(block&&u.start.rowIndex===block.start.rowIndex+block.rows.length)block.rows.push(u.rows[0]);
      else {block={start:u.start,rows:u.rows.slice(),fields:u.fields};out.push({updateCells:block});}
    }
  }
  return out.length<requests.length?out:requests;
}

// Xếp lệnh ghi, kiểm tra công thức và commit nguyên tử cùng nhật ký.
function tx_(db, p) {
  const seq=sequentialIds_(db);
  const keys = {}, touched = new Set();
  let signature = '';
  let audit = null;
  const requests = [], nextRow = {}, reservedRows = {}, patches = [];
  // Chuyển giá trị sang kiểu ô của Sheets API.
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

  // Xếp lệnh ghi ô, bảo vệ cột công thức.
  function set(n, row, start, values) {
    must_(CONFIG.grids[n] && row >= 2 && row <= CONFIG.grids[n][1] &&
      start >= 1 && start + values.length - 1 <= CONFIG.grids[n][0], 'Vùng ghi không hợp lệ.');
    must_(values.every((_, i) => !(FORMULA_COLUMNS[n] || '').includes(String.fromCharCode(64 + start + i))),
      'Không được ghi đè cột công thức của ' + n);
    touched.add(n);
    patches.push({n, row, start, values: values.slice()});
    requests.push({updateCells: {
      start: {
        sheetId: db.ids?.[n] ?? db.map[n].getSheetId(),
        rowIndex: row - 1,
        columnIndex: start - 1
      },
      rows: [{values: values.map(val)}],
      fields: 'userEnteredValue'
    }});
  }

  // Giữ chỗ dòng trống trong giới hạn.
  function reserve(n) {
    let i=nextRow[n];
    if(i===undefined){const rows=db.rows(n);i=(ROW_INDEX_.has(rows)?(rows.length?rows[rows.length-1].r:1):rows.reduce((max,x)=>Math.max(max,x.r),1))+1;}
    const [cols, cap] = CONFIG.grids[n];

    must_(i <= cap, 'Sheet ' + n + ' đã đầy.');
    if (!reservedRows[n]) reservedRows[n] = [];
    reservedRows[n].push(i);
    nextRow[n] = i + 1;
    return i;
  }

  return {
    set, namedId:seq.named, nextId:seq.serial, lotId:seq.lot,
    // Đối chiếu mã và dấu yêu cầu để chống ghi trùng.
    replay(id, exists) {
      signature = ' [req:v1:' + requestHash_(p) + ']';
      let details = db.replayDetails?.(id);
      if (details == null) {
        const sheet = db.map['Nhật ký thao tác'], count = sheet.getLastRow()-1;
        const matches = count > 0 ? sheet.getRange(2,5,count,1).createTextFinder(id).matchEntireCell(true).matchCase(false).findAll() : [];
        details = matches.map(cell=>String(sheet.getRange(cell.getRow(),8).getValue()));
      }
      const created = details.filter(detail => / \[req:v1:[A-Za-z0-9_-]+=*\]$/.test(detail));
      if (exists === undefined) exists=details.length>0;
      if (!exists && !details.length) return false;
      must_(exists && created.length === 1 && created[0].endsWith(signature),
        'Mã yêu cầu đã dùng hoặc thiếu nhật ký xác minh. Hãy kiểm tra chứng từ ' + id);
      return true;
    },
    // Thêm dòng mới vào hàng đợi, chặn mã trùng.
    add(n, segments) {
      const col = keyColumn_(n);
      const id = key_(segments[0][1][col]);
      if (!keys[n]) keys[n]=new Set();
      must_(id&&!keys[n].has(id)&&!find_(db,n,id,col),'Thiếu hoặc trùng mã '+n+': '+id);
      keys[n].add(id);
      const r = reserve(n);
      segments.forEach(([col, values]) => set(n, r, col, values));
      return r;
    },
    // Chuẩn bị bản ghi nhật ký giao dịch.
    log(action, id, before = '', after = '', detail = '') {
      must_(!audit, 'Giao dịch đã có nhật ký.');
      audit = [action, String(id), before, after, String(detail).replace(/\[(?=(?:id-token:v2|seq:v2|lot:v2|legacy-id:v2|order-token:v1|req:v1):)/gi,'〔') + seq.detail() + signature];
    },
    // Kiểm tra rồi ghi một lô nguyên tử.
    commit(adminToken) {
      if (!requests.length) return;
      if (requests.length) {
        must_(audit, 'Giao dịch thiếu nhật ký.');
        const reservedNames=Object.keys(reservedRows);
        let grid=null;
        if(reservedNames.length) {
          try {grid=db.reserveGrid?.(reservedRows)||null;} catch(e){console.warn('Đọc kiểm tra gộp lỗi: '+e.message);}
        }
        const grouped = !grid && reservedNames.length>1 ? db.reserveValues?.(reservedRows) : null;
        for (const [n, rows] of Object.entries(reservedRows)) {
          const [cols] = CONFIG.grids[n], first = rows[0];
          const fast=!!grid&&fastFormulaMatch_(n,rows,grid[n]);
          const sh = !grid || (FORMULA_COLUMNS[n]&&!fast) ? db.map[n] : null;
          const range = sh?.getRange(first, 1, rows.length, cols);
          const values = grid ? grid[n].values : grouped ? grouped[n] : range.getValues();
          let formulas, template;
          if(grid && (!FORMULA_COLUMNS[n]||fast)) formulas=grid[n].formulas;
          else if (FORMULA_COLUMNS[n] && first <= 128) {
            const all=sh.getRange(2,1,first+rows.length-2,cols).getFormulasR1C1();
            template=all[0]; formulas=all.slice(first-2);
          } else {
            formulas=range.getFormulasR1C1();
            if (FORMULA_COLUMNS[n]) template=sh.getRange(2,1,1,cols).getFormulasR1C1()[0];
          }
          rows.forEach((r,j) => {
            must_(values[j].every((v,k) => v === '' || v === null || formulas[j][k] !== ''),
              'Dòng ' + r + ' có dữ liệu chưa hoàn tất.');
            checkFormulas_(n, r, formulas[j], template);
          });
        }
        const conflicts = [];
        auditRelations_(db, conflicts, touched);
        must_(!conflicts.length, 'Dữ liệu hiện tại không nhất quán: ' + conflicts[0]);
        const projected = [];
        const expected=projectDb_(db,patches);
        auditRelations_(expected, projected, touched);
        must_(!projected.length, 'Giao dịch sẽ gây dữ liệu không nhất quán: ' + projected[0]);
        // Ghi cùng lô với giao dịch. Chỉ lưu mã người dùng tạm thời do Google cấp.
        const values = [
          Utilities.formatDate(new Date(), CONFIG.tz, 'yyyy-MM-dd HH:mm:ss'),
          Session.getTemporaryActiveUserKey(),
          isAdmin_(adminToken) ? 'Quản lý' : 'Nhân viên',
          ...audit
        ];
        const packed=packUpdates_(requests);
        packed.push({appendCells: {
          sheetId: db.ids?.['Nhật ký thao tác'] ?? db.map['Nhật ký thao tác'].getSheetId(),
          rows: [{values: values.map(val)}], fields: 'userEnteredValue'
        }});
        Sheets.Spreadsheets.batchUpdate({requests:packed},db.ss.getId());
      }
      // batchUpdate đã ghi nguyên tử; không có thay đổi SpreadsheetApp chờ flush.
    }
  };
}

// Thêm giao dịch thu chi vào lô ghi, bỏ qua số tiền 0.
function payment_(tx, id, type, doc, party, amount, method, note = '',ref='') {
  if (amount === 0) return;

  tx.add('Thanh toán', [[1, [
    id, serial_(new Date()), type,
    doc || '', party || '',
    money_(amount), method_(method), ref, str_(note, 400)
  ]]]);
}

// Tạo khách hàng hoặc chủ vườn, kiểm tra số điện thoại trùng.
// Kiểm tra và xếp ghi đối tác vào giao dịch đang mở, không commit riêng.

// Ghi sự kiện và cập nhật trạng thái trong cùng giao dịch.
function tripAppend_(db,tx,f,seq,trip,line,type,q,now,ref='',note=''){const sale=f.sales.get(line).v,v=[childId_(seq.id,++seq.n),trip,sale[1],line,sale[2],type,q/1000,now,ref,str_(note,400)];tripEventApply_(f,v);tx.add('Chi tiết giao',[[1,v]]);}
function tripHeaderSet_(tx,t,courier,status,handoff,closed){handoff=handoff instanceof Date?serial_(handoff):handoff;closed=closed instanceof Date?serial_(closed):closed;t.v[7]=courier;t.v[8]=status;t.v[9]=handoff;t.v[10]=closed;tx.set('Chuyến giao',t.r,8,[courier,status,handoff,closed]);}
function tripSyncOrders_(db,tx,f,ids,now,courier=''){for(const id of ids){const o=get_(db,'Đơn bán',id),d=get_(db,'Đơn cần giao',id),ls=f.byOrder.get(id)||[];for(const l of ls){const x=f.sales.get(l.line),net=(l.D+l.O)/1000;if(x.v[10]!==net)tx.set('Lịch sử bán',x.r,11,[net]);}const state=tripOrderStatus_(f,id),delivery=Object.keys(DELIVERY_STATES).find(k=>DELIVERY_STATES[k]===state);const handed=(d.v[8] instanceof Date?serial_(d.v[8]):d.v[8])||(ls.some(l=>l.details.some(a=>a.handed>0))?now:'');if(o.v[12]!==state)tx.set('Đơn bán',o.r,13,[state]);if(state==='Hoàn tất'&&!o.v[2])tx.set('Đơn bán',o.r,3,[now]);tx.set('Đơn cần giao',d.r,7,[courier||d.v[6]||'',delivery,handed,state==='Hoàn tất'?now:'']);}}
function tripInitLegacy_(db,tx,f,seq,id,now){if(f.byOrder.has(id))return;const o=get_(db,'Đơn bán',id).v;must_(o[12]==='Chờ giao'&&o[4]==='Giao hàng'&&o[5]==='Bán hàng','Đơn cũ đang giao phải hoàn thành luồng cũ trước.');const xs=[...f.sales.values()].filter(x=>x.v[1]===id);must_(xs.length&&xs.every(x=>x.v[10]===''||x.v[10]===null),'Không chuyển đơn đã xuất kho.');for(const x of xs)tripAppend_(db,tx,f,seq,'',x.v[0],'INIT',tripMilli_(x.v[5]),now);}
function tripHandoff_(db,tx,f,seq,t,now,courier){must_(t.v[8]==='Chờ giao','Chuyến không ở trạng thái chờ giao.');courier=req_(courier||t.v[7],'Người giao');const ids=new Set();for(const a of t.details.values()){if(a.pending){tripAppend_(db,tx,f,seq,t.v[0],a.line,'HANDOFF',a.pending,now);ids.add(a.order);}}must_(ids.size,'Không có kg chờ bàn giao.');tripHeaderSet_(tx,t,courier,'Đang giao',now,'');tripSyncOrders_(db,tx,f,ids,now,courier);}
// Lập chuyến nhiều đơn cùng điểm giao, không trừ tồn khi chỉ lập.
function createDeliveryTrip(p){return mutate_(p,(db,tx)=>{const id=tx.namedId('CG',p.token),existing=find_(db,'Chuyến giao',id);if(tx.replay(id,!!existing))return {id,replayed:true};must_(Array.isArray(p.lines)&&p.lines.length>0&&p.lines.length<=120,'Cần 1–120 dòng giao.');const f=tripFacts_(db),seq={id,n:0},now=serial_(new Date()),availability=new Map(productRows_(db).map(x=>[x.id,tripMilli_(x.available,true)])),seen=new Set(),ids=new Set(),chosen=[];let contact=null;
  for(const item of p.lines){const line=id_(item.line,'Mã dòng bán'),oid=id_(item.order,'Mã đơn');must_(!seen.has(line),'Dòng giao bị trùng.');seen.add(line);const x=f.sales.get(line),o=get_(db,'Đơn bán',oid).v,d=get_(db,'Đơn cần giao',oid).v;must_(x&&x.v[1]===oid&&o[4]==='Giao hàng'&&o[5]==='Bán hàng'&&!['Hoàn tất','Đã hủy'].includes(o[12]),'Dòng không thuộc đơn giao đang mở.');const c=[o[3],req_(d[1],'Người nhận'),phone_(String(d[2]),true),req_(d[3],'Địa chỉ giao',300)];if(!contact)contact=c;else must_(contact.every((a,i)=>String(a).trim().toLocaleLowerCase('vi')===String(c[i]).trim().toLocaleLowerCase('vi')),'Chỉ gom đơn cùng khách, người nhận, điện thoại và địa chỉ.');tripInitLegacy_(db,tx,f,seq,oid,now);const l=f.lines.get(line),q=tripMilli_(qty_(item.quantity,'SL giao'));must_(l&&q<=l.Q-l.D-l.O-l.P,'SL giao vượt lượng còn chưa phân chuyến.');const extra=Math.max(0,q-(l.R-l.P));if(extra){const a=availability.get(l.lot)||0;must_(a>=extra,'Tồn khả dụng không đủ giữ bù '+l.lot);availability.set(l.lot,a-extra);tripAppend_(db,tx,f,seq,'',line,'REHOLD',extra,now);}chosen.push({line,q});ids.add(oid);}
  const courier=str_(p.courier),v=[id,now,...contact,(p.when==null||p.when===''?now:dateTime_(req_(p.when,'Hẹn giao',16))),courier,'Chờ giao','','',str_(p.note,400)],r=tx.add('Chuyến giao',[[1,v]]),t={r,v,details:new Map()};f.trips.set(id,t);for(const x of chosen)tripAppend_(db,tx,f,seq,id,x.line,'PLAN',x.q,now);if(p.dispatchNow===true)tripHandoff_(db,tx,f,seq,t,now,courier);else tripSyncOrders_(db,tx,f,ids,now);tx.log('Lập chuyến giao',id,'',p.dispatchNow===true?'Đang giao':'Chờ giao','Đơn: '+[...ids].join(', '));return {id};});}
// Ghi kết quả từng đợt và tiền thực thu theo từng DH.
function changeDeliveryTrip(p){return mutate_(p,(db,tx)=>{const event=tx.namedId('GC',p.token),id=id_(p.trip,'Mã chuyến'),action=one_(p.action,['Bàn giao','Giao thất bại','Ghi kết quả','Hủy chuyến'],'Thao tác chuyến');if(tx.replay(event))return {id,replayed:true};const f=tripFacts_(db),t=f.trips.get(id);must_(t,'Không tìm thấy chuyến giao.');const seq={id:event,n:0},now=serial_(new Date()),current=t.v[8],ids=new Set([...t.details.values()].map(a=>a.order));
  if(action==='Bàn giao')tripHandoff_(db,tx,f,seq,t,now,p.courier);else if(action==='Hủy chuyến'){must_(current==='Chờ giao','Chỉ hủy chuyến chưa bàn giao.');for(const a of t.details.values())if(a.pending)tripAppend_(db,tx,f,seq,id,a.line,'ABORT',a.pending,now);tripHeaderSet_(tx,t,t.v[7],'Đã hủy','',now);tripSyncOrders_(db,tx,f,ids,now);}else if(action==='Giao thất bại'){must_(current==='Đang giao'&&tripState_(t).outside>0,'Chuyến không đang giao hoặc đã xử lý đủ.');tripHeaderSet_(tx,t,t.v[7],'Giao thất bại',t.v[9],'');tripSyncOrders_(db,tx,f,ids,now);}
  else{must_(['Đang giao','Giao thất bại'].includes(current),'Chỉ ghi kết quả sau bàn giao.');const results=p.results??[],payments=p.payments??[];must_(Array.isArray(results)&&results.length<=t.details.size&&Array.isArray(payments)&&payments.length<=ids.size,'Dữ liệu kết quả không hợp lệ.');const seen=new Set();let changed=false;
    for(const item of results){const line=id_(item.line,'Mã dòng bán'),a=t.details.get(line);must_(a&&!seen.has(line),'Dòng kết quả bị trùng hoặc không thuộc chuyến.');seen.add(line);const parts=[['DELIVER',item.delivered],['RETURN',item.sellable],['DAMAGE',item.damaged],['LOSS',item.missing]].map(([type,q])=>[type,tripMilli_(qty_(q??0,'SL kết quả',true),true)]);must_(parts.reduce((n,x)=>n+x[1],0)<=a.outside,'Tổng kết quả vượt kg đang ngoài kho.');for(const [type,q] of parts){if(!q)continue;let ref='',note='';if(type==='DAMAGE'||type==='LOSS'){requireAdmin_(p.adminToken);note=req_(item.note||p.note,'Lý do hỏng/mất',400);const sale=f.sales.get(line).v;ref=tx.nextId('HH');tx.add('Hao hụt',[[1,[ref,now,sale[2],q/1000,'kg',sale[9],lineCost_(q/1000,sale[9]),one_(item.reason||'Khác',CONFIG.losses,'Lý do hao hụt'),note]]]);}tripAppend_(db,tx,f,seq,id,line,type,q,now,ref,note);changed=true;}}
    const paidOrders=new Set();for(const x of payments){const order=id_(x.order,'Mã đơn'),amount=money_(x.amount??0);must_(ids.has(order)&&!paidOrders.has(order),'Thu tiền không thuộc chuyến hoặc bị trùng.');paidOrders.add(order);if(!amount)continue;const o=get_(db,'Đơn bán',order).v;must_(amount<=numeric_(o[10]),'Thu vượt tiền còn thiếu '+order);payment_(tx,tx.nextId('TT'),'Thu bán hàng',order,o[3],amount,x.method,x.note,id);changed=true;}
    must_(changed,'Chưa nhập kg kết quả hoặc tiền thực thu.');const state=tripState_(t).outside?current:'Hoàn tất';tripHeaderSet_(tx,t,t.v[7],state,t.v[9],state==='Hoàn tất'?now:'');tripSyncOrders_(db,tx,f,ids,now);}
  tx.log('Cập nhật chuyến giao',event,current,action,'Chuyến: '+id+' · Đơn: '+[...ids].join(', '));return {id};});}

// Chuyển đơn bán trong ngày thành đơn giao, bảo toàn mã và tiền đã thu.
function convertToDelivery(p){return mutate_(p,(db,tx)=>{const event=tx.namedId('GC',p.token),id=id_(p.order,'Mã đơn');if(tx.replay(event))return {id,replayed:true};const order=get_(db,'Đơn bán',id),o=order.v,now=serial_(new Date());must_(p.confirmedInStock===true,'Xác nhận hàng vẫn còn tại vựa.');must_(o[4]==='Tại vựa'&&o[5]==='Bán hàng'&&o[12]==='Hoàn tất'&&iso_(o[2]).slice(0,10)===dateText_(new Date()),'Chỉ chuyển đơn bán tại vựa hoàn tất trong ngày.');must_(!find_(db,'Đơn cần giao',id)&&!db.rows('Đơn bán').some(({v})=>v[6]===id),'Đơn đã giao hoặc đã có phiếu trả hàng.');const sales=db.rows('Lịch sử bán').filter(({v})=>v[1]===id),payments=db.rows('Thanh toán').filter(({v})=>v[3]===id);must_(sales.length&&sales.every(({v})=>v[4]==='kg'&&v[10]===v[5]&&!v[11]),'Dòng bán không đủ điều kiện chuyển.');must_(payments.every(({v})=>v[2]==='Thu bán hàng'&&v[4]===o[3]),'Đơn đã thu nợ hoặc hoàn tiền, không được chuyển.');const phone = phone_(p.phone, true), address = req_(p.address, 'Địa chỉ giao', 300);
  let customerId = o[3] || str_(p.customer, 100), customer;
  if (o[3]) must_(!p.customer || p.customer === o[3], 'Không đổi khách hàng của đơn đã bán.');
  if (!customerId) {
    must_(p.newCustomer === true, 'Chọn khách hàng hoặc khách mới.');
    customerId = tx.nextId('KH');
    customer = stageContact_(db, tx, {name: p.receiver, phone, address}, false, customerId, true);
  } else {
    customer = get_(db, 'Khách hàng', customerId).v;
  }
  phone_(String(customer[2] || ''), true);
  const receiver = str_(p.receiver) || customer[1] || 'Khách lẻ';
  // Khôi phục xuất kho cũ và giữ cùng kg cho đơn; tồn khả dụng không tăng.
  tx.set('Đơn bán',order.r,3,['',customerId,'Giao hàng']);tx.set('Đơn bán',order.r,13,['Chờ giao']);sales.forEach(({r,v},i)=>{tx.set('Lịch sử bán',r,11,[0]);tx.add('Chi tiết giao',[[1,[childId_(event,i+1),'',id,v[0],v[2],'INIT',v[5],now,'','']]]);});
  if(!o[3])payments.forEach(x=>tx.set('Thanh toán',x.r,5,[customerId]));
  const when=p.when==null||p.when===''?now:dateTime_(req_(p.when,'Giờ hẹn giao',16));tx.add('Đơn cần giao',[[1,[id,receiver,phone,address,when]],[7,[str_(p.courier),'Chờ giao','','',str_(p.note,400)]]]);tx.log('Chuyển đơn sang giao',event,'Tại vựa','Chờ giao','Đơn: '+id+' · Giữ tiền đã thu');return {id};});}

function cancelManagedDelivery_(db,tx,event,p,order){requireAdmin_(p.adminToken);const id=order.v[0],f=tripFacts_(db),ls=f.byOrder.get(id)||[];must_(ls.length&&!['Hoàn tất','Đã hủy'].includes(order.v[12])&&ls.every(l=>!l.D&&!l.O&&!l.P),'Đã giao một phần hoặc còn chuyến/hàng ngoài kho. Không được hủy toàn đơn.');const now=serial_(new Date()),seq={id:event,n:0},note=req_(p.note,'Lý do hủy',400);for(const l of ls)if(l.R)tripAppend_(db,tx,f,seq,'',l.line,'RELEASE',l.R,now);const refund=numeric_(order.v[9]);payment_(tx,tx.nextId('TT'),'Chi hoàn tiền khách',id,order.v[3],refund,p.method,note);const d=get_(db,'Đơn cần giao',id);tx.set('Đơn cần giao',d.r,8,['Đã hủy']);tx.set('Đơn bán',order.r,13,['Đã hủy',note]);tx.log('Hủy đơn giao',event,order.v[12],'Đã hủy','Đơn: '+id+' · '+note);return {id};}

function stageContact_(db, tx, p, supplier, id, forDelivery = false) {
  const n = supplier ? 'Chủ vườn' : 'Khách hàng';
  const name = forDelivery ? (str_(p.name) || 'Khách lẻ') : req_(p.name, 'Tên');
  const phone = phone_(p.phone, forDelivery);
  const address = forDelivery ? req_(p.address, 'Địa chỉ giao', 300) : str_(p.address, 300);
  const base = [id, name, phone, address], phoneKey = phoneKey_(phone);
  must_(!phone || !db.rows(n).some(x => phoneKey_(x.v[2]) === phoneKey),
    'Số điện thoại đã tồn tại. Chọn người có sẵn.');
  const segments = supplier ? [[1, base], [6, [str_(p.note, 400)]]]
    : [[1, [...base, one_(p.group || 'Khách lẻ', CONFIG.groups, 'Nhóm khách')]],
       [7, [str_(p.usual, 150), str_(p.note, 400)]]];
  tx.add(n, segments);
  return base;
}

function addContact(p) {
  return mutate_(p, (db, tx) => {
    const supplier = one_(p.kind ?? 'customer', ['supplier', 'customer'], 'Loại liên hệ') === 'supplier';
    if (supplier) requireAdmin_(p.adminToken);
    const n = supplier ? 'Chủ vườn' : 'Khách hàng';
    const id = tx.namedId(supplier ? 'CV' : 'KH', p.token);

    if (tx.replay(id, find_(db, n, id))) return {id, replayed: true};

    stageContact_(db, tx, p, supplier, id);
    tx.log(supplier ? 'Thêm chủ vườn' : 'Thêm khách hàng', id);
    return {id};
  });
}

// Sửa thông tin liên hệ, giữ nguyên mã và công nợ.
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

// Tạo phiếu nhập nhiều dòng và ghi khoản đã trả.
function receiveGoods(p) {
  return mutate_(p, (db, tx) => {
    requireAdmin_(p.adminToken);
    const {token, supplier, lines} = p;
    const id = tx.namedId('PN', token);
    if (tx.replay(id, find_(db, 'Phiếu nhập', id))) return {id, replayed: true};

    get_(db, 'Chủ vườn', supplier);
    const date = day_(p.date);
    must_(Array.isArray(lines) && lines.length >= 1 && lines.length <= 40,
      'Cần từ 1 đến 40 dòng nhập.');

    let total = 0;
    const ids = lines.map((l, i) => {
      const lid = childId_(id, i + 1);
      const expected = qty_(l.expected, 'SL dự kiến', true);
      const received = qty_(l.received, 'SL thực nhận');
      const cost = money_(l.cost, 'Giá nhập');

      const unit = one_(l.unit ?? 'kg', CONFIG.units, 'Đơn vị');
      total += lineCost_(received, cost);
      tx.add('Phiếu nhập', [[1, [id, lid, date, supplier,
        req_(l.name, 'Trái cây'), unit,
        expected, received, cost]], [15, [str_(l.note, 400)]]]);
      return lid;
    });

    must_(Number.isSafeInteger(total), 'Tổng giá trị phiếu nhập vượt giới hạn.');
    const paid = money_(p.paid ?? 0);
    must_(paid <= total, 'Tiền trả vượt giá trị phiếu nhập.');
    payment_(tx, tx.nextId('TT'), 'Chi nhập hàng',
      id, supplier, paid, p.method, p.note);

    tx.log('Nhập hàng', id, '', total, 'Chủ vườn: ' + supplier);
    return {id, lines: ids, total};
  });
}

// Tạo lô bán từ hàng nhập và ghi hao hụt khi phân loại.
function classifyGoods(p) {
  return mutate_(p, (db, tx) => {
    requireAdmin_(p.adminToken);
    const {token, line} = p;
    const id = tx.namedId('PL', token);
    if (tx.replay(id)) return {id, replayed: true};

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
      tx.add('Trái cây', [[1, [tx.lotId(line), line]],
        [5, [str_(l.color, 80), str_(l.size, 80)]],
        [8, [quantities[i]]], [10, [price]]]);
    });

    if (loss) tx.add('Hao hụt', [[1, [tx.nextId('HH'), serial_(new Date()), line, loss, receipt[5], receipt[8], lineCost_(loss, receipt[8])]],
      [8, ['Loại bỏ khi phân loại', str_(p.note, 400)]]]);

    tx.log('Phân loại', id, pending, round3_(pending - sum), 'Dòng nhập: ' + line);
    return {id, remaining: round3_(pending - sum)};
  });
}

// Cập nhật giá bán, phát hiện giá đã đổi đồng thời.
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

// Tạo đơn bán, kiểm tra tồn, thanh toán và giao hàng.
function checkout(p) {
  return mutate_(p, (db, tx) => {
    const {token, lines} = p;
    const id = tx.namedId('DH', token);
    const existingOrder = find_(db, 'Đơn bán', id);
    if (tx.replay(id, !!existingOrder)) return {id, customerId: existingOrder.v[3], replayed: true};
    const alias=idAliases_(db);

    const now = serial_(new Date());
    const mode = one_(p.mode, ['Tại vựa', 'Giao hàng'], 'Nhận hàng');
    const shipping = mode === 'Giao hàng';

    must_(Array.isArray(lines) && lines.length >= 1 && lines.length <= 60,
      'Đơn hàng cần từ 1 đến 60 mặt hàng.');
    const products = new Map(productRows_(db).map(x => [x.id, x]));
    const seen = new Set(), parsed = [];
    let subtotal = 0;

    for (const l of lines) {
      const lot = alias(id_(l.lot, 'Mã lô')), key = key_(lot);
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
    let customerId = alias(str_(p.customer, 100));
    let customer = customerId ? get_(db, 'Khách hàng', customerId).v : null;
    const createsCustomer = p.newCustomer != null;
    if (createsCustomer) {
      must_(shipping && !customerId && typeof p.newCustomer === 'object' && !Array.isArray(p.newCustomer),
        'Chỉ thêm khách mới trong đơn giao khi chưa chọn khách có sẵn.');
      customerId = tx.nextId('KH');
      const {name, phone, address} = p.newCustomer;
      customer = stageContact_(db, tx, {name, phone, address}, false, customerId, true);
    }
    must_(customer || (paid === total && !shipping),
      'Đơn nợ hoặc giao hàng phải chọn/tạo khách hàng.');
    if (paid < total || shipping) {
      if (!shipping) req_(customer[1], 'Tên khách hàng');
      phone_(String(customer[2] || ''), true);
    }
    const due = p.due ? day_(p.due, true) : '';

    tx.add('Đơn bán', [[1, [id, now, shipping ? '' : now,
      customerId, mode, 'Bán hàng', '', fee]],
      [12, [due, shipping ? 'Chờ giao' : 'Hoàn tất', str_(p.note, 400)]]]);

    parsed.forEach((l,i)=>{const line=childId_(id,i+1);tx.add('Lịch sử bán',[[1,[line,id,l.product.id,display_(l.product),'kg',l.q,l.price,l.discount,l.amount,l.product.cost,shipping?0:l.q,'']]]);if(shipping)tx.add('Chi tiết giao',[[1,[id+'-R'+String(i+1).padStart(2,'0'),'',id,line,l.product.id,'INIT',l.q,now,'','']]]);});

    if (shipping) {
      const receiver = str_(p.receiver) || customer[1] || 'Khách lẻ';
      const phone = phone_(p.phone || String(customer[2] || ''), true);
      const addr = req_(p.address || customer[3], 'Địa chỉ giao', 300);
      tx.add('Đơn cần giao', [[1, [id, receiver, phone, addr,
        (p.when==null||p.when===''?now:dateTime_(req_(p.when,'Giờ hẹn giao',16)))]],
        [7, [str_(p.courier), 'Chờ giao', '', '', str_(p.deliveryNote, 400)]]]); // Cột F là lịch sử số kiện, không ghi nữa.
    }

    payment_(tx, tx.nextId('TT'), 'Thu bán hàng',
      id, customerId, paid, p.method, p.note);
    tx.log('Tạo đơn bán', id, '', total, mode + ' · Đã thu: ' + paid + (createsCustomer ? ' · Khách mới: ' + customerId : '') + ' · Hàng tặng: ' + parsed.filter(l => l.amount === 0).map(l => l.product.id).join(','));
    return {id, customerId, total, paid, balance: total - paid};
  });
}

// Cập nhật ghi chú đơn, kiểm tra xung đột chỉnh sửa.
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

// Sửa thông tin nhận hàng ở trạng thái cho phép.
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
    const facts=tripFacts_(db);must_(!(facts.byOrder.get(id)||[]).some(l=>l.P||l.O),'Hủy chuyến chưa bàn giao hoặc xử lý hàng ngoài kho trước khi đổi thông tin.');
    const fields = {
      receiver: [2, x => req_(x, 'Người nhận')],
      phone: [3, x => phone_(x, true)],
      address: [4, x => req_(x, 'Địa chỉ giao', 300)],
      when: [5, x => dateTime_(req_(x, 'Giờ hẹn giao', 16))],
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

// Đổi trạng thái giao, xử lý xuất kho, trả hàng và COD.
function changeDelivery(p) {
  return mutate_(p, (db, tx) => {
    if (p.action === 'Đã hủy') requireAdmin_(p.adminToken);
    const event = tx.namedId('GC', p.token), id = id_(p.order, 'Mã đơn');
    const order = get_(db, 'Đơn bán', id), v = order.v;
    const d = get_(db, 'Đơn cần giao', id), current = d.v[7];
    const action = one_(p.action, [...Object.keys(DELIVERY_STATES), 'Nhận lại hàng'], 'Trạng thái giao');
    if (tx.replay(event)) return {id, replayed: true};
    if(tripFacts_(db).byOrder.has(id)){must_(action==='Đã hủy','Đơn có chuyến giao. Hãy thao tác trong Chuyến giao.');return cancelManagedDelivery_(db,tx,event,p,order);}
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
    // Ghi hao hụt và giảm xuất ròng, tránh trừ kho hai lần.
    function loss(line, q, suffix, reason, note) {
      if (q === 0) return;
      requireAdmin_(p.adminToken);
      const x=line.v;
      tx.add('Hao hụt', [[1, [tx.nextId('HH'), now, x[2],
        q, x[4], x[9], lineCost_(q, x[9]), reason, note]]]);
    }
    // Nhận lại từng dòng, tách lượng thực nhận và còn bán được.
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
      const seen=new Set(), byLine=new Map(lines.map(x=>[x.v[0],x]));
      for (const item of p.returns) {
        const lineId = id_(item.line, 'Mã dòng bán');
        const line=byLine.get(lineId);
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
        payment_(tx, tx.nextId('TT'), 'Thu bán hàng', id, v[3], paid, p.method, p.note);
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
        payment_(tx, tx.nextId('TT'), 'Chi hoàn tiền khách', id, v[3], refund, p.method, note);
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

// Ghi hao hụt trong giới hạn tồn khả dụng.
function recordLoss(p) {
  return mutate_(p, (db, tx) => {
    requireAdmin_(p.adminToken);
    const id = tx.namedId('HH', p.token);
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

// Ghi kiểm kê, chuyển loại hoặc trả hàng cho chủ vườn.
function adjustStock(p) {
  return mutate_(p, (db, tx) => {
    requireAdmin_(p.adminToken);
    const id = tx.namedId('DC', p.token);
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
    tx.add('Điều chỉnh kho', [[1, [id, childId_(id, 1), now, type, product.id, delta,
      product.unit, lineCost_(delta, product.cost)]],
      [9, [credit, supplierReturn ? product.receiptLine : '', note]]]);

    if (type === 'Chuyển loại') {
      const target = products.find(x => x.id === p.target);
      must_(target && target.id !== product.id
        && target.receiptLine === product.receiptLine
        && target.unit === product.unit && target.cost === product.cost,
        'Lô đích phải cùng dòng nhập, đơn vị và giá vốn.');
      tx.add('Điều chỉnh kho', [[1, [id, childId_(id, 2), now, type, target.id, q,
        target.unit, lineCost_(q, target.cost)]],
        [9, [0, '', note]]]);
    }
    tx.log(type, id, product.available, round3_(product.available + delta), product.id + ' · ' + note);
    return {id};
  });
}

// Tạo phiếu trả, hoàn tiền và nhập lại kho nếu có.
function returnSale(p) {
  return mutate_(p, (db, tx) => {
    requireAdmin_(p.adminToken);
    const id = tx.namedId('TH', p.token);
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
    tx.add('Lịch sử bán', [[1, [childId_(id, 1), id, original[2],
      original[3], original[4], q, price, disc, -amount,
      numeric_(original[9]), p.restock === true ? -q : 0, p.line]]]);

    payment_(tx, tx.nextId('TT'), 'Chi hoàn tiền khách',
      id, origin[3], refund, p.method, note);
    tx.log('Trả hàng', id, round3_(soldQty - returned), round3_(soldQty - newReturned), 'Đơn: ' + p.order + ' · Hoàn: ' + refund);
    return {id};
  });
}

// Ghi thu nợ hoặc hoàn tiền theo số dư của nhóm đơn.
function settleCustomer_(p, refund) {
  return mutate_(p, (db, tx) => {
    requireAdmin_(p.adminToken);
    const id = tx.namedId('TT', p.token);
    const o = get_(db, 'Đơn bán', p.order).v;
    must_(o[5] === 'Bán hàng' && o[12] === 'Hoàn tất' && o[3],
      'Cần đơn bán hoàn tất có khách hàng.');
    const amount = money_(p.amount);
    const type = refund ? 'Chi hoàn tiền khách' : 'Thu nợ khách';
    if (tx.replay(id, find_(db, 'Thanh toán', id))) return {id, replayed: true};
    const {balance, paid} = orderGroup_(db, p.order);
    const limit = refund ? Math.min(-balance, paid) : balance;
    must_(amount > 0 && amount <= limit, 'Số tiền vượt số dư hoặc không dương.');
    payment_(tx, id, type, p.order, o[3], amount, p.method, p.note);
    tx.log(type, id, balance, balance + (refund ? amount : -amount), 'Đơn: ' + p.order);
    return {id};
  });
}

// Thu nợ khách từ đơn bán đã hoàn tất.
function collectDebt(p) {
  return settleCustomer_(p, false);
}

// Hoàn khoản khách được nhận từ nhóm đơn.
function refundCustomer(p) {
  return settleCustomer_(p, true);
}

// Kiểm tra quyền và mã giao dịch trước khi ghi thanh toán quản trị.
function adminPayment_(p, applyPayment) {
  return mutate_(p, (db, tx) => {
    requireAdmin_(p.adminToken);
    const id = tx.namedId('TT', p.token);
    if (tx.replay(id, find_(db, 'Thanh toán', id))) return {id, replayed: true};
    return applyPayment(db, tx, id);
  });
}

// Ghi trả nợ hoặc thu hoàn từ chủ vườn.
function supplierPayment(p) {
  return adminPayment_(p, (db, tx, id) => {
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

// Ghi chi phí và số tiền đã thanh toán.
function recordExpense(p) {
  return mutate_(p, (db, tx) => {
    requireAdmin_(p.adminToken);
    const {token, method} = p;
    const id = tx.namedId('CP', token);
    if (tx.replay(id, find_(db, 'Chi phí', id))) return {id, replayed: true};

    const amount = money_(p.amount);
    must_(amount > 0, 'Chi phí phải lớn hơn 0.');
    const type = one_(p.type, CONFIG.expenses, 'Nhóm chi phí');
    const note = str_(p.note, 400);

    tx.add('Chi phí', [[1, [id, serial_(new Date()), type,
      amount, str_(p.reference), note]]]);
    const paid = money_(p.paid ?? amount);
    must_(paid <= amount, 'Tiền chi vượt chi phí phát sinh.');
    payment_(tx, tx.nextId('TT'), 'Chi phí vận hành', id, '', paid, method, note);
    tx.log('Ghi chi phí', id, '', amount, type + ' · Đã chi: ' + paid);
    return {id, amount, paid, balance: amount - paid};
  });
}

// Thanh toán khoản chi phí còn thiếu.
function payExpense(p) {
  return adminPayment_(p, (db, tx, id) => {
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

// Ghi bổ sung hoặc rút quỹ, không tính vào doanh thu.
function recordFund(p) {
  return adminPayment_(p, (db, tx, id) => {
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
