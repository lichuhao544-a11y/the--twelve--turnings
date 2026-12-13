const assert=require('node:assert/strict');
const {tower,directions,FLOOR}=require('../game/src/tower');
const levels=require('../game/src/campaign'),solve=require('../game/src/solver');
const {LEGACY_12_SIG,EXPANDED_96_SIG,mergeRecord}=require('../game/src/records');
const engineKinds=new Set();
const seenNames=new Set();
const seenKeys=new Set();
const expectedPrimes=[
  ['Sun Court',176],['Meridian Steps',328],['Amber Orrery',514],
  ['Tidal Arcade',948],['Pearl Reach',1201],['Echo Harbour',2055],
  ['Frostglass',3376],['North Spire',3742],['Crystal Choir',4567],
  ['Laurel Rise',5037],['Hanging Vale',6089],['Verdant Crown',7340]
];
assert.equal(levels.length,96);
assert.equal(levels.CHAPTER_COUNT,12);
assert.equal(levels.TOWERS_PER_CHAPTER,8);
assert.equal(levels.TOTAL_FLOORS,384);
assert.equal(levels.TOTAL_RELICS,288);
assert.equal(levels.TOTAL_MEDALS,384);
let totalOrientations=0,totalRelics=0,totalFloors=0;
for(const spec of levels){
assert(!seenNames.has(spec.name),'duplicate tower name: '+spec.name);
assert(!/^tower\s*\d+$/i.test(spec.name),'numbered placeholder name: '+spec.name);
assert(!seenKeys.has(spec.key)&&spec.key==='tower-'+spec.seed,'unstable key: '+spec.key);
seenNames.add(spec.name);
seenKeys.add(spec.key);
if(spec.slot===0){
  const [pName,pSeed]=expectedPrimes[spec.chapter];
  assert.equal(spec.name,pName);
  assert.equal(spec.seed,pSeed);
}
const m=tower(spec);
const par=solve(m),full=solve(m,{collect:true});
const main=new Set(par.actions);
assert.equal(solve(m,{turns:false}),null);
assert(par.turns>=2&&full.turns>par.turns);
assert.equal(par.turns,spec.locks.reduce((a,b)=>a+b)+(spec.loop?4:0));
assert.equal(par.turns,spec.par.turns);
assert.equal(par.steps,spec.par.minSteps);
assert.deepEqual(m.path(m.start,m.start),[]);
assert.equal(m.path(m.start,m.stair(0)[0]).length,3);
for(let sec=0;sec<=60;sec++){
  m.angle[0]=Math.floor(sec/spec.period)%2?3:0;
  assert.equal(m.aligned(0),false);
  assert.equal(m.path(m.start,m.stair(0)[1]),null);
}
m.angle.fill(0);
assert.equal(m.relics.length,3);
totalRelics+=m.relics.length;
for(const i of m.relics){
  assert(!main.has(i));
  assert.equal(m.passages[i].size,1);
}
for(const e of m.engines){
  engineKinds.add(e.kind);
  e.clear=true;
  m.angle[e.floor]=1;
  assert(m.neighbors(e.a).includes(e.b));
  if(e.kind==='mirror'&&!m.frame(e.a,e.b)){
    assert.equal(m.move(e.a,'e'),e.b);
    assert.equal(m.move(e.b,'e'),e.a);
  }
  if(e.kind==='ice'||e.kind==='wind')assert.equal(m.forced(e.a,e.b),e.push);
  if(e.kind==='guard')e.clear=false;
  m.angle[e.floor]=2;
  if(['guard','iris','dark','tide'].includes(e.kind))assert(!m.neighbors(e.a).includes(e.b));
}
m.angle.fill(0);
const size=spec.n**2;
for(let f=0;f<4;f++){
  totalFloors++;
  const layouts=new Set();
  for(let q=0;q<4;q++){
    m.angle[f]=q;
    const cuts=[],core=new Set([m.relics[f]??m.goal]);
    for(const id of core)for(const to of m.passages[id]){
      if(!m.frame(id,to))core.add(to);else cuts.push(id+'-'+to);
    }
    assert.equal(core.size,size);layouts.add(cuts.sort().join());
  }
  assert.equal(layouts.size,4);m.angle[f]=0;
}
for(let i=0;i<256;i++){
  totalOrientations++;
  m.angle.forEach((_,f)=>m.angle[f]=(i>>(f*2))&3);
  for(let f=0;f<3;f++){
    const [a,b]=m.stair(f);
    const joined=m.angle[f]===spec.locks[f]&&m.angle[f+1]===0&&!(spec.loop&&f===1);
    assert.equal(m.neighbors(a).includes(b),joined);
    assert.equal(m.neighbors(b).includes(a),joined);
  }
}
m.angle.fill(0);
let id=m.start,returned=false;
for(const hop of full.actions){
  if(hop<0){m.turn(FLOOR(id));continue;}
  assert([...Object.keys(directions),'e'].some(k=>m.move(id,k)===hop));
  if(FLOOR(hop)===0&&m.switches.phase===1)returned=true;
  id=m.forced(id,hop)??hop;m.enter(id);
}
assert.equal(returned,!!spec.loop);assert.equal(id,m.goal);
}
assert.equal(engineKinds.size,8);
assert.equal(totalFloors,384);
assert.equal(totalRelics,288);
assert.equal(totalOrientations,24576);
// Verify E-key mirror warp across all 365 daily seeds of 2026 (including 20261111).
let dailyMirrors=0;
for(let day=0;day<365;day++){
  const d=new Date(Date.UTC(2026,0,1+day));
  const seed=Number(d.toISOString().slice(0,10).replaceAll('-',''));
  const dm=tower(levels.challenge('daily',seed));
  for(const e of dm.engines){
    if(e.kind!=='mirror')continue;
    for(let q=0;q<4;q++){
      dm.angle[e.floor]=q;
      const open=!dm.frame(e.a,e.b);
      assert.equal(dm.move(e.a,'e'),open?e.b:-1,'daily '+seed+' a->b q='+q);
      assert.equal(dm.move(e.b,'e'),open?e.a:-1,'daily '+seed+' b->a q='+q);
    }
    dm.angle[e.floor]=0;
    dailyMirrors++;
  }
}
assert(dailyMirrors>0);
// Verify legacy 12-tower vs 96-tower v2 save signatures match live tower() output.
for(let k=1;k<12;k++){
  const m96=tower(levels[k]);
  assert.deepEqual(EXPANDED_96_SIG[k],[m96.start,m96.goal],'96 sig k='+k);
  const m12=tower(levels[k*8]);
  assert.deepEqual(LEGACY_12_SIG[k],[m12.start,m12.goal],'12 sig k='+k);
  assert.notDeepEqual(EXPANDED_96_SIG[k],LEGACY_12_SIG[k],'distinct sig k='+k);
}
const mergedSample=mergeRecord(
  {medals:[true,true,false,false],time:30,steps:28,turns:4,trace:[[0,14,[0,0,0,0]]]},
  {medals:[true,false,true,true],time:25,steps:32,turns:3,trace:[[0,14,[0,0,0,0]],[25,129,[1,1,1,0]]]}
);
assert.deepEqual(mergedSample.medals,[true,true,true,true]);
assert.equal(mergedSample.time,25);
assert.equal(mergedSample.steps,28);
assert.equal(mergedSample.turns,3);
assert.equal(mergedSample.trace.length,2);
console.log('PASS 96 towers (12 chapters x 8), 384 floors, 24576 orientations, no static ascent, 60s manual lock, 8 engines, 288 relics, 384 medals, 365 daily seeds ('+dailyMirrors+' mirrors), v5 signatures & merge');
