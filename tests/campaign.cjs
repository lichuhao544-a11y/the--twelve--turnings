const {chromium}=require('playwright-core');
const {pathToFileURL}=require('node:url');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'msedge'});
 try{
  const page=await browser.newPage({offline:true});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  await page.goto(pathToFileURL('game/index.html').href);
  const summary=await page.evaluate(()=>{
    // Verify all 12 chapters and all 96 tower pick buttons are reachable in the Atlas.
    function check(ok,why){if(!ok)throw Error(active.name+' '+why);}
    command('map');
    const seenPicks=new Set();
    for(let ch=0;ch<CHAPTER_COUNT;ch++){
      command('chapter'+ch);
      render();
      const picks=buttons.filter(b=>b.action.startsWith('pick')).map(b=>Number(b.action.slice(4)));
      check(picks.length===TOWERS_PER_CHAPTER,'chapter '+ch+' pick count '+picks.length);
      for(const p of picks)seenPicks.add(p);
    }
    check(seenPicks.size===TOTAL_TOWERS,'reachable picks '+seenPicks.size);
    command('back');

    // Exercise the actual game clock and movement queue across all 96 towers.
    function settle(){
      let n=1800;
      while(run.spin||run.walk||queued){
        update(1/120);check(--n>0,'motion timeout');
      }
    }
    let totalTurns=0,totalRelics=0;
    for(const spec of campaign){
      check(available(spec.index),'locked at '+spec.index);
      reset(spec);
      const m=run.m;
      for(let n=0;n<=60*60;n++){
        update(1/60);
        check(!m.aligned(0),'free ascent at '+run.time);
      }
      check(run.turns>0,'no bell');
      reset(spec);
      if(spec.index===2||spec.index===10||spec.index===95){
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
        check(queued,'no input for '+hop+' from '+run.id);settle();
        check(run.id===(run.m.forced(from,hop)??hop),'moved '+from+' to '+run.id+' instead of '+hop);
      }
      check(mode==='won'&&run.found.size===3,'incomplete');
      totalTurns+=run.turns;
      totalRelics+=run.found.size;
    }
    return {towers:campaign.length,totalRelics,totalTurns,reachable:seenPicks.size};
  });
  await page.reload();
  const persisted=await page.evaluate(()=>{
    let exactTraces=0;
    for(const l of campaign){
      const rec=records[l.key];
      if(!rec?.medals?.[0]||!rec?.medals?.[3])return {ok:false,why:'missing medal '+l.key};
      if(verifyTraceForSpec(rec,l)!=='exact')return {ok:false,why:'trace mismatch '+l.key};
      exactTraces++;
    }
    return {ok:campaign.length===96&&exactTraces===96&&!!run.ghost?.length&&!!localStorage.getItem('twelve-tower-v5'),exactTraces};
  });
  assert(persisted.ok,'reload persistence failed: '+JSON.stringify(persisted));
  assert.deepEqual(errors,[]);
  console.log('PASS 96-tower live simulation, Atlas 12x8 reachability, bells, relay returns, tools, 288 relics, unlocks, 96/96 exact trace checks and v5 stored replays',summary);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
