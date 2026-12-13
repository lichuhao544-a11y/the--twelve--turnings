'use strict';
function steps(f) {
  if(run.spin && [f,f+1].includes(run.spin.floor))return;
  if(!run.m.aligned(f))return;
  const [a,b]=run.m.stair(f);
  const [x,y]=screen(a),[u,v]=screen(b);
  const dir=f%2?-1:1;
  const at=(t,side=0,h=0)=>[x+(u-x)*t+dir*side*19,y+(v-y)*t+side*9-h];
  const t0=.15,t1=.85;
  const panel=(t,q,h,k,c)=>poly([...at(t,-1,h),...at(t,1,h),...at(q,1,k),...at(q,-1,k)],c,'#9b672e',.9);
  glow(x,y,42,'#fff28dcc','#ffe97700');
  glow(u,v,42,'#fff28dcc','#ffe97700');
  shade(9,8,'#1b364c6d');
  poly([...at(t0,1),...at(t1,1),...at(t1,1,-20),...at(t0,1,-20)],'#86512a','#694423');
  clean();
  for(const side of [-1,1]) {
    poly([...at(t0,side,-16),...at(t1,side,-16)],null,'#ffbf46',4);
    poly([...at(t0,side,-8),...at(t1,side,-8)],null,teal,9);
  }
  for(let i=8;i>0;i--){
    const t=t0+(t1-t0)*i/8;
    const q=t-(t1-t0)/8;
    panel(q,t,0,-3,'#f7d389');
    panel(t,t,0,-4,'#b17435');
    poly([...at(t,-1),...at(t,1)],null,'#fffbd4',2.5);
  }
  for(const side of [-1,1]){
    for(let i=0;i<=4;i++){
      const t=t0+(t1-t0)*i/4;
      poly([...at(t,side,-3),...at(t,side,14)],null,'#9a581d',4);
      poly([...at(t,side),...at(t,side,14)],null,'#ffda74',2);
    }
    poly([...at(t0,side,14),...at(t1,side,14)],null,'#934e19',5);
    poly([...at(t0,side,15),...at(t1,side,15)],null,'#ffdf81',2.6);
    for(const t of [t0,t1]){
      const [a,b]=at(t,side,14);
      dot(a,b,5,metal(b-5,10),'#995f20',1);
    }
  }
  for(const [t,d] of [[0,1],[1,-1]]){
    const [a,b]=at(t);
    oval(a,b,16,8,d>0?'#037773':'#a67232');
    poly([a-8*dir*d,b-1*d,a+6*dir*d,b-4*d,a+1*dir*d,b+4*d],'#fff1ae');
  }

}
function crystal(x,y,t){
  oval(x,y,16,8,'#67482277');
  oval(x,y-3,14,7,'#a66722');oval(x,y-6,14,7,'#ffe687');oval(x,y-6,11,5,ink);
  y+=Math.sin(t*3)*2-26;
  glow(x,y,34,'#ffcb51cf','#ffed7300');
  diamond(x,y,13,19,'#ea591f','#9b421a',1.8);
  poly([x,y-18,x+12,y,x,y+18],'#ff922d');
  diamond(x,y,6,17,'#ffe274','#fff4c2',1.3);
  star(x-7,y-6,7,'white');star(x+12,y-13,5,'#fffed2');
}
function sanctuary(x,y,t) {
  local(x,y,0,()=>{
    glow(0,-35,98,'#fff584b0','#ffe66c00');
    for(let i=0;i<3;i++){
      const h=-i*5;
      oval(0,h,46-i*5,19-i*2,'#9f5b24');
      oval(0,h-3,46-i*5,19-i*2,'#ffdc74');
      oval(0,h-5,42-i*5,16-i*2,i===2?'#087d80':'#fff6ca');
    }
    oval(0,-17,23,10,'#fff1a1');
    for(const d of [-1,1]){
      column(d*27,-64,10,52);
      column(d*15,-71,7,46);
    }
    oval(0,-65,40,12,'#845421');
    oval(0,-69,40,12,'#ffe296');
    g.beginPath();g.arc(0,-73,34,PI,TAU);paint(grad(-30,-95,33,-77,'#ffed9b','#ffc046','#b9661d','#713912'),'#975319',1.7);
    for(let d=-2;d<=2;d++){
      g.beginPath();g.moveTo(0,-107);g.quadraticCurveTo(d*14,-99,d*15,-73);paint(null,'#fff19f',1.8);
    }
    oval(0,-73,35,7,'#157072');
    rect(-34,-76,68,4,'#ffdb65',2);
    diamond(0,-113,5,15,'#e89624','#ffde76');
    g.save();g.globalCompositeOperation='lighter';
    glow(0,-42,51,'#ffe769ac','#ffc34300');
    glow(0,-126,81,'#ffd64575','#ffd35300');
    poly([-8,-99,-38,-205,38,-205,8,-99],vert(-205,106,'#ffee6a00','#ffc13585','#fffba3ac'));
    for(let j=0;j<7;j++){
      const u=(j-3)*4;
      poly([u,-99,2*u-3,-210,2*u+3,-210,u+4,-99],vert(-210,111,'#ffdf7000','#ffed8166','#fff685bd'));
    }
    g.restore();
    star(0,-121,13,'#fff7b3');star(0,-121,7,'white');
    star(0,-43,23,'#db861c');star(0,-43,19,'#fffeca');

  });
}
function spirit(x,y){
  const t=run.time;
  const [dx,dy]=run.face;
  local(x,y,0,()=>{
    glow(0,-33,57,'#ffe570db','#ffb03000');
    oval(0,0,24,10,'#6939226e');oval(0,-2,26,12,'#ff6e3f');
    oval(0,-3,22,10,'#fff2ab');oval(0,-3,18,8,'#864825');
    g.translate(0,-29-Math.sin(t*4)*2-(run.walk?Math.sin(run.walk.f*PI)*4:0));
    // Open brass compass with an enamel needle and two walking feet.
    const bearing=Math.atan2((dx+dy)*.6,dx-dy)+(run.spin?run.spin.f*run.spin.dir*PI/2:0);
    const sway=Math.sin(t*5)*3;
    poly([-9,4,-29,11+sway,-37,27+sway,-12,21,9,11],'#b43224','#fff6ad',2);
    poly([-7,8,-27,14+sway,-37,27+sway,-18,17],'#ff6842');
    for(const d of [-1,1]){
      oval(d*9,20+Math.sin(t*12)*d*(run.walk?4:0),7,5,brass(d*9-7,14));
      diamond(d*24,0,6,11,'#ffcc52','#875022',2);
    }
    dot(0,0,21,null,'#874811',9);
    dot(0,0,21,null,metal(-24,48),6);
    dot(0,0,16,null,'#fff5b5',2);
    for(let j=0;j<12;j++)local(0,0,j*PI/6,()=>rect(-1,-24,2,4,'#9a5b12'));
    local(0,0,bearing,()=>{
      poly([-21,0,2,-7,32,0,2,7],'#ffed85','#905219',2);
      poly([9,1,39,0,12,9],'#ea4928','#fff5c3',1.7);
      poly([9,0,39,0,12,-9],'#ff8960','#fff5c3',1.7);
    });
    glow(0,0,18,'#ecffff','#42f6df','#00afa644');
    diamond(0,0,11,16,'#007982','#fef7c9',2);
    diamond(0,-1,7,11,'#29f1dd');star(-2,-4,7,'white');
  },1.13);
}
function heroPosition(){
  const [x,y]=screen(run.id),w=run.walk;
  if(!w)return [x,y];
  const [u,v]=screen(w.to);
  return [x+(u-x)*w.f,y+(v-y)*w.f];
}
// Keep one backing surface per deck. Repaint the near walls in front of
// moving sprites, so the draw order still respects their interpolated depth.
const deckCache=[];
function drawFloor(j,f,hx,hy,crossing){
  const m=run.m,[cx,cy]=deck(j),moving=run.spin?.floor===j;
  const ports=[j>0&&m.stair(j-1).join(':'),j<3&&m.stair(j).join(':')];
  const signature=[...ports,m.angle.join(),m.switches.phase,m.engines.map(e=>e.broken).join(),m.angle[j],j===f,run.spin?.floor===j-1,
    [...run.visited].filter(id=>FLOOR(id)===j).join(',')].join('/');
  const key='deck'+j;
  if(deckCache[j]?.signature!==signature)layers.delete(key);
  const draw=()=>{
    const walls=[];
    buildDeck(j,walls);
    if(j>0)steps(j-1);
    walls.sort((a,b)=>a[0]-b[0]);
    for(const [,paint] of walls)paint();
    deckCache[j]={walls,signature:moving?null:signature};
  };
  if(moving){
    layers.delete(key);draw();
  }else layer(key,cx-280,cy-150,560,360,draw);
  for(let id=j*SIZE;id<(j+1)*SIZE;id++)hits.push({id,pos:screen(id)});
  if(j>0&&!moving&&run.spin?.floor!==j-1){
    const [a,b]=m.stair(j-1),[[ax,ay],[bx,by]]=m.socket(j-1);
    const [x,y]=projection(j-1,0)(ax+.5,ay+.5),[u,v]=projection(j,0)(bx+.5,by+.5);
    if(!m.aligned(j-1)){
      const midX=(x+u)/2,midY=(y+v)/2;
      g.save();g.setLineDash([5,5]);
      poly([x,y,midX,midY,u,v],null,'#526777',5);g.restore();
      dot(midX,midY,16,'#9a382b','#fff0cf',2);
      poly([midX-8,midY+8,midX+8,midY-8],null,cream,4);
    }
    bridgeHits.push({x:(x+u)/2,y:(y+v)/2,f:j-1,a,b});
  }
  if(!moving && !fixed && mode==='play' && hover!==null && FLOOR(hover)===j){
    const [x,y]=screen(hover);
    diamond(x,y,34,16,'#fffcd8a6','#dc912e',2);
  }
  hazardField(j);
  if(run.target!==null&&FLOOR(run.target)===j){
    const [x,y]=screen(run.target);
    diamond(x,y,26,12,'#e0472e66',coral,2);
    for(const next of (m.path(run.id,run.target)||[]).slice(0,5)){
      if(FLOOR(next)===j)oval(...screen(next),6,3,'#f6783a');
    }
  }
  const objects=[];
  const relic=m.relics[j];
  if(relic!==undefined&&!run.found.has(relic)){
    const [x,y]=screen(relic);objects.push([y,x,()=>{
      crystal(x,y,run.time);
      if(!m.relicOpen(j))badge(x,y-5,'270°','#934726');
    }]);
  }
  if(j===3){
    const [x,y]=screen(m.goal);
    objects.push([y,x,()=>sanctuary(x,y,run.time)]);
    for(let i=0;i<29;i++){
      const q=(i*.117+run.time*.17)%1;
      star(x+Math.sin(i*7+q*4)*50,y-24-q*137,2+2*Math.sin(q*PI),'#fffbd2');
    }
  }
  if(j===f&&!crossing)objects.push([hy,hx,()=>spirit(hx,hy)]);
  objects.sort((a,b)=>a[0]-b[0]);
  for(const [y,x,drawObject] of objects){
    drawObject();
    // Confine the extra pass to a small rectangle around the sprite.
    g.save();g.beginPath();g.rect(x-48,y-47,96,65);g.clip();
    for(const [depth,paint,centre] of deckCache[j].walls){
      if(depth>y&&depth<y+52&&Math.abs(centre-x)<73)paint();
    }
    g.restore();
  }
  routeMarks(j);
}
function drawTower(){
  layer('sky',-500,-300,2600,1500,sky);
  local(60*Math.sin(run.time*.034),0,0,()=>layer('clouds',-350,-170,2300,1300,cloudBank));
  layer('frame',300,0,1000,900,structure);
  hits.length=bridgeHits.length=0;
  const [hx,hy]=heroPosition(),f=FLOOR(run.id),crossing=run.walk&&FLOOR(run.walk.to)!==f;
  const m=run.m;
  for(let j=0;j<4;j++){
    drawFloor(j,f,hx,hy,crossing);
    if(run.left<=2&&j===run.next){
      const p=projection(j,visualAngle(j));
      g.save();g.globalAlpha=.65+.3*Math.cos(run.time*14);
      poly([...p(0,0),...p(N,0),...p(N,N),...p(0,N),...p(0,0)],null,'#ffb02f',5);g.restore();
    }
  }
  drawGhost();
  if(crossing)spirit(hx,hy);
  // Locator and outline stay visible through the near parapet.
  const y=hy-36-Math.sin(run.time*4)*2;
  dot(hx,y,28.5,null,'#fffbc5c9',2);
  const h=y-56+Math.sin(run.time*3)*3;
  poly([hx-11,h,hx+11,h,hx,h+11],'#f44c29','#fff9cc',2);
}
