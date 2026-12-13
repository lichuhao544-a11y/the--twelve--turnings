'use strict';
const hits=[],bridgeHits=[];
const shot=new URLSearchParams(location.search).get('shot');
let PERIOD=12,selected=0,active=campaign[0];
const previewShot=['campaign','report','play','late'].includes(shot);
let hover=null,run,mode,scale,last=0,queued='',held='',fixed=previewShot;
function reset(spec=active){
  active=spec;selected=spec.index;PERIOD=spec.period;
  const m=tower(spec);
  const route=solveTower(m);
  layers.clear();deckCache.length=0;
  run={m,id:m.start,time:0,steps:0,turns:0,left:PERIOD,next:0,
    started:false,anchor:null,anchorUsed:false,chalk:new Set(),trace:[],ghost:fixed?null:records[spec.key]?.trace,
    visits:new Map([[m.start,1]]),splits:[0,0,0,0],direction:-1,
    par:{turns:route.turns,steps:route.steps+Math.ceil(route.steps*.28),time:Math.ceil(35+route.steps*1.4+route.turns*5)},
    visited:new Set([m.start]),found:new Set(),target:null,spin:null,
    walk:null,face:[1,0],message:'',until:0};
  held=queued='';hover=null;mode='play';cycleBell();track();
}
function visualAngle(f){
  const {spin,m}=run;
  return (m.angle[f]+(spin?.floor===f?spin.f*spin.dir:0))*PI/2;
}
function tell(message){run.message=message;run.until=run.time+2.45;}
function rotate(floor,auto){
  hover=null;
  if(auto)run.left+=PERIOD;
  if(auto&&floor===run.anchor){
    run.anchor=null;run.anchorUsed=true;tell('Anchor held • bell skipped');return;
  }
  if(!auto)run.started=true;
  run.spin={floor,t:0,f:0,dir:auto?run.direction:1};
  sound.gear();
}
function step(to){
  for(const [key,dir] of Object.entries(directions)){
    if(run.m.move(run.id,key)===to)run.face=dir;
  }
  for(const e of run.m.engines)if(e.kind==='brittle'&&((run.id===e.a&&to===e.b)||(run.id===e.b&&to===e.a)))e.broken=true;
  run.walk={to,t:0,f:0};
}
function land(to){
  const up=FLOOR(to)>FLOOR(run.id);
  const push=run.m.forced(run.id,to);
  run.m.enter(to);
  if(to===run.m.switches.id&&run.m.switches.phase===1)tell('Relay armed • return to I and crank');
  run.walk=null;
  run.id=to;run.visited.add(to);run.steps++;
  track();cycleBell();run.visits.set(to,(run.visits.get(to)||0)+1);
  if(to===run.target)run.target=null;
  if(push!==undefined){step(push);return;}
  if(to===run.m.goal){
    mode='won';held=queued='';run.target=null;finish();sound.win();
  }else if(run.m.relics.includes(to)&&!run.found.has(to)){
    run.found.add(to);sound.relic();tell('Solar shard    '+run.found.size+' / 3');
  }else if(up)sound.bell();
  else sound.step();
}
function update(dt){
  run.time+=dt;
  patrol(run.time,run.m.engines);run.splits[FLOOR(run.id)]+=dt;
  if(run.time>run.until)run.message='';
  const before=run.left;
  run.left=Math.max(0,run.left-dt);
  if(before>2&&run.left<=2)sound.bell();
  const a=run.spin||run.walk;
  if(a){
    a.t+=dt;
    const duration=run.spin ? .78 : FLOOR(run.id)===FLOOR(a.to) ? .205 : .55;
    const u=Math.min(1,a.t/duration);
    a.f=u*u*(3-2*u);
    if(u<1)return;
    if(run.spin){
      const m=run.m,before=m.switches.phase;
      const port=m.stair(Math.min(a.floor,2))[a.floor===3?1:0];
      const was=m.world(port).join();
      m.turn(a.floor,a.dir);
      if(was!==m.world(port).join())run.turns++;
      const [dx,dy]=run.face; run.face=[-dy*a.dir,dx*a.dir];
      run.spin=null;cycleBell();track();
      if(before!==m.switches.phase)tell('Floor I released the II–III bridge lock');
      else if(a.floor<3)tell(explain(a.floor));
    }else {land(a.to);if(run.walk)return;}
    if(mode==='won')return;
  }
  // A tap that arrived before this tick owns the last instant of the
  // old layout. Finish it before moving the floor under the player.
  if(run.left<=0&&!(before>0&&queued&&queued!=='turn'&&!a))return rotate(run.next,true);
  const key=queued||held,tap=!!queued;
  queued='';
  if(key==='turn')return rotate(FLOOR(run.id),false);
  if(key==='e'){
    const b=run.m.move(run.id,'e');if(b!==-1)step(b);
    return;
  }
  if(key){
    const to=run.m.move(run.id,key);
    if(to>=0)step(to);
    else if(tap){
      sound.bump();const f=FLOOR(run.id);
      if(f<3&&!run.m.aligned(f))tell(explain(f));
      else tell('Wall or sealed gate • try a turn');
    }
  }else if(run.target!==null){
    const route=run.m.path(run.id,run.target);
    if(route?.length)step(route[0]);
    else {if(run.id!==run.target)blocked(run.target);run.target=null;}
  }
}
function render(){
  g.setTransform(canvas.width/innerWidth*scale,0,0,canvas.height/innerHeight*scale,canvas.width/2,canvas.height/2);
  g.translate(-800,-450);
  if(mode==='map')campaignScreen();
  else if(mode==='won')reportScreen();
  else {drawTower();interfacePanel();if(mode==='help')guide();}
  canvas.dataset.state=mode;
}
function resize(){
  scale=Math.min(innerWidth/1600,innerHeight/900);
  const ratio=Math.min(2,devicePixelRatio);
  canvas.width=Math.round(innerWidth*ratio);
  canvas.height=Math.round(innerHeight*ratio);
  layers.clear();render();
}
function command(name){
  if(name==='sound'){sound.enable();sound.toggle();render();return;}
  fixed=false;sound.enable();
  if(navigate(name)){render();return;}
  if(!active.kind&&!available(active.index)){
    previousMode='play';mode='map';selected=0;held=queued='';render();return;
  }
  if(name==='chalk'||name==='anchor')tool(name);
  else if(name==='restart')reset();
  else if(mode!=='won'&&name==='pause'){
    mode=mode==='pause'?'play':'pause';held=queued='';
  }else if(mode==='play'){run.target=null;queued=name;}
  render();
}
const keys={KeyW:'w',KeyA:'a',KeyS:'s',KeyD:'d',ArrowUp:'w',ArrowLeft:'a',ArrowDown:'s',ArrowRight:'d'};
addEventListener('keydown',e=>{
  if(e.repeat||e.ctrlKey||e.altKey||e.metaKey)return;
  if(menuKeys(e.code))return;
  if(e.code==='Escape'||e.code==='KeyP')command('pause');
  if(e.code==='KeyM')command('sound');
  if(e.code==='KeyR'||(mode==='won'&&e.code==='Enter'))command('restart');
  if(mode==='play'&&e.code==='KeyE')command('e');
  if(mode==='play'&&e.code==='KeyC')command('chalk');
  if(mode==='play'&&e.code.startsWith('Shift'))command('anchor');
  if(mode==='play'&&e.code==='Space')command('turn');
  if(mode==='play'&&keys[e.code]){held=keys[e.code];command(held);}
});
addEventListener('keyup',e=>{if(held===keys[e.code])held='';});
addEventListener('blur',()=>{
  held=queued='';
  if(!fixed&&mode==='play'){mode='pause';render();}
});
function select(e){
  pointer.x=(e.clientX-innerWidth/2)/scale+800;
  pointer.y=(e.clientY-innerHeight/2)/scale+450;
  const {x,y}=pointer;
  const action=buttons.find(b=>Math.abs(x-b.x)<b.w/2&&Math.abs(y-b.y)<b.h/2);
  if(action||mode!=='play')return action;
  if(x>1320&&x<1530&&y>211&&y<421&&!run.spin)
    return {id:run.m.on(FLOOR(run.id),Math.floor((x-1320)*N/210),Math.floor((y-211)*N/210))};
  const [gx,gy]=screen(run.m.goal);
  if(Math.abs(x-gx)<31&&y<gy&&y>gy-105)return {id:run.m.goal};
  for(const id of run.m.relics){
    if(run.found.has(id))continue;
    const [rx,ry]=screen(id);
    if(Math.abs(x-rx)/14+Math.abs(y-ry+26)/20<=1)return {id};
  }
  for(const b of bridgeHits)if(Math.abs(x-b.x)<43&&Math.abs(y-b.y)<29)
    return {id:FLOOR(run.id)>b.f?b.a:b.b};
  for(const hit of hits){
    const [u,v]=hit.pos;
    if(Math.abs(u-x)/X+Math.abs(v-y)/Y<=6.06/N)return hit;
  }
}
canvas.addEventListener('pointermove',e=>{
  const hit=select(e);
  canvas.style.cursor=hit?'pointer':'default';
  hover=hit?.id??null;
  if(mode!=='play'&&!fixed)render();
});
canvas.addEventListener('pointerleave',()=>{hover=null;});
canvas.addEventListener('click',e=>{
  const hit=select(e);
  if(!hit)return;
  if(hit.action)return command(hit.action);
  if(!active.kind&&!available(active.index)){
    fixed=false;previousMode='play';mode='map';selected=0;held=queued='';render();return;
  }
  if(run.spin?.floor===FLOOR(hit.id))return;
  sound.enable();fixed=false;held=queued='';aim(hit.id);
});
function tick(now){
  let dt=last?Math.min(1,(now-last)/1000):0;
  last=now;
  if(!fixed&&mode==='play'){
    while(dt>0&&mode==='play'){
      const step=Math.min(dt,1/120);
      update(step);dt-=step;
    }
    render();
  }
  requestAnimationFrame(tick);
}
function pose(){
  if(shot==='campaign'){mode='map';selected=68;return;}
  const m=run.m;
  function settle(){
    let guard=1500;
    while(run.walk||run.spin||queued){
      update(1/120);
      if(!--guard)throw Error('Replay interrupted');
    }
  }
  const route=solveTower(m,{collect:true}).actions;
  const expected=[0,0,0,0];
  for(const hop of route){
    const f=FLOOR(run.id);
    if(hop===-1){expected[f]=(expected[f]+1)%4;continue;}
    while(m.angle[f]!==expected[f]){
      queued='turn';settle();
    }
    if(!m.neighbors(run.id).includes(hop))throw Error('Invalid replay step '+hop);
    step(hop);settle();
    if(shot==='play'&&run.id===69){
      for(const goal of [40,52])for(const id of m.path(run.id,goal)){step(id);settle();}
      break;
    }
    if(shot==='late'&&run.id===128)break;
  }
  run.message='';
}
reset(shot==='late'?campaign[campaign.length-1]:campaign[0]);if(fixed)pose();
addEventListener('resize',resize);
resize();requestAnimationFrame(tick);
