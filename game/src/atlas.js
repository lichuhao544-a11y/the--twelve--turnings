'use strict';
const lands=['SUN COURTS','TIDAL ISLES','ICE GARDENS','VINE TEMPLES'];
const hues=['#b77421','#107e89','#5367a0','#388157'];
let previousMode='play';
function progress(i){
  if(fixed&&shot==='campaign')return i<68?[true,true,i%3!==0,i%4!==2]:[];
  return records[campaign[i]?.key]?.medals||[];
}
const available=i=>i===0||!!progress(i-1)[0]||!!progress(i)[0];
const chapterOf=i=>Math.floor(Math.max(0,Math.min(campaign.length-1,i))/TOWERS_PER_CHAPTER);
function navigate(name){
  if(name==='map'||name==='help'){
    previousMode=mode;mode=name;held=queued='';return true;
  }
  if(name==='back'){
    if(previousMode==='play'&&!active.kind&&!available(active.index))reset(campaign[0]);
    else mode=previousMode;
    return true;
  }
  if(name==='next'){
    if(active.kind==='endless')reset(challenge('endless',active.origin,active.round+1));
    else if(active.kind||active.index===campaign.length-1||!available(active.index+1)){previousMode='won';mode='map';}
    else reset(campaign[active.index+1]);
    return true;
  }
  if(name==='daily'||name==='endless'){
    const seed=name==='daily'?Number(new Date().toISOString().slice(0,10).replaceAll('-','')):Math.floor(Date.now()%1000000);
    reset(challenge(name,seed));return true;
  }
  if(name==='prevChapter'||name==='nextChapter'){
    const cur=chapterOf(selected);
    const next=(cur+(name==='nextChapter'?1:CHAPTER_COUNT-1))%CHAPTER_COUNT;
    selected=next*TOWERS_PER_CHAPTER;
    return true;
  }
  if(name.startsWith('chapter')){
    const ch=Number(name.slice(7));
    if(ch>=0&&ch<CHAPTER_COUNT)selected=ch*TOWERS_PER_CHAPTER;
    return true;
  }
  if(name.startsWith('pick')){
    const i=Number(name.slice(4));
    if(i>=0&&i<campaign.length){
      selected=i;
      if(available(i))reset(campaign[i]);
    }
    return true;
  }
  return false;
}
function menuKeys(code){
  if(mode==='map'){
    const delta={ArrowRight:1,ArrowLeft:-1,ArrowUp:-4,ArrowDown:4}[code];
    if(delta){selected=Math.max(0,Math.min(campaign.length-1,selected+delta));render();}
    if(code==='KeyQ'||code==='BracketLeft'||code==='PageUp')command('prevChapter');
    if(code==='KeyE'||code==='BracketRight'||code==='PageDown')command('nextChapter');
    if(code==='Enter')command('pick'+selected);
    if(code==='Escape'||code==='KeyT')command('back');
    if(code==='KeyD')command('daily');
    if(code==='KeyN')command('endless');
    return true;
  }
  if(mode==='help'){
    if(['Escape','KeyH','Enter'].includes(code))command('back');
    return true;
  }
  if(code==='KeyT'){command('map');return true;}
  if(mode==='won'){
    if(code==='Enter')command('next');
    if(code==='KeyR')command('restart');
    if(code==='Escape')command('map');
    return true;
  }
  if(code==='KeyH'&&mode==='play'){command('help');return true;}
  return false;
}
function vista(){
  buttons.length=0;
  layer('sky',-500,-300,2600,1500,sky);
  layer('clouds',-350,-170,2300,1300,cloudBank);
  filigree();
}
function miniature(x,y,i){
  const c=available(i)?hues[campaign[i].biome]:'#8d9691';
  local(x,y,0,()=>{
    oval(0,24,68,15,'#35484436');
    for(let j=0;j<3;j++){
      const w=67-j*15,h=w*.4,y=5-j*19;
      poly([-w,y,0,y+h,w,y,w,y+10,0,y+h+10,-w,y+10],c,'#654730',1.2);
      diamond(0,y,w,h,'#f6dfaa','#98672c',1.4);
      diamond(0,y,w-6,h-3,'#fff4d3',c,3);
      for(let d of [-1,1]){
        rect(d*w*.55-3,y-10,6,13,brass(d*w*.55-3,6));
        dot(d*w*.55,y-11,4,c);
      }
    }
    if(available(i)){
      column(0,-61,18,28);
      dot(0,-62,12,c,'#ac762c',1.7);star(0,-65,9,cream);
    }else{
      dot(0,-42,9,null,ink,4);rect(-13,-43,26,18,ink,3);dot(0,-36,2,cream);
    }
  },.91);
}
function campaignScreen(){
  vista();
  wordmark(231,100,.91);
  label('Tower Atlas',800,72,50,ink,'center',serif);
  label(CHAPTER_COUNT+' CHAPTERS  ·  '+TOTAL_TOWERS+' TOWERS  ·  '+TOTAL_FLOORS+' FLOORS   /   ARROWS + ENTER',800,124,13.5,teal,'center',sans,700,1.4);
  const medals=campaign.reduce((s,l,i)=>s+progress(i).filter(Boolean).length,0);
  const cleared=campaign.reduce((s,l,i)=>s+(progress(i)[0]?1:0),0);
  paper(1165,28,368,114);
  icon('relic',1209,75,gold,1.45);
  label(medals+' / '+TOTAL_MEDALS+'  MEDALS',1365,71,22,ink,'center',serif);
  label(cleared+' / '+TOTAL_TOWERS+' TOWERS  ·  '+TOTAL_RELICS+' RELICS',1365,110,12.5,teal,'center',sans,700,.7);

  paper(72,162,1456,584);
  const chIndex=chapterOf(selected);
  const chInfo=CHAPTERS[chIndex];
  const chStart=chIndex*TOWERS_PER_CHAPTER;

  // 12 chapter tabs across the top of the Atlas panel
  for(let ch=0;ch<CHAPTER_COUNT;ch++){
    const info=CHAPTERS[ch],start=ch*TOWERS_PER_CHAPTER,c=hues[info.biome];
    const x=100+ch*117,y=186,w=110,h=58,cx=x+w/2,cy=y+h/2;
    let done=0;
    for(let k=0;k<TOWERS_PER_CHAPTER;k++)if(progress(start+k)[0])done++;
    const unlocked=available(start);
    const activeTab=ch===chIndex;
    const hoverTab=!fixed&&Math.abs(pointer.x-cx)<w/2&&Math.abs(pointer.y-cy)<h/2;
    const fill=activeTab?c:hoverTab?'#fee6af':unlocked?'#fff7df':'#efe5cb';
    const edge=activeTab?'#754720':hoverTab?'#bd842e':unlocked?c:'#b9ab8d';
    plate(x,y,w,h,8,fill,edge,activeTab?2.2:1.4);
    if(!activeTab)rect(x+8,y+3,w-16,4,unlocked?c:'#b4aa93',2);
    label(info.roman,cx,y+23,18,activeTab?cream:unlocked?ink:'#7b817b','center',serif,700);
    label(done+'/'+TOWERS_PER_CHAPTER,cx,y+44,12,activeTab?'#fff3c7':unlocked?c:'#8a8c84','center',sans,700,.5);
    buttons.push({x:cx,y:cy,w,h,action:'chapter'+ch});
  }
  rule(800,257,1380);

  // Active chapter bar + previous/next chapter controls
  control(184,296,162,38,'prevChapter','◀  PREV [Q]','',false);
  control(1416,296,162,38,'nextChapter','NEXT [E]  ▶','',false);
  let chMedals=0;
  for(let k=0;k<TOWERS_PER_CHAPTER;k++)chMedals+=progress(chStart+k).filter(Boolean).length;
  const chColor=hues[chInfo.biome];
  label('CHAPTER '+chInfo.roman+' / XII  —  '+chInfo.title.toUpperCase(),800,287,23,ink,'center',serif,700,.6);
  label(lands[chInfo.biome]+'   ·   TOWERS '+String(chStart+1).padStart(2,'0')+'–'+String(chStart+TOWERS_PER_CHAPTER).padStart(2,'0')+' OF '+TOTAL_TOWERS+'   ·   '+chInfo.grid+'×'+chInfo.grid+' GRID   ·   '+chMedals+' / '+(TOWERS_PER_CHAPTER*MEDALS_PER_TOWER)+' MEDALS',800,316,13,chColor,'center',sans,700,1);

  // 8 towers of the active chapter (4 columns x 2 rows)
  for(let slot=0;slot<TOWERS_PER_CHAPTER;slot++){
    const i=chStart+slot;
    const x=278+slot%4*347,y=440+Math.floor(slot/4)*184;
    const l=campaign[i],pr=progress(i),c=hues[l.biome];
    const lit=selected===i||(!fixed&&Math.abs(pointer.x-x)<155&&Math.abs(pointer.y-y)<80);
    if(lit)plate(x-163,y-83,326,162,16,'#fee6af','#bd842e',2);
    else if(slot<4)rect(x-141,y+90,282,1,'#d6b674');
    miniature(x-91,y+18,i);
    const num=String(i+1).padStart(2,'0');
    label(num+' / '+TOTAL_TOWERS+'   '+lands[l.biome],x+57,y-50,12,c,'center',sans,700,.7);
    label(l.name,x+57,y-17,l.name.length>15?19:22,available(i)?ink:'#727972','center',serif);
    const earned=pr.filter(Boolean).length;
    for(let j=0;j<3;j++)star(x+3+j*26,y+19,11.5,j<Math.min(3,earned)?'#e99925':'#d8c9ac',5,.51);
    label(earned+' / 4',x+118,y+21,15.5,ink);
    const tag='PAR '+l.par.turns+'T  ·  '+(l.engines.length?l.engines.length+' ENG':'CORE')+(l.loop?' · RELAY':'');
    label(tag,x+57,y+53,11.5,available(i)?teal:'#7f857e','center',sans,700,.6);
    buttons.push({x,y,w:326,h:162,action:'pick'+i});
  }
  control(418,816,282,68,'daily','DAILY','D');
  control(800,816,282,68,'endless','ENDLESS','N');
  control(1182,816,282,68,'back','BACK','ESC',false);
}
function guide(){
  buttons.length=0;
  rect(-500,-500,2600,1900,'#15374899');
  paper(312,44,976,812);
  label('The turner’s guide',800,103,40,ink,'center',serif);
  const lines=[
    'A / W / S / D walk diagonally. Click stones or the map. Space rotates your floor.',
    'Match the red stair angle to light its bridge. Upper landings meet the bridge at 0°.',
    'Upward controls by floor are W, A, W. Descend with S, D, S. Relics open at 270°.',
    'Black stone stays fixed. Brass turns with you. The bell follows your occupied floor.',
    'Before the first crank it swings I between 0° and 270°. After that it turns clockwise.',
    'Relay towers require II’s switch, a return to I, then a full turn cycle to restore the bridge.',
    'T opens the 96-tower atlas (Q / E switch chapters). C marks tiles from tower 2; Shift anchors from 3.'
  ];
  lines.forEach((s,i)=>label(s,800,161+i*32,16.5,ink,'center',sans,500));
  rule(800,384,846);
  label('ROUTE ENGINES   /   ACTIVE IN TEAL',800,413,16,gold,'center',sans,700,1.6);
  Object.entries(engineBook).forEach(([kind,[name,text,c,s]],i)=>{
    const y=456+i*40;
    badge(404,y,s,c);label(name,435,y,18,active.engines.includes(kind)?teal:'#807765','left');
    label(text,591,y,17,ink,'left',sans,500);
  });
  control(800,803,226,54,'back','BACK','ESC');
}
function reportScreen(){
  vista();
  const par=run.par,m=run.m;
  label('Shrine reached',800,76,54,ink,'center',serif);
  const sub=active.kind
    ? active.name.toUpperCase()+'    /    ROUTE REPORT'
    : 'CH '+active.chapterRoman+' · TOWER '+String(active.index+1).padStart(2,'0')+' / '+TOTAL_TOWERS+'   ·   '+active.name.toUpperCase()+'   /   ROUTE REPORT';
  label(sub,800,133,16,teal,'center',sans,700,1.8);
  paper(79,181,425,551);
  label('Run ledger',291,238,31,ink,'center',serif);
  stats(run,289,307);
  rule(290,502,346);
  const delta=(a,b,s='')=>(a>b?'+':'')+(a-b)+s;
  for(const [i,[s,a,b,u]] of [['Time',Math.floor(run.time),par.time,'s'],['Steps',run.steps,par.steps,''],['Turns',run.turns,par.turns,'']].entries()){
    label(s+' par  '+b+u,130,546+i*49,18,ink,'left');
    label(delta(a,b,u),448,546+i*49,22,a>b?coral:teal,'right');
  }
  label(run.storageError?'Storage unavailable':fixed?'ROUTE COMPLETE':previewShot?'PREVIEW ONLY':'Best time   '+stamp(records[active.key]?.time??run.time),290,690,17,gold);
  paper(534,181,982,551);
  label('Return paths',1025,236,31,ink,'center',serif);
  label('Unvisited in ivory    •    First visit in teal    •    Revisited in coral',1025,280,17,ink,'center',sans,500);
  for(let f=0;f<4;f++){
    const x=678+f*231,y=328,w=177/N;
    label('FLOOR  '+romans[f],x,309,14,gold);
    rect(x-94,y-5,187,187,ink,6);
    for(let i=0;i<SIZE;i++){
      const id=f*SIZE+i,[a,b]=m.world(id),n=run.visits.get(id)||0;
      const u=x-88+a*w,v=y+b*w;
      rect(u,v,w-1.7,w-1.7,n>2?'#ba3c2c':n===2?'#fb8153':n?'#30b6a7':'#f5e6c2',2);
      if(n>1)label(n,u+w/2,v+w/2,14,cream);
    }
    label(run.splits[f].toFixed(1)+'s',x,544,26,ink,'center',serif);
    rect(x-88,572,176,8,'#e2d4ad',4);rect(x-88,572,176*run.splits[f]/Math.max(...run.splits),8,teal,4);
    const y0=650,c=run.medals[f]?'#da9124':'#9a927e';
    dot(x-62,y0,22,c,'#76551e',1.5);star(x-62,y0,15,cream,6,.55);
    label(['Clear','Time par','Step par','All relics'][f],x+26,y0,18,ink);
  }
  control(441,813,260,66,'map','ATLAS','T',false);
  control(800,813,260,66,'restart','REPLAY','R',false);
  control(1159,813,260,66,'next',active.kind==='daily'||(active.index===campaign.length-1&&!active.kind)?'ATLAS':'NEXT','ENTER');
}
