const assert=require('node:assert/strict'),T=require('./trace.js'),TA=require('./trace-api.js');
const steps=(over={})=>[
  {step:1,type:'cmd',cmd:'IG'},{step:2,type:'cmd',cmd:'RTABC123'},{step:3,type:'cmd',cmd:'XE2'},
  {step:4,type:'search',cmd:'anvn26DECSGN ICN0925',helper:'build-ss'},{step:5,type:'sell',cmd:null},
  {step:6,type:'price',cmd:null,helper:'build-fxq'},{step:7,type:'compare',helper:'compare-price'},
  {step:8,type:'commit',cmds:['ER']},{step:9,type:'report',helper:'use'}
].map(s=>({...s,...over[s.step]}));
const data=(over)=>({pnr:'ABC123',seg_del:'2',namelist:['NGUYEN/VAN A ADT '],replay_steps:steps(over)});
const OLD='RP/SELK1394Z/\n  1.NGUYEN/VAN A\n  2  VN 404 Q 20DEC 7 SGNICN HK1  2300 0630  21DEC  E  VN/ABC123\n  3  VN 405 Q 05JAN 1 ICNSGN HK1  1040 1400  05JAN  E  VN/ABC123';
const NEW='RP/SELK1394Z/\n  1.NGUYEN/VAN A\n  2  VN 405 Q 05JAN 1 ICNSGN HK1  1040 1400  05JAN  E  VN/ABC123 )>';
const NEW2='  3  VN 402 R 26DEC 6 SGNICN DK1  0925 1625  26DEC  E  0 333 M';
function fake(responses={}){
  const sent=[],calls=[];
  let mdQueue=[];
  const run=async cmd=>{
    sent.push(cmd);
    if(cmd==='MD')return mdQueue.shift()??'NO MORE PAGE';
    if(cmd.startsWith('RT'))return OLD;
    if(cmd.startsWith('SS')){mdQueue=[NEW2];return NEW;}
    if(cmd.startsWith('FXQ')){mdQueue=['GRAND TOTAL KRW 106200'];return 'FXQ page 1 )>';}
    if(cmd==='IG')return 'IGNORED';
    return responses[cmd]??'OK';
  };
  const api={
    buildSS:async an=>{calls.push(['ss',an]);return responses.ss??{found:true,ss_command:'SS1R1',same_as_check:true};},
    buildFXQ:async pnr=>{calls.push(['fxq',pnr]);return {commands:[{pax_type:'ADT',cmd:'FXQ/S3/T14',need_md:true}]};},
    comparePrice:async prices=>{calls.push(['cmp',prices]);return responses.cmp??{changed:false,current_price:{total_new:106200},expected_price:{total_new:106200},diff:{total_new:0}};},
    use:async(result,note)=>{calls.push(['use',result,note]);return {status:'aborted'};}
  };
  return {run,api,sent,calls};
}
(async()=>{
  // Mã trace
  assert.equal(T.normalizeCode(' ysn6-m5m7 '),'YSN6M5M7');
  for(const bad of ['YSN6M5M','YSN6M5MO','YSN6M5M1','']) assert.throws(()=>T.normalizeCode(bad));
  // Kiểm tra bước replay
  assert.throws(()=>T.checkSteps(data({2:{cmd:'RTZZZ999'}})),/bước 2/i);
  assert.throws(()=>T.checkSteps(data({3:{cmd:'ER'}})),/bước 3/i);
  assert.throws(()=>T.checkSteps(data({1:{cmd:'IG;ER'}})));
  assert.throws(()=>T.checkSteps({...data(),replay_steps:steps().slice(0,8)}));
  assert.throws(()=>T.checkSteps({...data(),pnr:'5I****'}));
  // Phân trang MD
  {const f=fake();let n=0;const text=await T.runPaged(async c=>{f.sent.push(c);return ++n<3?`p${n} )>`:'p3';},'AN');assert.equal(text,'p1 )>\np2 )>\np3');assert.deepEqual(f.sent,['AN','MD','MD']);}
  await assert.rejects(()=>T.runPaged(async()=>'x )>','AN',3),/quá 3 trang/);
  assert.deepEqual([...T.segmentNumbers('2,4-5')],[2,4,5]);
  // Luồng đúng: dừng sau so giá, không chạy commit / use success
  {
    const f=fake();
    const r=await T.runChange({data:data(),run:f.run,api:f.api});
    assert.deepEqual(f.sent,['IG','RTABC123','XE2','anvn26DECSGN ICN0925','SS1R1','MD','FXQ/S3/T14','MD']);
    assert(!f.sent.includes('ER'));
    assert(!f.calls.some(c=>c[0]==='use'));
    assert.equal(f.calls.find(c=>c[0]==='fxq')[1],NEW+'\n'+NEW2);
    assert.deepEqual(f.calls.find(c=>c[0]==='cmp')[1],[{pax_type:'ADT',raw:'GRAND TOTAL KRW 106200'}]);
    assert.equal(r.compare.changed,false);
    assert.deepEqual(r.oldSegments.map(s=>[s.no,s.flight,s.removed]),[[2,'VN404',true],[3,'VN405',false]]);
    assert.deepEqual(r.newSegments.map(s=>[s.no,s.flight,s.added]),[[2,'VN405',false],[3,'VN402',true]]);
  }
  // Giá đổi: vẫn dừng ở bước xem lại, không tự gọi use
  {const f=fake({cmp:{changed:true,diff:{total_new:5000}}});const r=await T.runChange({data:data(),run:f.run,api:f.api});assert.equal(r.compare.changed,true);assert(!f.calls.some(c=>c[0]==='use'));}
  // Hết chỗ: chỉ IG, KHÔNG gọi use failed (cho phép chạy lại trace)
  {
    const f=fake({ss:{found:false,ss_command:null,message:'Không còn chuyến'}});
    const e=await T.runChange({data:data(),run:f.run,api:f.api}).catch(e=>e);
    assert.equal(e.message,'Không còn chuyến');assert.equal(e.ignored,true);assert.equal(e.reported,undefined);
    assert.equal(f.sent.at(-1),'IG');assert(!f.calls.some(c=>c[0]==='use'));
    assert(!f.sent.some(c=>c.startsWith('SS')));
  }
  // XE lỗi: dừng, không tìm chuyến
  {const f=fake({XE2:'INVALID SEGMENT'});await assert.rejects(()=>T.runChange({data:data(),run:f.run,api:f.api}));assert(!f.sent.some(c=>c.startsWith('AN')));assert.equal(f.sent.at(-1),'IG');}
  // Chạy lại cùng trace sau lỗi: lần 2 chạy lại đủ từ IG
  {const f=fake({XE2:'INVALID SEGMENT'});await T.runChange({data:data(),run:f.run,api:f.api}).catch(()=>{});const g=fake();await T.runChange({data:data(),run:g.run,api:g.api});assert.equal(g.sent[0],'IG');assert(!f.calls.concat(g.calls).some(c=>c[0]==='use'));}
  // Lệnh SS lạ từ server bị chặn
  {const f=fake({ss:{found:true,ss_command:'ER'}});await assert.rejects(()=>T.runChange({data:data(),run:f.run,api:f.api}),/SS/);assert(!f.sent.includes('ER'));}
  // Hủy: chỉ IG, không gọi use
  {const f=fake();await T.cancelChange({run:f.run});assert.deepEqual(f.sent,['IG']);assert(!f.calls.some(c=>c[0]==='use'));}
  {const f=fake();await assert.rejects(()=>T.cancelChange({run:async()=>'INVALID',}));}

  // Nút Xác nhận: chỉ khi giá khớp
  assert.equal(T.canConfirm({compare:{changed:false,diff:{penalty_total:0,GRD_TOTAL:0,total_new:0}}}),true);
  assert.equal(T.canConfirm({compare:{changed:true,diff:{total_new:5000}}}),false);
  assert.equal(T.canConfirm({compare:{changed:false,diff:{total_new:100}}}),false);
  assert.equal(T.canConfirm(null),false);assert.equal(T.canConfirm({compare:{}}),false);
  // Xác nhận: RF HVA rồi ER
  {const sent=[];await T.commitChange({pnr:'ABC123',run:async c=>{sent.push(c);return c==='ER'?'RP/SELK1394Z/SELK1394Z            AA/SU   4DEC26/1000Z   ABC123':'OK';}});assert.deepEqual(sent,['RF HVA','ER']);}
  {const sent=[];await assert.rejects(()=>T.commitChange({pnr:'ABC123',run:async c=>{sent.push(c);return c==='RF HVA'?'INVALID FORMAT':'OK';}}),/RF HVA/);assert.deepEqual(sent,['RF HVA']);}
  await assert.rejects(()=>T.commitChange({pnr:'ABC123',run:async c=>c==='ER'?'SIMULTANEOUS CHANGES TO PNR':'OK'}),/ER/);
  await assert.rejects(()=>T.commitChange({pnr:'ABC123',run:async c=>c==='ER'?'WARNING: CHECK TICKETING DATE':'OK'}),/chưa xác nhận/);
  await assert.rejects(()=>T.commitChange({pnr:'ABC123',run:async c=>c==='ER'?'RP/SELK1394Z/SELK1394Z            AA/SU   4DEC26/1000Z   XYZ999':'OK'}),/XYZ999/);

  // Giải mã payload (mã hóa giả lập đúng như server mô tả)
  const key='cpk_test_key_123456',code='YSN6M5M7',enc=new TextEncoder(),subtle=crypto.subtle;
  const salt=enc.encode('change-pnr-trace/agent/v1'),iv=crypto.getRandomValues(new Uint8Array(12));
  const ikm=await subtle.importKey('raw',enc.encode(key),'HKDF',false,['deriveKey']);
  const aes=await subtle.deriveKey({name:'HKDF',hash:'SHA-256',salt,info:enc.encode(code)},ikm,{name:'AES-GCM',length:256},false,['encrypt']);
  const ct=new Uint8Array(await subtle.encrypt({name:'AES-GCM',iv,additionalData:enc.encode(code)},aes,enc.encode(JSON.stringify(data()))));
  const b64=bytes=>Buffer.from(bytes).toString('base64');
  const payload={alg:'AES-256-GCM',kdf:'HKDF-SHA256',salt:b64(salt),info:code,aad:code,iv:b64(iv),ct:b64(ct)};
  assert.equal((await TA.decryptPayload(payload,key)).pnr,'ABC123');
  await assert.rejects(()=>TA.decryptPayload(payload,'cpk_wrong'),/giải mã/);
  // Client HTTP (giả lập)
  const requests=[];
  const client=TA.client({getKey:async()=>key,fetcher:async(url,options)=>{requests.push({url,options});
    if(url.endsWith('/use'))return {ok:false,status:410,json:async()=>({detail:'Trace đã hết hạn'})};
    return {ok:true,status:200,json:async()=>({info:{trace_code:code},agent:{code:'NV01'},payload})};}});
  assert.equal((await client.lookup(code)).data.pnr,'ABC123');
  assert.equal(requests[0].url,'https://apilive.hanvietair.com/change-pnr/trace/YSN6M5M7');
  assert.equal(requests[0].options.headers['X-Agent-Key'],key);assert.equal(requests[0].options.method,'GET');
  const err=await client.use(code,'cancelled').catch(e=>e);assert.equal(err.status,410);assert.match(err.message,/hết hạn/);
  assert.deepEqual(JSON.parse(requests[1].options.body),{result:'cancelled'});
  await assert.rejects(()=>client.use(code,'done'));
  await assert.rejects(()=>client.buildSS(code,'x'.repeat(60001)),/60000/);
  assert.equal(requests.length,2);
  console.log('PASS: trace code, replay step validation, MD paging, stop before commit, failure IG only (no /use), cancel IG only, confirm gating, RF HVA + ER commit, decrypt, HTTP client (mock only)');
})().catch(error=>{console.error(error);process.exitCode=1;});
