import {ports,port,navigable,flotsam,landPort,alongside,distance,heading,objective,throne,compassParts} from './coast.js';
import {localMarket} from './ledger.js';
import {grantXP} from './rpg.js';

export const upgrades=[
  {name:'Kestrel',detail:'A cedar hull and a single lateen sail.',load:2},
  {name:'Sunrunner',detail:'Longer spars, gold trim and four spaces in the hold.',load:4,cost:100,trips:2},
  {name:'Dawnstar',detail:'A gilded flagship. Six spaces, the fastest sail and a pearl crest.',load:6,cost:250,trips:5}
];
export const fish=[
  {name:'Sun bream',color:'#ffd374',price:14},
  {name:'Ribbonfin',color:'#ff967d',price:22},
  {name:'Jade koi',color:'#6befc5',price:28},
  {name:'Moon ray',color:'#b29bff',price:35}
];
export function freshCoast(){
  return {sailing:false,relics:[],compass:false,berth:'pearl',target:'gull',tier:0,cargo:null,trips:0,earned:0,visits:[],sold:[],salvage:[],fished:[],species:[]};
}
export function newTide(c){c.sold=[];c.salvage=[];c.fished=[];}
const unique=(a,ok)=>Array.isArray(a)&&new Set(a).size===a.length&&a.every(ok);
const integer=(n,max)=>Number.isSafeInteger(n)&&n>=0&&n<=max;
const route=(a,b)=>a.id+'-'+b.id;
const allRoutes=ports.flatMap(a=>ports.filter(b=>a!==b).map(b=>route(a,b)));
export function validCoast(s){
  const c=s.coast;
  if(!c||typeof c.sailing!=='boolean'||!port(c.target)||!port(c.berth)||
    !integer(c.tier,2)||!integer(c.trips,1e8)||!integer(c.earned,1e10)||
    !unique(c.visits,port)||!unique(c.sold,id=>allRoutes.includes(id))||
    !unique(c.salvage,i=>integer(i,flotsam.length-1))||!unique(c.fished,port)||!unique(c.species,port)||
    !c.fished.every(id=>c.species.includes(id))||c.trips>s.trades||c.trips<c.sold.length||c.trips<(upgrades[c.tier].trips||0))return false;
  if(!c.sold.every(route=>route.split('-').every(id=>c.visits.includes(id))))return false;
  if(!unique(c.relics,id=>id==='gull'||id==='wind')||typeof c.compass!=='boolean'||(c.compass&&compassParts(s)!==3))return false;
  if(c.sailing&&(!c.visits.includes(c.berth)||!navigable(s.position.x,s.position.z)||s.mounted||s.guild.run))return false;
  if(!c.cargo)return c.cargo===null;
  const {from,to,day,tier}=c.cargo;
  return !s.guild.run&&c.visits.includes(from)&&!!port(from)&&!!port(to)&&from!==to&&integer(tier,c.tier)&&day>=1&&integer(day,s.day)&&!c.sold.includes(from+'-'+to);
}
// Each market bids once per destination a day. Only the agreed day, route
// and cargo capacity need saving. Recompute prices instead of trusting a UI amount.
export function offer(a,b,day,tier){
  const count=upgrades[tier].load;
  const cost=count*a.price;
  const premium=(day+ports.indexOf(a)*2+ports.indexOf(b))%4===0;
  const gain=Math.round(distance(a,b.berth)*.22)+count*(premium?16:10);
  return {count,cost,gain,premium,payment:cost+gain,key:route(a,b)};
}
export const contract=c=>c.cargo?offer(port(c.cargo.from),port(c.cargo.to),c.cargo.day,c.cargo.tier):null;
export const blockedPassage=s=>s.guild.run?'Finish your caravan job first':s.coast.cargo&&!localMarket(s.position)?'Deliver your sea cargo first':null;
export function canUpgrade(c){
  const next=upgrades[c.tier+1];
  return !!next&&c.trips>=next.trips;
}
const no=message=>({ok:false,message});
const ok=(message,travel=false)=>({ok:true,message,travel});
const arrive=(s,t)=>{
  const c=s.coast;
  c.sailing=false;c.berth=t.id;
  if(!c.visits.includes(t.id))c.visits.push(t.id);
  Object.assign(s.position,{x:t.dock[0],z:t.dock[1],yaw:t.yaw+Math.PI,pitch:0});
};
export function salvage(s){
  const c=s.coast;
  if(!c.sailing)return;
  const i=flotsam.findIndex((xy,n)=>!c.salvage.includes(n)&&distance(s.position,xy)<3.8);
  if(i<0)return;
  c.salvage.push(i);
  const prize=(c.salvage.length===flotsam.length?60:12)+(c.compass?6:0);
  s.coins+=prize;grantXP(s.hero,15);
  return 'Salvage '+c.salvage.length+' / '+flotsam.length+' · +'+prize+' coin · +15 XP';
}
export function voyage(s,op,id){
  const c=s.coast,p=s.position,t=c.sailing?null:landPort(p),dest=port(id);
  if(op==='passage'){
    const problem=blockedPassage(s);
    if(problem)return no(problem);
    if(c.sailing||(!localMarket(p)&&t!==ports[0]))return no('Take passage from a market town or Pearlwatch.');
    if(t===ports[0]){
      Object.assign(p,{x:0,z:28,yaw:0,pitch:0});
      return ok('Welcome back to Eldermere.',true);
    }
    arrive(s,ports[0]);
    Object.assign(p,{x:-145,z:-162,yaw:.043,pitch:.144});
    return ok('Pearlwatch · follow the quay to the west, or open Coast to sail.',true);
  }
  if(op==='target'&&dest&&c.sailing){
    c.target=id;
    return ok('Course set for '+dest.name+'.');
  }
  if(op==='dock'&&c.sailing){
    const at=alongside(p);
    if(!at)return no('Sail closer to a gold mooring ring.');
    arrive(s,at);
    return ok('Moored at '+at.name+'.',true);
  }
  if(!t)return no('Visit the port or dock at an island first.');
  if(op==='relic'){
    const piece=objective(s);
    if(!piece||piece.id!==id||Math.hypot(p.x-piece.x,p.z-piece.z)>3.25)return no('Move closer to the relic.');
    if(piece===throne){
      c.compass=true;
      grantXP(s.hero,250);s.coins+=200;
      return ok('Pearl Compass restored · +200 coin · +250 XP · 12% faster sailing');
    }
    c.relics.push(id);grantXP(s.hero,45);
    return ok(piece.name+' found · '+compassParts(s)+' / 3 · +45 XP');
  }
  if(op==='sail'||op==='load'){
    if(s.guild.run)return no('Your freight must travel by road.');
    if(!dest||dest===t)return no('Choose a different destination.');
    if(op==='load'){
      if(c.cargo)return no('Deliver the shipment in your hold first.');
      const bid=offer(t,dest,s.day,c.tier);
      if(c.sold.includes(bid.key))return no('That order has been filled today.');
      if(s.coins<bid.cost)return no('You need '+bid.cost+' coin to buy this cargo.');
      s.coins-=bid.cost;
      c.cargo={from:t.id,to:id,tier:c.tier,day:s.day};
    }
    if(!c.visits.includes(t.id))c.visits.push(t.id);
    Object.assign(p,{x:t.berth[0],z:t.berth[1],pitch:0});
    p.yaw=heading(p,dest.berth);
    c.target=dest.id;c.berth=t.id;c.sailing=true;s.mounted=false;
    return ok('Bound for '+dest.name+' · sail into the gold ring and dock.',true);
  }
  if(op==='sell'&&c.cargo?.to===t.id){
    const {payment,gain,key}=contract(c);
    s.coins+=payment;s.profit+=gain;s.trades++;
    if(!c.visits.includes(t.id))c.visits.push(t.id);
    c.trips++;c.earned+=gain;c.sold.push(key);c.cargo=null;
    grantXP(s.hero,55);
    return ok(t.name+' · +'+gain+' profit · +55 XP');
  }
  if(op==='upgrade'&&t===ports[0]&&canUpgrade(c)){
    const next=upgrades[c.tier+1];
    if(s.coins<next.cost)return no('You need '+next.cost+' coin.');
    s.coins-=next.cost;c.tier++;
    return ok(next.name+' is ready for sea.');
  }
  if(op==='fish'){
    if(c.fished.includes(t.id))return no('This fishing ground will recover tomorrow.');
    const catchOfDay=fish[ports.indexOf(t)];
    const first=!c.species.includes(t.id);
    if(first)c.species.push(t.id);
    c.fished.push(t.id);
    const value=catchOfDay.price+(first&&c.species.length===fish.length?100:0);
    s.coins+=value;grantXP(s.hero,20);
    return ok(catchOfDay.name+' landed · +'+value+' coin · +20 XP');
  }
  return no('This order is not available here.');
}
