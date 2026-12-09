(() => {
'use strict';
// Gọi Web App Apps Script của Google Sheet (chạy trong background). Token gửi trong body, không đặt trên URL.
const URL_RE=/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]{10,200}\/exec$/;
function checkUrl(url){
  const value=String(url||'').trim();
  if(!URL_RE.test(value))throw new Error('Link Web App phải có dạng https://script.google.com/macros/s/.../exec');
  return value;
}
function checkToken(token){
  const value=String(token||'').trim();
  if(!/^[A-Za-z0-9_\-]{16,200}$/.test(value))throw new Error('Token phải dài 16–200 ký tự, chỉ gồm chữ, số, - và _.');
  return value;
}
function client({getConfig,fetcher=(...args)=>fetch(...args),timeout=120000}){
  async function call(action,extra={}){
    const config=await getConfig();
    const url=checkUrl(config?.url),token=checkToken(config?.token);
    const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),timeout);
    let response,text;
    try{
      response=await fetcher(url,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({action,token,...extra}),redirect:'follow',signal:controller.signal});
      text=await response.text();
    }catch(error){
      throw new Error(error?.name==='AbortError'?`Web App quá ${Math.round(timeout/1000)} giây chưa phản hồi.`:`Không gọi được Web App: ${error.message}`);
    }finally{clearTimeout(timer);}
    if(!response.ok)throw new Error(`Web App lỗi HTTP ${response.status}.`);
    let data;
    try{data=JSON.parse(text);}
    catch{throw new Error('Web App không trả JSON. Kiểm tra link /exec và quyền deploy "Bất kỳ ai" (Anyone).');}
    if(!data||data.ok!==true)throw new Error(data?.error?`Web App báo lỗi: ${data.error}`:'Web App báo lỗi không rõ.');
    return data;
  }
  return {
    ping:()=>call('ping'),
    next:limit=>call('next',{limit}),
    submit:(results,release)=>call('submit',{results,release})
  };
}
const api={client,checkUrl,checkToken,MAX_LIMIT:200};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else globalThis.ToolHelperSheetApi=api;
})();
