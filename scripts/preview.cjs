// Chạy từ thư mục dự án. Chỉ đọc Code.gs và dữ liệu mẫu bên dưới.
const fs = require('node:fs');
const http = require('node:http');
const vm = require('node:vm');

function snapshot(page, period, admin, from, to) {
  const date = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' }).format(new Date());
  const fruit = [
    ['Cam sành', 35, 15000, 24000],
    ['Xoài cát Hòa Lộc', 6, 35000, 55000],
    ['Bưởi da xanh', 42, 22000, 36000],
    ['Thanh long ruột đỏ', 0, 12000, 21000],
    ['Sầu riêng Ri6', 18.5, 72000, 99000],
    ['Măng cụt', 28, 33000, 49000],
    ['Chôm chôm Thái', 3, 19000, 32000],
    ['Dưa hấu', 80, 9000, 15000],
  ];
  const data = {
    'Khách hàng': [
      ['KH1', 'Chị Mai', '0900000012', 'Chợ A', 'Mối sỉ', 48000, 'Cam sành', 'Giao buổi sáng'],
      ['KH2', 'Anh Nam', '0900000013', '12 Đường Mẫu', 'Khách lẻ', 0, '', ''],
    ],
    'Chủ vườn': [['CV1', 'Vườn chú Ba', '0900000123', 'Bến Tre', 1500000, '']],
    'Trái cây': fruit.map(([name, q, cost, price], i) => [
      'L' + i,
      'R' + i,
      date,
      name,
      '',
      'Loại 1',
      'kg',
      q + (i === 0 ? 2 : i === 3 ? 10 : 0),
      cost,
      price,
      'CV1',
      q,
      '',
    ]),
    'Phiếu nhập': [
      ['PN1', 'R8', date, 'CV1', 'Ổi lê', 'kg', 50, 50, 10000, 500000, 0, 0, 50, 'Chờ phân loại', ''],
    ],
    'Đơn bán': [
      ['DH1', date + 'T08:25', date + 'T08:25', 'KH1', 'Tại vựa', 'Bán hàng', '', 0, 48000, 0, 48000, date, 'Hoàn tất', ''],
      ['DH2', date + 'T09:10', '', 'KH2', 'Giao hàng', 'Bán hàng', '', 0, 55000, 0, 55000, '', 'Chờ giao', ''],
    ],
    'Đơn cần giao': [
      ['DH2', 'Anh Nam', '0900000013', '12 Đường Mẫu', date + 'T16:00', 1, '', 'Chờ giao', '', '', ''],
    ],
    'Lịch sử bán': [
      ['CT1', 'DH1', 'L0', 'Cam sành', 'kg', 2, 24000, 0, 48000, 15000, 2, ''],
      ['CT2', 'DH2', 'L1', 'Xoài cát Hòa Lộc', 'kg', 1, 55000, 0, 55000, 35000, 0, ''],
    ],
    'Chi phí': [['CP1', date, 'Bao bì', 5000, '', '']],
    'Thanh toán': [['TT1', date, 'Chi phí vận hành', 'CP1', '', 5000, 'Tiền mặt', '', '']],
  };
  const basket = [[0, 10], [1, 3], [2, 2.5], [5, 4], [7, 5]];
  let totalDue = 0;
  for (const [i, kg] of basket) {
    const [name, , cost, price] = fruit[i];
    const amount = Math.round(kg * price);
    totalDue += amount;
    data['Lịch sử bán'].push(['DH3-' + i, 'DH3', 'L' + i, name, 'kg', kg, price, 0, amount, cost, 0, '']);
  }
  data['Đơn bán'].push([
    'DH3', date + 'T10:15', '', 'KH1', 'Giao hàng', 'Bán hàng', '', 0, totalDue, 0, totalDue, '', 'Chờ giao', '',
  ]);
  data['Đơn cần giao'].push([
    'DH3', 'Chị Mai', '0900000012', 'Chợ A', date + 'T15:30', 3, '', 'Chờ giao', '', '', '',
  ]);
  if (admin && page === 'reports') {
    data['Doanh thu'] = [[date, '', '', '', '', '', '', '', 2000000]];
    data['Hao hụt'] = [];
    for (let d = 0; d < 75; d++) {
      const day = new Date(Date.parse(date) - d * 86400000).toISOString().slice(0, 10);
      const id = 'M' + d;
      let total = 0;
      fruit.forEach(([name, q, cost, price], i) => {
        const kg = 2 + ((d * 13 + i * 7 + d * i) % 29);
        const salePrice = i === 3 ? 10500 : price;
        const lot = i === 0 && d % 2 ? 'L8' : 'L' + i;
        total += kg * salePrice;
        data['Lịch sử bán'].push([
          id + '-' + i,
          id,
          lot,
          name,
          'kg',
          kg,
          salePrice,
          0,
          kg * salePrice,
          cost,
          kg,
          '',
        ]);
      });
      data['Đơn bán'].push([
        id,
        day + 'T07:30',
        day + 'T07:30',
        d % 3 ? 'KH1' : 'KH2',
        'Tại vựa',
        'Bán hàng',
        '',
        0,
        total,
        total,
        0,
        '',
        'Hoàn tất',
        '',
      ]);
      data['Thanh toán'].push([
        'T' + id,
        day,
        'Thu bán hàng',
        id,
        d % 3 ? 'KH1' : 'KH2',
        total,
        'Chuyển khoản',
        '',
        '',
      ]);
      data['Chi phí'].push(['E' + id, day, 'Vận chuyển', d === 3 ? 2200000 : 90000 + d * 900, '', '']);
      data['Hao hụt'].push(['H' + id, day, 'L0', 2, 'kg', 15000, 30000, 'Dập nát', '']);
    }
    data['Trái cây'].push([
      'L8',
      'R8A',
      date,
      'Cam sành',
      '',
      'Loại 2',
      'kg',
      520,
      15000,
      24000,
      'CV1',
      0,
      '',
    ]);
  }
  const api = vm.createContext({});
  vm.runInContext(fs.readFileSync('Code.gs', 'utf8'), api);
  api.dateText_ = () => date;
  api.isAdmin_ = () => admin;
  api.db_ = () => ({ rows: (name) => (data[name] || []).map((v, i) => ({ v, r: i + 2 })) });
  return api.getSnapshot({
    page,
    period,
    from,
    to,
    includeCash: page === 'reports',
    adminToken: admin ? 'demo' : '',
  });
}

