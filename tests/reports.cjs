const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const demo = require('../scripts/preview.cjs');
const api = vm.createContext({});
vm.runInContext(fs.readFileSync('Code.gs', 'utf8'), api);
const date = '2026-03-01';
api.dateText_ = () => date;
api.isAdmin_ = token => token === 'admin';
const data = {
  'Trái cây': [['A','','','Cam','','','kg',10,10,50,'',8],['B','','','Cam','','','kg',5,20,30,'',3]],
  'Đơn bán': [
    ['O', date, date, '', '', 'Bán hàng', '', 0, 160, 0, 160, '', 'Hoàn tất'],
    ['T', date, date, '', '', 'Trả hàng', 'O', 0, -50, 0, -50, '', 'Hoàn tất']
  ],
  'Lịch sử bán': [
    ['1','O','A','Cam','kg',2,50,0,100,10,2,''],
    ['2','O','B','Cam','kg',2,30,0,60,20,2,''],
    ['3','T','A','Cam','kg',1,50,0,-50,10,-1,'1']
  ],
  'Hao hụt': [['H',date,'B',1,'kg',20,20,'Hỏng',''],['H2',date,'PN',1,'kg',10,10,'Phân loại','']]
};
const db = {rows: name => (data[name] || []).map((v,i)=>({v,r:i+2}))};
const p = {from:date,to:date,adminToken:'admin'};
function report() {
  return api.reportData_(p,api.adminQuery_(p,db));
}
const r = report();
assert.equal(r.summary.profit,30);
assert.equal(r.summary.losses,30);
const fruit = r.topProducts[0];
assert.equal(fruit.quantity,3);
assert.equal(fruit.grossProfit,60);
assert.equal(fruit.perKg,20);
assert.equal(fruit.stock,11);
assert.equal(fruit.loss,20);
assert.deepEqual(Array.from(fruit.lots,x=>x.grossProfit),[40,20]);
data['Lịch sử bán'][2][10]=0;
assert.equal(report().summary.costOfGoods,60);
data['Lịch sử bán'][2][5]=2;
assert.equal(report().topProducts[0].lots[0].perKg,null);
assert.equal(api.reportRange_(date,{period:'Tháng trước'}).to,'2026-02-28');
assert.equal(api.reportRange_('2024-03-02',{period:'Tháng trước'}).to,'2024-02-29');
assert.throws(()=>api.reportRange_(date,{period:'Tùy chọn',from:date,to:'2026-02-01'}),/366/);
assert.throws(()=>api.reportRange_(date,{period:'Tùy chọn',from:'2024-01-01',to:date}),/366/);
const weekly=demo('reports','7 ngày',true).report;
assert.equal(weekly.dailyRevenue.length,7);
assert.equal(Date.parse(weekly.from)-Date.parse(weekly.previous.from),7*86400000);
assert.equal(weekly.previous.summary.profit,
  demo('reports','Tùy chọn',true,weekly.previous.from,weekly.previous.to).report.summary.profit);
assert.equal(demo('reports','7 ngày',false).report,undefined);
assert.ok(weekly.topProducts.some(x=>x.grossProfit<0));
console.log('Reports OK');
