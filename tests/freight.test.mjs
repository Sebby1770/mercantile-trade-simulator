import test from 'node:test';
import assert from 'node:assert/strict';
import {
  freshState,parseSave,quote,transact,cargoUsed,nextDay,rest,acceptContract,completeContract
} from '../web/realm/economy.js';
import {
  listings,activeLeg,passGate,guildAction,postPrice
} from '../web/realm/freight.js';
import {
  town,localMarket,routeById,routes,rankFor,validGuild,freshGuild
} from '../web/realm/ledger.js';
import {rewardBoss} from '../web/realm/rpg.js';
import {TOWNS} from '../web/realm/towns.js';

const mill='eldermere-mossbrook';
const save=s=>parseSave(JSON.stringify(s));
function go(s,{x,z}){Object.assign(s.position,{x,z});}
function refused(s,op,id){
  const before=structuredClone(s);
  assert.equal(guildAction(s,op,id).ok,false,op+' '+id);
  assert.deepEqual(s,before,'a failed '+op+' must not change the ledger, cargo or coin');
}
function start(s,id=mill){
  const r=routeById(id);
  go(s,town(r.from));
  const offer=listings(s,r.from).find(o=>o.r===r);
  assert.equal(offer.reason,'',id);
  assert.ok(guildAction(s,'start',id).ok,id);
  return offer;
}
function arrive(s){
  const {r,job,dest}=activeLeg(s);
  for(const gate of r.gates.slice(job.gate)){
    assert.equal(activeLeg(s).target,gate);
    go(s,gate);
    assert.equal(passGate(s,.25),true);
  }
  go(s,dest);
  assert.equal(activeLeg(s).ready,true);
}
function collect(s){
  arrive(s);
  const result=guildAction(s,'complete');
  assert.ok(result.ok,result.message);
  assert.equal(activeLeg(s),null);
  return result;
}

test('v3 saves from before the Caravan Guild migrate without resetting anything else',()=>{
  const legacy=freshState();
  assert.ok(transact(legacy,'eldermere','timber',3,'buy').ok);
  assert.ok(acceptContract(legacy,'eldermere').ok);
  legacy.hero.health=43;
  delete legacy.guild;
  const restored=save(legacy);
  assert.deepEqual(restored,{...legacy,guild:freshGuild()});
  assert.deepEqual(save(restored),restored);
  start(restored);
  assert.equal(save(legacy).guild.run,null,'migrations use independent guilds');
  for(const guild of [null,false,[],{}])assert.equal(save({...legacy,guild}),null);
});

test('all four markets quote three reversible road itineraries with rotating exports',()=>{
  const s=freshState();s.coins=2000;
  assert.equal(routes.length,12);
  assert.equal(new Set(routes.map(r=>r.id)).size,12);
  for(const from of TOWNS){
    const offers=listings(s,from.id);
    assert.equal(offers.length,3);
    assert.deepEqual(offers.map(o=>o.qty),[2,3,4]);
    for(const [i,o] of offers.entries()){
      const {r,good,qty,cost,gain,bonus}=o;
      assert.equal(r.from,from.id);
      assert.notEqual(r.to,r.from);
      assert.ok(!i||r.length>=offers[i-1].r.length);
      const reverse=routeById(r.to+'-'+r.from);
      assert.deepEqual(reverse.gates,[...r.gates].reverse());
      assert.equal(reverse.length,r.length);
      assert.equal(reverse.limit,r.limit);
      assert.deepEqual(r.path,[from,...r.gates,town(r.to)]);
      assert.equal(cost,qty*quote(s,r.from,good,'buy'));
      assert.ok(gain>=15);
      assert.equal(bonus,Math.ceil(gain*.45));
    }
    for(const [i,o] of listings({...s,day:2},from.id).entries())assert.notEqual(o.good,offers[i].good);
  }
  assert.equal(localMarket({x:31.99,z:0}),town('eldermere'));
  assert.equal(localMarket({x:32,z:0}),undefined);
});

test('loading locks stock and coin once, independently of a full satchel and inn contracts',()=>{
  const s=freshState();s.coins=1000;
  assert.ok(acceptContract(s,'eldermere').ok);
  assert.ok(transact(s,'eldermere','wool',30,'buy').ok);
  const {inventory,costBasis,stock,coins}=structuredClone(s);
  const {good,cost,qty,r}=start(s);
  assert.equal(s.stock[r.from][good],stock[r.from][good]-qty);
  assert.equal(s.coins,coins-cost);
  assert.equal(cargoUsed(s),30);
  assert.deepEqual(s.inventory,inventory);
  assert.deepEqual(s.costBasis,costBasis);
  refused(s,'start',mill);
  refused(s,'start','eldermere-ironhold');
  assert.ok(!transact(s,r.from,good,1,'sell').ok);
  assert.ok(!completeContract(s,s.contracts[0].id,r.to).ok);
  collect(s);
  assert.deepEqual(s.inventory,inventory);
  assert.deepEqual(s.costBasis,costBasis);
  assert.equal(s.contracts[0].complete,false);
});

