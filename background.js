importScripts('notification.js','trace.js','trace-api.js','sheet-api.js');
const ALTEA='https://tc345.resdesktop.altea.amadeus.com/';
const validSender=sender=>sender.id===chrome.runtime.id&&Boolean(sender.tab)&&Boolean(sender.url?.startsWith(ALTEA));

// ---- Giữ vé: thông báo sau khi giữ thành công ----
const pending=new Map(),completed=new Map();
function bookingComplete(message,sender,respond){
  if(!validSender(sender)){respond({error:'Nguồn gửi không hợp lệ.'});return;}
  let key;
  try{ToolHelperNotification.payloads(message.payload);key=message.payload.pnr;}catch(error){respond({error:error.message});return;}
  if(completed.has(key)){respond({results:completed.get(key)});return;}
  if(!pending.has(key))pending.set(key,ToolHelperNotification.notify(message.payload).then(results=>{completed.set(key,results);return results;}).finally(()=>pending.delete(key)));
  pending.get(key).then(results=>respond({results})).catch(error=>respond({error:error.message}));
  return true;
}

// ---- Đổi vé: API trace (key nhân viên chỉ đọc ở đây, không gửi cho trang) ----
const traceApi=ToolHelperTraceApi.client({getKey:async()=>{
  const {agentKey}=await chrome.storage.local.get('agentKey');
  if(typeof agentKey!=='string'||!agentKey){const error=new Error('Chưa nhập key nhân viên. Bấm "Cài đặt key nhân viên".');error.status=401;throw error;}
  return agentKey;
}});
const traceHandlers={
  'trace-lookup':code=>traceApi.lookup(code),
  'trace-build-ss':(code,m)=>traceApi.buildSS(code,m.text),
  'trace-build-fxq':(code,m)=>traceApi.buildFXQ(code,m.text),
  'trace-compare':(code,m)=>traceApi.comparePrice(code,m.prices),
  'trace-use':(code,m)=>traceApi.use(code,m.result,m.note)
};
function trace(message,sender,respond){
  if(!validSender(sender)){respond({error:'Nguồn gửi không hợp lệ.'});return;}
  let code;
  try{code=ToolHelperTrace.normalizeCode(message.code);}catch(error){respond({error:error.message});return;}
  traceHandlers[message.type](code,message).then(data=>respond({data}),error=>respond({error:error.message,status:error.status||0}));
  return true;
}

// ---- Check vé theo Google Sheet: link Web App + token chỉ đọc ở đây ----
const sheetApi=ToolHelperSheetApi.client({getConfig:async()=>{
  const {sheetUrl,sheetToken}=await chrome.storage.local.get(['sheetUrl','sheetToken']);
  if(!sheetUrl||!sheetToken)throw new Error('Chưa cài link Web App / token Google Sheet. Bấm ⚙ → "Cài đặt Google Sheet".');
  return {url:sheetUrl,token:sheetToken};
}});
const sheetHandlers={
  'sheet-next':m=>sheetApi.next(Math.min(Math.max(Number.parseInt(m.limit,10)||50,1),ToolHelperSheetApi.MAX_LIMIT)),
  'sheet-submit':m=>sheetApi.submit(Array.isArray(m.results)?m.results:[],Array.isArray(m.release)?m.release:[])
};
function sheet(message,sender,respond){
  if(!validSender(sender)){respond({error:'Nguồn gửi không hợp lệ.'});return;}
  sheetHandlers[message.type](message).then(data=>respond({data}),error=>respond({error:error.message}));
  return true;
}

chrome.runtime.onMessage.addListener((message,sender,respond)=>{
  if(message?.type==='booking-complete')return bookingComplete(message,sender,respond);
  if(Object.hasOwn(traceHandlers,message?.type))return trace(message,sender,respond);
  if(Object.hasOwn(sheetHandlers,message?.type))return sheet(message,sender,respond);
  if(!validSender(sender))return;
  if(message?.type==='open-options')chrome.runtime.openOptionsPage();
  // Mật khẩu Altea chỉ trả cho unlock.js trên trang Altea, và chỉ khi nhân viên bật tự mở khóa.
  if(message?.type==='unlock-password'){chrome.storage.local.get(['alteaPassword','autoUnlock']).then(({alteaPassword,autoUnlock})=>respond({password:autoUnlock===true&&typeof alteaPassword==='string'?alteaPassword:''}),()=>respond({password:''}));return true;}
  if(message?.type==='unlock-status'){chrome.storage.local.get(['alteaPassword','autoUnlock']).then(({alteaPassword,autoUnlock})=>respond({saved:Boolean(alteaPassword),enabled:autoUnlock===true}),error=>respond({error:error.message}));return true;}
  // Sidebar chỉ được biết có key hay không và được xóa key; không bao giờ nhận giá trị key.
  if(message?.type==='agent-key-status'){chrome.storage.local.get('agentKey').then(({agentKey})=>respond({hasKey:typeof agentKey==='string'&&agentKey.length>0}),error=>respond({error:error.message}));return true;}
  if(message?.type==='sheet-config-status'){chrome.storage.local.get(['sheetUrl','sheetToken']).then(({sheetUrl,sheetToken})=>respond({configured:Boolean(sheetUrl&&sheetToken)}),error=>respond({error:error.message}));return true;}
  if(message?.type==='agent-key-remove'){chrome.storage.local.remove('agentKey').then(()=>respond({ok:true}),error=>respond({error:error.message}));return true;}
});
