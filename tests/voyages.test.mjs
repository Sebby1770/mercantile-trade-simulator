import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../web/vendor/three.module.js';
import {freshState,parseSave,nextDay} from '../web/realm/economy.js';
import {rewardBoss} from '../web/realm/rpg.js';
import {guildAction} from '../web/realm/freight.js';
import {ports,flotsam,port,waterAt,navigable,navigate,alongside,distance,relics,throne,compassParts} from '../web/realm/coast.js';
import {coastPanel} from '../web/realm/harbour-ui.js';
import {freshCoast,voyage,offer,contract,salvage} from '../web/realm/voyages.js';
import {createSeascape} from '../web/realm/seascape.js';
import {blocksAt,moveWithCollision} from '../web/realm/world.js';

const save=s=>parseSave(JSON.stringify(s));
const action=(s,op,id)=>{
  const r=voyage(s,op,id);
  assert.ok(r.ok,op+' '+id+' '+r.message);
  return r;
};
function refuse(s,op,id){
  const copy=structuredClone(s);
  assert.equal(voyage(s,op,id).ok,false);
  assert.deepEqual(s,copy);
}
function start(){
  const s=freshState();action(s,'passage');return s;
}
function reach(s,id){
  const d=port(id);
  let v=0;
  for(let i=0;i<600&&distance(s.position,d.berth)>4;i++){
    v=navigate(s.position,{drive:1,sprint:true,turn:0},1/30,v,s.coast.tier,s.coast.compass);
    assert.ok(navigable(s.position.x,s.position.z));
    if(i%60===0)assert.deepEqual(save(s),s);
  }
  assert.equal(alongside(s.position),d);
  action(s,'dock');
  assert.ok(!waterAt(s.position.x,s.position.z,.58));
  assert.deepEqual(save(s),s);
}
test('v8 journeys keep their profile and cargo while gaining a coastal ledger',()=>{
  const s=freshState();
  assert.ok(guildAction(s,'start','eldermere-mossbrook').ok);
  s.mounted=true;
  delete s.coast;
  const migrated=save(s);
  assert.deepEqual(migrated,{...s,coast:freshCoast()});
  refuse(migrated,'passage');
});
test('all 12 direct sea routes remain navigable, independently priced and payable exactly once',()=>{
  for(const from of ports)for(const to of ports)if(to!==from){
    const s=start();Object.assign(s.position,{x:from.dock[0],z:from.dock[1]});
    const bid=offer(from,to,s.day,0);
    action(s,'load',to.id);
    assert.equal(s.coins,120-bid.cost);
    assert.deepEqual(contract(s.coast),bid);
    refuse(s,'load',from.id);refuse(s,'sell');refuse(s,'passage');
    reach(s,to.id);action(s,'sell');
    assert.equal(s.coins,120+bid.gain);
    assert.equal(s.profit,bid.gain);
    assert.equal(s.coast.earned,bid.gain);
    assert.deepEqual(save(s),s);
    refuse(s,'sell');action(s,'sail',from.id);reach(s,from.id);
    refuse(s,'load',to.id);nextDay(s);s.coins+=120;action(s,'load',to.id);
    nextDay(s);
    assert.deepEqual(save(s),s);
    assert.deepEqual(contract(s.coast),offer(from,to,2,0));
  }
});
test('rescue on land preserves the cargo and allows passage back to the harbour',()=>{
  const s=start();action(s,'load','wind');action(s,'dock');
  refuse(s,'passage');
  Object.assign(s.position,{x:0,z:28});
  assert.equal(guildAction(s,'start','eldermere-mossbrook').ok,false);
  action(s,'passage');
  action(s,'sail','wind');reach(s,'wind');action(s,'sell');
  assert.equal(s.coast.trips,1);
});
test('sea salvage and fishing respect daily and one-time rewards',()=>{
  const s=start();let initial=s.coins;
  for(const p of ports){
    Object.assign(s.position,{x:p.dock[0],z:p.dock[1]});
    action(s,'fish');refuse(s,'fish');
    assert.deepEqual(save(s),s);
  }
  assert.equal(s.coins-initial,14+22+28+35+100);
  action(s,'sail','pearl');initial=s.coins;
  for(const [x,z] of flotsam){
    assert.ok(navigable(x,z));Object.assign(s.position,{x,z});
    assert.ok(salvage(s));assert.equal(salvage(s),undefined);
    assert.deepEqual(save(s),s);
  }
  assert.equal(s.coins-initial,7*12+60);
  nextDay(s);assert.ok(salvage(s));assert.equal(s.coast.species.length,4);
  assert.deepEqual(s.coast.fished,[]);
});
test('harbour directions follow the active buyer and shipyard tally',()=>{
  const s=start();
  const yard=()=>coastPanel(s,'yard').html;
  const directions=()=>coastPanel(s,'voyage').html;
  assert.match(yard(),/first upgrade/);
  action(s,'load','gull');action(s,'dock');
  assert.match(directions(),/deliver at Gullrock/);
  action(s,'sail','gull');reach(s,'gull');
  assert.match(directions(),/Your buyer is here/);
  action(s,'sell');
  assert.match(yard(),/1 shipment for 42 coin/);
  action(s,'load','pearl');reach(s,'pearl');action(s,'sell');
  assert.match(yard(),/2 shipments for 80 coin/);
  assert.match(yard(),/Commission Sunrunner/);
});
test('the shipyard ties upgrades to deliveries, keeps and charges each upgrade once',()=>{
  const s=start();s.coins=1000;
  refuse(s,'upgrade');
  for(const t of ['gull','wind','crown']){
    action(s,'load',t);reach(s,t);action(s,'sell');
    refuse(s,'upgrade');action(s,'load','pearl');reach(s,'pearl');action(s,'sell');
    const n=s.coins;
    if(t==='gull'){action(s,'upgrade');assert.equal(s.coins,n-100);}
    if(t==='crown'){action(s,'upgrade');assert.equal(s.coins,n-250);}
    refuse(s,'upgrade');assert.deepEqual(save(s),s);
  }
  assert.equal(s.coast.tier,2);
});
test('invalid vessel and cargo states cannot bypass land, markets or existing orders',()=>{
  const s=start();action(s,'load','gull');
  for(const patch of [{tier:2},{trips:8},{cargo:{...s.coast.cargo,tier:2}},{visits:[]},
    {cargo:{...s.coast.cargo,from:'crown'}},{target:'toString'},{salvage:[2,2]},{compass:true},{relics:['crown']}])
    assert.equal(save({...s,coast:{...s.coast,...patch}}),null,JSON.stringify(patch));
  assert.equal(save({...s,mounted:true}),null);
  assert.equal(save({...s,position:{...s.position,x:0,z:28}}),null);
  assert.deepEqual(save(s),s);
});
test('island relics are reachable from their docks and the throne needs all three pieces',()=>{
  const s=start(),scene=new T.Scene(),world={colliders:[]};
  scene.fog=new T.Fog(0xffffff);
  const sea=createSeascape(scene,world);
  refuse(s,'relic','throne');
  for(const relic of relics){
    action(s,'sail',relic.id);reach(s,relic.id);
    refuse(s,'relic',relic.id);
    moveWithCollision(s.position,relic.x-s.position.x,relic.z-s.position.z,world.colliders);
    action(s,'relic',relic.id);refuse(s,'relic',relic.id);
    sea.update(s,1,.92,{reducedMotion:true});assert.deepEqual(save(s),s);
  }
  action(s,'sail','pearl');reach(s,'pearl');Object.assign(s.position,{x:throne.x,z:throne.z+2});
  assert.equal(compassParts(s),2);refuse(s,'relic','throne');
  rewardBoss(s,'tide');assert.equal(compassParts(s),3);
  const coins=s.coins;
  action(s,'relic','throne');assert.equal(s.coins,coins+200);refuse(s,'relic','throne');
  assert.deepEqual(save(s),s);
  for(const p of ports){
    assert.equal(blocksAt(...p.dock,world.colliders,.58),false);
    assert.equal(blocksAt(...p.berth,world.colliders),true);
  }
});
