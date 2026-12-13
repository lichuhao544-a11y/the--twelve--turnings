'use strict';
const shot=new URLSearchParams(typeof location!=='undefined'?location.search:'').get('shot');
const previewShot=['campaign','report','play','late'].includes(shot);
const saveKey='twelve-tower-v4';
const prevSaveKey='twelve-tower-v3';
const legacySaveKey='twelve-tower-v2';
// Verified [start, goal] tile signatures for k=1..11 distinguishing 12-tower legacy saves from 96-tower v2 saves.
const LEGACY_12_SIG={1:[24,129],2:[25,129],3:[24,129],4:[34,129],5:[7,129],6:[22,171],7:[38,171],8:[28,171],9:[38,171],10:[28,171],11:[38,171]};
const EXPANDED_96_SIG={1:[19,129],2:[18,129],3:[9,129],4:[2,129],5:[27,129],6:[25,129],7:[27,129],8:[24,129],9:[19,129],10:[18,129],11:[14,129]};
function detectLegacyLayout(old){
  let votes96=0,votes12=0;
  for(const [k,v] of Object.entries(old)){
    const m=/^court-(\d+)$/.exec(k);
    if(!m)continue;
    const n=Number(m[1]);
    if(n>=12)return '96';
    if(n<1||!v?.trace?.length)continue;
    const first=v.trace[0]?.[1],last=v.trace[v.trace.length-1]?.[1];
    const s96=EXPANDED_96_SIG[n],s12=LEGACY_12_SIG[n];
    const is96=first===s96[0]&&(v.trace.length===1||last===s96[1]);
    const is12=first===s12[0]&&(v.trace.length===1||last===s12[1]);
    if(is96&&!is12)votes96++;
    else if(is12&&!is96)votes12++;
  }
  return votes96>votes12?'96':'12';
}
function loadRecords(){
  if(typeof localStorage==='undefined')return {};
  try{
    const raw=localStorage.getItem(saveKey);
    if(raw)return JSON.parse(raw)||{};
    const legacy=localStorage.getItem(legacySaveKey);
    if(legacy){
      const old=JSON.parse(legacy)||{},migrated={};
      const layout=detectLegacyLayout(old);
      for(const [k,v] of Object.entries(old)){
        const m=/^court-(\d+)$/.exec(k);
        if(m){
          const n=Number(m[1]);
          const idx=layout==='96'?n:n*TOWERS_PER_CHAPTER;
          if(campaign[idx])migrated[campaign[idx].key]=v;
        }else migrated[k]=v;
      }
      if(!previewShot){try{localStorage.setItem(saveKey,JSON.stringify(migrated));}catch{}}
      return migrated;
    }
    const prev=localStorage.getItem(prevSaveKey);
    if(prev){
      const parsed=JSON.parse(prev)||{};
      if(!previewShot){try{localStorage.setItem(saveKey,JSON.stringify(parsed));}catch{}}
      return parsed;
    }
    return {};
  }catch{return {};}
}
let records=loadRecords();
function track(){
  run.trace.push([+run.time.toFixed(3),run.id,run.m.angle.slice()]);
}
function drawGhost(){
  const trace=run.ghost;
  if(!trace?.length)return;
  let k=0;
  while(k+1<trace.length&&trace[k+1][0]<=run.time)k++;
  const [t,id,angles]=trace[k],next=trace[k+1];
  function point(i,q){
    const [a,b]=localXY(i);
    return projection(FLOOR(i),q[FLOOR(i)]*PI/2)(a+.5,b+.5);
  }
  let [x,y]=point(id,angles);
  if(next){
    const [u,v]=point(next[1],next[2]);
    const f=Math.max(0,1-(next[0]-run.time)/Math.min(next[0]-t||1,.22));
    x+=(u-x)*f;y+=(v-y)*f;
  }
  g.save();g.globalAlpha=.62;
  dot(x,y-17,16,'#5bcac7','#fffeec',3);
  star(x,y-17,14,'#fafce5');g.restore();
}
function finish(){
  const l=run.m.spec;
  run.medals=[true,Math.floor(run.time)<=run.par.time,run.steps<=run.par.steps,run.found.size===3];
  if(fixed||previewShot||(!l.kind&&!available(l.index)))return;
  const old=records[l.key]||{};
  const medals=run.medals.map((v,i)=>v||!!old.medals?.[i]);
  const best=!old.time||run.time<old.time;
  records[l.key]={medals,time:best?run.time:old.time,trace:best?run.trace:old.trace,
    steps:Math.min(old.steps??Infinity,run.steps),turns:Math.min(old.turns??Infinity,run.turns)};
  try{localStorage.setItem(saveKey,JSON.stringify(records));}
  catch{run.storageError=true;}
}
function cycleBell(){
  const f=FLOOR(run.id);
  run.next=f;
  run.direction=(!run.started&&f===0&&run.m.angle[0]===0)?-1:1;
}
function explain(f){
  const m=run.m;
  if(f===1&&m.spec.loop&&m.switches.phase<2)
    return m.switches.phase===0?'Activate the relay on II':'Return to I and crank to release II';
  if(m.angle[f]!==m.spec.locks[f])return 'Floor '+romans[f]+' needs '+m.spec.locks[f]*90+'° • Crank here';
  if(m.angle[f+1]!==0)return 'Turn floor '+romans[f+1]+' back to 0°';
  return 'Bridge open • '+romans[f]+' to '+romans[f+1];
}
function blocked(to){
  const f=FLOOR(run.id),m=run.m;
  if(m.relics.includes(to)&&!m.relicOpen(FLOOR(to)))return tell('Relic gate • turn its floor to 270°');
  if(FLOOR(to)<f&&f)return tell(explain(f-1));
  if(f<3&&!m.aligned(f))return tell(explain(f));
  tell('Outside the current route');
}
function aim(to){
  if(to===undefined)return;
  const f=FLOOR(run.id),m=run.m;
  run.target=null;
  if(!m.path(run.id,to)){
    blocked(to);
    if(FLOOR(to)>f&&f<3)run.target=m.stair(f)[0];
    else if(FLOOR(to)<f&&f>0)run.target=m.stair(f-1)[1];
    return;
  }
  run.target=to;
}
function tool(which){
  if(!run.m.spec.kind&&run.m.spec.index<(which==='chalk'?1:2))return;
  if(which==='chalk'){
    if(!run.chalk.delete(run.id))run.chalk.add(run.id);
  }else if(!run.anchorUsed){
    run.anchor=run.anchor===null?FLOOR(run.id):null;
    tell(run.anchor===null?'Anchor lifted':'Next bell on this floor blocked');
  }
}
if(typeof module!=='undefined')module.exports={LEGACY_12_SIG,EXPANDED_96_SIG,detectLegacyLayout};
