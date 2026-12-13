const {chromium}=require('playwright-core');
const {pathToFileURL}=require('node:url');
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
  const wait=fn=>page.waitForFunction(fn,null,{timeout:20000});
  const press=k=>page.keyboard.press(k);
  const click=(x,y)=>page.mouse.click(x*.8,y*.8);
  const stats=()=>page.evaluate(()=>[active.name,active.index,mode,run.time.toFixed(2),run.steps,run.turns,run.found.size,run.id]);

  async function clearWithKeyboard(){
    for(let j=0;j<180;j++){
      await wait(()=>!run.spin&&!run.walk);
      const action=await page.evaluate(()=>{
        if(mode==='won')return null;
        const m=run.m,f=FLOOR(run.id);
        if(f<3&&!m.aligned(f))return {key:'Space',step:run.steps};
        const to=m.path(run.id,f<3?m.stair(f)[1]:m.goal)[0];
        return {key:Object.keys(directions).find(k=>m.move(run.id,k)===to),step:run.steps};
      });
      if(action===null)break;
      await press(action.key);
      await page.waitForFunction(n=>run.steps>n||run.spin||mode==='won',action.step,{timeout:3000});
    }
    await wait(()=>mode==='won');
  }

  async function clearWithMouseAndRelics(){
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
            await page.waitForFunction(()=>run.target===null&&!run.walk&&!run.spin);
          }
        }
      }
    }
    const [x,y]=await page.evaluate(()=>screen(run.m.goal));
    await click(x,y-45);
    await wait(()=>mode==='won');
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
  await clearWithMouseAndRelics();
  console.log('Mouse Tower 01',await stats());
  assert.equal(await page.evaluate(()=>run.found.size),3);
  assert(await page.evaluate(()=>run.turns>0));

  // 3. Browse 12-chapter Atlas and enter a newly generated tower (Tower 02: Sundial Terrace)
  await press('t');await wait(()=>mode==='map');
  // Click chapter XII tab, verify chapter switch to 11, then click chapter I tab
  await click(100+11*117+55,215);
  await wait(()=>chapterOf(selected)===11);
  await click(100+55,215);
  await wait(()=>chapterOf(selected)===0);
  // Click Tower 02 card (slot 1: col 1, row 0) to start the new procedural tower
  await click(278+347,440);
  await wait(()=>mode==='play'&&active.index===1&&active.name==='Sundial Terrace');

  // 4. Clear new procedural tower (Sundial Terrace) with keyboard, then replay and test floor-IV tile 122 self-click + mouse clear
  await clearWithKeyboard();
  console.log('Keyboard New Tower 02',await stats());
  assert(await page.evaluate(()=>available(2)));
  await click(800,813);
  await wait(()=>mode==='play'&&active.index===1&&run.ghost?.length);
  // Collect all 3 relics and climb to floor IV with mouse, then walk to tile 122 (behind shrine 129)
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
          await page.waitForFunction(()=>run.target===null&&!run.walk&&!run.spin);
        }
      }
    }
  }
  // Walk with keyboard to tile 122 (directly behind shrine 129 in isometric projection)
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
  // Now click the shrine base to finish Tower 02 cleanly
  const [gx2,gy2]=await page.evaluate(()=>screen(run.m.goal));
  await click(gx2,gy2);
  await wait(()=>mode==='won');
  console.log('Mouse New Tower 02',await stats());
  assert.equal(await page.evaluate(()=>run.found.size),3);

  // 5. Daily, Endless and Guide checks
  await press('t');await wait(()=>mode==='map');
  await press('d');await wait(()=>mode==='play'&&active.kind==='daily');
  await press('t');await press('n');await wait(()=>active.kind==='endless');
  await press('h');await wait(()=>mode==='help');await press('Escape');

  // 6. Boundary regression: time par medal matches floored display (84.8s <= 84s, 85.0s > 84s)
  const timeBoundary=await page.evaluate(()=>{
    reset(campaign[0]);
    run.time=run.par.time+0.8;finish();const atFloor=run.medals[1];
    run.time=run.par.time+1.0;finish();const over=run.medals[1];
    return [atFloor,over];
  });
  assert.deepEqual(timeBoundary,[true,false]);

  // 7. Boundary regression: ?shot=report and ?shot=late cannot bypass unlocks or write saves (empty OR legacy v2 present)
  const freshCtx=await browser.newContext({viewport:{width:1280,height:720},offline:true});
  const pShot=await freshCtx.newPage();
  pShot.on('pageerror',e=>errors.push(e.message));
  pShot.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  await pShot.goto(url+'?shot=report');
  await pShot.waitForFunction(()=>mode==='won');
  await pShot.keyboard.press('Enter');
  await pShot.waitForFunction(()=>mode==='map');
  assert.deepEqual(await pShot.evaluate(()=>[active.index,available(1),localStorage.getItem('twelve-tower-v4')]),[0,false,null]);

  await pShot.goto(url+'?shot=late');
  await pShot.waitForFunction(()=>mode==='play'&&active.index===95);
  await pShot.keyboard.press('m');
  assert.equal(await pShot.evaluate(()=>fixed),true);
  await pShot.keyboard.press('r');
  await pShot.waitForFunction(()=>mode==='map');
  assert.deepEqual(await pShot.evaluate(()=>[available(95),localStorage.getItem('twelve-tower-v4')]),[false,null]);

  // Pre-seed legacy v2 save, then open ?shot=report and ?shot=late: localStorage must stay untouched (zero writes!)
  const seedV2=JSON.stringify({
    'court-0':{medals:[true,true,true,true],time:22,steps:24,turns:3,trace:[[0,14,[0,0,0,0]],[22,129,[1,1,1,0]]]},
    'court-1':{medals:[true,true,true,true],time:31,steps:26,turns:4,trace:[[0,24,[0,0,0,0]],[31,129,[1,2,1,0]]]}
  });
  await pShot.evaluate(raw=>{localStorage.clear();localStorage.setItem('twelve-tower-v2',raw);},seedV2);
  for(const q of ['?shot=report','?shot=late','?shot=campaign','?shot=play']){
    await pShot.goto(url+q);
    await pShot.waitForFunction(()=>typeof run==='object'&&run!==null);
    const snap=await pShot.evaluate(()=>({keys:Object.keys(localStorage).sort(),v2:localStorage.getItem('twelve-tower-v2'),v4:localStorage.getItem('twelve-tower-v4')}));
    assert.deepEqual(snap,{keys:['twelve-tower-v2'],v2:seedV2,v4:null},'shot wrote storage on '+q);
  }

  // 8a. Migration regression: 12-tower legacy v2 migrates court-0/court-1 to chapter primes cleanly
  await pShot.goto(url);
  await pShot.waitForFunction(()=>mode==='play');
  const migrated12=await pShot.evaluate(()=>({
    sunClear:!!records[campaign[0].key]?.medals?.[0],
    newTower2Inherited:!!records[campaign[1].key],
    meridianClear:!!records[campaign[8].key]?.medals?.[0],
    meridianUnlocked:available(8),
    sundialUnlocked:available(1),
    v4Written:!!localStorage.getItem('twelve-tower-v4')
  }));
  assert.deepEqual(migrated12,{
    sunClear:true,
    newTower2Inherited:false,
    meridianClear:true,
    meridianUnlocked:true,
    sundialUnlocked:true,
    v4Written:true
  });

  // 8b. Migration regression: 96-tower aa828e3 full 96-tower v2 save (even with stale bad v3 present) migrates 96/96 accurately
  await pShot.evaluate(()=>{
    localStorage.clear();
    const v2={};
    for(let i=0;i<96;i++){
      v2['court-'+i]={medals:[true,true,true,true],time:20+i,steps:30+i,turns:4,trace:[[0,i%36,[0,0,0,0]]]};
    }
    localStorage.setItem('twelve-tower-v2',JSON.stringify(v2));
    localStorage.setItem('twelve-tower-v3',JSON.stringify({'tower-328':{medals:[true,false,false,false],time:999}}));
  });
  await pShot.reload();
  await pShot.waitForFunction(()=>mode==='play');
  const migrated96=await pShot.evaluate(()=>{
    let exact=0,unlocked=0;
    for(let i=0;i<96;i++){
      const rec=records[campaign[i].key];
      if(rec&&rec.time===20+i&&rec.steps===30+i&&rec.medals?.[3])exact++;
      if(available(i))unlocked++;
    }
    return {exact,unlocked,v4:!!localStorage.getItem('twelve-tower-v4')};
  });
  assert.deepEqual(migrated96,{exact:96,unlocked:96,v4:true});

  // 8c. Migration regression: 96-tower v2 with only court-0 and court-1 (using Sundial Terrace start tile 19) migrates to index 1, not index 8
  await pShot.evaluate(()=>{
    localStorage.clear();
    localStorage.setItem('twelve-tower-v2',JSON.stringify({
      'court-0':{medals:[true,true,true,true],time:18,steps:24,turns:3,trace:[[0,14,[0,0,0,0]],[18,129,[1,1,1,0]]]},
      'court-1':{medals:[true,true,true,true],time:25,steps:27,turns:4,trace:[[0,19,[0,0,0,0]],[25,129,[1,2,1,0]]]}
    }));
  });
  await pShot.reload();
  await pShot.waitForFunction(()=>mode==='play');
  const migrated96Early=await pShot.evaluate(()=>({
    sundialTime:records[campaign[1].key]?.time??null,
    meridianRecord:records[campaign[8].key]??null,
    tower3Unlocked:available(2)
  }));
  assert.deepEqual(migrated96Early,{sundialTime:25,meridianRecord:null,tower3Unlocked:true});
  await freshCtx.close();

  assert.deepEqual(errors,[]);
  console.log('PASS offline, 12-chapter Atlas, keyboard+mouse clear on Tower 01 and new Tower 02, zero-step self-click incl. tile 122 behind shrine, shot zero-write isolation, 12-tower & 96-tower v2->v4 save migration, time par boundary, no errors');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
