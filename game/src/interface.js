'use strict';
function chart(run){
  const m=run.m,f=FLOOR(run.id);
  const R=105;
  rect(-R-6,-R-6,222,222,'#ae7025',7,'#fff9c5',2);
  rect(-R-3,-R-3,216,216,'#103743',5);
  const seen=[...run.visited].filter(id=>FLOOR(id)===f).length;
  const angle=visualAngle(f)-m.angle[f]*PI/2;
  const fit=1/(Math.abs(Math.cos(angle))+Math.abs(Math.sin(angle)));
  local(0,0,angle,()=>{
    g.save();g.scale(6/N,6/N);
    for(let a=0;a<N;a++)for(let b=0;b<N;b++){
      const id=m.on(f,a,b),x=a*35-N*17.5,y=b*35-N*17.5;
      rect(x+.7,y+.7,33.6,33.6,run.visited.has(id)?'#47c9b5':'#285461',1.3);
      for(const [key,dx,dy] of [['s',0,35],['d',35,0]]){
        if(m.move(id,key)===-1)poly([x+dx,y+dy,x+35,y+35],null,'#cba96b',2.5);
      }
      const u=x+17.5,v=y+17.5;
      if(id===m.goal)star(u,v,16,'#ffde66',8,.5);
      if(f<3&&id===m.stair(f)[0]){
        dot(u,v,14,m.aligned(f)?'#008f82':'#bc4229');
        poly([u-8,v+4,u,v-5,u+8,v+4],null,'#ffec9d',4);
        star(u,v-9,5,'#ffda51');
      }
      if(f>0&&id===m.stair(f-1)[1]){dot(u,v,14,m.aligned(f-1)?teal:coral);poly([u-7,v-3,u,v+4,u+7,v-3],null,cream,3);}
      if(id===m.switches.id)star(u,v,12,cream);
      if(run.chalk.has(id))label('×',u,v,22,cream);
      if(m.relics.includes(id)&&!run.found.has(id))diamond(u,v,7,10,'#ffac33','#fff6bc',1.5);
      if(id===run.id)dot(u+(m.stair(Math.min(f,2)).includes(id)?9:0),v,8,'#f35230','#fffee5',3);
    }
    g.restore();
  },fit);
  label(Math.round(seen/SIZE*100)+'%  EXPLORED',0,138,15,teal,'center',sans,700,1.2);
}
function interfacePanel(){
  buttons.length=0;
  const f=FLOOR(run.id),x=175,z=1425;
  wordmark(x,139,.99);
  paper(27,237,296,337);
  const badgeTag=active.kind
    ? (active.kind==='daily'?'DAILY CHALLENGE':'ENDLESS ORBIT')
    : ('CH '+active.chapterRoman+'  ·  TOWER '+String(active.index+1).padStart(2,'0')+' / '+TOTAL_TOWERS);
  label(badgeTag,x,262,11.5,teal,'center',sans,700,1.1);
  label(active.name.toUpperCase(),x,286,active.name.length>15?14.5:16,gold,'center',sans,700,1.1);
  label('Floor  '+romans[f]+'   ·   '+run.m.angle[f]*90+'°',x,321,28,ink,'center',serif);
  rule(x,346,226);stats(run,x,383);
  control(x,644,290,78,'turn',c=>{
    icon('turn',-107,0,c,1.2);
    label('CRANK',-28,0,21,c,'center',sans,700,1.2);
    keycap(84,0,'SPACE',72,true);
  });
  paper(27,716,296,135);
  const m=run.m;
  const task=f===3?'Reach the shrine':m.aligned(f)?'Climb to '+romans[f+1]:
    active.loop&&f===1&&m.switches.phase!==2?(m.switches.phase?'Back to I • crank':'Find the relay'):
    'Align '+romans[f]+' at '+active.locks[f]*90+'°';
  label(task,x,749,21,ink,'center',serif);
  label(active.kind?'Seed '+active.origin:'Turn par '+run.par.turns+'   •   Step par '+run.par.steps,x,778,16,teal);
  control(111,818,117,39,'map','ATLAS','',false);
  control(240,818,117,39,'help','GUIDE','',false);
  for(const [i,name] of ['sound','restart','pause'].entries()){
    control(z+(i-1)*86,62,57,53,name,c=>icon(i===1?'turn':name,0,0,c),'',false);
  }
  paper(1277,123,296,364);
  label('FLOOR  '+romans[f]+'   /   MAP',z,161,16,gold,'center',sans,700,2);
  local(z,316,0,()=>chart(run));
  paper(1277,514,296,169);
  const c=run.left>2?teal:coral;
  icon('bell',z-112,562,c);
  label('NEXT BELL',z-89,563,16,ink,'left',sans,700,1);
  label(run.left.toFixed(1)+'s',z+118,562,26,c,'right',sans);
  for(let i=0;i<20;i++)rect(z-121+i*12.2,593,9,15,i<Math.ceil(run.left*20/PERIOD)?c:'#dcc697',2);
  label('Floor '+romans[run.next]+(run.direction<0?'  ↶  Counterclockwise':'  ↷  Clockwise'),z,641,17,ink,'center',serif,500);
  paper(1277,716,296,135);
  local(z-62,785,0,()=>{
    for(const [k,dx,dy] of [['W',1,-1],['A',-1,-1],['S',-1,1],['D',1,1]]){
      poly([0,0,dx*21,dy*13],null,gold,1.8);
      keycap(dx*33,dy*22,k,28);
    }
    diamond(0,0,6,7,teal);
  });
  label('Move',z+13,765,19,ink,'left',serif);
  label('Esc   Pause',z+13,802,16,teal,'left',sans,500);
  if(active.index>=1||active.kind)control(1357,876,130,38,'chalk','CHALK','',false);
  if(active.index>=2||active.kind)control(1497,876,133,38,'anchor',run.anchorUsed?'USED':run.anchor!==null?'HELD':'ANCHOR','',false);
  if(!run.started&&!run.message){
    plate(382,32,517,44,10,ink,'#f4ba57',2);
    label('The stair is misaligned — crank the floor',640,55,19,cream);
  }
  if(run.message){
    plate(537,828,526,42,12,ink,'#f4ba57',2);
    label(run.message,800,850,17,cream);
  }
  if(mode==='play'||mode==='help')return;
  buttons.length=0;
  const win=mode==='won';
  rect(-500,-500,2600,1900,'#07344995');
  paper(558,139,484,622);
  emblem(800,204,1.25);
  label(win?'Shrine reached':'Paused',800,273,43,ink,'center',serif);
  rule(800,322,340);stats(run,800,373);
  control(800,625,310,64,win?'restart':'pause',win?'PLAY AGAIN':'RESUME',win?'ENTER':'ESC');
  if(!win)control(800,703,310,51,'restart','RESTART','R',false);
  else label('THE TWELVE TURNINGS',800,707,14,gold,'center',sans,700,1.9);
}
