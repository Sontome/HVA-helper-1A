(() => {
  'use strict';
  // Client API trace đổi vé (chạy trong service worker). Chuyển từ docs/change_pnr_trace_client.js.
  const BASE='https://apilive.hanvietair.com/change-pnr/trace';
  const MAX_TEXT=60000;
  const RESULTS=['success','price_changed','failed','cancelled'];
  const HINTS={
    401:'Key nhân viên sai hoặc bị khóa. Bấm "Cài đặt key nhân viên" để nhập lại.',
    404:'Không tìm thấy mã trace. Kiểm tra lại mã.',
    409:'Trace đang do nhân viên khác xử lý, hoặc chưa tra cứu.',
    410:'Trace đã hết hạn hoặc đã dùng. Cần check giá lại.',
    422:'Server không đọc được dữ liệu gửi lên.',
    503:'Máy chủ đang lỗi. Thử lại sau.'
  };
  const enc=new TextEncoder(),dec=new TextDecoder();
  const b64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));

  // HKDF-SHA256(agentKey, salt, info) -> AES-256-GCM (ct đã gồm tag 16 byte)
  async function decryptPayload(p,agentKey){
    if(p?.alg!=='AES-256-GCM'||p.kdf!=='HKDF-SHA256')throw new Error('Định dạng mã hóa trace không được hỗ trợ.');
    const ikm=await crypto.subtle.importKey('raw',enc.encode(agentKey),'HKDF',false,['deriveKey']);
    const key=await crypto.subtle.deriveKey({name:'HKDF',hash:'SHA-256',salt:b64(p.salt),info:enc.encode(p.info)},ikm,{name:'AES-GCM',length:256},false,['decrypt']);
    let plain;
    try{plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:b64(p.iv),additionalData:enc.encode(p.aad)},key,b64(p.ct));}
    catch{throw new Error('Không giải mã được dữ liệu trace (key không khớp với nhân viên đã mở trace?).');}
    return JSON.parse(dec.decode(plain));
  }

  const text=(value,name)=>{
    if(typeof value!=='string'||!value.trim())throw new Error(`Thiếu phản hồi 1A (${name}).`);
    if(value.length>MAX_TEXT)throw new Error(`Phản hồi 1A (${name}) quá ${MAX_TEXT} ký tự.`);
    return value;
  };

  function client({getKey,fetcher=(...args)=>fetch(...args),timeout=30000}){
    async function call(code,path='',body){
      const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),timeout);
      let response;
      try{
        response=await fetcher(`${BASE}/${encodeURIComponent(code)}${path}`,{
          method:body?'POST':'GET',credentials:'omit',signal:controller.signal,
          headers:{'X-Agent-Key':await getKey(),...(body?{'Content-Type':'application/json'}:{})},
          body:body?JSON.stringify(body):undefined
        });
      }catch(error){throw new Error(error.name==='AbortError'?'Quá thời gian chờ API trace; không tự gửi lại.':'Không kết nối được API trace: '+error.message);}
      finally{clearTimeout(timer);}
      const data=await response.json().catch(()=>({}));
      if(!response.ok){
        const detail=typeof data.detail==='string'?data.detail:'',hint=HINTS[response.status]||`HTTP ${response.status}`;
        const error=new Error(detail&&detail!==hint?`${detail} (${hint})`:hint);
        error.status=response.status;throw error;
      }
      return data;
    }
    return {
      async lookup(code){
        const r=await call(code);
        if(!r?.info||!r.payload)throw new Error('Phản hồi tra cứu trace thiếu dữ liệu.');
        return {info:r.info,agent:r.agent,data:await decryptPayload(r.payload,await getKey())};
      },
      buildSS:async(code,an)=>call(code,'/build-ss',{an_response:text(an,'AN')}),
      buildFXQ:async(code,pnr)=>call(code,'/build-fxq',{pnr_response:text(pnr,'PNR sau SS')}),
      async comparePrice(code,prices){
        if(!Array.isArray(prices)||prices.length<1||prices.length>3)throw new Error('Cần 1–3 giá để so.');
        return call(code,'/compare-price',{prices:prices.map(p=>({pax_type:String(p.pax_type),raw:text(p.raw,'giá '+p.pax_type)}))});
      },
      async use(code,result,note){
        if(!RESULTS.includes(result))throw new Error('Kết quả trace không hợp lệ.');
        return call(code,'/use',{result,...(note?{note:String(note).slice(0,500)}:{})});
      }
    };
  }

  const api={client,decryptPayload,BASE};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else globalThis.ToolHelperTraceApi=api;
})();
