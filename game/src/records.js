'use strict';
const shot=new URLSearchParams(typeof location!=='undefined'?location.search:'').get('shot');
const previewShot=['campaign','report','play','late'].includes(shot);
const saveKey='twelve-tower-v5';
const legacyKeys=['twelve-tower-v2','twelve-tower-v3','twelve-tower-v4'];
// Verified [start, goal] tile signatures for k=1..11 distinguishing 12-tower legacy saves from 96-tower v2 saves.
const LEGACY_12_SIG={1:[24,129],2:[25,129],3:[24,129],4:[34,129],5:[7,129],6:[22,171],7:[38,171],8:[28,171],9:[38,171],10:[28,171],11:[38,171]};
const EXPANDED_96_SIG={1:[19,129],2:[18,129],3:[9,129],4:[2,129],5:[27,129],6:[25,129],7:[27,129],8:[24,129],9:[19,129],10:[18,129],11:[14,129]};
let storageBlocked=false;

function safeRead(key){
  try{
    const s=(typeof window!=='undefined'?window:globalThis).localStorage;
    return s?s.getItem(key):null;
  }catch{
    storageBlocked=true;
    return null;
  }
}
function safeWrite(key,value){
  try{
    const s=(typeof window!=='undefined'?window:globalThis).localStorage;
    if(!s)return false;
    s.setItem(key,value);
    return true;
  }catch{
    storageBlocked=true;
    return false;
  }
}
function safeParse(raw){
  if(!raw)return null;
  try{
    const obj=JSON.parse(raw);
    return obj&&typeof obj==='object'&&!Array.isArray(obj)?obj:null;
  }catch{return null;}
}
function isTowerRecord(v){
  return !!v&&typeof v==='object'&&Array.isArray(v.medals);
}
function mergeRecord(base,extra){
  if(!isTowerRecord(base))return isTowerRecord(extra)?extra:base;
  if(!isTowerRecord(extra))return base;
  const medals=[0,1,2,3].map(i=>!!(base.medals?.[i]||extra.medals?.[i]));
  const baseT=typeof base.time==='number'&&Number.isFinite(base.time)?base.time:Infinity;
  const extraT=typeof extra.time==='number'&&Number.isFinite(extra.time)?extra.time:Infinity;
  const pickExtra=extraT<baseT||(extraT===baseT&&!base.trace?.length&&!!extra.trace?.length);
  const bestTime=Math.min(baseT,extraT);
  const steps=Math.min(typeof base.steps==='number'?base.steps:Infinity,typeof extra.steps==='number'?extra.steps:Infinity);
  const turns=Math.min(typeof base.turns==='number'?base.turns:Infinity,typeof extra.turns==='number'?extra.turns:Infinity);
  const trace=pickExtra?(extra.trace?.length?extra.trace:base.trace):(base.trace?.length?base.trace:extra.trace);
  const out={medals};
  if(Number.isFinite(bestTime))out.time=bestTime;
  if(trace?.length)out.trace=trace;
  if(Number.isFinite(steps))out.steps=steps;
  if(Number.isFinite(turns))out.turns=turns;
  return out;
}
function verifyTraceForSpec(rec,spec){
  const trace=rec?.trace;
  if(!Array.isArray(trace)||!trace.length||typeof tower!=='function')return 'none';
  const prevN=typeof N==='number'?N:6;
  const prevSize=typeof SIZE==='number'?SIZE:36;
  try{
    const m=tower(spec);
    const maxId=spec.n*spec.n*4;
    const first=trace[0],last=trace[trace.length-1];
    if(!Array.isArray(first)||first[1]!==m.start)return 'mismatch';
    if(trace.length===1)return 'start';
    if(!Array.isArray(last)||last[1]<0||last[1]>=maxId)return 'mismatch';
    if(rec.medals?.[0]&&last[1]!==m.goal)return 'mismatch';
    if(trace.length===2&&!m.neighbors(first[1]).includes(last[1])){
      return last[1]===m.goal?'sig':'mismatch';
    }
    for(const e of m.engines)if(e.kind==='guard')e.clear=true;
    let prevId=first[1];
    let prevAngles=Array.isArray(first[2])&&first[2].length===4?first[2]:[0,0,0,0];
    m.enter(prevId);
    for(let i=1;i<trace.length;i++){
      const frame=trace[i];
      if(!Array.isArray(frame)||typeof frame[1]!=='number'||frame[1]<0||frame[1]>=maxId)return 'mismatch';
      const id=frame[1];
      const angles=Array.isArray(frame[2])&&frame[2].length===4?frame[2]:prevAngles;
      if(id===prevId){
        if(angles[0]!==prevAngles[0]&&m.switches.phase===1)m.switches.phase=2;
        prevAngles=angles;
        continue;
      }
      for(let f=0;f<4;f++)m.angle[f]=((prevAngles[f]%4)+4)%4;
      let ok=m.neighbors(prevId).includes(id);
      if(!ok){
        for(let f=0;f<4;f++)m.angle[f]=((angles[f]%4)+4)%4;
        if(angles[0]!==prevAngles[0]&&m.switches.phase===1)m.switches.phase=2;
        ok=m.neighbors(prevId).includes(id);
      }
      if(!ok)return 'mismatch';
      prevId=id;prevAngles=angles;
      m.enter(id);
    }
    return 'exact';
  }catch{return 'none';}
  finally{if(typeof N==='number'){N=prevN;SIZE=prevSize;}}
}
function matchSignature(rec,sig){
  const trace=rec?.trace;
  if(!Array.isArray(trace)||!trace.length||!sig)return false;
  const first=trace[0]?.[1],last=trace[trace.length-1]?.[1];
  return first===sig[0]&&(trace.length===1||last===sig[1]);
}
function resolveCourtEntry(n,rec,fallbackLayout){
  if(n===0){
    const v=verifyTraceForSpec(rec,campaign[0]);
    return v==='mismatch'&&rec?.trace?.length>1?null:campaign[0];
  }
  if(n>=12){
    const target=campaign[n];
    if(!target)return null;
    const v=verifyTraceForSpec(rec,target);
    return v==='mismatch'&&rec?.trace?.length>1?null:target;
  }
  const s96=campaign[n],s12=campaign[n*TOWERS_PER_CHAPTER];
  const v96=verifyTraceForSpec(rec,s96);
  const v12=verifyTraceForSpec(rec,s12);
  if(v96==='exact'&&v12!=='exact')return s96;
  if(v12==='exact'&&v96!=='exact')return s12;
  const sig96=v96==='start'||matchSignature(rec,EXPANDED_96_SIG[n]);
  const sig12=v12==='start'||matchSignature(rec,LEGACY_12_SIG[n]);
  if(sig96&&!sig12)return s96;
  if(sig12&&!sig96)return s12;
  if(v96==='mismatch'&&v12==='mismatch'&&rec?.trace?.length>1)return null;
  return fallbackLayout==='96'?s96:s12;
}
function findSpecByTrace(rec,preferred){
  for(const spec of preferred){
    const r=spec?verifyTraceForSpec(rec,spec):'none';
    if(r==='exact'||r==='sig')return spec;
  }
  const exactMatches=[],sigMatches=[];
  for(const spec of campaign){
    const r=verifyTraceForSpec(rec,spec);
    if(r==='exact'){
      exactMatches.push(spec);
      if(exactMatches.length>1)return null;
    }else if(r==='sig')sigMatches.push(spec);
  }
  if(exactMatches.length===1)return exactMatches[0];
  return sigMatches.length===1?sigMatches[0]:null;
}
function migrateLegacySaves(v2,v3,v4){
  if(!v2&&!v3&&!v4)return null;
  const merged={},unmatched={},byKey=new Map(campaign.map(s=>[s.key,s]));
  const misplacedV2=new Map();
  let hasAny=false;
  const recordBackup=(src,k,v)=>{unmatched[src+':'+k]=v;};

  // 1. Per-entry identification for v2 (supports pure 12-tower, pure 96-tower, and mixed v2 saves).
  if(v2){
    hasAny=true;
    let hasHigh=false;
    for(const k of Object.keys(v2)){
      const m=/^court-(\d+)$/.exec(k);
      if(m&&Number(m[1])>=12){hasHigh=true;break;}
    }
    const fallback=hasHigh?'96':'12';
    for(const [k,val] of Object.entries(v2)){
      if(k.startsWith('_'))continue;
      const m=/^court-(\d+)$/.exec(k);
      if(!m){
        merged[k]=mergeRecord(merged[k],val);
        continue;
      }
      const n=Number(m[1]);
      if(!isTowerRecord(val)){recordBackup('v2',k,val);continue;}
      const target=resolveCourtEntry(n,val,fallback);
      if(target){
        merged[target.key]=mergeRecord(merged[target.key],val);
        if(n>=1&&n<=11&&target.index===n){
          const wrongKey=campaign[n*TOWERS_PER_CHAPTER]?.key;
          if(wrongKey)misplacedV2.set(wrongKey,val);
        }
      }else recordBackup('v2',k,val);
    }
  }

  // 2. Validate, correct misplaced entries, and merge v3 & v4 without dropping progress.
  for(const [src,data] of [['v3',v3],['v4',v4]]){
    if(!data)continue;
    hasAny=true;
    for(const [k,val] of Object.entries(data)){
      if(k.startsWith('_'))continue;
      const target=byKey.get(k);
      if(!target){
        if(!/^tower-/.test(k))merged[k]=mergeRecord(merged[k],val);
        else recordBackup(src,k,val);
        continue;
      }
      if(!isTowerRecord(val)){recordBackup(src,k,val);continue;}
      const check=verifyTraceForSpec(val,target);
      if(check==='exact'||check==='sig'||check==='start'){
        merged[target.key]=mergeRecord(merged[target.key],val);
        continue;
      }
      if(check==='mismatch'){
        const candidates=[];
        if(target.slot===0&&target.chapter>=1&&target.chapter<=11)candidates.push(campaign[target.chapter]);
        if(target.index>=1&&target.index<=11)candidates.push(campaign[target.index*TOWERS_PER_CHAPTER]);
        const real=findSpecByTrace(val,candidates);
        if(real){
          merged[real.key]=mergeRecord(merged[real.key],val);
        }else if(val.trace?.length===1){
          const wrongRaw=misplacedV2.get(k);
          const sameAsMisplaced=!!wrongRaw&&wrongRaw.time===val.time&&wrongRaw.steps===val.steps&&wrongRaw.turns===val.turns;
          if(!sameAsMisplaced)merged[target.key]=mergeRecord(merged[target.key],val);
        }else{
          recordBackup(src,k,val);
        }
        continue;
      }
      // No trace present: keep unless it is an exact stale misplaced copy from v2->v3.
      const wrongRaw=misplacedV2.get(k);
      const sameAsMisplaced=!!wrongRaw&&wrongRaw.time===val.time&&wrongRaw.steps===val.steps&&wrongRaw.turns===val.turns;
      if(!sameAsMisplaced)merged[target.key]=mergeRecord(merged[target.key],val);
    }
  }
  if(Object.keys(unmatched).length)merged._unmatched=unmatched;
  return hasAny?merged:null;
}
function loadRecords(){
  if(typeof campaign==='undefined')return {};
  const rawV5=safeRead(saveKey);
  const parsedV5=safeParse(rawV5);
  if(parsedV5)return parsedV5;
  const v2=safeParse(safeRead(legacyKeys[0]));
  const v3=safeParse(safeRead(legacyKeys[1]));
  const v4=safeParse(safeRead(legacyKeys[2]));
  const migrated=migrateLegacySaves(v2,v3,v4);
  if(!migrated)return {};
  if(!previewShot)safeWrite(saveKey,JSON.stringify(migrated));
  return migrated;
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
  if(!safeWrite(saveKey,JSON.stringify(records)))run.storageError=true;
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
if(typeof module!=='undefined')module.exports={
  LEGACY_12_SIG,EXPANDED_96_SIG,safeRead,safeWrite,mergeRecord,verifyTraceForSpec,resolveCourtEntry,migrateLegacySaves
};
