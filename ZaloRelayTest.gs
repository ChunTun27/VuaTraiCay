function whProbe(){

 const start=Date.now(),lock=LockService.getUserLock();if(!lock.tryLock(1000))return;
 try{
  const p=PropertiesService.getScriptProperties(),t=(p.getProperty('ZALO_BOTTEST_TOKEN')||'').trim();
 if(!t||t===(p.getProperty('ZALO_BOT_TOKEN')||'').trim())return console.log('STOP');
 const api=(method,data={})=>{try{return JSON.parse(UrlFetchApp.fetch('https://bot-api.zaloplatforms.com/bot'+encodeURIComponent(t).replace(/%3A/gi,':')+'/'+method,{method:'post',contentType:'application/json',payload:JSON.stringify(data),followRedirects:false,muteHttpExceptions:true}).getContentText())}catch(_){return {}}};
 const hex=x=>Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,x,Utilities.Charset.UTF_8).map(n=>('0'+(n&255).toString(16)).slice(-2)).join('');
 const key=n=>p.getProperty(n);
 const b=key('VTC_TEST_PULL');
 const host='https://vtc-zalo-relay-test.trungtuanphanag.workers.dev/',url=host+'zalo';
 const call=(path,data={})=>{try{return JSON.parse(UrlFetchApp.fetch(host+path,{method:'post',headers:path==='zalo'?{'X-Bot-Api-Secret-Token':key('VTC_TEST_INBOUND')}:{'X-Queue-Key':b},payload:JSON.stringify(data),contentType:'application/json',followRedirects:false,muteHttpExceptions:true}).getContentText())}catch(_){return {}}};
 const state='VTC_TEST_TRIAL_'+hex(t).slice(0,20),owner=key(state+'_testOwner');

 const paired=!!owner&&key(state+'_once')==='sent'&&key(state)==='verified';
 const hook=api('getWebhookInfo'),me=api('getMe'),rows=call('read').events;
 const result={paired,webhook:hook.ok===true&&hook.result?.url===url,me:me.ok===true,count:rows?.length,eligible:0};
 for(const row of rows||[]){let m=JSON.parse(row.payload).message;if(m?.chat?.chat_type==='PRIVATE'&&m.chat.id===m.from.id&&hex(String(m.from.id))===owner&&m.text==='MENU')result.eligible++}
 console.log('WH3 status '+JSON.stringify(result));
 }finally{lock.releaseLock()}
}