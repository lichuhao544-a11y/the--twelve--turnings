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

  // 4. Clear new procedural tower (Sundial Terrace) with keyboard, then replay and clear with mouse
  await clearWithKeyboard();
  console.log('Keyboard New Tower 02',await stats());
  assert(await page.evaluate(()=>available(2)));
  await click(800,813);
  await wait(()=>mode==='play'&&active.index===1&&run.ghost?.length);
  await clearWithMouseAndRelics();
  console.log('Mouse New Tower 02',await stats());
  assert.equal(await page.evaluate(()=>run.found.size),3);

  // 5. Daily, Endless and Guide checks
  await press('t');await wait(()=>mode==='map');
  await press('d');await wait(()=>mode==='play'&&active.kind==='daily');
  await press('t');await press('n');await wait(()=>active.kind==='endless');
  await press('h');await wait(()=>mode==='help');await press('Escape');
  assert.deepEqual(errors,[]);
  console.log('PASS offline, 12-chapter Atlas, keyboard+mouse clear on Tower 01 and new Tower 02, auto turn, crank, mute, pause, restart, no errors');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
