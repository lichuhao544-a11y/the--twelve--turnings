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
  const stats=()=>page.evaluate(()=>[mode,run.time.toFixed(2),run.steps,run.turns,run.found.size,run.id]);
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
  for(let j=0;j<160;j++){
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
  console.log('Keyboard',await stats());
  await click(800,813);
  await wait(()=>mode==='play'&&run.ghost?.length);
  await click(1425+86,62);
  await wait(()=>mode==='pause');
  await click(800,625);
  await click(175,644);
  await wait(()=>!run.spin&&run.turns===1);
  await click(1425,62);
  await wait(()=>run.turns===0);
  for(let f=0;f<3;f++){
    for(const goal of ['relic','bridge']){
      for(let retry=0;retry<12;retry++){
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
  console.log('Mouse',await stats());
  assert.equal(await page.evaluate(()=>run.found.size),3);
  assert(await page.evaluate(()=>run.turns>0));
  await press('t');await wait(()=>mode==='map');
  await press('d');await wait(()=>mode==='play'&&active.kind==='daily');
  await press('t');await press('n');await wait(()=>active.kind==='endless');
  await press('h');await wait(()=>mode==='help');await press('Escape');
  assert.deepEqual(errors,[]);
  console.log('PASS offline, keyboard, mouse, auto turn, crank, mute, pause, restart, no errors');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
