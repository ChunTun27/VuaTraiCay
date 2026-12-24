// Chạy từ thư mục dự án bằng node tests/backend.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const date = '2026-12-23', p = {adminToken:'admin', from:date, to:date};
const data = {
  'Khách hàng': [['C','Nam','0900000012','A','Mối sỉ',70,'Cam','Riêng'],['D','Lan','0900000013','','Khách lẻ',0,'','']],
  'Chủ vườn': [['S','Ba','0900000123','Vườn',80,'']],
  'Trái cây': [['L','R',date,'Cam','','','kg',10,10,50,'S',8,'Hàng mới']],
  'Đơn bán': [
    ['O',date,date,'C','Tại vựa','Bán hàng','',0,100,0,100,'2026-12-22','Hoàn tất',''],
    ['T',date,date,'C','Tại vựa','Trả hàng','O',0,-30,0,-30,'','Hoàn tất',''],
    ['P',date,'','C','Giao hàng','Bán hàng','',0,50,0,50,'','Chờ giao','']
  ],
  'Đơn cần giao': [['P','Nam','0900000012','A','',1,'','Chờ giao','','','']],
  'Lịch sử bán': [
    ['1','O','L','Cam','kg',2,50,0,100,10,2,''],
    ['2','T','L','Cam','kg',1,50,20,-30,10,-1,'1'],
    ['3','P','L','Cam','kg',1,50,0,50,10,'','']
  ],
  'Thanh toán': [['A',date,'Thu nợ khách','O','C',5,'Tiền mặt','',''],
    ['B',date,'Chi phí vận hành','E','',3,'Chuyển khoản','','']],
  'Chi phí': [['E',date,'Bao bì',3,'',''],['F','2026-12-22','Khác',20,'','']],
  'Hao hụt': [['H',date,'L',1,'kg',10,10,'Dập nát','']],
  'Điều chỉnh kho': [['K','K1',date,'Kiểm kê thiếu','L',-1,'kg',-10,0,'','']]
};
const db = {rows: n => (data[n] || []).map((v,i)=>({v,r:i+2}))};
const api = vm.createContext({});
vm.runInContext(fs.readFileSync('Code.gs','utf8'),api);
Object.assign(api,{db_:()=>db, isAdmin_:t=>t==='admin',dateText_:()=>date,
  mutate_:(args,fn)=>fn(db,{set:(n,r,c,values)=>data[n][r-2].splice(c-1,values.length,...values),log(){}})});
for(const name of ['getDashboard','getReports','getDebtReport','getInventoryHistory',
  'getTransactions','getExpenses','updateDeliveryInfo','updateContact']){
  assert.throws(()=>api[name]({}),/mở khóa/);
}
assert.throws(()=>api.getReports({...p,to:'2026-12-01'}),/Khoảng ngày/);
const report = api.getReports(p);
assert.equal(report.summary.profit,37);
assert.equal(report.summary.orderCount,1);
assert.equal(report.topProducts[0].quantity,1);
assert.equal(report.topCustomers[0].revenue,70);
assert.equal(api.getDashboard(p).lowStockItems[0].available,7);
assert.equal(api.getDashboard({...p,thresholds:{kg:5}}).lowStock,0);
assert.equal(api.getDashboard(p).pendingDeliveries,1);
assert.equal(api.getDebtReport(p).overdueAmount,70);
assert.equal(api.getExpenses(p).total,3);
assert.equal(api.getTransactions(p).transferOut,3);
assert.equal(api.getTransactions(p).cashIn,5);
assert.equal(api.getInventoryHistory({...p,lot:'L'}).losses.length,1);
assert.equal(api.getSnapshot().customers[0].note,undefined);
assert.equal(api.getSnapshot().orders[0].balance,undefined);
assert.throws(()=>api.updateContact({...p,kind:'customer',id:'C',phone:'0900000013'}),/đã tồn tại/);
api.updateContact({...p,kind:'customer',id:'C',name:'Minh'});
api.updateContact({...p,kind:'supplier',id:'S',address:'B'});
assert.equal(api.getSnapshot(p).customers[0].name,'Minh');
assert.equal(api.getSnapshot(p).customers[0].debt,70);
assert.equal(api.getSnapshot(p).suppliers[0].debt,80);
api.serial_=()=>1;
api.updateDeliveryInfo({...p,order:'P',address:'B',when:date+'T12:30',courier:'Tú'});
assert.equal(api.getSnapshot(p).orders[0].delivery.when,date+'T12:30');
data['Đơn cần giao'][0][7]='Đang giao';
assert.throws(()=>api.updateDeliveryInfo({...p,order:'P',address:'C'}),/Chỉ sửa/);