test('no loading from another town, unknown routes, empty shelves or an empty purse',()=>{
  const s=freshState();
  refused(s,'start','ironhold-eldermere');
  for(const id of ['__proto__','constructor','eldermere-eldermere',null])refused(s,'start',id);
  refused(s,'abandon');refused(s,'complete');
  assert.equal(passGate(s,1),false);
  const [offer]=listings(s,'eldermere');
  s.coins=offer.cost-1;
  assert.match(listings(s,'eldermere')[0].reason,/Need/);
  refused(s,'start',mill);
  s.coins=1000;s.stock.eldermere[offer.good]=offer.qty-1;
  assert.match(listings(s,'eldermere')[0].reason,/Sold out/);
  refused(s,'start',mill);
  go(s,{x:60,z:60});refused(s,'start',mill);
});

test('ordered seals, a fractional clock and the locked quote survive a mid-route save',()=>{
  const s=freshState(),{r}=start(s);
  go(s,town(r.to));refused(s,'complete');
  go(s,r.gates[1]);assert.equal(passGate(s,.5),false);
  assert.equal(s.guild.run.gate,0);
  const first=r.gates[0];
  go(s,{x:first.x+7.01,z:first.z});assert.equal(passGate(s,.25),false);
  go(s,first);assert.equal(passGate(s,.25),true);
  assert.equal(passGate(s,.125),false);
  assert.equal(s.guild.run.gate,1);
  assert.equal(s.guild.run.seconds,1.125);
  const restored=save(s);
  assert.deepEqual(restored,s);
  assert.equal(activeLeg(restored).target,r.gates[1]);
  go(restored,town(r.to));refused(restored,'complete');
  arrive(restored);
  const elapsed=restored.guild.run.seconds;
  assert.equal(passGate(restored,r.limit),false);
  assert.equal(restored.guild.run.seconds,elapsed,'arrival stops the clock');
  const atDock=save(restored);
  go(atDock,town(r.from));refused(atDock,'complete');
  go(atDock,town(r.to));collect(atDock);
  refused(atDock,'complete');refused(atDock,'abandon');
  go(atDock,town(r.from));
  assert.ok(listings(atDock,r.from).find(o=>o.r===r).reason);
  refused(atDock,'start',mill);
  start(atDock,r.to+'-'+r.from);
});

test('the exact deadline forfeits only express coin and XP, once per shipment',()=>{
  for(const [over,fast] of [[-.01,true],[0,false],[100,false]]){
    const s=freshState(),before=structuredClone(s);
    const {r,qty,good,gain,bonus}=start(s);
    // arrive() advances the clock by one quarter-second per seal.
    passGate(s,r.limit-.25*r.gates.length+over);
    const result=collect(s),profit=gain+(fast?bonus:0);
    assert.equal(result.rankUp,true);
    assert.equal(s.coins,before.coins+profit);
    assert.equal(s.stock[r.to][good],before.stock[r.to][good]+qty);
    assert.equal(s.profit,profit);assert.equal(s.trades,1);
    assert.equal(s.guild.earned,profit);assert.equal(s.guild.fast,Number(fast));
    assert.equal(s.hero.xp,35+5*qty+(fast?20:0));
    assert.deepEqual(s.guild.done,[mill]);
    assert.deepEqual(save(s),s);
  }
});

test('rest resets daily orders, preserves active freight and expires the bonus',()=>{
  const s=freshState();s.coins=900;
  start(s);collect(s);
  const {r,gain,good}=start(s,'mossbrook-eldermere');
  go(s,r.gates[0]);passGate(s,1);
  const before=structuredClone(s);
  assert.ok(rest(s).ok);
  assert.deepEqual(s.guild.done,[]);
  assert.deepEqual(s.guild.run,{...before.guild.run,seconds:r.limit});
  assert.notEqual(listings(s,r.from).find(o=>o.r===r).good,good);
  const restored=save(s);
  assert.deepEqual(restored,s);
  collect(restored);
  assert.equal(restored.coins,before.coins-8+before.guild.run.cost+gain);
  assert.equal(restored.guild.fast,before.guild.fast);
  assert.deepEqual(restored.guild.done,[r.id]);
  start(restored,mill);
  nextDay(restored);
  assert.equal(restored.guild.run.seconds,routeById(mill).limit);
});

