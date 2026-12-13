const {chromium}=require('playwright-core');
const {pathToFileURL}=require('node:url');
const {execFileSync}=require('node:child_process');
const http=require('node:http');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const assert=require('node:assert/strict');

// Targeted TDD regression suite for the 3 remaining bugs, using real git history snapshots in temp dirs.
(async()=>{
  const repo=process.cwd();
  const tmpRoot=fs.mkdtempSync(path.join(os.tmpdir(),'ttt-hist-'));
  const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8'};
  let activeRoot=path.resolve(repo,'game');
  const srv=http.createServer((req,res)=>{
    const rel=(req.url||'/').split('?')[0].replace(/^\/+/,'')||'index.html';
    const full=path.resolve(activeRoot,rel);
    if(!full.startsWith(activeRoot)||!fs.existsSync(full)){res.writeHead(404);res.end();return;}
    res.writeHead(200,{'Content-Type':mime[path.extname(full)]||'application/octet-stream'});
    fs.createReadStream(full).pipe(res);
  });
  await new Promise(r=>srv.listen(0,'127.0.0.1',r));
  const baseUrl='http://127.0.0.1:'+srv.address().port+'/index.html';

  function extractCommit(sha,label){
    const dir=path.join(tmpRoot,label);
    fs.mkdirSync(dir,{recursive:true});
    const tarPath=path.join(tmpRoot,label+'.tar');
    execFileSync('git',['archive','--format=tar','-o',tarPath,sha,'game'],{cwd:repo});
    execFileSync('tar',['-xf',tarPath,'-C',dir]);
    return path.join(dir,'game');
  }

  const histAA=extractCommit('aa828e3','aa828e3');
  const histB6=extractCommit('b63a802','b63a802');
  const hist6A=extractCommit('6af039a','6af039a');
  const currentGame=path.resolve(repo,'game');

  const browser=await chromium.launch({channel:'msedge'});
  const results={bug1:null,bug2:null,bug3:null};
  try{
    async function clearInBrowser(page,specIndex,collectRelics){
      await page.evaluate(({specIndex,collectRelics})=>{
        reset(campaign[specIndex]);
        function settle(){
          let n=1800;
          while(run.spin||run.walk||queued){update(1/120);if(!--n)throw Error('timeout');}
        }
        const plan=solveTower(run.m,{collect:collectRelics}).actions;
        const angles=[0,0,0,0];
        for(const hop of plan){
          const f=FLOOR(run.id);
          if(hop===-1){angles[f]=(angles[f]+1)%4;continue;}
          while(run.m.angle[f]!==angles[f]){queued='turn';settle();}
          queued=[...'wasde'].find(k=>run.m.move(run.id,k)===hop);
          settle();
        }
        if(mode!=='won')throw Error('did not win tower '+specIndex);
      },{specIndex,collectRelics});
    }

    // --- BUG 1: Corrupted ghost trace (missing angles on frame 0 / mid-frame / invalid numbers) must NOT crash startup ---
    try{
      const ctx1=await browser.newContext({viewport:{width:1280,height:720}});
      const p1=await ctx1.newPage();
      const errs=[];
      p1.on('pageerror',e=>errs.push(e.message));
      p1.on('console',m=>{if(m.type()==='error')errs.push(m.text());});
      activeRoot=currentGame;
      await p1.goto(baseUrl);
      await p1.waitForFunction(()=>mode==='play');
      await clearInBrowser(p1,0,false);
      // Corrupt frame 0 by removing its angles array inside existing v5 AND inside legacy v2
      await p1.evaluate(()=>{
        const v5=JSON.parse(localStorage.getItem('twelve-tower-v5'));
        const rec=v5[campaign[0].key];
        const badFrame0=JSON.parse(JSON.stringify(rec));
        badFrame0.trace[0]=badFrame0.trace[0].slice(0,2); // remove angles array from frame 0
        // Test 1a: corrupted v2 migrating to v5
        localStorage.clear();
        localStorage.setItem('twelve-tower-v2',JSON.stringify({'court-0':badFrame0}));
      });
      await p1.reload();
      await p1.waitForFunction(()=>typeof mode==='string'&&mode==='play',{timeout:5000});
      await p1.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
      assert.deepEqual(errs,[],'Bug 1a pageerror on v2 missing frame-0 angles: '+errs.join('; '));
      assert.equal(await p1.evaluate(()=>!!run.ghost?.length),false,'corrupted ghost must not enter drawGhost');

      // Test 1b: already-present v5 with corrupted frame 0 & mid-frame angles, plus healthy tower 1 preserved
      await p1.evaluate(()=>{
        const m1=tower(campaign[1]),plan1=solveTower(m1).actions;
        let id=m1.start,t=0;const tr1=[[0,id,m1.angle.slice()]];
        for(const hop of plan1){t+=0.2;if(hop<0){m1.turn(FLOOR(id));tr1.push([+t.toFixed(3),id,m1.angle.slice()]);}else{const push=m1.forced(id,hop);id=hop;m1.enter(id);tr1.push([+t.toFixed(3),id,m1.angle.slice()]);if(push!==undefined){t+=0.2;id=push;m1.enter(id);tr1.push([+t.toFixed(3),id,m1.angle.slice()]);}}}
        const badMid=JSON.parse(JSON.stringify(tr1));badMid[2]=[badMid[2][0],badMid[2][1]]; // missing angles in middle
        localStorage.clear();
        localStorage.setItem('twelve-tower-v5',JSON.stringify({
          _rev:2,
          [campaign[0].key]:{medals:[true,true,false,false],time:12,steps:24,turns:3,trace:[[0,14],[1,15,[0,0,0,0]]]},
          [campaign[1].key]:{medals:[true,true,true,false],time:15,steps:27,turns:4,trace:tr1},
          [campaign[2].key]:{medals:[true,false,false,false],time:20,steps:30,turns:4,trace:badMid}
        }));
      });
      await p1.reload();
      await p1.waitForFunction(()=>typeof mode==='string'&&mode==='play',{timeout:5000});
      await p1.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
      assert.deepEqual(errs,[],'Bug 1b pageerror on corrupted v5: '+errs.join('; '));
      const state1b=await p1.evaluate(()=>({
        t0Ghost:!!records[campaign[0].key]?.trace,
        t1Preserved:!!records[campaign[1].key]?.medals?.[0]&&!!records[campaign[1].key]?.trace?.length,
        t2GhostStripped:!records[campaign[2].key]?.trace,
        hasBackup:!!records._unmatched&&Object.keys(records._unmatched).length>0
      }));
      assert.deepEqual(state1b,{t0Ghost:false,t1Preserved:true,t2GhostStripped:true,hasBackup:true});
      // Test 1c: broken JSON in v5 recovers from v2/v3 cleanly; preview ?shot=report on corrupted v5 writes nothing
      await p1.evaluate(()=>{
        const m0=tower(campaign[0]),plan0=solveTower(m0).actions;
        let id=m0.start,t=0;const tr0=[[0,id,m0.angle.slice()]];
        for(const hop of plan0){t+=0.2;if(hop<0){m0.turn(FLOOR(id));tr0.push([+t.toFixed(3),id,m0.angle.slice()]);}else{const push=m0.forced(id,hop);id=hop;m0.enter(id);tr0.push([+t.toFixed(3),id,m0.angle.slice()]);if(push!==undefined){t+=0.2;id=push;m0.enter(id);tr0.push([+t.toFixed(3),id,m0.angle.slice()]);}}}
        localStorage.clear();
        localStorage.setItem('twelve-tower-v2',JSON.stringify({'court-0':{medals:[true,true,true,false],time:14,steps:24,turns:3,trace:tr0}}));
        localStorage.setItem('twelve-tower-v5','{corrupted-v5');
      });
      await p1.goto(baseUrl+'?shot=report');
      await p1.waitForFunction(()=>mode==='won');
      assert.equal(await p1.evaluate(()=>localStorage.getItem('twelve-tower-v5')),'{corrupted-v5','preview must not overwrite broken v5');
      await p1.goto(baseUrl);
      await p1.waitForFunction(()=>mode==='play');
      assert.equal(await p1.evaluate(()=>records[campaign[0].key]?.time),14,'broken v5 must recover from v2');
      assert.deepEqual(errs,[],'Bug 1c pageerror: '+errs.join('; '));
      await ctx1.close();
      results.bug1='PASS';
    }catch(e){results.bug1='FAIL: '+e.message;}

    // --- BUG 2: Real historical cross-version replay (aa828e3 -> b63a802 -> 6af039a -> current) ---
    try{
      const ctx2=await browser.newContext({viewport:{width:1280,height:720}});
      const p2=await ctx2.newPage();
      // Step 1-2: Run real aa828e3, clear Tower 0 (Sun Court) and Tower 1 (Sundial Terrace) WITHOUT relics
      activeRoot=histAA;
      await p2.goto(baseUrl);
      await p2.waitForFunction(()=>mode==='play');
      await clearInBrowser(p2,0,false);
      await clearInBrowser(p2,1,false);
      const afterAA=await p2.evaluate(()=>JSON.parse(localStorage.getItem('twelve-tower-v2')));
      assert.equal(afterAA['court-1'].medals[3],false,'aa828e3 Tower 2 should not have relic medal');

      // Step 3-4: Upgrade to real b63a802 (misplaces court-1 to Meridian Steps index 8), then clear Meridian Steps WITH all 3 relics
      activeRoot=histB6;
      await p2.goto(baseUrl);
      await p2.waitForFunction(()=>mode==='play');
      await clearInBrowser(p2,8,true);
      const afterB6=await p2.evaluate(()=>JSON.parse(localStorage.getItem('twelve-tower-v3'))[campaign[8].key]);
      assert.equal(afterB6.medals[3],true,'b63a802 Meridian Steps should have relic medal');

      // Step 5a: Upgrade directly from b63a802 -> current, AND Step 5b: Upgrade via 6af039a (corrupted v5) -> current
      const snapV2=await p2.evaluate(()=>localStorage.getItem('twelve-tower-v2'));
      const snapV3=await p2.evaluate(()=>localStorage.getItem('twelve-tower-v3'));

      // Run through real 6af039a to create the affected v5 state, AND clear Tower 03 (index 2) under 6af039a to verify no progress loss
      activeRoot=hist6A;
      await p2.goto(baseUrl);
      await p2.waitForFunction(()=>mode==='play');
      await clearInBrowser(p2,2,false);
      const affectedV5=await p2.evaluate(()=>localStorage.getItem('twelve-tower-v5'));
      assert(affectedV5,'6af039a should write v5');

      // Now upgrade to current version (with v2 + v3 + affected v5 containing new Tower 03 clear)
      activeRoot=currentGame;
      await p2.goto(baseUrl);
      await p2.waitForFunction(()=>mode==='play');
      const afterCurFrom6A=await p2.evaluate(({snapV2,snapV3})=>({
        sunClear:!!records[campaign[0].key]?.medals?.[0],
        sundialClear:!!records[campaign[1].key]?.medals?.[0],
        sundialRelicMedal:!!records[campaign[1].key]?.medals?.[3],
        gildedNewClear:!!records[campaign[2].key]?.medals?.[0],
        meridianClear:!!records[campaign[8].key]?.medals?.[0],
        meridianRelicMedal:!!records[campaign[8].key]?.medals?.[3],
        meridianUnlocked:available(8),
        meridianHasWrongSundialTrace:!!records[campaign[8].key]?.trace&&verifyTraceForSpec(records[campaign[8].key],campaign[8])!=='exact',
        v2Kept:localStorage.getItem('twelve-tower-v2')===snapV2,
        v3Kept:localStorage.getItem('twelve-tower-v3')===snapV3,
        mixedBackedUp:!!records._unmatched&&Object.keys(records._unmatched).some(k=>k.includes(campaign[8].key))
      }),{snapV2,snapV3});
      assert.deepEqual(afterCurFrom6A,{
        sunClear:true,
        sundialClear:true,
        sundialRelicMedal:false,
        gildedNewClear:true,
        meridianClear:true,
        meridianRelicMedal:true,
        meridianUnlocked:true,
        meridianHasWrongSundialTrace:false,
        v2Kept:true,
        v3Kept:true,
        mixedBackedUp:true
      },'Bug 2 via 6af039a failed: '+JSON.stringify(afterCurFrom6A));
      // Repeated reloads must keep exact reconciled state without re-migrating or granting extra medals
      await p2.reload();
      await p2.waitForFunction(()=>mode==='play');
      assert.deepEqual(await p2.evaluate(()=>[!!records[campaign[1].key]?.medals?.[3],!!records[campaign[2].key]?.medals?.[0],!!records[campaign[8].key]?.medals?.[3]]),[false,true,true]);

      // Also verify direct b63a802 -> current (without intermediate 6af039a v5)
      await p2.evaluate(({v2,v3})=>{localStorage.clear();localStorage.setItem('twelve-tower-v2',v2);localStorage.setItem('twelve-tower-v3',v3);},{v2:snapV2,v3:snapV3});
      await p2.reload();
      await p2.waitForFunction(()=>mode==='play');
      const afterCurDirect=await p2.evaluate(()=>({
        sundialRelicMedal:!!records[campaign[1].key]?.medals?.[3],
        meridianClear:!!records[campaign[8].key]?.medals?.[0],
        meridianRelicMedal:!!records[campaign[8].key]?.medals?.[3],
        meridianUnlocked:available(8)
      }));
      assert.deepEqual(afterCurDirect,{sundialRelicMedal:false,meridianClear:true,meridianRelicMedal:true,meridianUnlocked:true});
      await ctx2.close();
      results.bug2='PASS';
    }catch(e){results.bug2='FAIL: '+e.message;}

    // --- BUG 3: Invalid multi-frame traces (19 -> 999 -> 129, illegal jump, illegal rotation, negative/decreasing time) must NOT bypass via start/end signature ---
    try{
      const ctx3=await browser.newContext({viewport:{width:1280,height:720}});
      const p3=await ctx3.newPage();
      activeRoot=currentGame;
      await p3.goto(baseUrl);
      await p3.waitForFunction(()=>mode==='play');
      await p3.evaluate(()=>{
        localStorage.clear();
        const cases={
          'court-1':{medals:[true,true,true,false],time:10,steps:3,turns:1,trace:[[0,19,[0,0,0,0]],[5,999,[0,0,0,0]],[10,129,[1,2,1,0]]]},   // out-of-bounds 999
          'court-2':{medals:[true,true,false,false],time:10,steps:3,turns:1,trace:[[0,18,[0,0,0,0]],[5,120,[0,0,0,0]],[10,129,[2,1,1,0]]]},  // illegal teleport jump
          'court-3':{medals:[true,false,false,false],time:10,steps:3,turns:1,trace:[[0,9,[0,0,0,0]],[5,9,[2,0,0,0]],[10,129,[1,1,2,0]]]},    // illegal 180-deg single-frame spin
          'court-4':{medals:[true,false,false,false],time:10,steps:3,turns:1,trace:[[5,2,[0,0,0,0]],[2,2,[1,0,0,0]],[10,129,[1,2,2,0]]]},    // time going backwards
          'court-5':{medals:[true,false,false,false],time:10,steps:3,turns:1,trace:[[0,27,[0,0,0,0]],[1,27,[1,1,0,0]],[10,129,[2,1,2,0]]]},  // multi-floor simultaneous spin
          'court-6':{medals:[true,false,false,false],time:10,steps:3,turns:1,trace:[[0,25,[0,0,0,0]],[1,25,[4,0,0,0]],[10,129,[2,2,1,0]]]},  // angle out of range (4)
          'court-7':{medals:[true,false,false,false],time:10,steps:3,turns:1,trace:[[-1,27,[0,0,0,0]],[1,27,[1,0,0,0]],[10,129,[2,2,2,0]]]}, // negative timestamp
          'court-8':{medals:[true,false,false,false],time:10,steps:3,turns:1,trace:[[0,24,[0,0,0,0]],[1,24.5,[0,0,0,0]],[10,129,[1,2,1,0]]]} // non-integer tile ID
        };
        localStorage.setItem('twelve-tower-v2',JSON.stringify(cases));
      });
      await p3.reload();
      await p3.waitForFunction(()=>mode==='play');
      const res3=await p3.evaluate(()=>({
        anyAccepted:[1,2,3,4,5,6,7,8,16,24,32,40,48,56,64].some(i=>!!records[campaign[i].key]),
        unmatchedCount:Object.keys(records._unmatched||{}).length
      }));
      assert.deepEqual(res3,{anyAccepted:false,unmatchedCount:8},'Bug 3 bypassed: '+JSON.stringify(res3));
      await ctx3.close();
      results.bug3='PASS';
    }catch(e){results.bug3='FAIL: '+e.message;}

    console.log('TDD_RESULTS',JSON.stringify(results,null,2));
    if(Object.values(results).some(v=>v!=='PASS'))process.exitCode=1;
  }finally{
    await browser.close();
    srv.close();
    fs.rmSync(tmpRoot,{recursive:true,force:true});
  }
})().catch(e=>{console.error(e);process.exitCode=1;});
