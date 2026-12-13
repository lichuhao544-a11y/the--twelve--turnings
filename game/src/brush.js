'use strict';
const canvas = document.querySelector('canvas');
let g = canvas.getContext('2d',{alpha:false});
const PI = Math.PI, TAU = PI*2, RAD = TAU/20;
const ink = '#113e48', teal = '#006b72', gold = '#a56724', coral = '#d94c35';
const cream='#fff8dc', sans='Arial', serif='Georgia, "Times New Roman", serif';
function local(x,y,a,fn,scale=1) {
  g.save(); g.translate(x,y); g.rotate(a); g.scale(scale,scale); fn(); g.restore();
}
function paint(fill,edge,width=1) {
  if(fill){g.fillStyle=fill; g.fill();}
  if(edge){g.lineWidth=width;g.strokeStyle=edge;g.stroke();}
}
function rect(x,y,w,h,c,r=0,edge,lw) {
  g.beginPath(); g.roundRect(x,y,w,h,r);paint(c,edge,lw);
}
function poly(points,c,edge,lw) {
  g.beginPath(); for(let i=0;i<points.length;i+=2) g.lineTo(points[i],points[i+1]);
  if(c) g.closePath();paint(c,edge,lw);
}
function dot(x,y,r,c,edge,lw) {
  g.beginPath();g.arc(x,y,r,0,TAU);paint(c,edge,lw);
}
function oval(x,y,rx,ry,c,a=0) {
  g.beginPath();g.ellipse(x,y,rx,ry,a,0,TAU);paint(c);
}
function arc(r,a,b,c,w) {
  g.beginPath();g.arc(0,0,r,a*RAD-PI/2,b*RAD-PI/2);paint(null,c,w);
}
function sector(lo,hi,a,b,c,edge,lw) {
  const x=a*RAD-PI/2,y=b*RAD-PI/2;
  g.beginPath();g.arc(0,0,hi,x,y);g.arc(0,0,lo,y,x,true);g.closePath();paint(c,edge,lw);
}
function stops(gradient,colors) {
  colors.forEach((c,i)=>gradient.addColorStop(i/(colors.length-1),c)); return gradient;
}
function grad(x,y,u,v,...colors){return stops(g.createLinearGradient(x,y,u,v),colors);}
function vert(y,h,...c){return grad(0,y,0,y+h,...c);}
function glow(x,y,r,...c){dot(x,y,r,stops(g.createRadialGradient(x,y,0,x,y,r),c));}
function shade(blur,dy=0,color='#122d39aa',dx=0) {
  const k=g.getTransform();
  const s=Math.hypot(k.a,k.b);
  g.shadowColor=color;g.shadowBlur=blur*s;g.shadowOffsetY=dy*s;g.shadowOffsetX=dx*s;
}
function clean(){g.shadowColor='transparent';}
function label(str,x,y,size,color=ink,align='center',family=sans,weight=600,spacing=0) {
  g.font=weight+' '+size+'px '+family;
  g.textAlign=align;g.textBaseline='middle';g.fillStyle=color;
  g.letterSpacing=spacing+'px';g.fillText(str,x,y);g.letterSpacing='0px';
}
function diamond(x,y,w,h,c,e,lw){poly([x,y-h,x+w,y,x,y+h,x-w,y],c,e,lw);}
function star(x,y,r,c,points=4,inner=.29) {
  const p=[];
  for(let i=0;i<points*2;i++) {
    const a=i*PI/points, d=i%2?r*inner:r;
    p.push(x+d*Math.sin(a),y-d*Math.cos(a));
  }
  poly(p,c);
}
function plate(x,y,w,h,cut,fill,edge,lw=1) {
  poly([x+cut,y,x+w-cut,y,x+w,y+cut,x+w,y+h-cut,x+w-cut,y+h,x+cut,y+h,x,y+h-cut,x,y+cut],fill,edge,lw);
}
function metal(y,h){return vert(y,h,'#fff4b9','#edbd62','#9b561d','#ffe292','#a9581e');}
const layers = new Map();
function layer(key,x,y,w,h,draw) {
  let surface=layers.get(key);
  if(!surface){
    const prev=g;
    const ratio=Math.min(2,Math.max(1,canvas.height/900));
    surface=document.createElement('canvas');
    surface.width=Math.ceil(w*ratio);surface.height=Math.ceil(h*ratio);
    g=surface.getContext('2d');g.scale(surface.width/w,surface.height/h);g.translate(-x,-y);
    draw();g=prev;layers.set(key,surface);
  }
  g.drawImage(surface,x,y,w,h);
}


