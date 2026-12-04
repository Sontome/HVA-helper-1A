(() => {
  'use strict';
  // Luồng đổi vé theo trace_code. Xem docs/CHANGE_PNR_TRACE_API.md.
  // Chạy các bước replay đến hết bước so giá rồi DỪNG để nhân viên xem lại;
  // chưa chạy bước commit/report (lệnh đổi vé thật chưa được định nghĩa).
  const booking=()=>globalThis.ToolHelperBooking||require('./booking.js');
  const successful=(...args)=>booking().successful(...args);

  function normalizeCode(input){
    const code=String(input||'').trim().toUpperCase().replace(/[\s-]/g,'');
    if(!/^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{8}$/.test(code))throw new Error('Mã trace gồm 8 ký tự chữ hoa / số (không có I, O, 0, 1).');
    return code;
  }

  const EXPECTED=['cmd','cmd','cmd','search','sell','price','compare','commit','report'];
  const isSS=value=>typeof value==='string'&&/^SS[A-Z0-9*\/]{2,60}$/i.test(value.trim());
  const isFXQ=value=>typeof value==='string'&&/^FXQ[A-Z0-9\/,\-]{0,80}$/i.test(value.trim());

  // Lệnh do server gửi xuống sẽ được gõ thẳng vào 1A: kiểm tra đủ thứ tự và dạng lệnh trước khi chạy bất cứ thứ gì.
  function checkSteps(data){
    const steps=data?.replay_steps;
    if(!Array.isArray(steps)||steps.length!==EXPECTED.length)throw new Error(`Trace phải có đúng ${EXPECTED.length} bước replay.`);
    steps.forEach((step,index)=>{if(step?.step!==index+1||step.type!==EXPECTED[index])throw new Error(`Bước ${index+1} không đúng định dạng (cần loại ${EXPECTED[index]}).`);});
    const pnr=String(data.pnr||'');
    if(!/^[A-Z0-9]{6}$/.test(pnr))throw new Error('PNR trong trace không hợp lệ.');
    const rules=[
      cmd=>cmd==='IG',
      cmd=>cmd==='RT'+pnr,
      cmd=>/^XE\d{1,2}(?:[-,]\d{1,2})*$/.test(cmd),
      cmd=>/^AN[A-Z0-9 *\/]{6,80}$/i.test(cmd)
    ];
    rules.forEach((rule,index)=>{const cmd=steps[index].cmd;if(typeof cmd!=='string'||!rule(cmd.trim()))throw new Error(`Lệnh bước ${index+1} không hợp lệ. Đã dừng trước khi chạy.`);});
    return steps;
  }

  // Chạy một lệnh, nếu phản hồi còn trang (")>") thì gửi MD và nối các trang bằng "\n".
  async function runPaged(run,cmd,maxPages=20){
    const pages=[await run(cmd)];
    while(String(pages.at(-1)).includes(')>')){
      if(pages.length>=maxPages)throw new Error(`Phản hồi lệnh ${cmd} có quá ${maxPages} trang.`);
      pages.push(await run('MD'));
    }
    return pages.join('\n');
  }

  // Dòng chặng bay trong PNR Amadeus, vd: "  2  VN 402 R 26DEC 6 SGNICN DK1  0925 1625  26DEC  E  0 333 M"
  const SEGMENT=/^\s*(\d{1,2})\s+([A-Z0-9]{2})\s?(\d{1,4})\s+([A-Z])\s+(\d{2}[A-Z]{3})\s+\d\s+([A-Z]{3})([A-Z]{3})\s+([A-Z]{2}\d{1,2})\s+(\d{4})\s+(\d{4})/;
  function segments(text){
    const seen=new Set(),list=[];
    for(const line of String(text||'').split(/\r?\n/)){
      const m=line.match(SEGMENT);if(!m)continue;
      const no=Number(m[1]);if(seen.has(no))continue;seen.add(no);
      list.push({no,flight:m[2]+m[3],bookingClass:m[4],date:m[5],from:m[6],to:m[7],status:m[8],departure:m[9],arrival:m[10]});
    }
    return list;
  }
  function segmentNumbers(value){
    const numbers=new Set();
    for(const part of String(value??'').split(',')){
      const range=part.trim().match(/^(\d{1,2})(?:-(\d{1,2}))?$/);if(!range)continue;
      const start=Number(range[1]),end=Number(range[2]||range[1]);
      for(let n=start;n<=end&&n-start<20;n++)numbers.add(n);
    }
    return numbers;
  }
  const segmentKey=s=>`${s.flight}|${s.bookingClass}|${s.date}|${s.from}${s.to}`;

  // run(cmd) -> text phản hồi 1A; api: {buildSS, buildFXQ, comparePrice}
  async function runChange({data,run,api,onStep=()=>{}}){
    const steps=checkSteps(data),ctx={};
    try{
      for(const step of steps){
        if(step.type==='commit')break;
        onStep(step);
        if(step.type==='cmd'){
          const text=await runPaged(run,step.cmd.trim());
          if(!successful(text))throw new Error(`Bước ${step.step} (${step.cmd.trim().slice(0,2)}) phản hồi lỗi.`);
          if(step.step===2)ctx.oldPnr=text;
        }else if(step.type==='search'){
          const an=await runPaged(run,step.cmd.trim());
          const ss=await api.buildSS(an);
          if(!ss?.found)throw new Error(ss?.message||'Không còn chuyến / hạng đủ chỗ phù hợp.');
          if(!isSS(ss.ss_command))throw new Error('Lệnh SS server trả về không hợp lệ.');
          ctx.ss=ss;
        }else if(step.type==='sell'){
          const text=await runPaged(run,ctx.ss.ss_command.trim());
          if(!successful(text))throw new Error('Lệnh SS phản hồi lỗi.');
          ctx.newPnr=text;
        }else if(step.type==='price'){
          const commands=(await api.buildFXQ(ctx.newPnr))?.commands;
          if(!Array.isArray(commands)||!commands.length||commands.length>3)throw new Error('Server không trả về lệnh FXQ hợp lệ.');
          ctx.prices=[];
          for(const c of commands){
            if(!isFXQ(c?.cmd)||typeof c.pax_type!=='string'||!c.pax_type)throw new Error('Lệnh FXQ server trả về không hợp lệ.');
            let raw=await run(c.cmd.trim());
            if(c.need_md)raw=await run('MD');
            ctx.prices.push({pax_type:c.pax_type,raw});
          }
        }else if(step.type==='compare'){
          ctx.compare=await api.comparePrice(ctx.prices);
          if(!ctx.compare||typeof ctx.compare.changed!=='boolean')throw new Error('Kết quả so giá không hợp lệ.');
        }
      }
    }catch(error){
      // Chỉ IG, KHÔNG gọi /use failed: lỗi có thể do web/mạng gián đoạn,
      // nhân viên được chạy lại cùng trace nếu còn trong hạn (quyết định của người dùng 2026-12-04).
      error.ignored=await run('IG').then(text=>successful(text),()=>false);
      throw error;
    }
    const removed=segmentNumbers(data.seg_del);
    const oldSegments=segments(ctx.oldPnr).map(s=>({...s,removed:removed.has(s.no)}));
    const oldKeys=new Set(oldSegments.map(segmentKey));
    const newSegments=segments(ctx.newPnr).map(s=>({...s,added:!oldKeys.has(segmentKey(s))}));
    return {ss:ctx.ss,compare:ctx.compare,oldSegments,newSegments};
  }

  // Hủy ở bước xem lại: chỉ IG để bỏ mọi thay đổi chưa lưu. Không gọi /use: trace vẫn mở, chạy lại được nếu còn hạn.
  async function cancelChange({run}){
    const text=await run('IG');
    if(!successful(text))throw new Error('Lệnh IG chưa thành công. Kiểm tra PNR trên Altea rồi bấm Hủy lại.');
  }

  // Nút Xác nhận chỉ bật khi đã chạy hết các bước tới so giá và giá thực tế khớp giá server lúc check.
  function canConfirm(review){
    const c=review?.compare;
    if(!c||c.changed!==false)return false;
    const diff=c.diff||{};
    return ['penalty_total','GRD_TOTAL','total_new'].every(key=>!diff[key]);
  }

  // Lưu đổi vé: RF HVA rồi ER (quyết định của người dùng 2026-12-04). Không IG sau ER.
  // Ném lỗi nếu một lệnh phản hồi lỗi; khi đó KHÔNG được gọi /use success.
  const COMMIT_COMMANDS=['RF HVA','ER'];
  async function commitChange({run,pnr,onCommand=()=>{}}){
    for(const cmd of COMMIT_COMMANDS){
      onCommand(cmd);
      const text=await run(cmd);
      if(!successful(text))throw new Error(`Lệnh ${cmd} phản hồi lỗi. Kiểm tra PNR trên Altea; chưa báo hoàn tất đổi vé.`);
      if(cmd==='ER'){
        // ER chỉ tính là đã lưu khi phản hồi hiện lại PNR (dòng RP/... <PNR>). Cảnh báo (cần ER lần 2) không có dòng này.
        const saved=booking().locator(text);
        if(!saved)throw new Error('ER chưa xác nhận đã lưu PNR (có thể là cảnh báo, cần xử lý trên Altea). Chưa báo hoàn tất đổi vé.');
        if(saved!==pnr)throw new Error(`ER trả về PNR ${saved}, khác PNR của trace. Kiểm tra trên Altea; chưa báo hoàn tất.`);
      }
    }
  }

  const api={normalizeCode,checkSteps,runPaged,segments,segmentNumbers,runChange,cancelChange,canConfirm,commitChange,COMMIT_COMMANDS};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else globalThis.ToolHelperTrace=api;
})();
