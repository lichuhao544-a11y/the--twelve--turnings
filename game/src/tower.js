'use strict';
function randomStream(seed){
  let x=seed>>>0;
  return ()=>{
    x=(Math.imul(x,1664525)+1013904223)>>>0;
    return x/4294967296;
  };
}
let N=6, SIZE=N*N;
const FLOOR=id=>Math.floor(id/SIZE);
const tile=(f,x,y)=>f*SIZE+y*N+x;
const localXY=id=>[id%N,Math.floor(id/N)%N];
const directions={w:[0,-1],s:[0,1],a:[-1,0],d:[1,0]};
function rotateCell(x,y,q){
  for(let i=0;i<((q%4+4)%4);i++) [x,y]=[N-1-y,x];
  return [x,y];
}
function tower(spec={seed:176,n:6,locks:[1,1,1],engines:[]},attempt=0){
  const seed=spec.seed+attempt*359;
  N=spec.n; SIZE=N*N;
  if(attempt>50)throw Error('Layout generation failed');
  const rng=randomStream(seed);
  const angle=[0,0,0,0];
  let start=tile(0,4,4); const goal=tile(3,3,3);
  const passages=Array.from({length:SIZE*4},()=>new Set());
  const link=(a,b)=>{passages[a].add(b);passages[b].add(a);};
  const on=(f,x,y)=>tile(f,...rotateCell(x,y,-angle[f]));
  const world=id=>rotateCell(...localXY(id),angle[FLOOR(id)]);
  const edge=(a,b)=>Math.min(a,b)*512+Math.max(a,b);
  const fixedWalls=new Set(),relics=[],switches={phase:0,id:-1};
  const worldKey=(a,b)=>edge(tile(FLOOR(a),...world(a)),tile(FLOOR(b),...world(b)));
  function socket(f){
    return f%2?[[0,N-2],[N-1,1]]:[[N-2,0],[1,N-1]];
  }
  // Every stair belongs to two particular stones, not a moving lookup.
  const stairs=spec.locks.map((q,f)=>{
    const [a,b]=socket(f);
    return [tile(f,...rotateCell(...a,-q)),tile(f+1,...b)];
  });
  const stair=f=>stairs[f];
  const aligned=f=>stair(f).every((id,i)=>world(id).join()===socket(f)[i].join())
    && !(spec.loop&&f===1&&switches.phase!==2);
  const frame=(a,b)=>fixedWalls.has(worldKey(a,b));
  const relicOpen=f=>angle[f]===3;
  let engines=[];
  function free(a,b){
    const f=FLOOR(a);
    return passages[a].has(b)&&!frame(a,b)&&
      (b!==relics[f]||relicOpen(f));
  }
  function engineOpen(e){
    const q=angle[e.floor];
    if(e.kind==='tide')return q%2===1;
    if(e.kind==='dark')return q===1;
    if(e.kind==='iris')return q<2;
    if(e.kind==='guard')return e.clear;
    return true;
  }
  function neighbors(id){
    const f=FLOOR(id), list=[...passages[id]].filter(b=>free(id,b));
    for(const e of engines)if(e.floor===f&&engineOpen(e)&&!frame(e.a,e.b)){
      if(id===e.a)list.push(e.b);
      if(id===e.b&&!e.push)list.push(e.a);
    }
    if(f<3){
      const [a,b]=stair(f);
      if(a===id&&aligned(f))list.push(b);
    }
    if(f>0){
      const [a,b]=stair(f-1);
      if(b===id&&aligned(f-1))list.push(a);
    }
    return list;
  }
  function move(id,key){
    if(key==='e'){
      const m=engines.find(e=>e.kind==='mirror'&&e.floor===FLOOR(id)&&!frame(e.a,e.b)&&(e.a===id||e.b===id));
      return m?(m.a===id?m.b:m.a):-1;
    }
    const [x,y]=world(id),[dx,dy]=directions[key];
    for(const next of neighbors(id)){
      const f=FLOOR(id);
      if(FLOOR(next)>f){if(key===(f%2?'a':'w'))return next;}
      else if(FLOOR(next)<f){if(key===(f%2?'s':'d'))return next;}
      else {
        const [a,b]=world(next);
        if(a===x+dx&&b===y+dy)return next;
      }
    }
    return -1;
  }
  function path(a,b){
    if(a===b)return [];
    const prev=new Int16Array(4*SIZE).fill(-1), queue=[a];prev[a]=a;
    for(const id of queue){
      if(id===b){
        const route=[];
        for(let p=b;p!==a;p=prev[p])route.push(p);
        route.reverse();
        if(route.length){
          const via=neighbors(a).find(hop=>forced(a,hop)===route[0]);
          if(via!==undefined)route.unshift(via);
        }
        return route;
      }
      for(const hop of neighbors(id)){
        const next=forced(id,hop)??hop;
        if(prev[next]===-1){prev[next]=id;queue.push(next);}
      }
    }
    return null;
  }
  // Test the backbone independently of all optional shortcuts.
  function connected(f){
    for(let q=0;q<4;q++){
      angle[f]=q;
      const seen=new Set([f*SIZE]);
      for(const a of seen)for(const b of passages[a])if(!frame(a,b))seen.add(b);
      angle[f]=0;
      if(seen.size!==SIZE)return false;
    }
    return true;
  }
  const spare=[];
  for(let f=0;f<4;f++){
    const stack=[tile(f,0,0)];
    while(stack.length){
      const id=stack.at(-1),[x,y]=localXY(id);
      const options=[];
      for(const [u,v] of Object.values(directions)){
        const a=x+u,b=y+v;
        if(a<0||a>=N||b<0||b>=N)continue;
        const t=tile(f,a,b);
        if(!passages[t].size)options.push(t);
      }
      if(!options.length){stack.pop();continue;}
      const next=options[Math.floor(rng()*options.length)];
      link(id,next);stack.push(next);
    }
    const closed=[];
    for(let n=0;n<SIZE;n++){
      const id=f*SIZE+n;
      for(const j of [id+1,id+N]){
        if(j===id+1&&id%N===N-1||FLOOR(j)!==f)continue;
        if(!passages[id].has(j))closed.push([id,j]);
      }
    }
    for(let k=0;k<N+2;k++)link(...closed.splice(Math.floor(rng()*closed.length),1)[0]);
    spare.push(...closed);
    const candidates=[];
    for(let i=0;i<SIZE;i++)for(const j of [i+1,i+N]){
      if(j>=SIZE||(j===i+1&&j%N===0))continue;
      candidates.push([i+f*SIZE,j+f*SIZE]);
    }
    let count=0;
    while(candidates.length&&count<3){
      const [a,b]=candidates.splice(Math.floor(rng()*candidates.length),1)[0];
      const key=edge(a,b);
      if(!passages[a].has(b))continue;
      fixedWalls.add(key);
      if(!connected(f))fixedWalls.delete(key);else count++;
    }
    if(count<2)return tower(spec,attempt+1);
    const cuts=new Set();
    for(let q=0;q<4;q++){
      angle[f]=q;
      const keys=[];
      for(let a=f*SIZE;a<(f+1)*SIZE;a++)for(const b of passages[a])if(a<b&&frame(a,b))keys.push(edge(a,b));
      cuts.add(keys.join(','));
    }
    angle[f]=0;
    if(cuts.size!==4)return tower(spec,attempt+1);
  }
  const ports=stairs.flat();
  const pick=(arr)=>arr[Math.floor(rng()*arr.length)];
  const ids=passages.map((_,i)=>i);
  start=pick(ids.filter(i=>FLOOR(i)===0&&path(stair(0)[0],i)?.length===3));
  if(start===undefined)return tower(spec,attempt+1);
  for(let f=0;f<3;f++){
    const ends=ids.filter(i=>FLOOR(i)===f&&i!==start&&passages[i].size===1&&!ports.includes(i));
    if(!ends.length)return tower(spec,attempt+1);
    relics.push(pick(ends));
  }
  const used=new Set([...ports,...relics,goal,start]);
  if(spec.loop){
    switches.id=pick(ids.filter(i=>FLOOR(i)===1&&!used.has(i)&&path(stair(0)[1],i)?.length>=3));
    if(switches.id===undefined)return tower(spec,attempt+1);
    used.add(switches.id);
  }
  for(const [index,kind] of spec.engines.entries()){
    const floor=index%4;
    const available=i=>!used.has(i)&&FLOOR(i)===floor;
    if(kind==='mirror'){
      const a=pick(ids.filter(available)),b=pick(ids.filter(i=>available(i)&&path(a,i)?.length>=6));
      if(b===undefined)return tower(spec,attempt+1);
      engines.push({kind,floor,a,b});used.add(a);used.add(b);continue;
    }
    let options=[];
    for(const pair of spare)for(const [a,b] of [pair,[...pair].reverse()]){
      if(!available(a)||!available(b))continue;
      const safe=(i,j)=>[0,1,2,3].every(q=>{
        angle[floor]=q;const ok=!frame(i,j);angle[floor]=0;return ok;
      });
      if(!safe(a,b))continue;
      let push;
      if(kind==='ice'||kind==='wind'){
        push=[...passages[b]].find(c=>available(c)&&safe(b,c)&&(kind==='ice'?c-b===b-a:c-b!==b-a));
        if(!push)continue;
      }
      options.push({kind,floor,a,b,push,clear:false});
    }
    if(!options.length)return tower(spec,attempt+1);
    const e=pick(options);engines.push(e);
    used.add(e.a);used.add(e.b);if(e.push)used.add(e.push);
  }
  function forced(a,b){return engines.find(e=>e.a===a&&e.b===b)?.push;}
  function turn(f,d=1){
    angle[f]=(angle[f]+d+4)%4;
    if(f===0&&switches.phase===1)switches.phase=2;
  }
  function enter(id){if(id===switches.id&&!switches.phase)switches.phase=1;}
  return {start,goal,angle,world,on,stair,passages,neighbors,move,path,relics,frame,aligned,
    switches,engines,engineOpen,forced,relicOpen,turn,enter,socket,spec};
}
if(typeof module!=='undefined')module.exports={tower,directions,localXY,FLOOR};
