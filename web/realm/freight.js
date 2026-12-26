// Road seals are ordered. The same itinerary drives the ledger, compass,
// map, 3D beacons, and server-independent delivery checks.
import {quote,log,checkGoal} from './economy.js';
import {grantXP} from './rpg.js';

import {town,departures,routeById,localMarket,terms,coats,rankFor,ranks,saddleRequirement} from './ledger.js';
export * from './ledger.js';

export function listings(s,from){
  return departures(from).map(r=>{
    const g=s.guild;
    const {good,qty,cost,gain,bonus}=terms(r,s.day,g.rank,g.posts,s.stock,quote);
    const reason=g.done.includes(r.id)?'Sent today':s.stock[from][good]<qty?'Sold out':s.coins<cost?'Need '+(cost-s.coins)+' more coin':'';
    return {r,good,qty,cost,gain,bonus,reason};
  });
}
export function activeLeg(s){
  const job=s.guild?.run;
  if(!job)return null;
  const r=routeById(job.id),dest=town(r.to),target=r.gates[job.gate]||dest;
  return {job,r,dest,target,ready:target===dest&&localMarket(s.position)===dest};
}
export function passGate(s,dt){
  const leg=activeLeg(s);
  if(!leg||!Number.isFinite(dt)||dt<0)return false;
  const {job,target,dest}=leg;
  if(leg.ready)return false;
  job.seconds=Math.min(leg.r.limit,job.seconds+dt);
  if(target===dest||Math.hypot(s.position.x-target.x,s.position.z-target.z)>7)return false;
  job.gate++;
  return true;
}
export const postPrice=180;
export function guildAction(s,op,id){
  const local=localMarket(s.position),g=s.guild;
  const fail=message=>({ok:false,message});
  function success(message){log(s,message);checkGoal(s);return{ok:true,message};}
  if(op==='coat'){
    const requirement=saddleRequirement(g.rank,id,s.hero.bosses);
    if(requirement)return fail('Locked · '+requirement+'.');
    g.coat=id;
    return success(coats[id].name+' is ready to ride.');
  }
  if(op==='start'){
    if(s.coast?.sailing||s.coast?.cargo)return fail('Finish your sea voyage first.');
    if(!local||g.run)return fail('Visit a town with an empty freight compartment.');
    const o=listings(s,local.id).find(o=>o.r.id===id);
    if(!o||o.reason)return fail(o?.reason||'Visit the departure town first.');
    const {good,qty,cost,gain,bonus,r}=o;
    const origin=s.stock[r.from][good],destination=s.stock[r.to][good];
    s.coins-=cost;
    s.stock[r.from][good]-=qty;
    g.run={id,good,qty,cost,gain,bonus,gate:0,seconds:0,day:s.day,origin,destination,postCount:g.posts.length};
    return success('Bound for '+town(r.to).name+'. Ride through each gold beacon.');
  }
  if(op==='abandon'&&g.run){
    const {cost,qty,good,id:runId}=g.run,from=routeById(runId).from;
    // Carriers return unclaimed goods. Repeated cancellation cannot create money.
    const refund=Math.floor(cost*.8);
    s.coins+=refund;
    s.stock[from][good]=Math.min(1e9,s.stock[from][good]+qty);
    g.run=null;
    return success('Freight returned · '+refund+' coin refunded.');
  }
  if(op==='complete'){
    const leg=activeLeg(s);
    if(!leg?.ready)return fail('Pass every road seal and reach the destination town.');
    const {job,r}=leg,express=job.seconds<r.limit,profit=job.gain+(express?job.bonus:0);
    const xp=35+job.qty*5+(express?20:0);
    s.coins+=job.cost+profit;
    s.stock[r.to][job.good]+=job.qty;
    s.trades++;s.profit+=profit;
    g.completed++;g.earned+=profit;if(express)g.fast++;
    g.done.push(job.id);g.run=null;
    const oldRank=g.rank;
    g.rank=rankFor(g.completed);
    const levels=grantXP(s.hero,xp);
    if(g.rank>oldRank){
      const id=Object.keys(coats).find(key=>coats[key].rank===g.rank);
      if(id&&!saddleRequirement(g.rank,id,s.hero.bosses))log(s,coats[id].name+' is waiting at the Caravan Guild stables.');
    }
    return {...success((express?'Express delivery':'Freight delivered')+' · +'+profit+' profit · +'+xp+' XP'+
      (g.rank>oldRank?' · Promoted to '+ranks[g.rank]:'')+(levels?' · Level '+s.hero.level:'')),rankUp:g.rank>oldRank};
  }
  if(op==='found'){
    if(!local||local.id!==id||g.rank<1||g.posts.includes(id)||s.coins<postPrice)return fail('You cannot open a trading post here yet.');
    s.coins-=postPrice;
    g.posts.push(id);
    return success('Your '+local.name+' trading post is open.');
  }
  return fail('That guild order is unavailable.');
}
