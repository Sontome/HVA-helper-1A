(() => {
'use strict';
if(window!==window.top)return;
const host=document.createElement('div');host.style.cssText='all:initial;position:fixed;inset:0;margin:0;padding:0;border:0;z-index:2147483647;pointer-events:none;';
const root=host.attachShadow({mode:'closed'});
root.innerHTML=`<style>
*{box-sizing:border-box}[hidden]{display:none!important}section{width:370px;max-height:calc(100vh - 75px);overflow:auto;padding:15px;background:#fff;color:#24364b;border:1px solid #9eb3c8;border-radius:0 12px 12px 0;box-shadow:0 4px 16px #18355326;font:13px/1.5 system-ui}header{display:flex;gap:8px;align-items:center}h3{margin:0;flex:1;font-size:16px}button,input,select,textarea{font:inherit;border-radius:6px;border:1px solid #58708b;padding:8px;width:100%;margin-top:8px}button{background:#2368ac;color:white;cursor:pointer}button:disabled{opacity:.5;cursor:default}header button{width:auto;margin:0}input,select,textarea{background:#f8fafc;color:#142338}label{display:block;margin-top:8px}small{display:block;color:#566b80;margin-top:8px}pre{white-space:pre-wrap;overflow-wrap:anywhere;max-height:220px;overflow:auto;background:#f3f6fa;border:1px solid #c9d5e2;padding:8px}fieldset{border:0;padding:0;margin:0}.row{display:flex;gap:8px}.row>*{flex:1;min-width:0}.danger{background:#8c3341}#expand{margin:0;width:28px;height:52px;border-radius:0 9px 9px 0;background:#fff;color:#1765a9;border:1px solid #9eb3c8}table{width:100%;border-collapse:collapse;margin-top:10px;font-size:12px}th,td{text-align:left;vertical-align:top;padding:6px 4px;border-bottom:1px solid #d4dfeb}.class{display:inline-block;width:auto;margin:3px;padding:5px 8px;background:#f0f6fc;color:#14598f;border-color:#adc5dc}.class[aria-pressed=true]{background:#e0f2e7;color:#115b32;border-color:#268352}.box{border-top:1px solid #c9d5e2;margin-top:12px;padding-top:10px}summary{cursor:pointer}
section{width:min(370px,calc(100vw - 12px));max-width:calc(100vw - 12px)}section.wide{width:calc(100vw - 12px)}header{flex-wrap:wrap}fieldset{min-width:0}input,select,textarea{max-width:100%;min-width:0}.row{flex-wrap:wrap}.row>*{flex:1 1 120px;min-width:0}#settings{max-width:760px}#hold{display:flex;flex-wrap:wrap;gap:12px;min-width:0}#hold>b,#step{flex:1 0 100%}#route{flex:1 1 260px;min-width:0}#availability{flex:3 1 680px;min-width:0}#passenger{flex:1 1 100%;min-width:0}#passenger-list{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr));gap:14px}table{table-layout:fixed}th,td{overflow-wrap:anywhere}th:first-child{width:26%}th:nth-child(2){width:22%}.class-list{display:flex;flex-wrap:wrap;gap:5px}.class{margin:0;white-space:nowrap;line-height:1.4;border:1px solid #b9c0c8;border-radius:6px;font:inherit;padding:6px 9px}.class.waitlist{background:#e5e7eb;color:#4b5563}.class.available{background:#e3f5e9;color:#166534;border-color:#83c99b;display:inline-flex;align-items:center;gap:5px}.class.closed{background:#fafafa;color:#8c939c;border-style:dashed}.class.waitlist[aria-pressed=true]{background:#d0d5dc;color:#202b39;outline:2px solid #1765a9;outline-offset:1px}.class:disabled{opacity:.7}.wide #controls{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;align-items:end}.wide #hold{grid-column:1/-1}.wide #close{grid-column:1/-1;max-width:360px}#controls>label{min-width:0}.legend{display:flex;flex-wrap:wrap;gap:10px;margin:8px 0}.legend span{padding:3px 7px;border-radius:4px}.legend .gray{background:#e5e7eb;color:#4b5563}.legend .green{background:#e3f5e9;color:#166534}@media(max-width:760px){.wide #controls{display:block}#hold{gap:8px}#route,#availability{flex:1 1 100%}th:first-child{width:27%}th:nth-child(2){width:25%}section{padding:10px}.class{padding:5px 6px}}button:focus-visible{outline:2px solid #1765a9;outline-offset:2px}
section,section.wide{width:100%;max-width:none;height:100%;max-height:none;border-radius:0;pointer-events:auto;overscroll-behavior:contain;overflow:auto}#expand{pointer-events:auto;position:absolute;left:0;top:60px}section.wide #controls{grid-template-columns:repeat(3,minmax(0,1fr))}tr.option-start td{border-top:2px solid #aabdd0}tr.connection td{border-top:1px dashed #e0e7ee}tr[data-connected=true] td{border-bottom:0;background:#f8fafc}tr.connection td:first-child{padding-left:18px}.class.available[aria-pressed=true]{background:#b9e7ca;outline:2px solid #1765a9;outline-offset:1px}dialog#passenger{border:1px solid #9eb3c8;border-radius:12px;width:min(900px,calc(100vw - 24px));max-width:calc(100vw - 24px);max-height:calc(100dvh - 32px);margin:auto;padding:20px;overflow:auto;background:#fff;color:#24364b;box-shadow:0 16px 60px #10213855;pointer-events:auto;font:13px/1.5 system-ui}dialog::backdrop{background:#10213866}#passenger-list{grid-template-columns:repeat(auto-fit,minmax(min(100%,330px),1fr))}.passenger-card{border:1px solid #cad7e4;border-radius:8px;padding:12px;margin-top:12px}.infant-card{border-left:3px solid #89b8e2;background:#f3f8fc;padding:10px;margin-top:12px}.icon-button{width:auto;min-width:36px;padding:6px 10px;font-size:18px}.card-header{display:flex;align-items:center;gap:8px}.card-header b{flex:1}.card-header button{margin:0}.direction-start td{border-top:4px solid #326a9e!important}#passenger-error{color:#a52735}#toast{pointer-events:auto;position:fixed;right:16px;bottom:16px;max-width:min(520px,calc(100vw - 32px));padding:16px;background:#e4f5eb;color:#14532d;border:1px solid #69ae81;border-radius:10px;box-shadow:0 4px 24px #10213833;font:14px/1.6 system-ui;display:flex;align-items:start;gap:12px}#toast.warning{background:#fff4dc;color:#76530b;border-color:#d4b36b}#toast button{width:auto;margin:0;padding:2px 7px}#passenger form{margin:0}</style><button id="expand" aria-label="Mở Tool Helper 1A">❯</button><section id="panel" hidden><header><h3>Tool Helper 1A</h3><button id="gear" title="Cài đặt" aria-label="Cài đặt">⚙</button><button id="minimize" aria-label="Ẩn thanh công cụ">❮</button></header>
<div id="panel-content"><div id="settings" class="box" hidden><div id="key-settings"><b>Key nhân viên đổi vé</b><small id="key-status">Đang kiểm tra key…</small><div class="row"><button id="trace-key" type="button">Cài đặt key nhân viên</button><button id="remove-key" type="button" class="danger">Xóa key cũ</button></div><small>Key được nhập ở trang riêng của tiện ích (an toàn hơn nhập trên trang Altea).</small></div><div id="sheet-settings"><b>Google Sheet (Check vé)</b><small id="sheet-settings-status">Đang kiểm tra…</small><button id="sheet-settings-open" type="button">Cài đặt Google Sheet</button><small>Link Web App và token nhập ở trang riêng của tiện ích, cùng trang với key nhân viên.</small></div><b>Cài đặt giữ vé</b><small>Lưu trong Chrome của bạn. Mẫu lệnh cần đúng cấu hình Altea đang dùng.</small><div id="setting-fields"></div><button id="save">Lưu cài đặt</button><small id="saved"></small></div>
<fieldset id="controls"><div id="modules" class="module-tabs" role="group" aria-label="Chức năng"><button type="button" data-module="hold" aria-pressed="true">Giữ vé chờ</button><button type="button" data-module="change" aria-pressed="false">Đổi vé</button><button type="button" data-module="sheet" aria-pressed="false">Check vé</button></div>
<div id="hold" class="box"><b>Giữ vé chờ</b><small id="step"></small><fieldset id="route" disabled><div class="row"><label>Nơi đi<select id="origin"><option value="">Chọn nơi đi</option></select></label><label>Nơi đến<select id="destination"><option value="">Chọn nơi đến</option></select></label></div><div class="row"><label>Ngày đi<input id="departure" type="date"></label><label>Ngày về (tùy chọn)<input id="return-date" type="date"></label></div><small id="route-note">Chọn chặng/ngày để tạo code, hoặc nhập code trực tiếp bên dưới. Bỏ trống ngày về để tìm một chiều.</small><label>Code giữ vé<textarea id="code" rows="3" placeholder="anvn20novicnhan hoặc anvn20novicnhan*23novhanicn"></textarea></label><button id="search">Chạy code</button></fieldset>
<div id="availability" hidden><small id="caption"></small><div class="legend"><span class="gray">Waitlist · bấm chọn</span><span class="green">Hạng thấp nhất còn chỗ · bấm chọn</span></div><table><thead><tr><th>Chuyến / chặng</th><th>Giờ đi → đến</th><th>Hạng / số ghế</th></tr></thead><tbody id="flights"></tbody></table><small id="empty" hidden>Không có chuyến bay trong phản hồi.</small><small id="selection-status"></small><button id="hold-button" disabled>Giữ</button></div>
</div>
<div id="change" class="box" hidden><b>Đổi vé theo trace</b>
<div class="row"><label>Mã trace<input id="trace-code" maxlength="12" autocomplete="off" spellcheck="false" placeholder="VD: YSN6M5M7"></label></div><button id="trace-find">Tra cứu</button><small>Key nhân viên: cài ở nút ⚙ góc trên bên phải.</small>
<div id="trace-info" hidden><dl id="trace-summary"></dl><small id="trace-timer"></small><button id="trace-run">Chạy đổi vé</button><small>Chạy: IG → mở PNR → xóa chặng cũ → tìm chuyến → SS → FXQ → so giá, rồi dừng để bạn xem lại. Chưa lưu (ER) gì.</small></div>
<div id="trace-review" hidden><b>Xem lại trước khi đổi</b><div class="row"><div><small>Hành trình cũ</small><ul id="trace-old"></ul></div><div><small>Hành trình mới (PNR sau SS)</small><ul id="trace-new"></ul></div></div>
<table id="trace-prices"><thead><tr><th>Khoản</th><th>Giá lúc check (server)</th><th>Giá thực tế</th><th>Chênh lệch</th></tr></thead><tbody></tbody></table><small id="trace-price-note"></small><small>Hủy chỉ gửi IG (bỏ mọi thay đổi chưa lưu); trace vẫn mở để chạy lại nếu còn hạn.</small><small id="trace-confirm-note"></small><div class="row"><button id="trace-confirm" type="button" disabled>Xác nhận đổi vé</button><button id="trace-cancel" class="danger">Hủy (IG)</button></div></div>
</div></fieldset>
<div id="sheet" class="box" hidden><b>Check vé theo Google Sheet</b><small id="sheet-config">Đang kiểm tra cài đặt…</small><label>Số dòng mỗi lô<input id="sheet-limit" type="number" min="1" max="500" step="1" value="50"></label><small>Chạy trên session đang chọn bên dưới, lần lượt từng lô: lấy dòng từ sheet → chạy lệnh → ghi kết quả về sheet. Web App có thể gửi IG đầu mỗi lô: PNR đang mở chưa lưu trên session này sẽ bị bỏ. Trong lúc chạy, Giữ vé chờ và Đổi vé bị khóa.</small><div class="row"><button id="sheet-start" type="button">Bắt đầu check</button><button id="sheet-stop" type="button" class="danger" disabled>Dừng</button></div><small id="sheet-progress" role="status" aria-live="polite"></small></div>
</div><footer id="panel-footer"><small id="status">Sẵn sàng.</small><fieldset id="session-controls"><label>Session đang dùng<select id="sessions"><option value="">Chưa có session</option></select></label><button id="refresh">↻ Nhận diện lại session hiện tại</button></fieldset><details><summary>Phản hồi máy chủ / nhật ký lệnh</summary><pre id="result"></pre></details></footer></section>
<dialog id="passenger" aria-labelledby="passenger-title"><form id="passenger-form"><header><h3 id="passenger-title">Thông tin hành khách</h3><button id="close-passenger" type="button" aria-label="Đóng form">✕</button></header><fieldset id="passenger-fields"><label>Type<select id="booking-type"><option>ADT</option><option selected>VFR</option><option>STU</option></select></label><div id="passenger-list"></div><button id="add-passenger" type="button" class="icon-button" title="Thêm hành khách" aria-label="Thêm hành khách">＋</button><small id="passenger-count"></small><small id="passenger-error" role="alert"></small><small id="passenger-progress" role="status" aria-live="polite"></small><button id="confirm" type="submit">Giữ vé</button></fieldset></form></dialog>
<dialog id="confirm-change" aria-labelledby="confirm-change-title"><div><h3 id="confirm-change-title">Chắc chắn đổi vé?</h3><p id="confirm-change-text"></p><small>OK sẽ gửi RF HVA rồi ER để lưu PNR, sau đó báo server hoàn tất trace. Không hoàn tác được bằng IG.</small><div class="row"><button type="button" id="confirm-change-ok">OK</button><button type="button" id="confirm-change-cancel" class="secondary">Cancel</button></div></div></dialog><div id="toast" hidden role="status" aria-live="polite"><span id="toast-text"></span><button id="close-toast" type="button" aria-label="Đóng thông báo">✕</button></div>`;
const motionStyle=document.createElement('style');
motionStyle.textContent=`
  #panel{display:flex;flex-direction:column;gap:12px;overflow:hidden}
  #panel>header{flex:0 0 auto}
  #panel-content{flex:1 1 auto;min-height:0;overflow:auto;overscroll-behavior:contain;scroll-behavior:smooth;padding-right:3px}
  #panel #controls{display:block}
  .module-tabs{display:flex;gap:8px;max-width:420px}
  .module-tabs button{margin:0;flex:1;background:#fff;color:#2368ac;border-color:#9eb3c8;font-weight:600}
  .module-tabs button[aria-pressed=true]{background:#2368ac;color:#fff;border-color:#2368ac}
  dialog#confirm-change{border:1px solid #9eb3c8;border-radius:12px;width:min(460px,calc(100vw - 24px));margin:auto;padding:20px;background:#fff;color:#24364b;box-shadow:0 16px 60px #10213855;pointer-events:auto;font:13px/1.5 system-ui}
  dialog#confirm-change h3{margin:0 0 8px;font-size:16px}
  dialog#confirm-change[open]{animation:helper-form-in 200ms cubic-bezier(.16,1,.3,1)}
  #sheet-settings{padding-bottom:10px;margin-bottom:10px;border-bottom:1px solid #c9d5e2}
  #sheet-progress.error{color:#a52735}
  #sheet:not([hidden]){animation:helper-content-in 180ms ease-out}
  #key-settings{padding-bottom:10px;margin-bottom:10px;border-bottom:1px solid #c9d5e2}
  #panel-footer{flex:0 0 auto;max-height:38%;overflow:auto;border-top:1px solid #c9d5e2;padding-top:10px;background:#fff}
  #panel-footer #status{margin-top:0}
  #session-controls{display:flex;flex-wrap:wrap;align-items:end;gap:10px;width:min(100%,680px)}
  #session-controls>label{flex:1 1 260px;min-width:0}
  #session-controls>button{flex:0 1 auto;width:auto;max-width:100%}
  #panel{transform-origin:0 86px;position:relative;z-index:1;backface-visibility:hidden}
  #expand{z-index:2}
  dialog#passenger[open]{animation:helper-form-in 200ms cubic-bezier(.16,1,.3,1)}
  dialog[open]::backdrop{animation:helper-fade-in 180ms ease-out}
  dialog.is-closing::backdrop{animation:helper-fade-out 160ms ease-in forwards}
  #toast:not([hidden]){animation:helper-toast-in 240ms cubic-bezier(.16,1,.3,1)}
  #settings:not([hidden]),#hold:not([hidden]),#availability:not([hidden]),.passenger-card,.infant-card,details[open] #result{animation:helper-content-in 180ms ease-out}
  button{transition:background-color 140ms ease,border-color 140ms ease,color 140ms ease,box-shadow 140ms ease,opacity 140ms ease,transform 120ms ease}
  button:not(:disabled):hover{filter:brightness(1.04);box-shadow:0 2px 7px #18355320}
  button:not(:disabled):active{transform:translateY(1px)}
  input,select,textarea{transition:border-color 140ms ease,box-shadow 140ms ease}
  input:focus,select:focus,textarea:focus{border-color:#397db7;box-shadow:0 0 0 3px #397db71a;outline:none}
  #toast,.class{transition:background-color 160ms ease,border-color 160ms ease,color 160ms ease}
  .is-closing{pointer-events:none!important}
  @keyframes helper-form-in{from{opacity:0;transform:translateY(12px) scale(.985)}to{opacity:1;transform:translateY(0) scale(1)}}
  @keyframes helper-toast-in{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
  @keyframes helper-content-in{from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:translateY(0)}}
  @keyframes helper-fade-in{from{opacity:0}to{opacity:1}}
  @keyframes helper-fade-out{from{opacity:1}to{opacity:0}}
  @media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}
  #change{max-width:760px}
  button.secondary{background:#fff;color:#2368ac;border-color:#2368ac}
  #trace-summary{display:grid;grid-template-columns:max-content 1fr;gap:2px 12px;margin:10px 0 0}
  #trace-summary dt{color:#566b80}#trace-summary dd{margin:0;overflow-wrap:anywhere}
  #trace-review ul{margin:4px 0;padding-left:18px;font-family:ui-monospace,monospace;font-size:12px}
  #trace-review li.removed{text-decoration:line-through;color:#8c3341}
  #trace-review li.added{color:#166534;font-weight:600}
  #trace-prices td.changed,#trace-price-note.changed,#trace-timer.changed,#trace-confirm-note.changed{color:#a52735;font-weight:600}
  #trace-prices th:first-child{width:auto}
  #change:not([hidden]),#trace-info:not([hidden]),#trace-review:not([hidden]){animation:helper-content-in 180ms ease-out}
  @media(max-width:600px){#panel-footer{max-height:44%}#session-controls{gap:4px}#session-controls>button{width:100%}}
`;
root.appendChild(motionStyle);
document.documentElement.appendChild(host);
const scrollStyles=[document.documentElement,document.body].filter(Boolean).map(element=>({element,value:element.style.getPropertyValue('overflow'),priority:element.style.getPropertyPriority('overflow')}));
function lockPageScroll(locked){for(const {element,value,priority}of scrollStyles){if(locked)element.style.setProperty('overflow','hidden','important');else if(value)element.style.setProperty('overflow',value,priority);else element.style.removeProperty('overflow');}}
lockPageScroll(false);
const $=id=>root.getElementById(id),B=ToolHelperBooking,A=ToolHelperAvailability;
const leaving=new WeakMap();
const reducedMotion=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let panelAnimation=null,panelTargetOpen=false;
function setPanelOpen(open){
  const panel=$('panel');
  if(panelAnimation&&panelTargetOpen===open)return;
  if(!panelAnimation&&panel.hidden===!open)return;
  panelTargetOpen=open;
  const closedTransform='translate3d(0,0,0) scale(.018,.065)';
  if(panel.hidden&&open){panel.style.transform=closedTransform;panel.style.opacity='0';panel.hidden=false;}
  // Read the current visual frame before cancelling, so reversing never jumps.
  const current=window.getComputedStyle(panel);
  const from={transform:current.transform,opacity:current.opacity};
  panel.style.transform=from.transform;panel.style.opacity=from.opacity;
  if(panelAnimation){panelAnimation.cancel();panelAnimation=null;}
  panel.inert=!open;
  $('expand').hidden=open;
  if(open)lockPageScroll(true);
  const target={transform:open?'none':closedTransform,opacity:open?'1':'0'};
  const finish=()=>{
    panel.style.transform=target.transform;panel.style.opacity=target.opacity;
    panel.style.willChange='auto';panel.hidden=!open;
    panel.inert=!open;
    if(!open)lockPageScroll(false);
  };
  if(reducedMotion()||!panel.animate){finish();return;}
  panel.style.willChange='transform, opacity';
  const animation=panel.animate([from,target],{duration:open?340:280,easing:open?'cubic-bezier(.22,1,.36,1)':'cubic-bezier(.4,0,.2,1)',fill:'both'});
  panelAnimation=animation;
  animation.finished.then(()=>{
    if(panelAnimation!==animation)return;
    finish();panelAnimation=null;animation.cancel();
  }).catch(()=>{});
}
function reveal(element){const animation=leaving.get(element);if(animation){leaving.delete(element);animation.cancel();}element.classList.remove('is-closing');element.inert=false;element.hidden=false;}
function dismiss(element,done=()=>{element.hidden=true;}){
  if(element.hidden||leaving.has(element))return;
  if(reducedMotion()||!element.animate){done();return;}
  element.inert=true;element.classList.add('is-closing');
  const animation=element.animate([{opacity:1,transform:'translateY(0)'},{opacity:0,transform:element.id==='panel'?'translateX(-18px)':'translateY(8px)'}],{duration:160,easing:'cubic-bezier(.4,0,1,1)'});
  leaving.set(element,animation);
  animation.finished.then(()=>{if(leaving.get(element)!==animation)return;leaving.delete(element);done();element.classList.remove('is-closing');element.inert=false;}).catch(()=>{});
}
function closePassenger(){if($('passenger').open)dismiss($('passenger'),()=>{$('passenger').close();});}
const fields=[['sell','Mẫu lệnh chọn chuyến / waitlist'],['nameADT','Mẫu tên ADT'],['nameCHD','Mẫu tên CHD'],['nameINF','Phần INF gắn vào tên ADT'],['contacts','Lệnh email / SĐT (mỗi dòng một lệnh)'],['extra','Lệnh bổ sung trước lưu'],['commit','Lệnh lưu PNR'],['afterCommit','Lệnh sau khi lưu PNR thành công'],['classOrder','Thứ tự hạng từ cao đến thấp (trống: thứ tự Altea)'],['successPattern','Regex thành công bổ sung (có thể để trống)']];
let settings={},session=null,searches=[],rows=[],selected=new Map(),busy=false,bookingState='idle';
const requests=new Map();
for(const [key,label]of fields){const l=document.createElement('label');l.textContent=label;const input=document.createElement(['contacts','extra','afterCommit'].includes(key)?'textarea':'input');input.id='setting-'+key;if(input.tagName==='TEXTAREA')input.rows=5;l.appendChild(input);$('setting-fields').appendChild(l);}
const help=document.createElement('small');help.textContent='Biến: {flight}, {class}, {date}, {origin}, {destination}, {count}, {number}, {surname}, {givenName}, {title}, {dob}, {type}, {infantSuffix}. PE đếm ADT + CHD, không đếm INF. Mẫu INF là phần ngoặc gắn vào NM1 người lớn. Sau ER, IG phải trả IGNORED - PNR để xác nhận và gọi API.';$('setting-fields').appendChild(help);
const storageReady=chrome.storage.local.get('bookingSettings').then(value=>{const saved=value.bookingSettings||{};settings={...B.defaults};for(const [key]of fields)if(typeof saved[key]==='string'&&(saved.schemaVersion===2||saved[key].trim()))settings[key]=saved[key];if(!saved.contacts&&saved.email&&saved.phone)settings.contacts=`APE-${saved.email}\nAPM-${saved.phone}`;for(const [key]of fields)$('setting-'+key).value=settings[key]||'';}).catch(e=>{$('status').textContent='Không đọc được cài đặt: '+e.message;});
$('save').onclick=async()=>{try{const next={schemaVersion:2};for(const [key]of fields)next[key]=$('setting-'+key).value.trim();if(next.successPattern)new RegExp(next.successPattern,'i');await chrome.storage.local.set({bookingSettings:next});settings=next;$('saved').textContent='Đã lưu.';}catch(e){$('saved').textContent=e.message;}};
$('gear').onclick=()=>{if($('settings').hidden||leaving.has($('settings'))){reveal($('settings'));refreshKeyStatus();refreshSheetStatus();}else dismiss($('settings'));};
async function refreshKeyStatus(){
  try{const reply=await chrome.runtime.sendMessage({type:'agent-key-status'});$('key-status').textContent=reply?.hasKey?'Đã có key nhân viên trên máy này.':'Chưa có key nhân viên. Bấm "Cài đặt key nhân viên".';$('remove-key').disabled=!reply?.hasKey;}
  catch(e){$('key-status').textContent='Không kiểm tra được key: '+e.message;}
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!$('settings').hidden)refreshKeyStatus();});
$('remove-key').onclick=async()=>{
  if(!window.confirm('Xóa key nhân viên đổi vé khỏi máy này?'))return;
  try{const reply=await chrome.runtime.sendMessage({type:'agent-key-remove'});if(reply?.error)throw new Error(reply.error);$('key-status').textContent='Đã xóa key.';$('remove-key').disabled=true;}
  catch(e){$('key-status').textContent='Không xóa được key: '+e.message;}
};
$('expand').onclick=()=>{setPanelOpen(true);};
function lock(value){busy=value;$('controls').disabled=value;$('session-controls').disabled=value;$('save').disabled=value;$('passenger-fields').disabled=value;$('close-passenger').disabled=value;}
function status(text){$('status').textContent=text;}
function log(text){$('result').textContent+=text+'\n';}
function rpc(type,extra={}){return new Promise((resolve,reject)=>{const requestId=crypto.randomUUID();const timer=setTimeout(()=>{requests.delete(requestId);reject(new Error('Quá 60 giây chưa có phản hồi. Không thử lại tự động; kiểm tra session trên Altea.'));},60000);requests.set(requestId,{resolve,reject,timer});window.postMessage({channel:'altea-sidebar-v1',from:'sidebar',type,requestId,...extra},location.origin);});}
function clear(){selected.clear();rows=[];$('panel').classList.remove('wide');$('availability').hidden=true;if($('passenger').open)$('passenger').close();$('hold-button').disabled=true;$('flights').replaceChildren();}
async function action(fn){if(busy)return;lock(true);try{await fn();}catch(e){status(e.message);log('DỪNG: '+e.message);if($('passenger').open){$('passenger-error').textContent=e.message;$('passenger-progress').textContent='';}}finally{lock(false);}}
function sync(){window.postMessage({channel:'altea-sidebar-v1',from:'sidebar',type:'sync'},location.origin);}
$('refresh').onclick=sync;
let changeState='idle';// idle | loaded | running | review | closed
function setModule(value){
  if(sheetRunning&&value!=='sheet'){status('Đang check vé theo sheet. Bấm Dừng trước khi chuyển chức năng.');return;}
  if(['review','committing','committed'].includes(changeState)&&value!=='change'){status('Đang chờ xem lại đổi vé. Bấm Hủy (IG) trước khi chuyển chức năng.');return;}
  for(const button of $('modules').querySelectorAll('button[data-module]'))button.setAttribute('aria-pressed',String(button.dataset.module===value));
  $('hold').hidden=value!=='hold';$('change').hidden=value!=='change';$('sheet').hidden=value!=='sheet';if(value==='sheet')refreshSheetStatus();$('route').disabled=!session;if(!session)sync();
}
for(const button of $('modules').querySelectorAll('button[data-module]'))button.onclick=()=>setModule(button.dataset.module);
$('sessions').onchange=()=>{if(sheetRunning){$('sessions').value=session||'';return;}if(['review','committing','committed'].includes(changeState)){$('sessions').value=session||'';status('Đang chờ xem lại đổi vé. Bấm Hủy (IG) trước khi đổi session.');return;}clear();session=$('sessions').value||null;bookingState='idle';$('route').disabled=!session;};

