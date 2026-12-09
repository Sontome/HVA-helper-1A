const $=id=>document.getElementById(id);
const show=text=>{$('status').textContent=text;};
chrome.storage.local.get('agentKey').then(({agentKey})=>show(agentKey?'Đã có key trên máy này. Nhập key mới để thay.':'Chưa có key.'));
$('form').addEventListener('submit',async event=>{
  event.preventDefault();
  const key=$('key').value.trim();
  if(!/^cpk_[A-Za-z0-9_\-]{8,200}$/.test(key)){show('Key phải bắt đầu bằng cpk_ và không có khoảng trắng.');return;}
  await chrome.storage.local.set({agentKey:key});
  $('key').value='';
  show('Đã lưu key.');
});
$('remove').onclick=async()=>{await chrome.storage.local.remove('agentKey');show('Đã xóa key.');};

// ---- Google Sheet (Check vé) ----
const sheetShow=text=>{$('sheet-status').textContent=text;};
const SA=ToolHelperSheetApi;
chrome.storage.local.get(['sheetUrl','sheetToken']).then(({sheetUrl,sheetToken})=>{
  if(sheetUrl)$('sheet-url').value=sheetUrl;
  sheetShow(sheetUrl&&sheetToken?'Đã cài link và token.':'Chưa cài link Web App / token.');
});
$('sheet-generate').onclick=()=>{
  const bytes=crypto.getRandomValues(new Uint8Array(24));
  $('sheet-token').value=Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
  $('sheet-token').type='text';
  sheetShow('Đã tạo token. Copy token này dán vào Script properties EXT_TOKEN của Apps Script, rồi bấm Lưu.');
};
$('sheet-show').onclick=()=>{$('sheet-token').type=$('sheet-token').type==='password'?'text':'password';};
$('sheet-form').addEventListener('submit',async event=>{
  event.preventDefault();
  try{
    const next={sheetUrl:SA.checkUrl($('sheet-url').value)};
    if($('sheet-token').value.trim())next.sheetToken=SA.checkToken($('sheet-token').value);
    else if(!(await chrome.storage.local.get('sheetToken')).sheetToken)throw new Error('Chưa có token.');
    await chrome.storage.local.set(next);
    $('sheet-token').value='';$('sheet-token').type='password';
    sheetShow('Đã lưu cài đặt sheet.');
  }catch(error){sheetShow(error.message);}
});
$('sheet-ping').onclick=async()=>{
  sheetShow('Đang thử kết nối…');
  try{
    const client=SA.client({getConfig:async()=>{const {sheetUrl,sheetToken}=await chrome.storage.local.get(['sheetUrl','sheetToken']);return {url:sheetUrl,token:sheetToken};},timeout:60000});
    const reply=await client.ping();
    sheetShow('Kết nối OK'+(reply.sheet?' · sheet: '+reply.sheet:'')+(Number.isFinite(reply.remaining)?' · còn '+reply.remaining+' dòng chờ check':'')+'.');
  }catch(error){sheetShow(error.message);}
};
$('sheet-remove').onclick=async()=>{await chrome.storage.local.remove(['sheetUrl','sheetToken']);$('sheet-url').value='';sheetShow('Đã xóa cài đặt sheet.');};

// ---- Tự mở khóa Altea ----
const unlockShow=text=>{$('unlock-status').textContent=text;};
async function unlockRefresh(){
  const {alteaPassword,autoUnlock}=await chrome.storage.local.get(['alteaPassword','autoUnlock']);
  $('unlock-enabled').checked=autoUnlock===true;
  unlockShow(alteaPassword?(autoUnlock===true?'Đã lưu mật khẩu · đang BẬT tự mở khóa.':'Đã lưu mật khẩu · đang TẮT tự mở khóa.'):'Chưa lưu mật khẩu.');
}
unlockRefresh();
$('unlock-form').addEventListener('submit',async event=>{
  event.preventDefault();
  const value=$('unlock-password').value;
  const next={autoUnlock:$('unlock-enabled').checked};
  if(value){if(value.length>128||/[\r\n]/.test(value)){unlockShow('Mật khẩu không hợp lệ.');return;}next.alteaPassword=value;}
  else if(next.autoUnlock&&!(await chrome.storage.local.get('alteaPassword')).alteaPassword){unlockShow('Nhập mật khẩu trước khi bật tự mở khóa.');return;}
  await chrome.storage.local.set(next);
  $('unlock-password').value='';
  await unlockRefresh();
});
$('unlock-remove').onclick=async()=>{await chrome.storage.local.remove(['alteaPassword','autoUnlock']);$('unlock-password').value='';await unlockRefresh();};
