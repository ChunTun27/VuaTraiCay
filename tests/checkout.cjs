// Kiểm tra hai thanh thanh toán và giao dịch quản trị bằng dữ liệu trong bộ nhớ.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const snapshot = require('../scripts/preview.cjs');

const elements = new Map();
function element(id) {
  if (!elements.has(id))
    elements.set(id, {
      id,
      addEventListener() {},
      setAttribute() {},
      classList: { toggle() {} },
    });
  return elements.get(id);
}
const document = { getElementById: element, querySelectorAll: () => [], addEventListener() {} };
const ui = vm.createContext({ document, window: document, data: snapshot('receive', 'Hôm nay', true) });
const run = (code) => vm.runInContext(code, ui);
const source = fs.readFileSync('Index.html', 'utf8').split('<script>')[1].split('</script>')[0];
run(source.slice(0, source.indexOf('// ===== 09.')));
run(`
  db=data;
  session.until=Date.now()+60000;
  db.products.forEach(p=>p.stock=p.qty);
  renderSaleCart_(totals());
  App.saleQty('L0',1);
  App.saleValue('L0','quantity','2,5');
`);
function checkCart(kind, count, subtotal, extras) {
  assert.equal(element('cartBar').hidden, false);
  assert.equal(element(kind + 'CompactCount').textContent, count);
  assert.equal(element(kind + 'Subtotal').textContent, 'Tạm tính: ' + subtotal);
  assert.equal(element(kind + 'Checkout').hidden, true);
  run('App.' + kind + 'Checkout(true); App.' + kind + 'Options()');
  assert.equal(element(kind + 'Checkout').hidden, false);
  assert.equal(element(kind + 'Compact').hidden, true);
  assert.equal(element(extras).hidden, false);
  run('App.' + kind + 'Checkout(false)');
  assert.equal(element(kind + 'Compact').hidden, false);
}
checkCart('sale', '1 món · 2,5 kg', '60.000 đ', 'saleExtrasBody');
run("App.saleQty('L0',-5)");
assert.equal(element('cartBar').hidden, true);
run(`
  route='receive';
  receiveView();
  const id=receiptCatalog()[0].id;
  App.recvQty(id,10);
  App.recvValue(id,'cost','12345');
`);
checkCart('receipt', '1 món · 10 kg', '123.450 đ', 'receiptExtras');
run("App.recvValue(id,'received','0,125')");
assert.equal(run('recTotal()'), 1543);
run('App.recvQty(id,-10)');
assert.equal(element('cartBar').hidden, true);

const api = vm.createContext({});
vm.runInContext(fs.readFileSync('Code.gs', 'utf8'), api);
const rows = { 'Chủ vườn': [['S', '', '', '', 100]], 'Chi phí': [['E', '', '', 100]], 'Thanh toán': [] };
const db = { rows: (name) => rows[name].map((v, i) => ({ v, r: i + 2 })) };
api.isAdmin_ = (token) => token === 'admin';
api.serial_ = () => 1;
api.mutate_ = (p, fn) =>
  fn(db, {
    namedId: (prefix, token) => prefix + token,
    replay: (_, existing) => !!existing,
    add: (name, segments) => rows[name].push(segments[0][1]),
    log() {},
  });
for (const [operation, fields] of [
  ['supplierPayment', { supplier: 'S' }],
  ['payExpense', { expense: 'E' }],
  ['recordFund', { type: 'Thu bổ sung quỹ', note: 'Test' }],
]) {
  const args = { ...fields, amount: 50, method: 'Tiền mặt', token: operation };
  const before = rows['Thanh toán'].length;
  assert.throws(() => api[operation](args), /mở khóa/);
  args.adminToken = 'admin';
  api[operation](args);
  assert.equal(api[operation](args).replayed, true);
  assert.equal(rows['Thanh toán'].length, before + 1);
}
console.log('Checkout OK');
