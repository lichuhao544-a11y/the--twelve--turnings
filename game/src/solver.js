'use strict';
// Lexicographic Dijkstra: every state holds a stone, four quarter angles,
// relay phase and (optionally) the three relic bits. One turn outweighs
// every simple walking route. The patrol is conservatively closed.
function solveTower(m,{turns=true,collect=false}={}){
  const angle=m.angle.slice(),phase=m.switches.phase;
  const queue=[],best=new Map(),prev=new Map();
  const encode=(id,mask)=>((((m.angle.reduce((n,q)=>n*4+q,0)*3+m.switches.phase)*8+mask)*256)+id);
  function restore(key){
    let n=Math.floor(key/256);
    const mask=n%8;n=Math.floor(n/8);
    m.switches.phase=n%3;n=Math.floor(n/3);
    for(let j=3;j>=0;j--){m.angle[j]=n%4;n>>=2;}
    return mask;
  }
  function add(key,cost,parent,action){
    if((best.get(key)??Infinity)<=cost)return;
    best.set(key,cost);prev.set(key,[parent,action]);
    let i=queue.length;
    while(i&&queue[(i-1)>>1][0]>cost){queue[i]=queue[(i-1)>>1];i=(i-1)>>1;}
    queue[i]=[cost,key];
  }
  function pop(){
    const head=queue[0],end=queue.pop();
    if(queue.length){
      let i=0;
      while(i*2+1<queue.length){
        let j=i*2+1;
        if(queue[j+1]?.[0]<queue[j][0])j++;
        if(queue[j][0]>=end[0])break;
        queue[i]=queue[j];i=j;
      }
      queue[i]=end;
    }
    return head;
  }
  const weight=100000;
  add(encode(m.start,0),0,null,null);
  try{
    while(queue.length){
      const [cost,key]=pop();
      if(cost!==best.get(key))continue;
      const mask=restore(key),id=key%256;
      if(id===m.goal){
        if(collect&&mask!==7)continue;
        const actions=[];
        for(let n=key;prev.get(n)[0]!==null;n=prev.get(n)[0])actions.push(prev.get(n)[1]);
        return {turns:Math.floor(cost/weight),steps:cost%weight,actions:actions.reverse(),states:best.size};
      }
      for(const hop of m.neighbors(id)){
        const next=m.forced(id,hop)??hop;
        const p=m.switches.phase;m.enter(next);
        const r=m.relics.indexOf(next);
        add(encode(next,collect&&r>=0?mask|(1<<r):mask),cost+(hop===next?1:2),key,hop);
        m.switches.phase=p;
      }
      if(turns){
        m.turn(Math.floor(id/(m.spec.n**2)));
        add(encode(id,mask),cost+weight,key,-1);
      }
    }
    return null;
  }finally{Object.assign(m.angle,angle);m.switches.phase=phase;}
}
if(typeof module!=='undefined')module.exports=solveTower;
