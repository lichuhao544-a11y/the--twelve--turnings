'use strict';
// Isometric projection in 1600 × 900 design coordinates.
// Deck centres stagger around a common spindle so no walkway is hidden.
const X=40,Y=19, deck=f=>[f%2?997:603,684-173*f];
const brass=(x,w)=>grad(x,0,x+w,0,'#7d461c','#edb048','#fff2ac','#bd7720','#84421a');
function sky(){
  const rng=randomStream(626);
  rect(-550,-400,2700,1800,vert(-60,1100,'#83c5d9','#ddf3ec','#ffefd4','#abcfd2','#72adbd'));
  glow(465,130,540,'#fffde0','#fff6de79','#fffde000');
  for(let i=0;i<135;i++)star(rng()*1600,rng()*540,1+rng()*3,'#fffdf0b0');
  for(let i=0;i<4;i++){
    const points=[-550,1200];
    const base=465+80*i;
    for(let x=-550;x<=2150;x+=9){
      const h=70*Math.sin(x*.013+2*i)+37*Math.sin(x*.037-i)+17*Math.cos(x*.051+i)+rng()*17;
      points.push(x,base+h);
    }
    poly([...points,2150,1200],vert(base-140,230,['#a8ced1','#90bdc6','#72a7b3','#669bac'][i],'#e2efeb'));
  }
  for(let k=0;k<6;k++){
    const x=[350,1195,1265,287,785,1650][k],y=[440,762,553,805,850,442][k];
    local(x,y,0,()=>{
      g.globalAlpha=.45;
      for(let i=0;i<8;i++){
        const a=i*44-120;
        rect(a,15,9,220,'#75a6ad');
        g.beginPath();g.moveTo(a,20);g.lineTo(a+45,20);g.lineTo(a+45,100);
        g.bezierCurveTo(a+45,33,a+5,33,a+5,100);paint('#75a6ad');
      }
      rect(-132,12,380,15,'#719eaa');
      for(let i=-1;i<2;i++){
        const q=i*85,t=i===0?-88:-34;
        rect(q-27,t,54,105,'#91bbbe');
        dot(q,t,27,'#709fa9');
        rect(q-31,t,62,8,'#d0dccb');
        diamond(q,t-32,3,22,'#80a9af');
        for(let j=-2;j<=2;j++)rect(q+j*11-3,t+8,6,-t+5,'#e3ece0');
      }
    },.62);
  }
  for(let i=0;i<28000;i++)rect(rng()*1600,rng()*900,1,1,i%2?'#faf5d92e':'#36667110');
}
function cloudBank(){
  const rng=randomStream(307);
  for(let i=0;i<26;i++){
    const x=rng()*2100-280,y=i%2?80+rng()*340:680+rng()*265;
    const r=17+rng()*43;
    const c=vert(y-r,r*2,'#fffdf2e0','#fffffb9c','#fffff300');
    g.beginPath();
    g.moveTo(x-r*4,y+r*.75);
    for(let j=-4;j<=4;j++){
      const h=(4-Math.abs(j))*r*.28+rng()*r*.62;
      g.bezierCurveTo(x+j*r,y-h*.68,x+(j+.82)*r,y-h,x+(j+1)*r,y-h*.3);
    }
    g.lineTo(x+5*r,y+r);g.lineTo(x-4*r,y+r);paint(c);
  }
}
function filigree(){
  // Circular meridian behind the stacked square trays
  local(800,443,0,()=>{
    for(const r of [378,384,405])dot(0,0,r,null,'#fff5c4bf',r===384?4:1.6);
    for(let i=0;i<144;i++)local(0,0,TAU*i/144,()=>{
      rect(-1,-401,2,i%4?7:14,'#b18b4380');
      if(!(i%18))diamond(0,-385,8,18,'#f6d487','#fff8d4',2);
    });
    for(let i of [-1,1])local(0,0,i*.5,()=>{
      g.beginPath();g.ellipse(0,0,270,414,0,0,TAU);paint(null,'#fff8d9bf',1.4);
    });
  });
  for(const [x,y,r] of [[565,138,35],[421,328,17],[1142,694,22]]){
    dot(x,y,r+9,null,'#bc91475e',1.5);
    dot(x,y,r,grad(x-r,y-r,x+r,y+r,'#fffdc9','#ffd16f','#bc742d'),'#fff2bd',2);
    oval(x-r*.4,y-r*.47,r*.34,r*.15,'#fff8d5',-.73);
  }
}
function column(x,y,w,h){
  rect(x-w*.5,y,w,h,grad(x-w/2,0,x+w/2,0,'#b38145','#fff4c7','#e4c286','#805032'));
  for(let i=-3;i<=3;i++)rect(x+i*w*.112-1,y,2,h,'#80501c54');
  for(const d of [0,8,h-16,h-6]){
    rect(x-w*.59,y+d,w*1.18,7,brass(x-w*.59,w*1.18),2);
    rect(x-w*.59,y+d,w*1.18,1.4,'#ffe396');
  }
}
function structure(){
  filigree();
  column(800,133,52,505);
  for(let f=0;f<4;f++){
    const [x,y]=deck(f);
    const dir=f%2?-1:1;
    if(f>1){
      // Columns and open arches support the decks on each side.
      local(x,y+72,0,()=>{
        const fade=vert(0,224,'#473624','#9c7444','#efe0af','#8b6136');
        g.beginPath();g.moveTo(-110,0);g.lineTo(110,0);g.lineTo(110,207);
        g.lineTo(79,207);g.lineTo(79,158);
        g.bezierCurveTo(79,50,-79,50,-79,158);g.lineTo(-79,207);g.lineTo(-110,207);paint(fade);
        for(const d of [-1,1]){
          column(d*96,7,31,202);
          column(d*126,10,10,193);
        }
        for(let i=0;i<12;i++){
          const a=PI*i/12;
          poly([Math.cos(a)*81,158-Math.sin(a)*85,Math.cos(a)*99,158-Math.sin(a)*105],null,'#664526',1);
        }
        diamond(0,72,12,37,'#ae702b');diamond(0,77,7,21,'#ffda71');
      });
    }else{
      local(x,y+55,0,()=>{
        poly([-115,0,115,0,40,100,0,133,-40,100],brass(-115,230),'#72461d',2);
        for(let i=-3;i<=3;i++)poly([27*i,10,23*i+11,20,8*i,106],ink,'#eca642',1.6);
        column(0,66,47,44);diamond(0,125,14,33,'#af6420');diamond(0,120,8,24,'#ffdf79');
      });
    }
    if(f>0)for(const side of [-1,1]){
      const a=x+dir*56;
      poly([a,y+49,800+side*15,y+94,800+side*15,y+115,a,y+79],metal(y+42,75),'#8d582f',2);
    }
  }
}
function projection(f,angle){
  const c=Math.cos(angle),s=Math.sin(angle),[cx,cy]=deck(f);
  return (x,y,z=0)=>{
    const u=(x-N/2)*c-(y-N/2)*s, v=(x-N/2)*s+(y-N/2)*c;
    return [cx+(u-v)*X*6/N,cy+(u+v)*Y*6/N-z];
  };
}
function screen(id){
  const f=FLOOR(id),[x,y]=localXY(id);
  return projection(f,visualAngle(f))(x+.5,y+.5);
}
// Solid prism. Only faces towards the viewer are emitted.
function block(p,x,y,w,d,z,h,top,left,right,line='#89541f'){
  const q=[[x,y],[x+w,y],[x+w,y+d],[x,y+d]].map(([a,b])=>p(a,b,z+h));
  for(let i=0;i<4;i++){
    const [a,b]=q[i],[c,e]=q[(i+1)%4];
    if(c>=a)continue;
    poly([a,b,c,e,c,e+h,a,b+h],e<b?left:right,line,.8);
  }
  poly(q.flat(),top,line,.85);
}
function gear(x,y,r,t){
  local(x,y,0,()=>{
    g.scale(1,.475);
    for(let i=0;i<48;i++)local(0,0,i*TAU/48+t,()=>{
      rect(-9,-r-10,18,29,'#71411c',1);
      rect(-9,-r-16,18,21,'#e5a847',1,'#90551e',1);
      rect(-8,-r-16,16,4,'#fff2a2');
    });
    dot(0,0,r,'#a6632a','#5b3724',2);
    dot(0,-6,r,brass(-r,2*r),'#f4d581',2);
    dot(0,-6,r-12,'#124954','#714823',3);
    dot(0,-6,r-30,'#654422','#ffc559',4);
    for(let i=0;i<96;i++)local(0,-6,i*TAU/96+t,()=>rect(-1.4,-r+14,2.8,i%3?7:12,'#ffdd89'));
  });
}
function ivy(x,y,length,seed) {
  const rng=randomStream(seed);
  for(let i=0;i<5;i++){
    let a=x+i*7,b=y+i*2;
    const n=Math.floor((.4+rng()*.7)*length);
    for(let j=0;j<n;j++){
      const d=j%2?1:-1;
      a+=rng()*5-2.5;
      const s=1-j/n*.56;
      oval(a+d*3,b,8*s,4.5*s,['#175754','#317866','#609959','#8bb451'][Math.floor(rng()*4)],d*.84);
      if(rng()<.12)dot(a,b,2.4,'#ffe17a');
      b+=5;
    }
  }
}
function plinth(f,p,angle){
  const [x,y]=deck(f);
  shade(17,12,'#163d496e');
  gear(x,y+61,164,angle);
  clean();
  block(p,-.04,-.04,N+.08,N+.08,-52,9,'#ffdd8e','#d99e49','#a05a26');
  block(p,0,0,N,N,-43,30,'#7b4b2a','#d4ac73','#967148');
  block(p,-.05,-.05,N+.1,N+.1,-33,19,'#d39237','#0e6167','#073e4a');
  block(p,-.12,-.12,N+.24,N+.24,-16,7,'#ffeb98','#ffd06e','#bc7628');
  block(p,-.04,-.04,N+.08,N+.08,-9,9,'#d8be93','#f1d69b','#b38a55');
  for(let j=0;j<4;j++){
    const edges=[[0,0,N,0],[N,0,N,N],[N,N,0,N],[0,N,0,0]];
    const [l,t,r,b]=edges[j];
    if(p(l,t)[0]<p(r,b)[0])continue;
    for(let k=0;k<30;k++){
      const v=(k+.5)/30;
      const [a,c]=p(l+(r-l)*v,t+(b-t)*v,-24);
      if(k%5===2)diamond(a,c,4,6,'#ffc75e','#f3dc96');
      else rect(a-1,c-4,1.7,8,'#d7b16e');
    }
  }
  if(!run.spin||run.spin.floor!==f){
    trimBiome(x,y,f);
    for(const sign of [-1,1])ivy(x+sign*182-13,y+39,8+f,131+sign+f*4);
    local(x,y+136,0,()=>{
      shade(6,4);plate(-34,-17,68,34,9,metal(-17,34),'#663f19',1.6);clean();
      plate(-30,-13,60,26,6,FLOOR(run.id)===f?'#c04c26':ink,'#fff2b3',1.4);
      label(romans[f],0,1,19,cream,'center',serif);
    });
  }
}
function slab(p,x,y,id){
  const pts=(a,b)=>p(x+a,y+b);
  const [u,v]=pts(.5,.5);
  const c=vert(v-18,36,'#ffffef',palette()[0],palette()[1]);
  poly([...pts(0,0),...pts(1,0),...pts(1,1),...pts(0,1)],c,'#b2936c',1.05);
  poly([...pts(.04,.96),...pts(.04,.04),...pts(.96,.04)],null,'#fffdf2',1.6);
  poly([...pts(.1,.1),...pts(.9,.1),...pts(.9,.9),...pts(.1,.9),...pts(.1,.1)],null,'#c499554a',.9);
  const rng=randomStream(id*735+57);
  for(let j=0;j<5;j++){
    const k=.2+rng()*.52;
    poly([...pts(.1,k),...pts(.36,k+.12),...pts(.52,k+.07),...pts(.8,k+.19)],null,'#94633c17',.5+rng());
  }
  etching(u,v,id);
  if(run.visited.has(id)){
    poly([...pts(.06,.06),...pts(.94,.06),...pts(.94,.94),...pts(.06,.94)],'#14bead44');
    oval(u,v,5,3,'#098a83');
  }else diamond(u,v,3,1.6,'#c2a16a');
}
function barrier(p,x,y,horizontal,h){
  const w=horizontal ? 1.05 : .16,d=horizontal ? .16 : 1.05;
  x-=horizontal ? .025 : .08; y-=horizontal ? .08 : .025;
  block(p,x,y,w,d,0,h-5,'#ffc45f','#eed297','#b8834e','#875b2c');
  block(p,x-.01,y-.01,w+.02,d+.02,h-6,3,'#f3c161','#ffdd75','#b1742e');
  const [a,b]=p(x,y,h),[c,e]=p(x+w,y+d,h);
  block(p,x,y,w,d,h-3,4,grad(a,b,c,e,...palette().slice(2)),'#147079','#043946','#164d50');
  const edge=t=>p(x+(horizontal ? w*t : .03),y+(horizontal ? .03 : d*t),h+1.5);
  poly([...edge(0),...edge(1)],null,'#92e3cc',1.45);
  for(let j=1;j<4;j++){
    const s=j/4;
    poly([...edge(s),...p(x+(horizontal?w*s:w),y+(horizontal?d:d*s),h+1)],null,'#072f4277',1);
  }
}
function brassPost(p,x,y,h){
  const [a,b]=p(x,y,h);
  block(p,x-.085,y-.085,.17,.17,0,h,'#ffe294','#e6aa4c','#aa682a');
  dot(a,b,4.7,'#875023');dot(a,b-2,4.1,metal(b-6,8));
}
function buildDeck(f,objects){
  const m=run.m,angle=visualAngle(f),p=projection(f,angle);
  plinth(f,p,angle);
  const walls=[],posts=new Map(),ports=[];
  if(f<3&&m.aligned(f))ports.push(m.stair(f)[0]);
  if(f>0&&m.aligned(f-1))ports.push(m.stair(f-1)[1]);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
    const id=tile(f,x,y);
    slab(p,x,y,id);

    function wall(a,b,horizontal,border){
      const q=horizontal?[1,0]:[0,1];
      if(border&&ports.includes(id)){
        const [dx,dy]=m.world(id);
        const [x1,y1]=rotateCell(x+(a>x?1:horizontal?0:-1),y+(b>y?1:horizontal?-1:0),m.angle[f]);
        const up=f<3&&m.stair(f)[0]===id;
        const end=up?(f%2?x1<dx:y1<dy):(f%2?y1>dy:x1>dx);
        if(end)return;
      }
      const h=border?10:22;
      const A=p(a,b),B=p(a+q[0],b+q[1]);
      walls.push([A,B,a,b,horizontal,h]);
      if(border||((a+b)%2===0))for(const [i,j] of [[a,b],[a+q[0],b+q[1]]]){
        const k=i+','+j;
        posts.set(k,[i,j,Math.max(posts.get(k)?.[2]||0,h+2)]);
      }
    }
    function brassWall(b){
      if(m.passages[id].has(b))return false;
      const special=m.engines.find(e=>(e.a===id&&e.b===b)||(e.b===id&&e.a===b));
      return !special||(special.kind==='brittle'&&!special.broken);
    }
    if(x===0)wall(x,y,false,true);
    if(y===0)wall(x,y,true,true);
    if(x===N-1||brassWall(id+1))wall(x+1,y,false,x===N-1);
    if(y===N-1||brassWall(id+N))wall(x,y+1,true,y===N-1);
  }
  // These masonry pieces belong to the world frame, even during a turn.
  const frame=projection(f,0);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
    const a=m.on(f,x,y);
    function stone(u,v,w,d){
      const [sx,sy]=frame(u+w/2,v+d/2);
      objects.push([sy+.6,()=>{
        block(frame,u,v,w,d,0,24,'#486376','#304453','#182f40','#142e3a');
        block(frame,u,v,w,d,24,2,'#64818a','#466172','#18343d','#254151');
        diamond(sx,sy-26,5,3,'#dbe6da');
      },sx]);
    }
    if(x<N-1&&m.frame(a,m.on(f,x+1,y)))stone(x+.91,y,.18,1);
    if(y<N-1&&m.frame(a,m.on(f,x,y+1)))stone(x,y+.91,1,.18);
  }
  for(const [A,B,a,b,horizontal,h] of walls){
    const [x1,y1]=A,[x2,y2]=B;
    poly([x1,y1,x2,y2,x2+9,y2+6,x1+9,y1+6],'#76481735');
    poly([...A,...B],null,'#5d3c2147',9);
    objects.push([(y1+y2)/2,()=>barrier(p,a,b,horizontal,h),(x1+x2)/2]);
  }
  for(const [x,y,h] of posts.values())objects.push([p(x,y)[1]+.1,()=>brassPost(p,x,y,h),p(x,y)[0]]);
}
