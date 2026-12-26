// Chỉ bot thử, không đọc dữ liệu cửa hàng. Chạy thủ công từ IDE.
function relayInspectTest(){
 const lock=LockService.getUserLock();if(!lock.tryLock(1000))return;
 try{relayInspectOnly_()}finally{lock.releaseLock()}
}
function relayInspectOnly_(){
 const p=PropertiesService.getScriptProperties(),t=(p.getProperty('ZALO_BOTTEST_TOKEN')||'').trim();
 if(!t||t===(p.getProperty('ZALO_BOT_TOKEN')||'').trim())return console.log('STOP');
 const api=(method,data={})=>{try{return JSON.parse(UrlFetchApp.fetch('https://bot-api.zaloplatforms.com/bot'+encodeURIComponent(t).replace(/%3A/gi,':')+'/'+method,{method:'post',contentType:'application/json',payload:JSON.stringify(data),followRedirects:false,muteHttpExceptions:true}).getContentText())}catch(_){return {}}};
 const me=api('getMe');if(me.ok!==true||!me.result)return console.log('STOP identity');
 const hex=x=>Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,x,Utilities.Charset.UTF_8).map(n=>('0'+(n&255).toString(16)).slice(-2)).join('');
 const key=n=>p.getProperty(n);
 const b=key('VTC_TEST_PULL');
 const host='https://vtc-zalo-relay-test.trungtuanphanag.workers.dev/',url=host+'zalo';
 const call=(path,data={})=>{try{return JSON.parse(UrlFetchApp.fetch(host+path,{method:'post',headers:{'X-Queue-Key':b},payload:JSON.stringify(data),contentType:'application/json',followRedirects:false,muteHttpExceptions:true}).getContentText())}catch(_){return {}}};
 const info=()=>api('getWebhookInfo'),absent=x=>x.ok===true&&x.result?.url===''||x.ok===false&&Number(x.error_code)===404&&/^not found$/i.test(x.description||'');
 const prior=info();console.log('TEST status='+[prior.ok,Number(prior.error_code),absent(prior),prior.result?.url===url].join(','));
 const rows=()=>call('read').events;
 if(!Array.isArray(rows())){console.log('queue unavailable');return}
 const match=x=>x.ok===true&&x.result?.url===url;
 const state='VTC_TEST_TRIAL_'+hex(t).slice(0,20);
 if(p.getProperty(state)!=='verified'||!match(prior))return console.log('TEST stopped');
 const batch=rows();console.log('TEST rows='+batch.length);
 const msgs=batch.map(r=>JSON.parse(r.payload).message);
 console.log('TEST profiles='+new Set(msgs.map(m=>String(m.from.id))).size+' owners='+zbIDs_(p.getProperty('ZALO_OWNER_IDS')).length);
 msgs.forEach((m,i)=>console.log('TEST row='+[i,Utilities.formatDate(new Date(Number(m.date)),'Asia/Ho_Chi_Minh','HHmmss'),m.chat.chat_type==='PRIVATE',m.chat.id===m.from.id,m.text.trim().toUpperCase()==='MENU',zbRole_(String(m.from.id))==='owner'].join(',')));
}

// Chỉ bot thử, không đọc dữ liệu cửa hàng. Chạy thủ công từ IDE.
function relayTestMenu(){
 const lock=LockService.getUserLock();if(!lock.tryLock(1000))return;
 try{relayMenuOnce_()}finally{lock.releaseLock()}
}
function relayMenuOnce_(){
 const p=PropertiesService.getScriptProperties(),t=(p.getProperty('ZALO_BOTTEST_TOKEN')||'').trim();
 if(!t||t===(p.getProperty('ZALO_BOT_TOKEN')||'').trim())return console.log('STOP');
 const api=(method,data={})=>{try{return JSON.parse(UrlFetchApp.fetch('https://bot-api.zaloplatforms.com/bot'+encodeURIComponent(t).replace(/%3A/gi,':')+'/'+method,{method:'post',contentType:'application/json',payload:JSON.stringify(data),followRedirects:false,muteHttpExceptions:true}).getContentText())}catch(_){return {}}};
 const me=api('getMe');if(me.ok!==true||!me.result)return console.log('STOP identity');
 const hex=x=>Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,x,Utilities.Charset.UTF_8).map(n=>('0'+(n&255).toString(16)).slice(-2)).join('');
 const key=n=>p.getProperty(n);
 const b=key('VTC_TEST_PULL');
 const host='https://vtc-zalo-relay-test.trungtuanphanag.workers.dev/',url=host+'zalo';
 const call=(path,data={})=>{try{return JSON.parse(UrlFetchApp.fetch(host+path,{method:'post',headers:{'X-Queue-Key':b},payload:JSON.stringify(data),contentType:'application/json',followRedirects:false,muteHttpExceptions:true}).getContentText())}catch(_){return {}}};
 const info=()=>api('getWebhookInfo'),absent=x=>x.ok===true&&x.result?.url===''||x.ok===false&&Number(x.error_code)===404&&/^not found$/i.test(x.description||'');
 const prior=info();console.log('TEST status='+[prior.ok,Number(prior.error_code),absent(prior),prior.result?.url===url].join(','));
 const rows=()=>call('read').events;
 if(!Array.isArray(rows())){console.log('queue unavailable');return}
 const match=x=>x.ok===true&&x.result?.url===url;
 const state='VTC_TEST_TRIAL_'+hex(t).slice(0,20);
 if(p.getProperty(state)!=='verified'||!match(prior))return console.log('TEST stopped');
 const batch=rows();console.log('TEST rows='+batch.length);
 for(const row of batch){
   const m=JSON.parse(row.payload).message;
   if(!m?.from?.id||m.chat?.chat_type!=='PRIVATE'||m.chat.id!==m.from.id||m.text.trim().toUpperCase()!=='MENU'||zbRole_(String(m.from.id))!=='owner'){console.log('TEST not owner or invalid');continue}
   const marker=state+'_once';
   if(p.getProperty(marker)==='sent:'+hex(String(m.message_id))){console.log('TEST ack='+call('ack',{seq:row.seq}).ok);continue}
   if(p.getProperty(marker))return console.log('TEST already attempted');
   p.setProperty(marker,'attempt');
   const result=api('sendMessage',{chat_id:m.chat.id,text:'MENU • Bot thử Vựa trái cây đã nhận tin qua webhook. Không ghi đơn hàng.'});
   if(result.ok!==true)return console.log('TEST unknown or rejected');
   p.setProperty(marker,'sent:'+hex(String(m.message_id)));
   console.log('TEST sent ack='+call('ack',{seq:row.seq}).ok);return;
 }
}