function preview() {
  const version = () => ['Index.html', 'Code.gs'].map((f) => fs.statSync(f).mtimeMs).join('-');
  const server = http.createServer((req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      const { pathname, searchParams: q } = new URL(req.url, 'http://localhost');
      if (pathname === '/version') return res.end(version());
      if (pathname === '/snapshot') {
        res.setHeader('Content-Type', 'application/json');
        return res.end(
          JSON.stringify(
            snapshot(q.get('page'), q.get('period'), q.get('admin') === 'true', q.get('from'), q.get('to'))
          )
        );
      }
      if (!['/', '/Index.html'].includes(pathname)) return res.writeHead(404).end();
      const html = fs.readFileSync('Index.html', 'utf8');
      const start = 'if (!window.pinSetup)';
      if (!html.includes(start)) throw Error('Không tìm thấy đoạn khởi tạo trong Index.html');
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.end(
        html.replace(
          start,
          () => `
        document.title = '[DEMO] ' + document.title;
        GAS.call = async (name,p) => {
          if (name === 'unlockAdmin' && p === '123456') return {token:'demo',expires:Date.now()+3600000};
          if (name === 'unlockAdmin') throw Error('PIN thử là 123456');
          if (name !== 'getSnapshot') throw Error('Chỉ xem thử');
          const query = new URLSearchParams({page:p.page,period:p.period,from:p.from||'',to:p.to||'',admin:p.adminToken==='demo'});
          const response = await fetch('/snapshot?' + query);
          if (!response.ok) throw Error(await response.text());
          return response.json();
        };
        write = async () => notify('Bản xem thử không lưu giao dịch.',true);
        setInterval(async () => {
          try {
            const response = await fetch('/version');
            if (response.ok && await response.text() !== '${version()}') location.reload();
          } catch {}
        }, 1000);
        ${start}`
        )
      );
    } catch (error) {
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' }).end(error.message);
    }
  });
  const host = '127.0.0.1';
  let port = 5173;
  server.on('error', async (error) => {
    if (error.code !== 'EADDRINUSE') {
      console.error('Không mở được bản xem thử:', error.message);
      process.exitCode = 1;
      return;
    }
    const url = `http://${host}:${port}`;
    try {
      const response = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(1500) });
      if (response.ok && (await response.text()).includes("document.title = '[DEMO] '")) {
        console.log(`Demo đang chạy tại ${url} · PIN 123456 · Mở trực tiếp trong trình duyệt`);
        return;
      }
    } catch {
      /* Cổng có thể đang chạy dịch vụ khác. */
    }
    port = port < 5182 ? port + 1 : 0;
    server.listen(port, host);
  });
  server.on('listening', () => {
    console.log(`Xem thử http://${host}:${server.address().port} · PIN 123456 · Ctrl+C để dừng`);
  });
  server.listen(port, host);
}
if (require.main === module) preview();
module.exports = snapshot;
