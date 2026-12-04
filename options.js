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
