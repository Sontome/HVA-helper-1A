(() => {
'use strict';
// Check vé theo Google Sheet: lấy lô lệnh từ Web App (Apps Script), chạy trên session Altea đang chọn,
// gửi phản hồi thô về Web App để sheet tự parse và ghi. Logic thuần, không đụng luồng Giữ vé / Đổi vé.
const MAX_JOBS=200,MAX_CMDS=20,MAX_CMD_LENGTH=300,MAX_PAGES=10,MAX_TEXT=45000;

function cleanCommand(value,where){
  if(typeof value!=='string')throw new Error(`${where}: lệnh phải là chuỗi.`);
  const cmd=value.trim();
  if(!cmd)throw new Error(`${where}: lệnh rỗng.`);
  if(cmd.length>MAX_CMD_LENGTH)throw new Error(`${where}: lệnh dài quá ${MAX_CMD_LENGTH} ký tự.`);
  if(/[\r\n]/.test(cmd))throw new Error(`${where}: một lệnh không được xuống dòng.`);
  return cmd;
}
function commandList(value,where){
  const list=Array.isArray(value)?value:value==null?[]:[value];
  if(list.length>MAX_CMDS)throw new Error(`${where}: tối đa ${MAX_CMDS} lệnh.`);
  return list.map((cmd,i)=>cleanCommand(cmd,`${where} lệnh ${i+1}`));
}
// Lô hợp lệ: {jobs:[{row, cmds:[...]} | {row, cmd}], before?:[...], remaining?}
function normalizeBatch(reply){
  if(!reply||typeof reply!=='object')throw new Error('Web App trả về dữ liệu không hợp lệ.');
  const jobs=reply.jobs??[];
  if(!Array.isArray(jobs))throw new Error('Web App trả về jobs không phải danh sách.');
  if(jobs.length>MAX_JOBS)throw new Error(`Một lô tối đa ${MAX_JOBS} dòng.`);
  const rows=new Set();
  const list=jobs.map((job,i)=>{
    const row=job?.row;
    if(!Number.isInteger(row)||row<1)throw new Error(`Dòng thứ ${i+1} trong lô không có số dòng hợp lệ.`);
    if(rows.has(row))throw new Error(`Dòng ${row} bị lặp trong cùng một lô.`);
    rows.add(row);
    const cmds=commandList(job.cmds??job.cmd,`Dòng ${row}`);
    if(!cmds.length)throw new Error(`Dòng ${row}: không có lệnh.`);
    return {row,cmds};
  });
  return {jobs:list,before:commandList(reply.before,'Lệnh đầu lô'),remaining:Number.isFinite(reply.remaining)?reply.remaining:null};
}
async function runPaged(run,cmd,maxPages=MAX_PAGES){
  let text=await run(cmd);const pages=[text];
  while(typeof text==='string'&&text.includes(')>')&&pages.length<maxPages){text=await run('MD');pages.push(text);}
  const joined=pages.join('\n');
  return joined.length>MAX_TEXT?joined.slice(0,MAX_TEXT):joined;
}
// Chạy một lô. Lỗi phía Altea/bridge (hết session, quá giờ…) là lỗi nặng: dừng lô, trả các dòng đã xong
// và danh sách dòng chưa chạy (release) để Web App mở lại cho lần sau.
async function runBatch({batch,run,onJob=()=>{},shouldStop=()=>false}){
  const results=[],release=[];let fatal=null,stopped=false;
  try{for(const cmd of batch.before)await run(cmd);}
  catch(error){return {results,release:batch.jobs.map(job=>job.row),fatal:error,stopped};}
  for(const [index,job]of batch.jobs.entries()){
    if(fatal||stopped||(stopped=shouldStop())){release.push(job.row);continue;}
    onJob(job,index);
    try{
      const responses=[];
      for(const cmd of job.cmds)responses.push({cmd,text:await runPaged(run,cmd)});
      results.push({row:job.row,ok:true,responses});
    }catch(error){fatal=error;release.push(job.row);}
  }
  return {results,release,fatal,stopped};
}
// Vòng lặp: lấy lô → chạy → gửi kết quả → lấy lô tiếp, đến khi hết dòng hoặc bị dừng.
async function runLoop({api,run,limit=50,onBatch=()=>{},onJob=()=>{},shouldStop=()=>false,maxBatches=1000}){
  const seen=new Set(),total={batches:0,done:0,released:0,stopped:false};
  while(total.batches<maxBatches){
    if(shouldStop()){total.stopped=true;break;}
    const batch=normalizeBatch(await api.next(limit));
    if(!batch.jobs.length)break;
    // Web App phải đánh dấu dòng đã nhận; nếu trả lại dòng đã chạy trong lượt này thì dừng để không lặp vô hạn.
    const repeated=batch.jobs.filter(job=>seen.has(job.row));
    if(repeated.length){
      await api.submit([],batch.jobs.map(job=>job.row)).catch(()=>{});
      throw new Error(`Web App trả lại dòng đã check (${repeated.slice(0,5).map(job=>job.row).join(', ')}). Kiểm tra doPost có ghi kết quả vào cột B.`);
    }
    batch.jobs.forEach(job=>seen.add(job.row));
    total.batches++;onBatch(batch,total);
    const outcome=await runBatch({batch,run,shouldStop,onJob:(job,i)=>onJob(job,i,batch,total)});
    if(outcome.results.length||outcome.release.length)await api.submit(outcome.results,outcome.release);
    total.done+=outcome.results.length;total.released+=outcome.release.length;
    if(outcome.fatal){const error=new Error(`Dừng ở lô ${total.batches}: ${outcome.fatal.message}`);error.total=total;throw error;}
    if(outcome.stopped){total.stopped=true;break;}
  }
  return total;
}
const api={normalizeBatch,runPaged,runBatch,runLoop,MAX_JOBS};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else globalThis.ToolHelperSheetCheck=api;
})();