assert.equal(api.lineCost_(-0.125, 12), -2);
assert.equal(api.lineCost_(0.125, 12), 2);
assert.equal(api.phoneKey_('+84 901.234-567'),api.phoneKey_('0901234567'));
assert.equal(api.units_(1.25,'kg'),1.25);
assert.throws(()=>api.units_(1.25,'quả'),/nguyên/);
assert.throws(()=>api.checkFormulas_('Đơn bán',25,[]),/I25/);
assert.throws(()=>api.auditDatabase({}),/mở khóa/);
assert.throws(()=>api.refundCustomer({}),/mở khóa/);
data['Điều chỉnh kho'].push(['X','X1',date,'Trả chủ vườn','L',-1,'kg',-100000,60000,'R','']);
assert.equal(api.getReports(p).summary.profit,37-40000);

data['Đơn bán'][0].splice(9,2,100,0);
data['Đơn bán'].push(['O2',date,date,'C','Tại vựa','Bán hàng','',0,30,0,30,'','Hoàn tất','']);
data['Khách hàng'][0][5]=0;
const debt=api.getDebtReport(p);
assert.equal(debt.customerNet,0);
assert.equal(debt.customerDebt,30);
assert.equal(debt.customerCredit,30);
assert.equal(debt.credits[0].id,'O');
assert.equal(debt.orders[0].id,'O2');
assert.equal(debt.customers[0].id,'C');
const refund={...p,order:'O',amount:30,method:'Tiền mặt',token:'refund-test-123'};
api.serial_=()=>1;
const logged=new Map();
api.mutate_=(args,fn)=>fn(db,{replay(id,exists){
  if(!exists) return false;
  if(logged.get(id)!==JSON.stringify(args)) throw Error('Mã yêu cầu đã dùng');
  return true;
},add:(name,segments)=>data[name].push(segments[0][1]),log(action,id){logged.set(id,JSON.stringify(args))}});
assert.throws(()=>api.refundCustomer({...refund,amount:31}),/vượt/);
assert.throws(()=>api.refundCustomer({...refund,order:'O2'}),/vượt/);
api.refundCustomer(refund);
assert.equal(data['Thanh toán'].at(-1)[2],'Chi hoàn tiền khách');
assert.equal(api.refundCustomer(refund).replayed,true);
assert.throws(()=>api.refundCustomer({...refund,amount:1}),/đã dùng/);
assert.throws(()=>api.collectDebt(refund),/đã dùng/);
api.recordLoss({...p,lot:'L',quantity:0.25,reason:'Hao cân',token:'loss-test-123'});
assert.equal(data['Hao hụt'].at(-1)[6],3);
api.adjustStock({...p,lot:'L',quantity:0.25,type:'Kiểm kê thiếu',note:'test',token:'adjust-test-123'});
assert.equal(data['Điều chỉnh kho'].at(-1)[7],-3);
data['Trái cây'][0][11]=0;
assert.throws(()=>api.productRows_(db),/giữ vượt tồn/);

// Chạy db_ và auditDatabase thật với giao diện Sheet giả lập.
const audit=vm.createContext({});
vm.runInContext(fs.readFileSync('Code.gs','utf8'),audit);
const headers=vm.runInContext('EXPECTED_HEADERS',audit);
const inputs={'Doanh thu':[[date,'','','','','','','',1000]]};
audit.dateText_=()=>date;
let broken=false;
audit.isAdmin_=()=>true;
audit.PropertiesService={getScriptProperties:()=>({getProperty:()=>''})};
audit.SpreadsheetApp={getActiveSpreadsheet:()=>({
  getSheetByName:name=>({
    getMaxRows:()=>15000,getMaxColumns:()=>20,
    getLastRow:()=>1+(inputs[name]||[]).length,
    getRange:row=>({
      getValues:()=>row===1?[headers[name]]:inputs[name],
      getFormulasR1C1:()=>[headers[name].map(()=>'=RC[-1]'),
        headers[name].map((_,i)=>broken && name==='Đơn bán' && i===8?'':'=RC[-1]')]
    })
  })
})};
assert.equal(audit.auditDatabase(p).ok,true);
broken=true;
assert.match(audit.auditDatabase(p).issues[0],/I3/);
broken=false;
inputs['Khách hàng']=[['KH1'],['kh1']];
assert.match(audit.auditDatabase(p).issues[0],/trùng mã/);
inputs['Khách hàng']=[['','Nam']];
assert.match(audit.auditDatabase(p).issues[0],/thiếu mã/);
inputs['Khách hàng']=[];
inputs['Lịch sử bán']=[['D','O','L','','',1,5,0,5,2,1]];
assert.match(audit.auditDatabase(p).issues[0],/thiếu đơn hoặc lô/);

