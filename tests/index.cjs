// Kiểm tra giao diện với Code.gs trong bộ nhớ, không kết nối Google.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const today='2026-12-24';
const rows={
  'Trái cây':[['L','R',today,'Cam','','','kg',10,10,50,'S',8,'Hàng mới']],
  'Đơn bán':[['P',today,'','C','Giao hàng','Bán hàng','',0,50,0,50,'','Chờ giao','']],
  'Đơn cần giao':[['P','Nam','0900000012','A','',1,'','Chờ giao','','','']],
  'Lịch sử bán':[['3','P','L','Cam','kg',1,50,0,50,10,'','']]
};
const api=vm.createContext({});
vm.runInContext(fs.readFileSync('Code.gs','utf8'),api);
Object.assign(api,{
  db_:()=>({rows:name=>(rows[name]||[]).map((v,i)=>({v,r:i+2}))}),
  dateText_:()=>today,isAdmin_:t=>t==='admin',
  unlockAdmin:pin=>{assert.equal(pin,'126789');return {token:'admin',expires:Date.now()+60000}},
  lockAdmin:()=>({ok:true})
});
const elements={},calls=[];
const element=id=>elements[id]??={hidden:true,addEventListener(){},replaceChildren(){},classList:{toggle(){}}};
const google={script:{run:{withSuccessHandler(ok){
  return {withFailureHandler(fail){
    return new Proxy({},{get:(_,name)=>payload=>{
      calls.push({name,payload});
      try{ok(api[name](payload))}catch(e){fail(e)}
    }});
  }};
}}}};
const ui=vm.createContext({performance,document:{getElementById:element,body:{style:{}}},google,crypto:require('node:crypto'),
  scrollTo(){},setInterval(){},setTimeout(){},clearTimeout(){}});
ui.window=ui;
const run=s=>vm.runInContext(s,ui);
run(fs.readFileSync('Index.html','utf8').split('<script>')[1].split('</script>')[0]);
(async()=>{
  await new Promise(setImmediate);
  assert.equal(run("available(prod('L'))"),7);
  assert.equal(run("prod('L').cost"),undefined);
  assert.equal(run("saleLines().length"),0);
  const checkout=api.checkout;
  api.checkout=()=>{throw Error('Tồn đã thay đổi')};
  await run("App.saleQty('L',1);App.checkout()");
  assert.equal(run('saleLines().length'),1);
  const first=calls.at(-1).payload;
  assert.equal(first.lines[0].total,50);
  api.serial_=()=>1;
  api.mutate_=(p,fn)=>fn(api.db_(),{add(){},log(){},replay:()=>false});
  api.checkout=checkout;
  await run("App.checkout()");
  assert.equal(calls.filter(c=>c.name==='checkout').at(-1).payload.token,first.token);
  assert.equal(run('saleLines().length'),0,element('toast').textContent);
  run('App.role()');
  for(const digit of '126789')await run('App.key('+digit+')');
  await run("App.key('ok')");
  assert.equal(run("prod('L').cost"),10);
  for(const page of ['dash','receive','orders','stock','more','contacts','finance','reports']){
    await run('App.go("'+page+'")');
    assert.doesNotMatch(element('page').innerHTML,/Không tải được|undefined|NaN/);
  }
  await run('App.role()');
  assert.equal(run("prod('L').cost"),undefined);
  console.log('Index + Code.gs OK');
})().catch(e=>{console.error(e);process.exitCode=1});
