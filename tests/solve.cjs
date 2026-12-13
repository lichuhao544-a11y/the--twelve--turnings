const assert=require('node:assert/strict');
const {tower,directions,FLOOR}=require('../game/src/tower');
const levels=require('../game/src/campaign'),solve=require('../game/src/solver');
const engineKinds=new Set();
for(const spec of levels){
const m=tower(spec);
const main=new Set(solve(m).actions);
const par=solve(m),full=solve(m,{collect:true});
assert.equal(solve(m,{turns:false}),null);
assert(par.turns>=2&&full.turns>par.turns);
assert.equal(par.turns,spec.locks.reduce((a,b)=>a+b)+(spec.loop?4:0));
assert.equal(m.path(m.start,m.stair(0)[0]).length,3);
for(let sec=0;sec<=60;sec++){
  m.angle[0]=Math.floor(sec/spec.period)%2?3:0;
  assert.equal(m.aligned(0),false);
  assert.equal(m.path(m.start,m.stair(0)[1]),null);
}
m.angle.fill(0);
assert.equal(m.relics.length,3);
for(const i of m.relics){
  assert(!main.has(i));
  assert.equal(m.passages[i].size,1);
}
for(const e of m.engines){
  engineKinds.add(e.kind);
  e.clear=true;
  m.angle[e.floor]=1;
  assert(m.neighbors(e.a).includes(e.b));
  if(e.kind==='ice'||e.kind==='wind')assert.equal(m.forced(e.a,e.b),e.push);
  if(e.kind==='guard')e.clear=false;
  m.angle[e.floor]=2;
  if(['guard','iris','dark','tide'].includes(e.kind))assert(!m.neighbors(e.a).includes(e.b));
}
m.angle.fill(0);
const size=spec.n**2;
for(let f=0;f<4;f++){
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
console.log(spec.name,par.turns,par.steps,full.turns);
}
assert.equal(engineKinds.size,8);
console.log('PASS 12 towers, 3072 orientations, no static ascent, 60s manual lock, 8 engines, 36 relics');
