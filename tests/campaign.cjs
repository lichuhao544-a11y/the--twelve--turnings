const {chromium}=require('playwright-core');
const {pathToFileURL}=require('node:url');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'msedge'});
 try{
  const page=await browser.newPage({offline:true});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(pathToFileURL('game/index.html').href);
  const results=await page.evaluate(()=>{
    // Exercise the actual game clock and movement queue, not a separate board.
    function check(ok,why){if(!ok)throw Error(active.name+' '+why);}
    function settle(){
      let n=1800;
      while(run.spin||run.walk||queued){
        update(1/120);check(--n>0,'motion timeout');
      }
    }
    const rows=[];
    for(const spec of campaign){
      check(available(spec.index),'locked');
      reset(spec);
      const m=run.m;
      for(let n=0;n<=60*60;n++){
        update(1/60);
        check(!m.aligned(0),'free ascent at '+run.time);
      }
      check(run.turns>0,'no bell');
      reset(spec);
      if(spec.index>=2){
        tool('chalk');tool('anchor');
        for(let i=0;i<spec.period*60+10;i++)update(1/60);
        check(run.anchorUsed&&run.chalk.has(run.id)&&!run.turns,'tools');
        reset(spec);
      }
      const plan=solveTower(run.m,{collect:true}).actions;
      const angles=[0,0,0,0];
      for(const hop of plan){
        const f=FLOOR(run.id);
        if(hop===-1){angles[f]=(angles[f]+1)%4;continue;}
        let attempts=8;
        while(run.m.angle[f]!==angles[f]){
          check(--attempts>0,'cannot align');queued='turn';settle();
        }
        queued=[...'wasde'].find(k=>run.m.move(run.id,k)===hop);
        const from=run.id;
        check(queued,'no input for '+hop+' from '+run.id+' q '+run.m.angle+' adjacent '+run.m.neighbors(run.id)+' mode '+mode);settle();
        check(run.id===(run.m.forced(from,hop)??hop),'moved '+from+' to '+run.id+' instead of '+hop+' at '+run.time+' left '+run.left);
      }
      check(mode==='won'&&run.found.size===3,'incomplete');
      rows.push(run.turns);
    }
    return rows;
  });
  await page.reload();
  assert(await page.evaluate(()=>campaign.every(l=>records[l.key]?.medals[3])&&run.ghost?.length));
  assert.deepEqual(errors,[]);
  console.log('PASS live simulation, bells, relay returns, tools, 36 relics, unlocks and stored replays',results);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