// ---- Check vé theo Google Sheet (module riêng, không đụng Giữ vé / Đổi vé) ----
const S=ToolHelperSheetCheck;
let sheetRunning=false,sheetStop=false;
async function sheetCall(type,extra={}){
  const reply=await chrome.runtime.sendMessage({type,...extra});
  if(!reply)throw new Error('Không nhận được phản hồi từ tiện ích. Tải lại trang Altea rồi thử lại.');
  if(reply.error)throw new Error(reply.error);
  return reply.data;
}
async function refreshSheetStatus(){
  let text;
  try{const reply=await chrome.runtime.sendMessage({type:'sheet-config-status'});text=reply?.configured?'Đã cài link Web App và token.':'Chưa cài Google Sheet: bấm ⚙ → "Cài đặt Google Sheet".';}
  catch(e){text='Không kiểm tra được cài đặt sheet: '+e.message;}
  $('sheet-config').textContent=text;$('sheet-settings-status').textContent=text;
}
$('sheet-settings-open').onclick=()=>{chrome.runtime.sendMessage({type:'open-options'}).catch(()=>{});};
function sheetProgress(text,error=false){$('sheet-progress').textContent=text;$('sheet-progress').classList.toggle('error',error);}
function sheetLog(text){const pre=$('result');if(pre.textContent.length>200000)pre.textContent=pre.textContent.slice(-100000);log(text);}
// Màn khóa "nhập lại mật khẩu" của Altea (unlock.js báo về). Check vé tạm dừng chờ mở khóa rồi chạy tiếp.
const alteaLock={locked:false,lockedAt:0,changedAt:0,failed:''};
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
window.addEventListener('message',event=>{
  const m=event.data;
  if(event.origin!==location.origin||m?.channel!=='altea-unlock-v1'||m.from!=='unlock')return;
  const now=Date.now();
  if(m.type==='locked'){alteaLock.locked=true;alteaLock.lockedAt=alteaLock.changedAt=now;alteaLock.failed='';status('Altea yêu cầu nhập lại mật khẩu…');}
  else if(m.type==='unlocked'){alteaLock.locked=false;alteaLock.changedAt=now;alteaLock.failed='';status('Altea đã mở khóa.');}
  else if(m.type==='attempt')status('Đã tự điền mật khẩu Altea, đang chờ mở khóa…');
  else if(m.type==='failed'){alteaLock.failed=String(m.detail||'Không tự mở khóa được.');status(alteaLock.failed);toast(alteaLock.failed,true);}
});
async function waitUnlocked(){
  const deadline=Date.now()+5*60000;
  while(alteaLock.locked){
    if(Date.now()>deadline)throw new Error('Altea khóa màn hình quá 5 phút chưa mở được.');
    sheetProgress(alteaLock.failed?`Tạm dừng: ${alteaLock.failed} Mở khóa xong sẽ tự chạy tiếp.`:'Tạm dừng: Altea yêu cầu nhập lại mật khẩu, đang tự mở khóa…',Boolean(alteaLock.failed));
    if(sheetStop)throw new Error('Đã dừng trong lúc chờ mở khóa Altea.');
    await pause(1000);
  }
}
async function sheetRun(runSession,cmd){
  for(let attempt=0;;attempt++){
    await waitUnlocked();
    if(session!==runSession)throw new Error('Session đã thay đổi trong lúc chạy.');
    const started=Date.now();
    try{
      const payload=await rpc('command',{id:runSession,command:cmd});
      const text=A.responseText(payload);
      if(typeof text!=='string')throw new Error(`Lệnh ${cmd} không có phản hồi dạng text từ Altea.`);
      // Màn khóa hiện ra trong lúc lệnh chạy: phản hồi có thể không đúng → chờ mở khóa rồi chạy lại một lần.
      if(attempt===0&&alteaLock.lockedAt>=started-1000){sheetLog('Altea khóa trong lúc chạy '+cmd+', chạy lại sau khi mở khóa.');continue;}
      sheetLog('> '+cmd+' · '+text.length+' ký tự');
      return text;
    }catch(error){
      if(attempt>0)throw error;
      await pause(2500);// cho unlock.js kịp thấy màn khóa
      if(!alteaLock.locked&&Date.now()-alteaLock.changedAt>15000)throw error;
      sheetLog('Lệnh '+cmd+' lỗi khi Altea khóa màn hình, chạy lại sau khi mở khóa.');
    }
  }
}
function sheetButtons(running){$('sheet-start').disabled=running;$('sheet-stop').disabled=!running;$('sheet-limit').disabled=running;}
$('sheet-stop').onclick=()=>{if(!sheetRunning)return;sheetStop=true;$('sheet-stop').disabled=true;sheetProgress('Đang dừng sau dòng hiện tại…');};
$('sheet-start').onclick=async()=>{
  if(busy||sheetRunning)return;
  if(['running','review','committing','committed'].includes(changeState)){status('Đang có lượt đổi vé chờ xem lại. Bấm Hủy (IG) trước khi check vé.');return;}
  if(!session||$('sessions').value!==session){sheetProgress('Chưa nhận diện được session hiện tại.',true);sync();return;}
  const limit=Math.min(Math.max(Number.parseInt($('sheet-limit').value,10)||50,1),500);$('sheet-limit').value=String(limit);
  const runSession=session;
  sheetRunning=true;sheetStop=false;lock(true);sheetButtons(true);clear();$('result').textContent='';
  sheetProgress('Đang lấy lô đầu tiên từ sheet…');status('Đang check vé theo Google Sheet…');
  try{
    const total=await S.runLoop({
      api:{next:n=>sheetCall('sheet-next',{limit:n}),submit:(results,release)=>sheetCall('sheet-submit',{results,release})},
      run:cmd=>sheetRun(runSession,cmd),limit,shouldStop:()=>sheetStop,
      onBatch:(batch,t)=>{sheetLog(`=== Lô ${t.batches}: ${batch.jobs.length} dòng ===`);sheetProgress(`Lô ${t.batches}: ${batch.jobs.length} dòng${batch.remaining!=null?` · sheet còn ${batch.remaining} dòng chờ`:''} · đã ghi ${t.done}`);},
      onJob:(job,i,batch,t)=>sheetProgress(`Lô ${t.batches}: dòng ${job.row} (${i+1}/${batch.jobs.length}) · đã ghi ${t.done} dòng vào sheet`)
    });
    const message=total.stopped?`Đã dừng. Đã ghi ${total.done} dòng vào sheet.`:total.done?`Xong: đã check và ghi ${total.done} dòng (${total.batches} lô).`:'Sheet không còn dòng nào cần check.';
    sheetProgress(message);status(message);if(total.done)toast(message);
  }catch(error){
    const done=error.total?.done;const message=error.message+(done!=null?` · Đã ghi ${done} dòng vào sheet.`:'');
    sheetProgress(message,true);status(message);sheetLog('DỪNG: '+message);
  }finally{sheetRunning=false;lock(false);sheetButtons(false);}
};
const airports={
  'Hàn Quốc':[['ICN','Seoul Incheon'],['GMP','Seoul Gimpo'],['PUS','Busan'],['CJU','Jeju']],
  'Việt Nam':[['HAN','Hà Nội'],['SGN','TP. Hồ Chí Minh'],['DAD','Đà Nẵng'],['CXR','Cam Ranh'],['PQC','Phú Quốc'],['HPH','Hải Phòng'],['HUI','Huế'],['VII','Vinh'],['DLI','Đà Lạt'],['VCA','Cần Thơ']]
};
for(const id of ['origin','destination'])for(const [country,list]of Object.entries(airports)){
  const group=document.createElement('optgroup');group.label=country;
  for(const [code,name]of list){const option=document.createElement('option');option.value=code;option.textContent=`${code} — ${name}`;group.appendChild(option);}
  $(id).appendChild(group);
}
let routeSource='code',routeError='';
function updateRouteCode(){
  routeSource='form';clear();$('return-date').min=$('departure').value;
  try{
    const result=B.routeCode({origin:$('origin').value,destination:$('destination').value,departure:$('departure').value,returnDate:$('return-date').value});
    $('code').value=result.code;routeError=result.error;
    $('route-note').textContent=result.error||'Code đã cập nhật theo lựa chọn. Bạn vẫn có thể sửa code trực tiếp bên dưới.';
  }catch(error){routeError=error.message;$('route-note').textContent=error.message;}
}
for(const id of ['origin','destination','departure','return-date'])$(id).addEventListener('input',updateRouteCode);
$('code').oninput=()=>{routeSource='code';routeError='';clear();$('route-note').textContent='Đang dùng code nhập trực tiếp. Chạy code sẽ dùng nguyên nội dung bên dưới; thay đổi chặng/ngày sẽ tạo code mới.';};
async function command(value){const payload=await rpc('command',{id:session,command:value});const text=A.responseText(payload);log('> '+value+'\n'+(text||payload));return {payload,text};}
function updateSelection(){
  for(const button of $('flights').querySelectorAll('button[data-key]'))button.setAttribute('aria-pressed',String(selected.get(button.dataset.key)?.class===button.dataset.class));
  const check=A.selectionCheck(rows,selected.values(),searches);$('hold-button').disabled=!check.ok;$('selection-status').textContent=check.message;
}
function render(text){
const parsed=A.parse(text,searches);rows=parsed.map((r,index)=>{const query=searches.find(q=>q.command===r.searchCommand)||(searches.length===1?searches[0]:null);return {...r,key:String(index),searchCommand:query?.command,date:query?.date};});
$('panel').classList.add('wide');$('availability').hidden=false;$('caption').textContent=`${rows.length} chặng (đã bỏ KE). Chọn đủ các lượt bay; phương án nối chuyến phải chọn đủ chặng con.`;$('empty').hidden=rows.length>0;
for(const row of rows){const direction=searches.findIndex(q=>q.command===row.searchCommand);const label=searches.length===2?(direction===0?'Chiều đi':'Chiều về'):`Lượt ${direction+1}`;const tr=document.createElement('tr');for(const value of [`${label} · ${row.number} · ${row.segmentIndex+1}/${row.segmentCount}\n${row.displayFlight||row.flight}\n${row.origin} → ${row.destination}\n${row.date||'Chưa xác định ngày'}`,`${row.departure} → ${row.arrival}`]){const td=document.createElement('td');td.textContent=value;td.style.whiteSpace='pre-line';tr.appendChild(td);}const td=document.createElement('td'),list=document.createElement('div');list.className='class-list';td.appendChild(list);
for(const item of A.visibleClasses(row,settings.classOrder)){
  const cls=item.code,isWaitlist=item.status==='waitlist';
  const selectable=isWaitlist||item.status==='available';const badge=document.createElement(selectable?'button':'span');badge.className='class '+item.status;
  badge.textContent=isWaitlist?cls:item.status==='available'?`${cls} · ${item.seats}`:`${cls} · đóng`;
  badge.title=isWaitlist?'Waitlist hạng '+cls:item.status==='available'?`Hạng ${cls}: ${item.seats} ghế theo phản hồi`:`Hạng ${cls} không mở bán`;
  if(selectable){badge.type='button';badge.setAttribute('aria-pressed','false');badge.disabled=!row.date;if(!row.date)badge.title='Chưa xác định được ngày của chặng.';badge.dataset.key=row.key;badge.dataset.class=cls;badge.onclick=()=>{try{selected=A.selectClass(rows,selected,row,cls,settings.classOrder);updateSelection();if($('passenger').open)$('passenger').close();}catch(error){status(error.message);}};}
  list.appendChild(badge);
}if(!list.children.length){const empty=document.createElement('small');empty.textContent=row.segmentCount>1?'Không có hạng chung khả dụng cho các chặng con.':'Không có hạng khả dụng.';list.appendChild(empty);}tr.appendChild(td);tr.className=row.segmentIndex===0?'option-start':'connection';if(row.segmentIndex===0&&!rows.some(other=>other.searchCommand===row.searchCommand&&Number(other.number)<Number(row.number)))tr.classList.add('direction-start');tr.dataset.connected=String(row.segmentCount>1);$('flights').appendChild(tr);}updateSelection();}
$('search').onclick=()=>action(async()=>{if(!session||$('sessions').value!==session)throw new Error('Chưa nhận diện được session hiện tại.');if(routeSource==='form'&&routeError)throw new Error(routeError);const code=B.wireCode($('code').value);searches=B.codes(code);clear();$('result').textContent='';bookingState='resetting';status('Đang gửi IG rồi tra chuyến trên session hiện tại…');const {text}=await B.prepareSearch(command,code);if(!text)throw new Error('Phản hồi không có crypticResponse.response.');bookingState='idle';render(text);status('Đã nhận kết quả. Chọn đủ các chặng cần giữ.');});
function collapse(){closePassenger();setPanelOpen(false);}
function toast(message,warning=false){$('toast-text').textContent=message;$('toast').classList.toggle('warning',warning);reveal($('toast'));}
$('close-toast').onclick=()=>{dismiss($('toast'));};
$('minimize').onclick=collapse;
$('hold-button').onclick=()=>{
  const check=A.selectionCheck(rows,selected.values(),searches);if(!check.ok)return;
  $('passenger-error').textContent='';$('passenger-progress').textContent='';
  reveal($('passenger'));if(!$('passenger').open)$('passenger').showModal();$('passenger').querySelector('input')?.focus();
};
$('close-passenger').onclick=()=>{if(!busy)closePassenger();};
$('passenger').addEventListener('cancel',event=>{event.preventDefault();if(!busy)closePassenger();});
const readFields=element=>Object.fromEntries([...element.querySelectorAll('[data-field]')].map(input=>[input.dataset.field,input.value]));
function passenger(){
  const people=[];
  for(const card of $('passenger-list').children){
    const adult={id:card.dataset.id,...readFields(card.querySelector('[data-main]'))};people.push(adult);
    const infant=card.querySelector('[data-infant]');
    if(infant)people.push({id:infant.dataset.id,type:'INF',parentId:adult.id,...readFields(infant)});
  }
  return people;
}
function refreshPassengers(){
  for(const card of $('passenger-list').children){
    const type=card.querySelector('[data-field="type"]').value,isChild=type==='CHD';
    const dob=card.querySelector('[data-dob]');dob.hidden=!isChild;
    dob.querySelector('input').required=isChild;dob.querySelector('input').disabled=!isChild;
    if(isChild)card.querySelector('[data-infant]')?.remove();
    card.querySelector('[data-add-infant]').hidden=isChild;
    card.querySelector('[data-add-infant]').disabled=Boolean(card.querySelector('[data-infant]'));
  }
  const people=passenger();
  $('passenger-count').textContent=`${people.filter(p=>p.type==='ADT').length} ADT + ${people.filter(p=>p.type==='CHD').length} CHD + ${people.filter(p=>p.type==='INF').length} INF → PE${people.filter(p=>p.type!=='INF').length}`;
}
function addInfant(card){
  if(card.querySelector('[data-infant]')||card.querySelector('[data-field="type"]').value!=='ADT')return;
  const infant=document.createElement('div');infant.className='infant-card';infant.setAttribute('data-infant','');infant.dataset.id=crypto.randomUUID();
  infant.innerHTML=`<div class="card-header"><b>INF đi kèm người lớn phía trên</b><button type="button" class="icon-button" data-remove-infant title="Xóa INF" aria-label="Xóa INF">🗑</button></div><div class="row"><label>Họ INF<input data-field="surname" required autocomplete="off"></label><label>Tên INF<input data-field="givenName" required autocomplete="off"></label></div><div class="row"><label>Giới tính<select data-field="gender"><option value="M">Nam</option><option value="F">Nữ</option></select></label><label>Ngày sinh INF<input data-field="birthDate" type="date" required></label></div>`;
  infant.querySelector('[data-remove-infant]').onclick=()=>{infant.remove();refreshPassengers();};card.appendChild(infant);refreshPassengers();infant.querySelector('input').focus();
}
function addPassenger(){
  const card=document.createElement('div');card.className='passenger-card';card.dataset.id=crypto.randomUUID();
  card.innerHTML=`<div class="card-header"><b>Hành khách</b><button type="button" class="icon-button" data-remove title="Xóa hành khách" aria-label="Xóa hành khách">🗑</button></div><div data-main><div class="row"><label>Họ<input data-field="surname" required autocomplete="off"></label><label>Tên / tên đệm<input data-field="givenName" required autocomplete="off"></label></div><div class="row"><label>Giới tính<select data-field="gender"><option value="M">Nam</option><option value="F">Nữ</option></select></label><label>Loại khách<select data-field="type"><option>ADT</option><option>CHD</option></select></label></div><label data-dob hidden>Ngày sinh CHD<input data-field="birthDate" type="date"></label></div><button data-add-infant type="button">＋ INF đi kèm</button>`;
  card.querySelector('[data-remove]').onclick=()=>{card.remove();refreshPassengers();};
  card.querySelector('[data-add-infant]').onclick=()=>addInfant(card);
  card.addEventListener('input',refreshPassengers);card.addEventListener('change',refreshPassengers);
  $('passenger-list').appendChild(card);refreshPassengers();
}
$('add-passenger').onclick=addPassenger;addPassenger();
$('passenger-form').addEventListener('submit',event=>{
  event.preventDefault();
  action(async()=>{
    $('passenger-error').textContent='';await storageReady;
    if(bookingState!=='idle')throw new Error('Lượt giữ này đã chạy. Chạy code tìm chuyến mới trước khi giữ lượt khác.');
    if(!session||$('sessions').value!==session)throw new Error('Session đã thay đổi. Tìm chuyến lại trước khi giữ.');
    const check=A.selectionCheck(rows,selected.values(),searches);if(!check.ok)throw new Error(check.message);
    const people=passenger(),type=$('booking-type').value;
    if(!['ADT','VFR','STU'].includes(type))throw new Error('Type không hợp lệ.');
    const ordered=[...selected.values()].sort((a,b)=>searches.findIndex(q=>q.command===a.searchCommand)-searches.findIndex(q=>q.command===b.searchCommand)||a.segmentIndex-b.segmentIndex);
    const steps=B.plan(settings,ordered,people),first=B.normalizePassenger(people[0]);
    bookingState='running';
    let pnr;
    try{pnr=await B.runBooking(command,steps,settings.successPattern,step=>{status(step.label+'…');$('passenger-progress').textContent=step.label+'…';});}
    catch(error){bookingState='stopped';throw error;}
    bookingState='done';
    const success=`Vào hàng chờ thành công PNR ${pnr}`;
    status(success);$('passenger-progress').textContent=success+' · Đang gửi thông báo…';
    collapse();toast(success+' · Đang gửi thông báo…');
    let warning='';
    try{
      const result=await chrome.runtime.sendMessage({type:'booking-complete',payload:{pnr,type,name:`${first.surname}/${first.givenName} ${first.title}`}});
      if(result?.error)throw new Error(result.error);
      if(!Array.isArray(result?.results)||result.results.length!==2)throw new Error('Không nhận đủ phản hồi API.');
      for(const item of result.results){log(`API ${item.path}: ${item.ok?'OK':item.error}`);}
      const failures=result.results.filter(item=>!item.ok);if(failures.length)warning='Chưa gửi thành công API: '+failures.map(item=>item.path+' ('+item.error+')').join('; ');
    }catch(error){warning='PNR đã tạo; lỗi gửi API: '+error.message;log(warning);}
    collapse();toast(success+(warning?' · '+warning:''),Boolean(warning));
  });
});
// ===== Đổi vé theo trace_code =====
const T=ToolHelperTrace;
let trace=null,traceTimer=null;
async function traceCall(type,code,extra={}){
  const reply=await chrome.runtime.sendMessage({type,code,...extra});
  if(!reply)throw new Error('Không nhận được phản hồi từ tiện ích. Tải lại trang Altea rồi thử lại.');
  if(reply.error)throw Object.assign(new Error(reply.error),{status:reply.status});
  return reply.data;
}
const traceApi=code=>({
  buildSS:text=>traceCall('trace-build-ss',code,{text}),
  buildFXQ:text=>traceCall('trace-build-fxq',code,{text}),
  comparePrice:prices=>traceCall('trace-compare',code,{prices}),
  use:(result,note)=>traceCall('trace-use',code,{result,note})
});
async function traceRun(cmd){const {text}=await command(cmd);if(typeof text!=='string')throw new Error('Lệnh không có phản hồi dạng text từ Altea.');return text;}
const actionDeadline=()=>trace?Date.parse(trace.info.expires_at)+5*60000:0;
function mmss(ms){if(ms<=0)return 'hết hạn';const s=Math.floor(ms/1000);return `${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;}
function tickTrace(){
  if(!trace)return;
  const now=Date.now(),lookup=Date.parse(trace.info.expires_at)-now,act=actionDeadline()-now;
  $('trace-timer').textContent=`Hạn tra cứu: ${mmss(lookup)} · Hạn thao tác: ${mmss(act)}`;
  $('trace-timer').classList.toggle('changed',act<=2*60000);
  if(['review','committed'].includes(changeState))updateConfirm();
  if(act<=0&&changeState==='loaded'){$('trace-run').disabled=true;status('Trace đã quá hạn thao tác. Cần check giá lại.');}
}
function stopTraceTimer(){clearInterval(traceTimer);traceTimer=null;}
function resetChange(){stopTraceTimer();trace=null;changeState='idle';$('trace-info').hidden=true;$('trace-review').hidden=true;$('trace-run').disabled=false;$('trace-summary').replaceChildren();}
const money=(value,currency)=>typeof value==='number'?`${value.toLocaleString('vi-VN')} ${currency||''}`.trim():'—';
function renderTraceInfo(){
  const {info,agent,data}=trace;
  const names=(data.namelist||[]).map(name=>String(name).replace(/\s+(ADT|CHD|INF)\s*$/,'').trim()).join(', ');
  const rows=[
    ['Mã trace',info.trace_code],['Nhân viên',agent?[agent.code,agent.full_name].filter(Boolean).join(' · '):'—'],
    ['PNR',data.pnr],['Khách',names||'—'],['Tuyến',info.route],
    ['Ngày bay',[info.depdate,info.arrdate].filter(Boolean).join(' / ')],['Số khách',String(info.pax_count??'—')],
    ['Chặng sẽ xóa',String(data.seg_del??'—')],['Giá dự kiến',money(info.expected_price?.total_new,info.expected_price?.currency)]
  ];
  const list=$('trace-summary');list.replaceChildren();
  for(const [label,value]of rows){const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=label;dd.textContent=value||'—';list.append(dt,dd);}
  $('trace-review').hidden=true;$('trace-run').disabled=false;reveal($('trace-info'));
  stopTraceTimer();tickTrace();traceTimer=setInterval(tickTrace,1000);
}
function renderSegments(id,segments,flag){
  const list=$(id);list.replaceChildren();
  for(const s of segments){const li=document.createElement('li');li.textContent=`${s.no}. ${s.flight} ${s.bookingClass} ${s.date} ${s.from}-${s.to} ${s.departure}-${s.arrival} ${s.status}`;if(s[flag])li.className=flag;list.appendChild(li);}
  if(!segments.length){const li=document.createElement('li');li.textContent='Không đọc được chặng bay từ phản hồi PNR (xem nhật ký lệnh).';list.appendChild(li);}
}
function renderReview(){
  const {compare,ss,oldSegments,newSegments}=trace.review,currency=trace.info.expected_price?.currency||'KRW';
  renderSegments('trace-old',oldSegments,'removed');renderSegments('trace-new',newSegments,'added');
  const body=$('trace-prices').querySelector('tbody');body.replaceChildren();
  for(const [key,label]of [['penalty_total','Phí đổi'],['GRD_TOTAL','Chênh lệch giá vé'],['total_new','Tổng phải thu']]){
    const tr=document.createElement('tr'),diff=compare.diff?.[key];
    for(const [value,isDiff]of [[label],[money(compare.expected_price?.[key],currency)],[money(compare.current_price?.[key],currency)],[money(diff,currency),true]]){const td=document.createElement('td');td.textContent=value;if(isDiff&&diff)td.className='changed';tr.appendChild(td);}
    body.appendChild(tr);
  }
  const notes=[compare.changed?'Giá thực tế KHÁC giá lúc check.':'Giá thực tế khớp giá lúc check.'];
  if(ss?.same_as_check===false)notes.push(`Hạng chọn lại khác lúc check (${ss.ss_command}).`);
  $('trace-price-note').textContent=notes.join(' ');$('trace-price-note').classList.toggle('changed',compare.changed||ss?.same_as_check===false);
  updateConfirm();reveal($('trace-review'));
}
$('trace-key').onclick=()=>{chrome.runtime.sendMessage({type:'open-options'}).catch(()=>{});};
$('trace-code').addEventListener('keydown',event=>{if(event.key==='Enter'){event.preventDefault();$('trace-find').click();}});
$('trace-find').onclick=()=>action(async()=>{
  if(['running','review','committing','committed'].includes(changeState))throw new Error('Đang xử lý một trace. Bấm Hủy (IG) trước khi tra mã khác.');
  const code=T.normalizeCode($('trace-code').value);
  resetChange();status('Đang tra cứu trace…');
  const result=await traceCall('trace-lookup',code);
  T.checkSteps(result.data);
  trace={code,info:result.info,agent:result.agent,data:result.data};changeState='loaded';$('trace-code').value=code;
  renderTraceInfo();status('Đã tra cứu. Kiểm tra thông tin rồi bấm Chạy đổi vé.');
});
$('trace-run').onclick=()=>action(async()=>{
  if(changeState!=='loaded'||!trace)throw new Error('Tra cứu trace trước khi chạy.');
  if(!session||$('sessions').value!==session)throw new Error('Chưa nhận diện được session hiện tại.');
  if(actionDeadline()<=Date.now())throw new Error('Trace đã quá hạn thao tác. Cần check giá lại.');
  changeState='running';trace.session=session;$('result').textContent='';
  try{
    trace.review=await T.runChange({data:trace.data,run:traceRun,api:traceApi(trace.code),onStep:step=>status(`Bước ${step.step}/7: ${step.note||step.type}…`)});
  }catch(error){
    // Không báo /use failed: giữ trace để chạy lại nếu còn hạn. Trace hết hạn / đã dùng (410) thì đóng hẳn.
    const ig=error.ignored?'Đã IG':'IG chưa xác nhận được, kiểm tra PNR trên Altea';
    if(error.status===410){resetChange();changeState='closed';throw new Error(`${error.message} · ${ig}.`);}
    changeState='loaded';$('trace-run').disabled=actionDeadline()<=Date.now();
    throw new Error(`${error.message} · ${ig}. Có thể bấm Chạy đổi vé để thử lại nếu còn hạn thao tác.`);
  }
  changeState='review';$('trace-run').disabled=true;renderReview();
  status('Đã so giá. Xem lại hành trình và giá. Chưa lưu (ER) gì.');
});
function updateConfirm(){
  const expired=actionDeadline()<=Date.now(),committed=changeState==='committed';
  const ok=changeState==='review'&&T.canConfirm(trace?.review)&&!expired;
  $('trace-confirm').disabled=!(ok||committed);
  $('trace-confirm').textContent=committed?'Gửi lại báo hoàn tất':'Xác nhận đổi vé';
  $('trace-cancel').hidden=committed;
  $('trace-confirm-note').textContent=committed?'PNR đã lưu (ER) nhưng chưa báo được server. Bấm để gửi lại báo hoàn tất.'
    :expired?'Đã quá hạn thao tác, không xác nhận được. Bấm Hủy (IG).'
    :ok?'Giá thực tế khớp giá lúc check: có thể xác nhận đổi vé.'
    :'Giá thực tế không khớp giá lúc check: không cho xác nhận. Bấm Hủy (IG).';
  $('trace-confirm-note').classList.toggle('changed',!ok&&!committed);
}
function askConfirm(text){
  // Bắt trực tiếp nút OK / Cancel (Esc = Cancel); không phụ thuộc sự kiện close của dialog.
  return new Promise(resolve=>{
    const dialog=$('confirm-change');$('confirm-change-text').textContent=text;
    const finish=value=>{$('confirm-change-ok').onclick=$('confirm-change-cancel').onclick=dialog.oncancel=null;if(dialog.open)dialog.close();resolve(value);};
    $('confirm-change-ok').onclick=()=>finish(true);
    $('confirm-change-cancel').onclick=()=>finish(false);
    dialog.oncancel=event=>{event.preventDefault();finish(false);};
    dialog.showModal();$('confirm-change-cancel').focus();
  });
}
async function reportSuccess(){
  status('Đã lưu PNR. Đang báo server hoàn tất…');
  try{await traceApi(trace.code).use('success');}
  catch(error){changeState='committed';updateConfirm();throw new Error(`PNR đã lưu (ER) nhưng chưa báo hoàn tất được: ${error.message}`);}
  const pnr=trace.data.pnr;resetChange();changeState='closed';
  status(`Đã đổi vé PNR ${pnr} và báo server hoàn tất.`);toast(`Đổi vé thành công PNR ${pnr}`);
}
$('trace-confirm').onclick=async()=>{
  if(busy||!trace)return;
  if(changeState==='committed'){action(reportSuccess);return;}
  if(changeState!=='review'||!T.canConfirm(trace.review)||actionDeadline()<=Date.now()){updateConfirm();return;}
  const price=trace.review.compare.current_price,currency=trace.info.expected_price?.currency||'KRW';
  const ok=await askConfirm(`PNR ${trace.data.pnr} · ${trace.info.route||''} · Tổng phải thu ${money(price?.total_new,currency)}.`);
  if(!ok){status('Chưa đổi vé. Vẫn ở bước xem lại.');return;}
  action(async()=>{
    if(changeState!=='review'||!T.canConfirm(trace?.review))throw new Error('Trạng thái đã thay đổi. Không gửi ER.');
    if(session!==trace.session||$('sessions').value!==session)throw new Error('Session đã thay đổi. Không gửi ER.');
    if(actionDeadline()<=Date.now())throw new Error('Trace đã quá hạn thao tác. Không gửi ER.');
    changeState='committing';
    try{await T.commitChange({run:traceRun,pnr:trace.data.pnr,onCommand:cmd=>status(`Đang gửi ${cmd}…`)});}
    catch(error){changeState='review';updateConfirm();throw error;}
    changeState='committed';updateConfirm();
    await reportSuccess();
  });
};
$('trace-cancel').onclick=()=>action(async()=>{
  if(changeState!=='review'||!trace)throw new Error('Không có lượt đổi vé đang chờ xem lại.');
  if(session!==trace.session||$('sessions').value!==session)throw new Error('Session đã thay đổi. Hãy IG thủ công trên session đã chạy đổi vé.');
  status('Đang gửi IG…');
  await T.cancelChange({run:traceRun});
  // Chỉ IG, không đóng trace trên server: vẫn chạy lại được nếu còn hạn thao tác.
  changeState='loaded';trace.review=null;dismiss($('trace-review'));$('trace-run').disabled=actionDeadline()<=Date.now();
  status('Đã IG, PNR giữ nguyên như trước khi đổi. Có thể bấm Chạy đổi vé để chạy lại nếu còn hạn.');
});
collapse();
window.addEventListener('message',event=>{const m=event.data;if(event.source!==window||event.origin!==location.origin||m?.channel!=='altea-sidebar-v1'||m.from!=='bridge')return;
if(m.type==='sessions'){
  const previousSession=session;
  const chosen=session&&m.payload.some(item=>item.id===session)?session:m.payload[0]?.id||null;
  $('sessions').replaceChildren();
  for(const [i,item] of m.payload.entries()){
    const option=document.createElement('option');option.value=item.id;option.textContent=`${i+1}. ${item.office} · ${item.user} · ...${item.id.slice(-6)}`;$('sessions').appendChild(option);
  }
  session=chosen;
  if(session)$('sessions').value=session;
  $('route').disabled=!session;
  if(previousSession&&previousSession!==session){clear();bookingState='idle';}
}
const pending=requests.get(m.requestId);if(pending&&['result','error','creating'].includes(m.type)){clearTimeout(pending.timer);requests.delete(m.requestId);if(m.type==='error')pending.reject(new Error(m.payload));else pending.resolve(m.payload);}
});
sync();
const initialDeadline=Date.now()+60000;
const initialDiscovery=setInterval(()=>{if(session||Date.now()>initialDeadline){clearInterval(initialDiscovery);return;}sync();},1000);
})();
