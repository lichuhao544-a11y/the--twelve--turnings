'use strict';
const buttons=[];
let pointer={x:-1,y:-1};
const romans=['I','II','III','IV'];
function stamp(t) {
  const pad=n=>String(Math.floor(n)).padStart(2,'0');
  return pad(t/60)+':'+pad(t%60);
}
function sun(x,y,size,c) {
  local(x,y,0,()=>{
    for(let i=0;i<16;i++)local(0,0,i*PI/8,()=>diamond(0,-15,i%2?1:2.3,i%2?4:8,c));
    dot(0,0,9,null,c,2);dot(0,0,6,c);
  },size/22);
}
function paper(x,y,w,h){
  shade(15,8,'#15352f69');
  plate(x,y,w,h,18,metal(y,h),'#74431f',2);clean();
  plate(x+4,y+4,w-8,h-8,16,vert(y,h,'#fffeef','#fdf2d9','#f9e6bd'),'#fff9bb',2);
  plate(x+10,y+10,w-20,h-20,12,null,'#ba8c47',1.4);
  for(const X of [x+16,x+w-16])for(const Y of [y+16,y+h-16]) diamond(X,Y,4,4,gold);
}
function rule(x,y,w){
  rect(x-w/2,y,w,1,'#c7a564');diamond(x,y,6,4,gold);
}
function emblem(x,y,k=1) {
  local(x,y,0,()=>{
    for(let i=0;i<3;i++)for(let d of [-1,1]){
      poly([d*24,i*5,d*(78-i*15),i*5],null,gold,2);
      diamond(d*(78-i*15),i*5,4,2,gold);
    }
    sun(0,0,22,gold);
  },k);
}
function wordmark(x,y,k) {
  local(x,y,0,()=>{
    emblem(0,-62);
    shade(3,2,'#fff9da');
    label('THE TWELVE',0,-12,32,ink,'center',serif,700,3);
    label('TURNINGS',0,32,51,ink,'center',serif,700,1);
    clean();
  },k);
}
function control(x,y,w,h,action,caption,hotkey='',primary=true) {
  const over=pointer.x>x-w/2&&pointer.x<x+w/2&&pointer.y>y-h/2&&pointer.y<y+h/2;
  buttons.push({x,y,w,h,action});
  local(x,y,0,()=>{
    shade(5,4,'#2f302767');
    plate(-w/2,-h/2,w,h,10,over?'#e39138':metal(-h/2,h),'#754720',2);clean();
    plate(-w/2+4,-h/2+4,w-8,h-8,8,primary?
      vert(-h/2,h,over?'#16a19b':'#0b7b7b','#044354'):over?'#ffe6a9':'#fff4d7','#ffdf92',1.5);
    const c=primary?cream:ink;
    if(typeof caption==='function')caption(c);
    else {
      label(caption,hotkey?-34:0,1,17,c,'center',sans,700,1.1);
      if(hotkey)keycap(w/2-48,0,hotkey,66,primary);
    }
  });
}
function keycap(x,y,k,w,dark=false){
  const c=dark?'#ffecb0':ink;
  rect(x-w/2,y-13,w,26,dark?'#104653':'#fffcf0',5,dark?'#cfb978':'#b18b51',1.4);
  label(k,x,y+1,14,c);
}
function icon(kind,x,y,c=teal,k=1) {
  local(x,y,0,()=>{
    if(kind==='time'){
      dot(0,1,11,null,c,2.5);poly([0,-6,0,1,6,4],null,c,2.5);rect(-4,-15,8,3,c);
    }else if(kind==='steps'){
      for(let j of [-1,1])local(6*j,-4*j,j*.25,()=>{
        oval(0,-3,4.4,7.5,c);rect(-3.5,6,7,5,c,2);
      });
    }else if(kind==='turn'){
      arc(10,2,18,c,2.6);poly([-9,-14,0,-8,-10,-4],c);dot(0,0,3,c);
    }else if(kind==='relic'){
      diamond(0,0,10,14,'#f6af2a','#985619',2);diamond(0,0,4,12,'#ffe68a');
    }else if(kind==='bell'){
      g.beginPath();g.moveTo(-12,7);g.bezierCurveTo(-6,3,-12,-10,0,-10);
      g.bezierCurveTo(12,-10,6,3,12,7);g.closePath();paint(c);
      dot(0,-11,2,c);dot(0,10,3,c);
    }else if(kind==='pause')for(const d of [-1,1])rect(d*6-3,-10,6,20,c,1);
    else if(kind==='sound'){
      poly([-13,-4,-8,-4,-1,-11,-1,11,-8,4,-13,4],c);
      if(sound.muted){
        poly([4,-5,14,5],null,c,2);poly([4,5,14,-5],null,c,2);
      }else for(let i of [7,12])arc(i,2.6,7.4,c,2.4);
    }
  },k);
}
function stats(run,x,y){
  const items=[['time','Time',stamp(run.time)],['steps','Steps',run.steps],
    ['turn','Turns',run.turns],['relic','Relics',run.found.size+' / 3']];
  items.forEach(([kind,name,value],i)=>{
    const Y=y+i*53;
    icon(kind,x-109,Y);label(name,x-80,Y,20,ink,'left',sans,500);
    label(value,x+119,Y,26,ink,'right',sans,600);
    if(i<3)rect(x-121,Y+26,242,1,'#dac59c');
  });
}

