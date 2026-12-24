// So sánh dữ liệu trả về giữa bộ đọc cũ và đọc gộp, không kết nối Google.
const fs = require('node:fs'), vm = require('node:vm'), assert = require('node:assert/strict');
const api = vm.createContext({});
vm.runInContext(fs.readFileSync('Code.gs','utf8'),api);
const headers = vm.runInContext('EXPECTED_HEADERS',api);
const date = '2026-12-23';
const data = {
  'Trái cây': [['L','R',date,'Cam','','','kg',10,10,50,'S',8,'Hàng mới']],
  'Khách hàng': [['C','Nam','0900000012','A','Mối sỉ',50,'Cam','Riêng']],
  'Đơn bán': [['P',date,'','C','Giao hàng','Bán hàng','',0,50,0,50,'','Chờ giao','']],
  'Đơn cần giao': [['P','Nam','0900000012','A','',1,'','Chờ giao','','','']],
  'Lịch sử bán': [['3','P','L','Cam','kg',1,50,0,50,10,'','']],
  'Thanh toán': [['A',date,'Thu nợ khách','O','C',5,'Chuyển khoản','','']],
  'Chi phí': [['E',date,'Bao bì',3,'','']]
};
let count = 0;
api.dateText_=()=>date;
api.isAdmin_=t=>t==='admin';
api.PropertiesService={getScriptProperties:()=>({getProperty:()=>'test'})};
api.Sheets={Spreadsheets:{Values:{batchGet(id,{ranges}){
  count++;
  return {valueRanges:ranges.map(range=>{
    const n=range.split("'")[1];
    const rows=(data[n]||[]).map(v=>{
      const row=v.slice();
      while(row.length && row.at(-1)==='') row.pop();
      return row;
    });
    return {values:[headers[n],...rows,[],['','']]};
  })};
}}}};
const reader=api.db_;
for(const page of ['sales','finance','reports']){
  for(const adminToken of ['', 'admin']){
    const query={page,adminToken,includeCash:page!=='sales',period:'7 ngày'};
    api.db_=()=>({rows:n=>(data[n]||[]).map((v,i)=>({v,r:i+2}))});
    const expected=api.getSnapshot(query);
    api.db_=reader;
    count=0;
    const result=api.getSnapshot(query);
    assert.equal(count,1);
    assert.deepEqual(JSON.parse(JSON.stringify(result)),JSON.parse(JSON.stringify(expected)));
    assert.equal(result.products[0].available,7);
    if(!adminToken) assert.equal(result.report,undefined);
    else if(page!=='sales') assert.equal(result.bankIn,5);
  }
}
data['Khách hàng'].push(data['Khách hàng'][0]);
assert.throws(()=>api.getSnapshot(),/trùng mã/);
console.log('Snapshot OK');