test('abandonment returns stock and only 80% of locked cargo cost, with no rank or profit',()=>{
  const s=freshState();s.coins=900;
  const before=structuredClone(s);
  const {r,cost}=start(s,'eldermere-ironhold');
  go(s,r.gates[0]);passGate(s,1);
  const restored=save(s);
  assert.ok(guildAction(restored,'abandon').ok);
  assert.equal(restored.coins,before.coins-cost+Math.floor(cost*.8));
  assert.deepEqual(restored.guild,before.guild);
  assert.deepEqual(restored.stock,before.stock);
  assert.equal(restored.profit,0);assert.equal(restored.trades,0);
  assert.deepEqual(restored.hero,before.hero);
  refused(restored,'abandon');refused(restored,'complete');
  const balance=restored.coins;
  start(restored,r.id);
  assert.ok(guildAction(restored,'abandon').ok);
  assert.ok(restored.coins<balance);
  assert.deepEqual(restored.stock,before.stock);
});

test('all twelve routes pay once, with promotions on deliveries 1, 4 and 9',()=>{
  const s=freshState();s.coins=2000;
  refused(s,'coat','dapple');refused(s,'coat','midnight');
  for(const [i,r] of routes.entries()){
    const {qty}=start(s,r.id);
    assert.ok(qty>=s.guild.rank+2&&qty<=s.guild.rank+4);
    assert.deepEqual(save(s),s);
    const result=collect(s),count=i+1;
    assert.equal(result.rankUp,[1,4,9].includes(count));
    assert.equal(s.guild.completed,count);
    assert.equal(s.guild.rank,count<4?1:count<9?2:3);
    assert.equal(rankFor(count),s.guild.rank);
    if(count===1)assert.ok(guildAction(s,'coat','dapple').ok);
    if(count===3)refused(s,'coat','midnight');
    if(count===4)assert.ok(guildAction(s,'coat','midnight').ok);
    assert.deepEqual(save(s),s);
  }
  assert.equal(s.guild.coat,'midnight');
  assert.equal(s.guild.done.length,12);
  assert.equal(s.guild.earned,s.profit);
  assert.equal(s.trades,12);
  assert.equal(s.guild.fast,12);
  nextDay(s);start(s,mill);
  assert.equal(collect(s).rankUp,false);
});

test('posts require rank, coin and a local market, improve bids and leave reserved payments alone',()=>{
  const s=freshState();s.coins=1800;
  refused(s,'found','eldermere');
  start(s);collect(s);
  refused(s,'found','eldermere');
  const coins=s.coins;
  s.coins=postPrice-1;refused(s,'found','mossbrook');s.coins=coins;
  const before=listings(s,'mossbrook');
  const buy=quote(s,'mossbrook','cloth','buy'),sell=quote(s,'mossbrook','cloth','sell');
  assert.ok(guildAction(s,'found','mossbrook').ok);
  assert.equal(s.coins,coins-postPrice);
  refused(s,'found','mossbrook');
  assert.equal(quote(s,'mossbrook','cloth','buy'),buy);
  assert.ok(quote(s,'mossbrook','cloth','sell')>sell);
  for(const [i,o] of listings(s,'mossbrook').entries())assert.equal(o.gain,before[i].gain+15);
  const {gain,bonus,r}=start(s,'mossbrook-ironhold');
  const locked=structuredClone(s.guild.run);
  arrive(s);
  const original=listings(s,r.from).find(o=>o.r===r);
  assert.ok(guildAction(s,'found','ironhold').ok);
  assert.ok(listings(s,r.from).find(o=>o.r===r).gain>=original.gain+15);
  assert.equal(s.guild.run.gain,locked.gain);
  assert.deepEqual(save(s),s);
  const earned=s.guild.earned;
  collect(s);
  assert.equal(s.guild.earned-earned,gain+bonus);
});

test('invalid manifests, impossible ranks and duplicate orders cannot be loaded',()=>{
  const s=freshState();start(s);
  for(const patch of [
    {rank:2},{completed:-1},{earned:1.5},{fast:1},{coat:'midnight'},{coat:'constructor'},
    {done:[mill]},{done:['mossbrook-eldermere']},{done:['__proto__']},{posts:['eldermere']},{posts:['not-a-town']},{posts:['eldermere','eldermere']},
    {run:{}},{run:false}
  ]){
    const guild={...s.guild,...patch};
    assert.equal(validGuild(guild,s.day,quote),false,JSON.stringify(patch));
    assert.equal(save({...s,guild}),null,JSON.stringify(patch));
  }
  for(const patch of [
    {id:'missing'},{good:'iron'},{good:'cloth'},{qty:9},{cost:0},{gain:-1},{bonus:0},
    {qty:8,cost:800,gain:1000,bonus:500},{cost:s.guild.run.cost+1},
    {qty:3},{gain:s.guild.run.gain+1},{bonus:s.guild.run.bonus+1},
    {origin:1},{destination:-1},{postCount:1},{day:s.day+1},{day:null},
    {gate:-1},{gate:1.5},{gate:4},{seconds:-1},{seconds:47},{seconds:null}
  ]){
    const guild={...s.guild,run:{...s.guild.run,...patch}};
    assert.equal(save({...s,guild}),null,JSON.stringify(patch));
  }
  collect(s);
  s.guild.done.push(mill);
  assert.equal(save(s),null);
});

