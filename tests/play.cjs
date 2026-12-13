const {chromium}=require('playwright-core');
const {pathToFileURL}=require('node:url');
const http=require('node:http');
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const url=pathToFileURL('game/index.html').href;
(async()=>{
 const browser=await chromium.launch({channel:'msedge'});
 try{
  const page=await browser.newPage({viewport:{width:1280,height:720},offline:true});
  const errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.log(e.message);});
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  page.on('request',r=>{if(!r.url().startsWith('file:'))errors.push(r.url());});
  const wait=(fn,ms=20000)=>page.waitForFunction(fn,null,{timeout:ms});
  const press=k=>page.keyboard.press(k);
  const click=(x,y)=>page.mouse.click(x*.8,y*.8);
  const stats=()=>page.evaluate(()=>[active.name,active.index,mode,run.time.toFixed(2),run.steps,run.turns,run.found.size,run.id]);

  async function clearWithKeyboard(targetPage=page){
    for(let j=0;j<180;j++){
      await targetPage.waitForFunction(()=>!run.spin&&!run.walk,null,{timeout:20000});
      const action=await targetPage.evaluate(()=>{
        if(mode==='won')return null;
        const m=run.m,f=FLOOR(run.id);
        if(f<3&&!m.aligned(f))return {key:'Space',step:run.steps};
        const to=m.path(run.id,f<3?m.stair(f)[1]:m.goal)[0];
        return {key:Object.keys(directions).find(k=>m.move(run.id,k)===to),step:run.steps};
      });
      if(action===null)break;
      await targetPage.keyboard.press(action.key);
      await targetPage.waitForFunction(n=>run.steps>n||run.spin||mode==='won',action.step,{timeout:3000});
    }
    await targetPage.waitForFunction(()=>mode==='won',null,{timeout:20000});
  }

  // Click the shrine with bell-spin resilience:
  // 1) wait for idle; 2) recompute shrine screen coords; 3) click and verify acceptance;
  // 4) if a bell spin ignored the click, wait for spin end and retry; 5) verify won.
  async function clickGoal(dy=0){
    for(let attempt=0;attempt<6;attempt++){
      await wait(()=>!run.spin&&!run.walk);
      if(await page.evaluate(()=>mode==='won'))return;
      const [gx,gy]=await page.evaluate(()=>screen(run.m.goal));
      await click(gx,gy+dy);
      const accepted=await page.waitForFunction(
        ()=>mode==='won'||run.target===run.m.goal||!!run.walk||!!run.spin,
        null,{timeout:1200}
      ).then(()=>true,()=>false);
      if(!accepted)continue;
      await wait(()=>mode==='won'||(run.target===null&&!run.walk&&!run.spin));
      if(await page.evaluate(()=>mode==='won'))return;
    }
    const diag=await page.evaluate(()=>({mode,id:run.id,goal:run.m.goal,target:run.target,spin:run.spin,walk:run.walk,left:run.left,angle:run.m.angle}));
    throw Error('clickGoal did not reach shrine: '+JSON.stringify(diag));
  }

  async function collectRelicsAndClimb(){
    for(let f=0;f<3;f++){
      for(const goal of ['relic','bridge']){
        for(let retry=0;retry<14;retry++){
          await wait(()=>!run.spin&&!run.walk);
          const target=await page.evaluate(({f,goal})=>{
            const m=run.m;
            if(goal==='relic'){
              if(run.found.has(m.relics[f]))return 'done';
              if(!m.relicOpen(f))return 'turn';
              return screen(m.relics[f]);
            }
            if(FLOOR(run.id)>f)return 'done';
            if(!m.aligned(f))return 'turn';
            return screen(m.stair(f)[1]);
          },{f,goal});
          if(target==='done')break;
          const n=await page.evaluate(()=>run.turns);
          if(target==='turn'){
            await click(175,644);
            await page.waitForFunction(n=>run.turns>n,n,{timeout:2500});
          }else{
            await click(...target);
            await page.waitForFunction(()=>run.target===null&&!run.walk&&!run.spin,{timeout:15000});
          }
        }
      }
    }
  }

  await page.goto(url);
  await wait(()=>mode==='play');
  // Clicking the tile under the player must settle with 0 steps and not pollute visits.
  const [sx,sy]=await page.evaluate(()=>screen(run.id));
  await click(sx,sy);
  await page.waitForFunction(()=>run.target===null&&!run.walk&&!run.spin,{timeout:5000});
  await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  assert.deepEqual(await page.evaluate(()=>[run.steps,run.visits.get(run.id),run.target]),[0,1,null]);

  await press('Escape');
  await wait(()=>mode==='pause');
  await press('Escape');await press('m');await wait(()=>sound.muted);await press('m');
  await press('Space');
  await wait(()=>run.spin&&run.spin.f>.15);
  await wait(()=>!run.spin&&run.m.angle[0]===1);
  assert.equal(await page.evaluate(()=>run.turns),1);
  await press('r');
  await wait(()=>run.turns===0);

  // 1. Clear Tower 01 (Sun Court) with keyboard
  await clearWithKeyboard();
  console.log('Keyboard Tower 01',await stats());

  // 2. Replay Tower 01 with mouse + all 3 relics
  await click(800,813);
  await wait(()=>mode==='play'&&run.ghost?.length);
  await click(1425+86,62);
  await wait(()=>mode==='pause');
  await click(800,625);
  await click(175,644);
  await wait(()=>!run.spin&&run.turns===1);
  await click(1425,62);
  await wait(()=>run.turns===0);
  await collectRelicsAndClimb();
  await clickGoal(-45);
  console.log('Mouse Tower 01',await stats());
  assert.equal(await page.evaluate(()=>run.found.size),3);
  assert(await page.evaluate(()=>run.turns>0));

  // 3. Browse 12-chapter Atlas and enter a newly generated tower (Tower 02: Sundial Terrace)
  await press('t');await wait(()=>mode==='map');
  await click(100+11*117+55,215);
  await wait(()=>chapterOf(selected)===11);
  await click(100+55,215);
  await wait(()=>chapterOf(selected)===0);
  await click(278+347,440);
  await wait(()=>mode==='play'&&active.index===1&&active.name==='Sundial Terrace');

  // 4. Clear Tower 02 with keyboard, then replay with mouse, test tile 122 self-click, then click shrine cleanly
  await clearWithKeyboard();
  console.log('Keyboard New Tower 02',await stats());
  assert(await page.evaluate(()=>available(2)));
  await click(800,813);
  await wait(()=>mode==='play'&&active.index===1&&run.ghost?.length);
  await collectRelicsAndClimb();
  // Walk with keyboard to tile 122 (directly behind shrine 129 at 0 deg)
  for(let stepIdx=0;stepIdx<40;stepIdx++){
    await wait(()=>!run.spin&&!run.walk);
    const moveKey=await page.evaluate(()=>{
      if(run.id===122)return null;
      const to=run.m.path(run.id,122)?.[0];
      return to===undefined?null:Object.keys(directions).find(k=>run.m.move(run.id,k)===to);
    });
    if(moveKey===null)break;
    const prevSteps=await page.evaluate(()=>run.steps);
    await press(moveKey);
    await page.waitForFunction(n=>run.steps>n||run.spin,prevSteps,{timeout:3000});
  }
  await wait(()=>!run.spin&&!run.walk&&run.id===122);
  const stepsAt122=await page.evaluate(()=>run.steps);
  const [x122,y122]=await page.evaluate(()=>screen(122));
  await click(x122,y122);
  await page.waitForFunction(()=>run.target===null&&!run.walk&&!run.spin,{timeout:5000});
  await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  assert.deepEqual(await page.evaluate(()=>[mode,run.id,run.steps,run.target]),['play',122,stepsAt122,null]);
  // Click the shrine base with bell-spin resilience and verify clean win
  await clickGoal(0);
  console.log('Mouse New Tower 02',await stats());
  assert.equal(await page.evaluate(()=>run.found.size),3);

  // 5. Daily, Endless and Guide checks
  await press('t');await wait(()=>mode==='map');
  await press('d');await wait(()=>mode==='play'&&active.kind==='daily');
  await press('t');await press('n');await wait(()=>active.kind==='endless');
  await press('h');await wait(()=>mode==='help');await press('Escape');

  // 6. Time par boundary check (84.8s <= 84s, 85.0s > 84s)
  const timeBoundary=await page.evaluate(()=>{
    reset(campaign[0]);
    run.time=run.par.time+0.8;finish();const atFloor=run.medals[1];
    run.time=run.par.time+1.0;finish();const over=run.medals[1];
    return [atFloor,over];
  });
  assert.deepEqual(timeBoundary,[true,false]);

  // Helper inside page to synthesize genuine full legal traces via live solver + game clock
  async function makeRealRecord(p,specIndex,timeVal,medals=[true,true,true,true]){
    return await p.evaluate(({specIndex,timeVal,medals})=>{
      const spec=campaign[specIndex];
      const m=tower(spec);
      const plan=solveTower(m,{collect:false}).actions;
      let id=m.start,t=0;
      const trace=[[0,id,m.angle.slice()]];
      for(const hop of plan){
        t+=0.2;
        if(hop<0){m.turn(FLOOR(id));trace.push([+t.toFixed(3),id,m.angle.slice()]);continue;}
        const push=m.forced(id,hop);
        id=hop;m.enter(id);trace.push([+t.toFixed(3),id,m.angle.slice()]);
        if(push!==undefined){t+=0.2;id=push;m.enter(id);trace.push([+t.toFixed(3),id,m.angle.slice()]);}
      }
      return {medals,time:timeVal,steps:trace.length,turns:spec.par.turns,trace};
    },{specIndex,timeVal,medals});
  }

  // 7. Sandbox / blocked localStorage: must start cleanly, clear Tower 01, unlock Tower 02 in memory, zero errors
  const sbCtx=await browser.newContext({viewport:{width:1280,height:720},offline:true});
  await sbCtx.addInitScript(()=>{
    Object.defineProperty(window,'localStorage',{
      configurable:true,
      get(){throw new DOMException('Failed to read the localStorage property','SecurityError');}
    });
  });
  const pSandbox=await sbCtx.newPage();
  const sbErrors=[];
  pSandbox.on('pageerror',e=>sbErrors.push(e.message));
  pSandbox.on('console',m=>{if(m.type()==='error')sbErrors.push(m.text());});
  await pSandbox.goto(url);
  await pSandbox.waitForFunction(()=>mode==='play'&&active.index===0);
  await clearWithKeyboard(pSandbox);
  const sbState=await pSandbox.evaluate(()=>({
    mode,storageError:!!run.storageError,unlocked2:available(1),hasGhost:!!records[campaign[0].key]?.trace?.length
  }));
  assert.deepEqual(sbState,{mode:'won',storageError:true,unlocked2:true,hasGhost:true});
  assert.deepEqual(sbErrors,[]);
  await sbCtx.close();

  // Also verify inside an actual sandbox="allow-scripts" iframe over local 127.0.0.1 (opaque origin, native SecurityError on localStorage)
  const gameRoot=path.resolve('game');
  const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8'};
  const srv=http.createServer((req,res)=>{
    const rel=(req.url||'/').split('?')[0].replace(/^\/+/,'')||'index.html';
    const full=path.resolve(gameRoot,rel);
    if(!full.startsWith(gameRoot)||!fs.existsSync(full)){res.writeHead(404);res.end();return;}
    res.writeHead(200,{'Content-Type':mime[path.extname(full)]||'application/octet-stream'});
    fs.createReadStream(full).pipe(res);
  });
  await new Promise(r=>srv.listen(0,'127.0.0.1',r));
  const port=srv.address().port;
  const iframeCtx=await browser.newContext({viewport:{width:1280,height:720}});
  try{
    const pHost=await iframeCtx.newPage();
    const iframeErrors=[];
    pHost.on('pageerror',e=>iframeErrors.push(e.message));
    pHost.on('console',m=>{if(m.type()==='error')iframeErrors.push(m.text());});
    await pHost.goto('http://127.0.0.1:'+port+'/index.html');
    await pHost.setContent('<iframe id="f" sandbox="allow-scripts" style="width:1280px;height:720px;border:0" src="http://127.0.0.1:'+port+'/index.html"></iframe>');
    const frame=await (await pHost.$('#f')).contentFrame();
    await frame.waitForFunction(()=>typeof mode==='string'&&mode==='play'&&typeof records==='object'&&storageBlocked===true,{timeout:10000});
    assert.deepEqual(iframeErrors,[]);
  }finally{
    await iframeCtx.close();
    srv.close();
  }

  // 8. Shot preview zero-write isolation + comprehensive v2/v3/v4 -> v5 migration & recovery suite
  const migCtx=await browser.newContext({viewport:{width:1280,height:720},offline:true});
  const pMig=await migCtx.newPage();
  pMig.on('pageerror',e=>errors.push(e.message));
  pMig.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  await pMig.goto(url);
  await pMig.waitForFunction(()=>mode==='play');

  // Pre-build authentic full-path records for key towers
  const rec0=await makeRealRecord(pMig,0,22);
  const rec1_96=await makeRealRecord(pMig,1,26);
  const rec2_96=await makeRealRecord(pMig,2,28);
  const rec3_96=await makeRealRecord(pMig,3,30);
  const rec8_12=await makeRealRecord(pMig,8,31); // Meridian Steps (old court-1)

  // 8a. Empty-storage ?shot=report and ?shot=late cannot bypass unlocks or write v5
  await pMig.goto(url+'?shot=report');
  await pMig.waitForFunction(()=>mode==='won');
  await pMig.keyboard.press('Enter');
  await pMig.waitForFunction(()=>mode==='map');
  assert.deepEqual(await pMig.evaluate(()=>[active.index,available(1),localStorage.getItem('twelve-tower-v5')]),[0,false,null]);

  await pMig.goto(url+'?shot=late');
  await pMig.waitForFunction(()=>mode==='play'&&active.index===95);
  await pMig.keyboard.press('m');
  assert.equal(await pMig.evaluate(()=>fixed),true);
  await pMig.keyboard.press('r');
  await pMig.waitForFunction(()=>mode==='map');
  assert.deepEqual(await pMig.evaluate(()=>[available(95),localStorage.getItem('twelve-tower-v5')]),[false,null]);

  // 8b. Pre-seeded legacy saves + all 4 ?shot= modes: zero writes to localStorage
  const seedLegacy=JSON.stringify({'court-0':rec0,'court-1':rec8_12});
  await pMig.evaluate(raw=>{localStorage.clear();localStorage.setItem('twelve-tower-v2',raw);},seedLegacy);
  for(const q of ['?shot=report','?shot=late','?shot=campaign','?shot=play']){
    await pMig.goto(url+q);
    await pMig.waitForFunction(()=>typeof run==='object'&&run!==null);
    const snap=await pMig.evaluate(()=>({keys:Object.keys(localStorage).sort(),v2:localStorage.getItem('twelve-tower-v2'),v5:localStorage.getItem('twelve-tower-v5')}));
    assert.deepEqual(snap,{keys:['twelve-tower-v2'],v2:seedLegacy,v5:null},'shot wrote storage on '+q);
  }

  // 8c. Pure 12-tower v2 save (all 12 handcrafted primes): 12/12 exact migration, v2 preserved
  const pure12={};
  for(let k=0;k<12;k++)pure12['court-'+k]=await makeRealRecord(pMig,k*8,20+k);
  await pMig.evaluate(v2=>{localStorage.clear();localStorage.setItem('twelve-tower-v2',JSON.stringify(v2));},pure12);
  await pMig.goto(url);
  await pMig.waitForFunction(()=>mode==='play');
  const res12=await pMig.evaluate(()=>{
    let ok=0,wrong=0;
    for(let i=0;i<96;i++){
      const rec=records[campaign[i].key];
      if(i%8===0){if(rec&&rec.time===20+i/8&&available(i))ok++;}
      else if(rec)wrong++;
    }
    return {ok,wrong,v2Kept:!!localStorage.getItem('twelve-tower-v2'),v5:!!localStorage.getItem('twelve-tower-v5')};
  });
  assert.deepEqual(res12,{ok:12,wrong:0,v2Kept:true,v5:true});

  // 8d. Pure 96-tower v2 save (all 96 towers with authentic traces): 96/96 exact migration
  const pure96=await pMig.evaluate(()=>{
    const out={};
    for(let i=0;i<96;i++){
      const spec=campaign[i],m=tower(spec),plan=solveTower(m).actions;
      let id=m.start,t=0;
      const trace=[[0,id,m.angle.slice()]];
      for(const hop of plan){
        t+=0.2;
        if(hop<0){m.turn(FLOOR(id));trace.push([+t.toFixed(3),id,m.angle.slice()]);continue;}
        const push=m.forced(id,hop);
        id=hop;m.enter(id);trace.push([+t.toFixed(3),id,m.angle.slice()]);
        if(push!==undefined){t+=0.2;id=push;m.enter(id);trace.push([+t.toFixed(3),id,m.angle.slice()]);}
      }
      out['court-'+i]={medals:[true,true,true,true],time:15+i,steps:trace.length,turns:spec.par.turns,trace};
    }
    return out;
  });
  await pMig.evaluate(v2=>{localStorage.clear();localStorage.setItem('twelve-tower-v2',JSON.stringify(v2));},pure96);
  await pMig.reload();
  await pMig.waitForFunction(()=>mode==='play');
  const res96=await pMig.evaluate(()=>{
    let exact=0,unlocked=0;
    for(let i=0;i<96;i++){
      const rec=records[campaign[i].key];
      if(rec&&rec.time===15+i&&rec.medals?.[3])exact++;
      if(available(i))unlocked++;
    }
    return {exact,unlocked,v2Kept:!!localStorage.getItem('twelve-tower-v2'),v5:!!localStorage.getItem('twelve-tower-v5')};
  });
  assert.deepEqual(res96,{exact:96,unlocked:96,v2Kept:true,v5:true});

  // 8e. Coexistence of v2 + v3 + v4 (continuous upgrade chain): preserves all new clears & merges best medals/time/trace
  const rec0Faster={...rec0,time:16,medals:[true,true,false,false]};
  const rec0Relic={...rec0,time:25,medals:[true,false,true,true]};
  await pMig.evaluate(({r0a,r0b,r1,r2})=>{
    localStorage.clear();
    localStorage.setItem('twelve-tower-v2',JSON.stringify({'court-0':r0b}));
    localStorage.setItem('twelve-tower-v3',JSON.stringify({[campaign[0].key]:r0a,[campaign[1].key]:r1}));
    localStorage.setItem('twelve-tower-v4',JSON.stringify({[campaign[2].key]:r2}));
  },{r0a:rec0Faster,r0b:rec0Relic,r1:rec1_96,r2:rec2_96});
  await pMig.reload();
  await pMig.waitForFunction(()=>mode==='play');
  const resChain=await pMig.evaluate(()=>({
    t0Time:records[campaign[0].key]?.time,
    t0Medals:records[campaign[0].key]?.medals,
    t1Clear:!!records[campaign[1].key]?.medals?.[0],
    t2Clear:!!records[campaign[2].key]?.medals?.[0],
    t3Unlocked:available(3),
    oldKept:!!localStorage.getItem('twelve-tower-v2')&&!!localStorage.getItem('twelve-tower-v3')&&!!localStorage.getItem('twelve-tower-v4')
  }));
  assert.deepEqual(resChain,{t0Time:16,t0Medals:[true,true,true,true],t1Clear:true,t2Clear:true,t3Unlocked:true,oldKept:true});

  // 8f. Mixed-version v2 save (Sun Court + 12-tower Meridian Steps + 96-tower Gilded Cloister)
  await pMig.evaluate(({r0,r8,r2})=>{
    localStorage.clear();
    localStorage.setItem('twelve-tower-v2',JSON.stringify({'court-0':r0,'court-1':r8,'court-2':r2}));
  },{r0:rec0,r8:rec8_12,r2:rec2_96});
  await pMig.reload();
  await pMig.waitForFunction(()=>mode==='play');
  const resMixed=await pMig.evaluate(()=>({
    sun:!!records[campaign[0].key]?.medals?.[0],
    meridian:!!records[campaign[8].key]?.medals?.[0],
    gilded:!!records[campaign[2].key]?.medals?.[0],
    amberWrong:!!records[campaign[16].key],
    sundialWrong:!!records[campaign[1].key]
  }));
  assert.deepEqual(resMixed,{sun:true,meridian:true,gilded:true,amberWrong:false,sundialWrong:false});

  // 8g. Corrupted v4 (both invalid JSON & misplaced entry + garbage entry): recovers valid history, fixes misplacement, backs up unmatched
  await pMig.evaluate(({r0,r1,r2,r3})=>{
    localStorage.clear();
    localStorage.setItem('twelve-tower-v2',JSON.stringify({'court-0':r0}));
    localStorage.setItem('twelve-tower-v3',JSON.stringify({[campaign[1].key]:r1}));
    localStorage.setItem('twelve-tower-v4','{broken-json');
  },{r0:rec0,r1:rec1_96,r2:rec2_96,r3:rec3_96});
  await pMig.reload();
  await pMig.waitForFunction(()=>mode==='play');
  assert.deepEqual(await pMig.evaluate(()=>[!!records[campaign[0].key],!!records[campaign[1].key]]),[true,true]);

  await pMig.evaluate(({r0,r2})=>{
    localStorage.clear();
    localStorage.setItem('twelve-tower-v2',JSON.stringify({'court-0':r0}));
    // Put Gilded Cloister (index 2) trace under Amber Orrery (index 16), plus unrecoverable bad trace under index 5
    const badTrace={medals:[true,false,false,false],time:99,steps:5,turns:1,trace:[[0,999,[0,0,0,0]],[5,888,[0,0,0,0]]]};
    localStorage.setItem('twelve-tower-v4',JSON.stringify({[campaign[16].key]:r2,[campaign[5].key]:badTrace}));
  },{r0:rec0,r2:rec2_96});
  await pMig.reload();
  await pMig.waitForFunction(()=>mode==='play');
  const resRecover=await pMig.evaluate(()=>({
    sun:!!records[campaign[0].key]?.medals?.[0],
    gildedFixed:!!records[campaign[2].key]?.medals?.[0],
    amberCleaned:!!records[campaign[16].key],
    badCleaned:!!records[campaign[5].key],
    unmatchedBackup:!!records._unmatched?.['v4:'+campaign[5].key]
  }));
  assert.deepEqual(resRecover,{sun:true,gildedFixed:true,amberCleaned:false,badCleaned:false,unmatchedBackup:true});

  // 8h. Repeated reload does not re-migrate v2 and never drops v5 records
  await pMig.evaluate(({r3})=>{
    const v5=JSON.parse(localStorage.getItem('twelve-tower-v5'));
    v5[campaign[3].key]=r3;
    localStorage.setItem('twelve-tower-v5',JSON.stringify(v5));
    // Mutate v2 to prove reload reads v5 directly without re-migrating v2
    localStorage.setItem('twelve-tower-v2',JSON.stringify({'court-0':{medals:[true,false,false,false],time:999,steps:999,turns:99,trace:[[0,14,[0,0,0,0]]]}}));
  },{r3:rec3_96});
  await pMig.reload();
  await pMig.waitForFunction(()=>mode==='play');
  await pMig.reload();
  await pMig.waitForFunction(()=>mode==='play');
  const resNoRemig=await pMig.evaluate(()=>({
    sunTime:records[campaign[0].key]?.time,
    t3Kept:!!records[campaign[3].key]?.medals?.[0]
  }));
  assert.deepEqual(resNoRemig,{sunTime:22,t3Kept:true});
  await migCtx.close();

  assert.deepEqual(errors,[]);
  console.log('PASS all checks: offline keyboard+mouse clear on Tower 01 & Tower 02, tile 122 self-click, sandboxed/blocked storage, shot zero-write, pure 12 & 96 & mixed & v2/v3/v4 coexist & corrupted v4 recovery & no re-migration, time par boundary, zero errors');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
