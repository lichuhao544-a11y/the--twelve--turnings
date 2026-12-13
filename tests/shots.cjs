const { chromium }=require('playwright-core');
const {pathToFileURL}=require('node:url');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({channel:'msedge'});
  try{
    const page=await browser.newPage({offline:true,viewport:{width:1280,height:720}});
    const errors=[];
    page.on('pageerror',e=>{errors.push(e.message);console.error(e.message);});
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
    for(const {name,query} of require('../shots.json')){
      await page.goto(pathToFileURL('game/index.html').href+query);
      const file='screenshots/'+name;
      const data=await page.screenshot({path:file,type:'jpeg',quality:82});
      console.log(name,data.length,await page.evaluate(()=>[active.name,active.index,mode,run.id,run.steps,run.time.toFixed(2),run.m.angle,run.spin,run.found.size]));
      assert.deepEqual(errors,[]);
      assert(data.length<=262144,name+' exceeds 256 KiB: '+data.length);
      if(name==='1-play.jpg'){
        await page.screenshot({path:'screenshot.png',type:'png'});
      }
      await page.reload();
      assert(data.equals(await page.screenshot({type:'jpeg',quality:82})));
    }
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