test('forged coat IDs and invalid frame times cannot corrupt a save or rewind an expired timer',()=>{
  const s=freshState();
  for(const id of [['chestnut'],null,{},'toString','__proto__'])refused(s,'coat',id);
  const {r}=start(s);
  passGate(s,r.limit+10);
  assert.equal(s.guild.run.seconds,r.limit);
  go(s,r.gates[0]);
  const before=structuredClone(s);
  for(const dt of [-1,NaN,Infinity,-Infinity,undefined,'0.1']){
    assert.equal(passGate(s,dt),false);
    assert.deepEqual(s,before);
  }
  assert.deepEqual(save(s),s);
  collect(s);
  assert.equal(s.guild.fast,0);
});

test('a saved quote survives ordinary sales above the daily restock cap and returns every unit',()=>{
  const s=freshState();s.coins=3000;
  const {good}=listings(s,'eldermere')[0];
  assert.ok(transact(s,'mossbrook',good,30,'buy').ok);
  assert.ok(transact(s,'eldermere',good,30,'sell').ok);
  const origin=s.stock.eldermere[good],destination=s.stock.mossbrook[good];
  assert.ok(origin>65);
  const {cost,qty}=start(s);
  assert.equal(s.guild.run.origin,origin);
  assert.equal(s.guild.run.destination,destination);
  assert.ok(transact(s,'ironhold',good,30,'buy').ok);
  assert.ok(transact(s,'eldermere',good,24,'sell').ok);
  assert.ok(transact(s,'mossbrook',good,6,'sell').ok);
  assert.equal(s.stock.eldermere[good],origin-qty+24);
  const restored=save(s),coins=s.coins;
  assert.deepEqual(restored,s);
  assert.ok(guildAction(restored,'abandon').ok);
  assert.equal(restored.coins,coins+Math.floor(cost*.8));
  assert.equal(restored.stock.eldermere[good],origin+24);
  assert.equal(restored.stock.mossbrook[good],destination+6);
  assert.deepEqual(save(restored),restored);
});

test('cross-day freight cannot regain express status or a later post bonus by editing a save',()=>{
  const s=freshState();s.coins=1000;
  start(s);collect(s);
  start(s,'mossbrook-ironhold');
  assert.ok(guildAction(s,'found','mossbrook').ok);
  nextDay(s);
  assert.deepEqual(save(s),s);
  for(const patch of [{seconds:0},{postCount:1},{day:s.day}]){
    const forged=structuredClone(s);
    Object.assign(forged.guild.run,patch);
    assert.equal(save(forged),null,JSON.stringify(patch));
  }
});

test('delivery profit can complete the original charter, and only after every market visit',()=>{
  for(const visited of [false,true]){
    const s=freshState();
    s.quest=4;s.coins=999;
    s.visits=['eldermere','mossbrook'];
    if(visited)s.visits.push('ironhold');
    start(s);collect(s);
    assert.ok(s.coins>=1000);
    assert.equal(s.quest,visited?5:4);
    assert.deepEqual(save(s),s);
  }
});

test('a mounted save resumes on the same road seal without reloading the cargo',()=>{
  const s=freshState();
  start(s);
  s.mounted=true;
  go(s,activeLeg(s).target);
  assert.equal(passGate(s,3),true);
  const restored=save(s);
  assert.deepEqual(restored,s);
  assert.equal(activeLeg(restored).target,routeById(mill).gates[1]);
  assert.equal(save({...s,mounted:'true'}),null);
  delete s.mounted;
  assert.deepEqual(save(s),s);
});

test('Aster needs both Guildmaster and the Sigil of Thunder, in either order',()=>{
  for(const huntFirst of [true,false]){
    const s=freshState();
    s.coins=2000;
    if(huntFirst)rewardBoss(s,'storm');
    for(const r of routes.slice(0,9)){
      refused(s,'coat','celestial');
      start(s,r.id);
      collect(s);
    }
    if(!huntFirst){
      refused(s,'coat','celestial');
      assert.equal(save({...s,guild:{...s.guild,coat:'celestial'}}),null);
      rewardBoss(s,'storm');
    }
    assert.ok(guildAction(s,'coat','celestial').ok);
    assert.deepEqual(save(s),s);
  }
});
