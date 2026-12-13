'use strict';
const engineBook={
  tide:['Tide','Low at 90° or 270°. Flooded otherwise.','#187ba9','~'],
  dark:['Eclipse','A light bridge appears only at 90°.','#443369','◐'],
  guard:['Patrol','Cross when the sentinel leaves the stripe.','#b53926','!'],
  brittle:['Brittle wall','Walk into the crack to break through.','#a55a24','×'],
  ice:['Ice','Enter on the blue arrow to slide one more tile.','#207ead','»'],
  wind:['Gust','The arrow pushes you into a side passage.','#00877b','»'],
  mirror:['Mirrors','Press E on a mirror or click its twin to warp.','#9a4582','◇'],
  iris:['Iris','The aperture closes at 180° and 270°.','#af7022','⊙']
};
function palette(){
  return [
    ['#fff0c9','#e5bf89','#128c89','#08616f','#084556'],
    ['#d8f6ed','#81c2c1','#319eae','#10628d','#19466e'],
    ['#ecf8ff','#aebedc','#8dadde','#486296','#304776'],
    ['#f2f2ca','#abc384','#508d5b','#146755','#184235']
  ][run.m.spec.biome];
}
function etching(x,y,id){
  local(x,y,0,()=>{
    switch(run.m.spec.biome){
      case 1:
        for(let j of [-3,3])poly([-17,j,-9,j-3,0,j,9,j+3,17,j],null,'#0097984f',1.6);
        break;
      case 2:
        poly([-21,0,-5,-6,11,-2,20,1,2,7],'#fffaffb0');
        poly([-17,1,-3,4,13,-3],null,'#839acc73',1);
        break;
      case 3:
        for(let d of [-1,1])oval(d*6,d,7,3,'#45743138',d*.4);
        break;
      default: if(id%3===0)star(0,0,7,'#c3944140',8);
    }
  });
}
function trimBiome(x,y,f){
  for(const d of [-1,1])local(x+d*130,y+93,0,()=>{
    const type=run.m.spec.biome;
    if(type===1){
      for(let i=0;i<6;i++){
        const a=i*5,h=45+25*Math.sin(f+i*.65);
        poly([a,-9,a+6,-9,a+6,h,a,h],vert(0,h,'#27bfce','#92ffff9d','#69d2ff00'));
      }
    }
    if(type===2)for(let i=0;i<6;i++){
      diamond(i*6,7,6,17+(i*5)%14,'#bceaff','#839ded');
      diamond(i*6-2,5,2,15,'white');
    }
    if(type===3){
      ivy(-101,-46,12,49+f);
      ivy(-78,-31,9,78+f);
      ivy(-23,-13,17,113+f);
      for(let j=0;j<5;j++)star(8*j-20,5+Math.sin(j*4)*16,7,'#ff9566',5,.55);
    }
  });
}
function badge(x,y,text,c){
  const w=Math.max(20,text.length*8+6);
  rect(x-w/2,y-10,w,20,c,6,'#fff7d1',1.5);
  label(text,x,y+.5,13,cream);
}
function routeMarks(j){
  const m=run.m;
  for(const id of run.chalk)if(FLOOR(id)===j){
    const [x,y]=screen(id);
    poly([x-8,y-5,x+8,y+5],null,coral,3);
    poly([x+8,y-5,x-8,y+5],null,coral,3);
  }
  if(j<3&&!m.aligned(j)){
    const [x,y]=screen(m.stair(j)[0]);
    badge(x,y+(run.id===m.stair(j)[0]?13:-4),'↑ '+m.spec.locks[j]*90+'°','#b04c29');
  }
  if(j>0&&!m.aligned(j-1)){
    const [x,y]=screen(m.stair(j-1)[1]);
    badge(x,y,'↓ 0°','#455765');
  }
  if(j===1&&m.spec.loop&&m.switches.phase===0)badge(...screen(m.switches.id),'RELAY',teal);
  for(const e of m.engines)if(e.floor===j){
    const [,,color,symbol]=engineBook[e.kind];
    const [x,y]=screen(e.a),[u,v]=screen(e.b);
    if(e.kind==='mirror'){
      for(const id of [e.a,e.b])badge(...screen(id),symbol,color);
      continue;
    }
    const open=m.engineOpen(e);
    const X=(x+u)/2,Y=(y+v)/2;
    if(e.kind==='guard'){
      const t=Math.cos(run.time*2);
      const a=X+28*t,b=Y-15;
      diamond(a,b,11,16,'#b23926','#fff5b5',2);dot(a,b,4,cream);
    }
    if(e.broken)continue;
    if(e.push){
      const [a,b]=screen(e.push);
      poly([x,y,u,v,a,b],null,color,3);
      local(X,Y,Math.atan2(v-y,u-x),()=>poly([-6,-7,7,0,-6,7],color,'white',1.4));
      star(a,b,6,color);continue;
    }
    if(e.kind==='tide'&&!open){
      for(let w=-1;w<=1;w++)poly([X-18,Y+w*5,X-9,Y+w*5-4,X,Y+w*5,X+9,Y+w*5-4,X+18,Y+w*5],null,'#76ecf6',2);
    }
    if(!open)poly([X-16,Y+5,X+16,Y-5],null,'#ac3d2b',6);
    badge(X,Y-(e.kind==='brittle'?19:0),symbol,open?color:'#ad4328');
  }
}
function hazardField(j){
  const m=run.m,spin=run.spin;
  for(const e of m.engines)if(e.floor===j){
    const [x,y]=screen(e.a),[u,v]=screen(e.b);
    if(e.kind==='dark'&&!m.engineOpen(e)){
      for(const id of [e.a,e.b,...m.passages[e.a],...m.passages[e.b]]){
        const [a,b]=screen(id);
        diamond(a,b,33,15,'#2e205b88');
        star(a,b,4,'#efffdf');
      }
    }
    if(e.kind==='tide'&&!m.engineOpen(e)){
      for(const [a,b] of [[x,y],[u,v]]) {
        diamond(a,b,32,15,'#188db5ac');
        for(let w=-1;w<=1;w++){
          const d=Math.sin(run.time*4+w)*4;
          oval(a+d,b+w*4,10,1,'#bbf8ff');
        }
      }
    }
    if(e.kind==='iris'){
      const q=m.angle[j],t=spin?.floor===j?spin.f*spin.dir:0;
      const radius=k=>[40,27,10,6][(k+4)%4];
      const r=radius(q)+(radius(q+Math.sign(t))-radius(q))*Math.abs(t);
      const a=(x+u)/2,b=(y+v)/2;
      g.beginPath();g.ellipse(a,b,r,r/2,0,0,TAU);paint('#ffc43640','#fff47d',3);
    }
  }
}
function patrol(time,engines){
  for(const e of engines)if(e.kind==='guard')e.clear=Math.abs(Math.cos(time*2))>.57;
}
