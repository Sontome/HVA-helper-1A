(() => {
'use strict';
// Tự mở khóa màn hình "nhập lại mật khẩu" của Altea bằng mật khẩu nhân viên đã lưu ở trang cài đặt tiện ích.
// Chạy ở mọi frame (isolated world). Báo trạng thái khóa cho sidebar ở frame trên cùng qua postMessage
// (không gửi mật khẩu). Giới hạn số lần thử để không làm khóa tài khoản nếu mật khẩu đã lưu bị sai.
const CHANNEL='altea-unlock-v1';
const SELECTORS={
  alertOk:'#uicAlertBox_ok',
  password:'#eusermanagement_logout_lock_PASSWORD_id_input',
  save:'#eusermanagement_logout_lock_save_id'
};
const RETRY_AFTER=12000,MAX_FAILS=2;
const ALERT_HINT=/lock|khóa|password|mật khẩu|session|inactiv|timeout|time out|expired|unlock/i;

function visible(element){return Boolean(element&&element.isConnected&&element.getClientRects().length&&getComputedStyle(element).visibility!=='hidden');}
function fill(input,value){
  input.focus();
  const setter=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;
  setter.call(input,value);
  for(const type of ['input','change'])input.dispatchEvent(new Event(type,{bubbles:true}));
  input.dispatchEvent(new KeyboardEvent('keyup',{bubbles:true,key:'Enter'}));
}
function report(type,detail=''){
  try{window.top.postMessage({channel:CHANNEL,from:'unlock',type,detail},location.origin);}catch{}
}
async function password(){
  try{const reply=await chrome.runtime.sendMessage({type:'unlock-password'});return typeof reply?.password==='string'?reply.password:'';}
  catch{return '';}
}

const state={locked:false,attemptAt:0,fails:0,gaveUp:false,working:false};
async function tick(){
  if(state.working)return;
  state.working=true;
  try{
    const input=document.querySelector(SELECTORS.password);
    const lockVisible=visible(input);
    const alertOk=document.querySelector(SELECTORS.alertOk);
    // Đóng hộp thông báo chỉ khi nó liên quan khóa phiên (hoặc màn khóa đang có trong trang).
    if(visible(alertOk)){
      const box=alertOk.closest('[role=dialog],[class*=lert],[id*=lert]')||alertOk.parentElement;
      if(input||ALERT_HINT.test(box?.textContent||''))alertOk.click();
    }
    if(!lockVisible){
      if(state.locked){state.locked=false;state.fails=0;state.gaveUp=false;state.attemptAt=0;report('unlocked');}
      return;
    }
    if(!state.locked){state.locked=true;report('locked');}
    if(state.gaveUp)return;
    if(state.attemptAt&&Date.now()-state.attemptAt<RETRY_AFTER)return;
    if(state.attemptAt){
      // Lần trước đã điền mà màn khóa vẫn còn → tính là thất bại.
      state.fails++;
      if(state.fails>=MAX_FAILS){state.gaveUp=true;report('failed','Đã tự điền mật khẩu '+state.fails+' lần nhưng Altea vẫn khóa. Kiểm tra mật khẩu đã lưu, nhập tay để mở khóa.');return;}
    }
    const value=await password();
    if(!value){state.gaveUp=true;report('failed','Altea yêu cầu nhập lại mật khẩu. Chưa lưu mật khẩu hoặc đang tắt tự mở khóa: hãy nhập tay.');return;}
    const save=document.querySelector(SELECTORS.save);
    if(!visible(document.querySelector(SELECTORS.password))||!save)return;
    fill(input,value);
    state.attemptAt=Date.now();
    save.click();
    report('attempt');
  }finally{state.working=false;}
}
setInterval(tick,1000);
})();
