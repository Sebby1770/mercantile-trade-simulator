import {TOWNS} from './towns.js';
export const ranks=['Apprentice','Outrider','Factor','Guildmaster'];
export const milestones=[0,1,4,9];
export const coats={
  chestnut:{name:'Bramble',detail:'Chestnut · reliable on any road',rank:0,speed:1,drain:12},
  dapple:{name:'Thistle',detail:'Silver dapple · 40% less gallop fatigue',rank:1,speed:1,drain:7.2},
  midnight:{name:'Eclipse',detail:'Midnight · 15% faster on the road',rank:2,speed:1.15,drain:12},
  celestial:{name:'Aster',detail:'Stormborn · 15% faster with half the fatigue',rank:3,speed:1.15,drain:6,boss:'storm'}
};
export function saddleRequirement(rank,id,defeated=[]){
  if(typeof id!=='string'||!Object.hasOwn(coats,id))return 'Unknown mount';
  const coat=coats[id],needs=[];
  if(rank<coat.rank)needs.push(milestones[coat.rank]===1?'1 delivery':milestones[coat.rank]+' deliveries');
  if(coat.boss&&!defeated.includes(coat.boss))needs.push(needs.length?'defeat Vaelith':'Defeat Vaelith');
  return needs.join(' + ');
}
export const town=id=>TOWNS.find(t=>t.id===id);
export const localMarket=p=>TOWNS.find(t=>Math.hypot(t.x-p.x,t.z-p.z)<32);
export const exportsByTown={
  eldermere:['timber','cloth'],mossbrook:['wool','grain'],
  ironhold:['iron','mushrooms'],frostwatch:['herbs','mushrooms']
};
const matches=[
  ['eldermere','mossbrook','The Mill Road',[[-24,-5],[-45,-34],[-100,-52]]],
  ['eldermere','ironhold','The Wren Crossing',[[24,-5],[43,-55],[69,-55],[108,-78]]],
  ['eldermere','frostwatch','The White Road',[[-24,-5],[-45,-34],[-100,-52],[-100,-108],[-96,-140],[-39,-198]]],
  ['mossbrook','ironhold','The Three Markets',[[-100,-52],[-45,-34],[-24,-5],[24,-5],[43,-55],[69,-55],[108,-78]]],
  ['mossbrook','frostwatch','The High Pastures',[[-100,-108],[-96,-140],[-39,-198]]],
  ['ironhold','frostwatch','The Ice Bridge',[[108,-145],[96,-172],[70,-185],[42,-185],[18,-196]]]
];
export const routes=matches.flatMap(([a,b,title,posts])=>[[a,b,posts],[b,a,[...posts].reverse()]].map(([from,to,points])=>{
  const gates=points.map(([x,z])=>({x,z}));
  const path=[town(from),...gates,town(to)];
  const length=Math.round(path.slice(1).reduce((n,p,i)=>n+Math.hypot(p.x-path[i].x,p.z-path[i].z),0));
  return {id:from+'-'+to,title,from,to,gates,path,length,limit:Math.round(length/6+22)};
}));
export const routeById=id=>routes.find(r=>r.id===id);
export const freshGuild=()=>({completed:0,fast:0,earned:0,rank:0,coat:'chestnut',done:[],posts:[],run:null});
export const rankFor=n=>milestones.filter(m=>n>=m).length-1;
const int=(n,min,max)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
const distinct=(a,check)=>Array.isArray(a)&&a.every(check)&&new Set(a).size===a.length;
export const departures=from=>routes.filter(r=>r.from===from).sort((a,b)=>a.length-b.length);
// Compute exactly the same terms for today's offers and for a saved bill
// of lading, even if later trades or a new dawn changed the market.
export function terms(r,day,rank,posts,stock,quote){
  const i=departures(r.from).indexOf(r);
  const good=exportsByTown[r.from][(day+i-1)%2],qty=i+2+rank;
  const view={day,stock,guild:{posts}};
  const cost=qty*quote(view,r.from,good,'buy');
  const margin=qty*quote(view,r.to,good,'sell')-cost;
  const gain=Math.max(15,Math.round(r.length*.21)+margin)+rank*8+15*posts.filter(p=>p===r.from||p===r.to).length;
  return {good,qty,cost,gain,bonus:Math.ceil(gain*.45)};
}
export function validGuild(g,day,quote,defeated=[]){
  if(!g||!int(g.completed,0,1e8)||!int(g.fast,0,g.completed)||!int(g.earned,0,1e10)||
    g.rank!==rankFor(g.completed)||saddleRequirement(g.rank,g.coat,defeated)||
    !distinct(g.posts,id=>!!town(id))||!distinct(g.done,id=>!!routeById(id)))return false;
  if((!g.rank&&g.posts.length)||g.done.length>g.completed)return false;
  if(g.run===null)return true;
  const j=g.run,r=routeById(j?.id);
  if(!r||g.done.includes(r.id)||!exportsByTown[r.from].includes(j.good)||
     !int(j.gate,0,r.gates.length)||!Number.isFinite(j.seconds)||j.seconds<0||j.seconds>r.limit||
     !int(j.day,1,day)||(j.day!==day&&j.seconds!==r.limit)||!int(j.origin,j.qty,1e9)||
     !int(j.destination,0,1e9)||!int(j.postCount,0,g.posts.length))return false;
  const stock={[r.from]:{[j.good]:j.origin},[r.to]:{[j.good]:j.destination}};
  const locked=terms(r,j.day,g.rank,g.posts.slice(0,j.postCount),stock,quote);
  return Object.entries(locked).every(([key,val])=>j[key]===val);
}
