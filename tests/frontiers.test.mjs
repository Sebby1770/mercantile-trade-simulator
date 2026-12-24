import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../web/vendor/three.module.js';
import {FRONTIERS,FRONTIER_STONES,FRONTIER_SPOTS} from '../web/realm/frontiers.js';
import {BOSSES} from '../web/realm/bosses.js';
import {TOWNS,WORLD_LIMIT,biomeAt,blocksAt,createWorld,heightAt} from '../web/realm/world.js';
import {marketRoutes,placeName} from '../web/realm/ui.js';
import {freshState,harvest,nextDay,OFFERS,parseSave,quote} from '../web/realm/economy.js';
import {createWeather} from '../web/realm/weather.js';
import {createAtmosphere} from '../web/realm/atmosphere.js';

function valley() {
  const original = globalThis.document;
  try {
    globalThis.document={createElement:()=>({getContext:()=>({fillRect(){},strokeRect(){},fillText(){}})})};
    const scene=new T.Scene(),settings={quality:'low'};
    return {scene,world:createWorld(scene,{settings}),settings};
  } finally {globalThis.document=original;}
}
const {world,scene,settings}=valley();

test('new lairs, approaches and local plants match the chart and can be reached',()=>{
  const s=freshState();
  for (const r of FRONTIERS) {
    const b=BOSSES[r.id], stone=FRONTIER_STONES.find(w=>w.id===r.id);
    assert.equal(b.region,r.name);
    assert.equal(biomeAt(b.x,b.z)[r.id],1);
    assert.ok(biomeAt(stone.x,stone.z)[r.id]>.6);
    Object.assign(s.position,{x:stone.x,z:stone.z});
    assert.equal(placeName(s,null)[0],stone.name);
    assert.ok(scene.getObjectByName(r.name).children.length>5);
    // Check the actual per-instance matrices, including the decorative rigs.
    for (const mesh of scene.getObjectByName(r.name).children) {
      assert.ok(mesh.instanceMatrix.array.every(Number.isFinite));
      assert.ok(mesh.instanceColor.array.every(Number.isFinite));
    }
  }
  s.capacity=45; // Sixteen two-item patches exceed a starter satchel.
  for(const [kind,x,z] of FRONTIER_SPOTS){
    const node=world.gatherables.find(n=>n.x===x&&n.z===z);
    assert.equal(node.kind,kind);
    assert.equal(blocksAt(x,z,world.colliders),false);
    assert.ok(harvest(s,node).ok);
    assert.equal(harvest(s,node).ok,false);
  }
  assert.deepEqual(parseSave(JSON.stringify(s)),s);
});

test('a selected hunt round trips, legacy saves need no pin, and invalid ids fail validation',()=>{
  const s=freshState(),load=()=>parseSave(JSON.stringify(s));
  assert.deepEqual(load(),s);
  for(const key of Object.keys(BOSSES)){s.hunt=key;assert.equal(load().hunt,key);}
  for(const id of ['toString','wolf',false,null,['amber']]){s.hunt=id;assert.equal(load(),null);}
});

test('market suggestions quote real traders, current supply and the highest other bid',()=>{
  const s=freshState();
  s.stock.mossbrook.grain=0;
  for(let i=0;i<9;i++){
    for(const {town,keep,lines} of marketRoutes(s)){
      const {id}=TOWNS.find(t=>t.name===town);
      assert.ok(world.houses.some(h=>h.town===id&&h.kind==='keep'&&h.name===keep));
      for(const g of lines){
        assert.ok(world.npcs.some(n=>n.town===id&&OFFERS[n.role]?.includes(g.id)),g.id);
        assert.equal(g.stock,s.stock[id][g.id]);
        assert.equal(g.buy,quote(s,id,g.id,'buy'));
        const bids=TOWNS.filter(t=>t.id!==id).map(t=>quote(s,t.id,g.id,'sell'));
        assert.equal(g.sell,Math.max(...bids));
        assert.equal(g.sell,quote(s,TOWNS.find(t=>t.name===g.destination).id,g.id,'sell'));
      }
    }
    nextDay(s);
  }
});

test('skylines stay outside the world, and quality changes dispose the camera grass',()=>{
  const p=scene.getObjectByName('Valley rim').geometry.attributes.position;
  for(let i=0;i<p.count;i++)assert.ok(Math.max(Math.abs(p.getX(i)),Math.abs(p.getZ(i)))>WORLD_LIMIT);
  for(const quality of ['high','ultra','low']){
    settings.quality=quality;
    for(const {x,z} of FRONTIERS)world.update(.025,1,{x,z},1);
    const grasses=scene.children.filter(m=>m.name==='grass-field');
    assert.equal(grasses.length,quality==='low'?0:1);
    if(grasses.length)assert.ok(grasses[0].instanceMatrix.array.every(Number.isFinite));
  }
});

test('new regional weather fades in and out, and sky lighting stays finite',()=>{
  const testScene=new T.Scene(),weather=createWeather(testScene,{quality:'low'}),sky=createAtmosphere(testScene);
  for(const [id,layer] of [['amber','leaves'],['bloom','spores'],['sun','sand'],['storm','rain']]){
    const {x,z}=BOSSES[id],camera=new T.Vector3(x,heightAt(x,z)+2,z),mood=biomeAt(x,z);
    for(let i=0;i<36;i++){
      sky.update(i,i%24,camera,mood);
      weather.update(.1,camera,mood,sky.daylight);
      assert.ok(sky.fogColor.toArray().every(Number.isFinite));
    }
    assert.ok(weather.counts[layer]>0);
    assert.equal(Object.values(weather.counts).filter(Boolean).length,1);
  }
  weather.dispose();sky.dispose();assert.equal(testScene.children.length,0);
});
