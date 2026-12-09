const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const S=require('./sheetcheck.js'),SA=require('./sheet-api.js');

async function main(){
  // ---- normalizeBatch ----
  const batch=S.normalizeBatch({before:['IG'],jobs:[{row:2,cmd:' TWD/TKT738-1234567890 '},{row:3,cmds:['RT ABC123','TWD']}],remaining:7});
  assert.deepEqual(batch,{before:['IG'],jobs:[{row:2,cmds:['TWD/TKT738-1234567890']},{row:3,cmds:['RT ABC123','TWD']}],remaining:7});
  assert.deepEqual(S.normalizeBatch({jobs:[]}),{before:[],jobs:[],remaining:null});
  assert.throws(()=>S.normalizeBatch({jobs:[{row:0,cmd:'X'}]}),/số dòng/);
  assert.throws(()=>S.normalizeBatch({jobs:[{row:2,cmd:'X'},{row:2,cmd:'Y'}]}),/lặp/);
  assert.throws(()=>S.normalizeBatch({jobs:[{row:2,cmd:'A\nER'}]}),/xuống dòng/);
  assert.throws(()=>S.normalizeBatch({jobs:[{row:2,cmds:[]}]}),/không có lệnh/);
  assert.throws(()=>S.normalizeBatch({jobs:'x'}),/danh sách/);

  // ---- runPaged: gộp trang MD ----
  const pages={'TWD/TKT1':'p1 )>','MD':'p2'};
  const sent=[];
  assert.equal(await S.runPaged(async c=>{sent.push(c);return pages[c];},'TWD/TKT1'),'p1 )>\np2');
  assert.deepEqual(sent,['TWD/TKT1','MD']);

  // ---- runBatch: lỗi session → dừng, trả dòng chưa chạy để mở lại ----
  let calls=[];
  let out=await S.runBatch({batch:S.normalizeBatch({before:['IG'],jobs:[{row:2,cmd:'A'},{row:3,cmd:'B'},{row:4,cmd:'C'}]}),run:async c=>{calls.push(c);if(c==='B')throw new Error('Quá 60 giây');return 'ok '+c;}});
  assert.deepEqual(calls,['IG','A','B']);
  assert.deepEqual(out.results,[{row:2,ok:true,responses:[{cmd:'A',text:'ok A'}]}]);
  assert.deepEqual(out.release,[3,4]);
  assert.match(out.fatal.message,/60 giây/);
  // Dừng giữa lô
  let n=0;
  out=await S.runBatch({batch:S.normalizeBatch({jobs:[{row:2,cmd:'A'},{row:3,cmd:'B'}]}),run:async c=>c,shouldStop:()=>n++>0});
  assert.deepEqual(out.results.map(r=>r.row),[2]);assert.deepEqual(out.release,[3]);assert.equal(out.stopped,true);
  // IG đầu lô lỗi → không chạy dòng nào
  out=await S.runBatch({batch:S.normalizeBatch({before:['IG'],jobs:[{row:2,cmd:'A'}]}),run:async()=>{throw new Error('mất session');}});
  assert.deepEqual(out.results,[]);assert.deepEqual(out.release,[2]);

  // ---- runLoop: nhiều lô, gửi kết quả từng lô ----
  const queue=[[{row:2,cmd:'A'},{row:3,cmd:'B'}],[{row:4,cmd:'C'}],[]];
  const submitted=[];
  const total=await S.runLoop({api:{next:async limit=>{assert.equal(limit,2);return {before:['IG'],jobs:queue.shift()};},submit:async(r,rel)=>{submitted.push([r.map(x=>x.row),rel]);return {ok:true};}},run:async c=>c,limit:2});
  assert.deepEqual(total,{batches:2,done:3,released:0,stopped:false});
  assert.deepEqual(submitted,[[[2,3],[]],[[4],[]]]);
  // Web App trả lại dòng cũ → dừng, không lặp vô hạn
  await assert.rejects(S.runLoop({api:{next:async()=>({jobs:[{row:2,cmd:'A'}]}),submit:async()=>({ok:true})},run:async c=>c}),/trả lại dòng đã check \(2\)/);
  // Lỗi session giữa lô → vẫn gửi phần đã xong + release, rồi báo lỗi
  submitted.length=0;
  await assert.rejects(S.runLoop({api:{next:async()=>({jobs:[{row:5,cmd:'A'},{row:6,cmd:'B'}]}),submit:async(r,rel)=>{submitted.push([r.map(x=>x.row),rel]);}},run:async c=>{if(c==='B')throw new Error('hết session');return c;}}),e=>e.total.done===1&&/lô 1: hết session/.test(e.message));
  assert.deepEqual(submitted,[[[5],[6]]]);

  // ---- sheet-api ----
  assert.throws(()=>SA.checkUrl('https://evil.com/macros/s/abc/exec'),/script.google.com/);
  assert.throws(()=>SA.checkToken('short'),/16/);
  const url='https://script.google.com/macros/s/AKfycbxABCDEFGHIJ/exec',token='0123456789abcdef0123';
  let request;
  const client=SA.client({getConfig:async()=>({url,token}),fetcher:async(u,init)=>{request={u,init};return {ok:true,status:200,text:async()=>JSON.stringify({ok:true,jobs:[]})};}});
  assert.deepEqual(await client.next(50),{ok:true,jobs:[]});
  assert.equal(request.u,url);assert.equal(request.init.method,'POST');
  assert.deepEqual(JSON.parse(request.init.body),{action:'next',token,limit:50});
  const htmlClient=SA.client({getConfig:async()=>({url,token}),fetcher:async()=>({ok:true,status:200,text:async()=>'<html>Sign in</html>'})});
  await assert.rejects(htmlClient.ping(),/Anyone/);
  const errClient=SA.client({getConfig:async()=>({url,token}),fetcher:async()=>({ok:true,status:200,text:async()=>'{"ok":false,"error":"Sai token."}'})});
  await assert.rejects(errClient.ping(),/Sai token/);

  // ---- Apps Script (docs/sheet-check-appscript.gs) chạy với sheet giả lập ----
  const grid=[['Số vé','B']];
  const ticket='7381234567890';
  grid.push([ticket,''],['abc',''],['7389999999999','đã có'],['7381111111111','']);
  const sheet={
    getLastRow:()=>grid.length,
    getRange:(row,col,rows,cols)=>({
      getValues:()=>Array.from({length:rows},(_,r)=>Array.from({length:cols},(_,c)=>grid[row-1+r]?.[col-1+c]??'')),
      setValues:values=>values.forEach((line,r)=>line.forEach((v,c)=>{grid[row-1+r]??=[];grid[row-1+r][col-1+c]=v;}))
    })
  };
  const ctx={
    SpreadsheetApp:{getActive:()=>({getSheetByName:name=>name==='AutoCheckSốVéĐãBay'?sheet:null})},
    PropertiesService:{getScriptProperties:()=>({getProperty:()=>token})},
    LockService:{getScriptLock:()=>({waitLock(){},releaseLock(){}})},
    ContentService:{MimeType:{JSON:'json'},createTextOutput:text=>({setMimeType:()=>({text})})},
    Utilities:{formatDate:()=>'09/12/2026'}
  };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(__dirname,'docs','sheet-check-appscript.gs'),'utf8'),ctx);
  const post=body=>JSON.parse(ctx.doPost({postData:{contents:JSON.stringify(body)}}).text);
  assert.match(post({action:'ping',token:'sai'}).error,/Sai token/);
  assert.equal(post({action:'ping',token}).remaining,2);
  const got=post({action:'next',token,limit:1});
  assert.deepEqual(got.jobs,[{row:2,cmds:['TWD/TKT738-1234567890']}]);
  assert.deepEqual(got.before,['IG']);assert.equal(got.remaining,1);
  assert.match(grid[1][1],/^PENDING\|/);
  // Lấy lô tiếp: không lấy lại dòng 2 đang PENDING
  const second=post({action:'next',token,limit:5});
  assert.deepEqual(second.jobs.map(j=>j.row),[5]);
  const raw=['TKT-7381234567890     RCVD-HANVIETAIR  LOC-ABC123  DOI-01DEC26',
    '  1.NGUYEN/VAN A MR',
    '  1 OZ 727 Y 05DEC1035 ICNHAN OK F ',
    '  2 OZ 728 Y 12JAN2310 HANICN OK O '].join('\n');
  const written=post({action:'submit',token,results:[{row:2,ok:true,responses:[{cmd:'TWD/TKT738-1234567890',text:raw}]}],release:[5]});
  assert.deepEqual(written,{ok:true,written:1,released:1});
  const row=grid[1];
  assert.equal(row[1],raw);assert.equal(row[2],'FOUND');assert.equal(row[3],'ABC123');assert.equal(row[4],'NGUYEN/VAN A');
  assert.equal(row[5],'09/12/2026');assert.equal(row[6],'01/12/2026');
  assert.deepEqual(row.slice(7,11),['05/12/2026 10:35','F','12/01/2027 23:10','O']);
  assert.equal(grid[4][1],'');                     // dòng release được mở lại
  assert.equal(grid[3][1],'đã có');                // dòng có sẵn dữ liệu không bị đụng
  // Gửi kết quả cho dòng không còn PENDING → bỏ qua, không đè
  assert.equal(post({action:'submit',token,results:[{row:4,ok:true,responses:[{cmd:'x',text:'y'}]}]}).written,0);
  assert.equal(grid[3][1],'đã có');
  console.log('sheetcheck tests passed');
}
main().catch(error=>{console.error(error);process.exit(1);});
