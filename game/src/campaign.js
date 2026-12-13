'use strict';
const campaign=[
  ['Sun Court',176,6,12,'111',''],
  ['Meridian Steps',328,6,11,'121','brittle'],
  ['Amber Orrery',514,6,10,'211','guard brittle'],
  ['Tidal Arcade',948,6,10,'112','tide guard'],
  ['Pearl Reach',1201,6,9,'221','tide mirror dark'],
  ['Echo Harbour',2055,6,9,'122','mirror tide brittle',true],
  ['Frostglass',3376,7,10,'121','ice wind'],
  ['North Spire',3742,7,9,'212','wind ice dark guard'],
  ['Crystal Choir',4567,7,8,'222','dark ice mirror iris',true],
  ['Laurel Rise',5037,7,8,'212','iris guard tide wind'],
  ['Hanging Vale',6089,7,7,'221','tide guard mirror iris brittle',true],
  ['Verdant Crown',7340,7,6,'222','guard tide ice wind dark brittle iris mirror',true]
].map(([name,seed,n,period,code,list,loop=false],i)=>({
  name,seed,n,period,locks:[...code].map(Number),engines:list?list.split(' '):[],
  loop,biome:Math.floor(i/3),index:i,key:'court-'+i
}));
function challenge(kind,seed,round=1){
  const base=campaign[(seed+round*7)%12];
  return {...base,key:kind+'-'+seed+'-'+round,kind,round,
    seed:(seed+round*271)>>>0,origin:seed,
    name:kind==='daily'?'Daily Orbit':'Orbit '+round};
}
if(typeof module!=='undefined')module.exports=campaign;