// Bộ chứng từ khớp nhau, có đơn trả hàng và giữ kho cho đơn giao.
Object.assign(inputs, {
  'Chủ vườn': [['S','Ba','','',80]],
  'Khách hàng': [['C','Nam','0900000012','','Khách lẻ',65]],
  'Phiếu nhập': [['PN','R',api.day_(date,true),'S','Cam','kg',10,10,10,100,10,0,0]],
  'Trái cây': [['L','R',date,'Cam','','','kg',10,10,50,'Ba',7,'Hàng mới']],
  'Đơn bán': data['Đơn bán'].slice(0,3).map(v=>v.slice()),
  'Đơn cần giao': [['P','Nam','0900000012','A',date,1,'','Chờ giao']],
  'Lịch sử bán': data['Lịch sử bán'],
  'Thanh toán': [...data['Thanh toán'].slice(0,2),['I',api.day_(date,true),'Chi nhập hàng','PN','S',20,'Tiền mặt']],
  'Hao hụt': data['Hao hụt'].slice(0,1),
  'Điều chỉnh kho': data['Điều chỉnh kho'].slice(0,1),
  'Chi phí': data['Chi phí'].slice(0,1)
});
inputs['Đơn bán'][0].splice(9,2,5,95);
const errors=()=>audit.auditDatabase(p).issues.join('\n');
assert.equal(errors(),'');
function corrupt(name,row,col,value,pattern) {
  const v=inputs[name][row], before=v[col];
  v[col]=value;
  try { assert.match(errors(),pattern); } finally { v[col]=before; }
}
corrupt('Trái cây',0,11,8,/Sai tồn/);
corrupt('Lịch sử bán',1,5,3,/Trả vượt/);
corrupt('Đơn cần giao',0,7,'Đã giao',/trạng thái giao/);
corrupt('Thanh toán',0,4,'D',/Sai thanh toán hoặc chứng từ/);
corrupt('Thanh toán',1,5,30,/chi phí E/);
corrupt('Chủ vườn',0,4,0,/công nợ chủ vườn/);
corrupt('Điều chỉnh kho',0,3,'Chuyển loại',/cặp chuyển loại/);
corrupt('Hao hụt',0,2,'unknown',/nguồn/);
broken=true;
corrupt('Thanh toán',0,5,6,/Sai dư nợ khách/);
broken=false;
assert.throws(()=>audit.get_(audit.db_(),'Khách hàng','c'),/khớp chính xác/);
assert.throws(()=>audit.money_('  '),/hợp lệ/);

// Ghi theo lô, đọc lại chữ ký trong nhật ký, từ chối yêu cầu khác nội dung.
const crypto=require('node:crypto');
audit.Utilities={
  DigestAlgorithm:{SHA_256:'sha256'},Charset:{UTF_8:'utf8'},
  computeDigest:(algo,str)=>crypto.createHash(algo).update(str).digest(),
  base64EncodeWebSafe:b=>b.toString('base64url')+'=',formatDate:()=>date
};
audit.Session={getTemporaryActiveUserKey:()=>'user'};
audit.SpreadsheetApp.flush=()=>{};
let batch;
audit.Sheets={Spreadsheets:{batchUpdate:body=>{batch=body.requests;}}};
const live=audit.db_(), journal=[];
live.ss.getId=()=>1;
live.map['Nhật ký thao tác']={
  getSheetId:()=>2,getLastRow:()=>journal.length+1,
  getRange:r=>({getValue:()=>journal[r-2],createTextFinder:()=>({
    matchEntireCell(){return this},matchCase(){return this},
    findAll:()=>journal.map((_,i)=>({getRow:()=>i+2}))
  })})
};
live.map['Hao hụt'].getSheetId=()=>3;
const args={token:'token-12345678',quantity:1,adminToken:'a'};
const tx=audit.tx_(live,args);
assert.equal(tx.replay('HH-1',false),false);
tx.set('Hao hụt',2,9,['test']);
tx.log('Ghi hao hụt','HH-1');
inputs['Trái cây'][0][11]=999;
assert.throws(()=>tx.commit('a'),/Sai tồn/);
assert.equal(batch,undefined);
inputs['Trái cây'][0][11]=7;
tx.commit('a');
journal.push(batch.at(-1).appendCells.rows[0].values[7].userEnteredValue.stringValue);
assert.equal(audit.tx_(live,{quantity:1,adminToken:'b',token:args.token}).replay('HH-1',true),true);
assert.throws(()=>audit.tx_(live,{...args,quantity:2}).replay('HH-1',true),/đã dùng/);
assert.throws(()=>audit.tx_(live,args).replay('HH-1',false),/đã dùng/);
journal[0]='Nhật ký cũ';
assert.throws(()=>audit.tx_(live,args).replay('HH-1',true),/thiếu nhật ký/);
const template=Array(14).fill('=RC[-1]');
const wrong=template.slice();
wrong[8]='=0';
assert.throws(()=>audit.checkFormulas_('Đơn bán',3,wrong,template),/sai công thức I3/);
journal.length=0;
const add=audit.tx_(live,args);
live.map['Hao hụt'].getRange=()=>({
  getValues:()=>[Array(9).fill('')],getFormulasR1C1:()=>[Array(9).fill('')]
});
add.add('Hao hụt',[[1,['HH-test']]]);
assert.throws(()=>add.add('Hao hụt',[[1,['hh-TEST']]]),/trùng mã/);
assert.throws(()=>add.add('Hao hụt',[[1,['h']]]),/trùng mã/);
console.log('OK');
