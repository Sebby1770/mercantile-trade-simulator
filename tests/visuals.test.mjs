import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../web/vendor/three.module.js';
import {animalModel,animateAnimal,villagerModel,animateVillager} from '../web/realm/inhabitants.js';
import {createSpellEffects} from '../web/realm/spell-effects.js';
import {createAtmosphere,sunPath} from '../web/realm/atmosphere.js';

function finiteModel(g){g.updateMatrixWorld(true);g.traverse(o=>{assert.ok(o.matrixWorld.elements.every(Number.isFinite),o.name);if(o.geometry){for(const a of Object.values(o.geometry.attributes))assert.ok(a.array.every(Number.isFinite));}});}

test('wildlife has correct limb counts and stable grounded animation rigs',()=>{
 const geometries=new Set(),materials=new Set();
 for(const [kind,count] of [['deer',4],['sheep',4],['rabbit',4],['chicken',2]])for(let variant=0;variant<4;variant++){
  const g=animalModel(kind,variant);assert.equal(g.userData.legs.length,count);g.position.set(8,1.25,3);const origin=g.position.clone();
  for(let i=0;i<150;i++){animateAnimal(g,i*.27,i%3!==0,i%7===0);finiteModel(g);assert.ok(g.position.equals(origin),'local animation must not move the collision root');}
  g.traverse(o=>{if(o.isMesh){geometries.add(o.geometry);materials.add(o.material);}});
 }
 assert.ok(geometries.size<=5,'all wildlife shares one small geometry kit');assert.ok(materials.size<24,'variants must retain instancing');
});

test('villager expressions preserve interaction position and repeated rigs share resources',()=>{
 const a=villagerModel({id:'elin',role:'herbalist'}),b=villagerModel({id:'elin',role:'herbalist'});a.position.set(6,.5,7);const origin=a.position.clone(),list=g=>{const out=[];g.traverse(o=>{if(o.isMesh)out.push(o);});return out;};
 const aa=list(a),bb=list(b);aa.forEach((m,i)=>{assert.equal(m.geometry,bb[i].geometry);assert.equal(m.material,bb[i].material);});
 let blink=false,open=false;for(let i=0;i<200;i++){animateVillager(a,i*.04,true);finiteModel(a);blink||=a.userData.eyes[0].scale.y<.5;open||=a.userData.eyes[0].scale.y===1;}
 assert.ok(blink&&open);assert.ok(a.position.equals(origin));
});

test('daylight, moonlight and biome haze stay finite through the complete day',()=>{
 const scene=new T.Scene(),a=createAtmosphere(scene);for(let hour=-24;hour<=48;hour+=.25){a.update(hour*10,hour,new T.Vector3(0,2,0),{frost:.3,mire:.2,ash:.4});for(const k of ['sunIntensity','moonIntensity','hemiIntensity','exposure','daylight'])assert.ok(Number.isFinite(a[k])&&a[k]>=0,k);assert.ok(Math.abs(a.sunDirection.length()-1)<1e-6);for(const c of [a.fogColor,a.skyColor,a.sunColor])assert.ok(c.toArray().every(v=>Number.isFinite(v)&&v>=0));}
 a.update(0,12,null);const day=a.sunIntensity;a.update(0,0,null);assert.ok(day>2);assert.equal(a.sunIntensity,0);assert.ok(a.moonIntensity>0);assert.ok(sunPath(12).y>0&&sunPath(0).y<0);a.dispose();assert.equal(scene.children.length,0);
});

test('elemental spell geometry and particles clear cleanly after repeated volleys',()=>{
 const scene=new T.Scene(),fx=createSpellEffects(scene,{quality:'high'}),projectiles=['fire','ice','nature','arcane'].map((element,id)=>({id,element,x:id*2,y:1.5,z:0,dx:0,dy:0,dz:1,speed:12,color:0xa5c9ed}));
 for(let volley=0;volley<20;volley++){
  fx.update(.04,{projectiles});assert.equal(fx.counts.projectiles,4);finiteModel(scene);
  fx.burst({x:0,y:1,z:0},0xff8866,250,3,'ember');fx.burst({x:0,y:1,z:0},0xaadfff,250,3,'ice');fx.rune({x:0,y:.1,z:0},2,0xaabbff,.3);
  for(let frame=0;frame<50;frame++)fx.update(.04,{projectiles:[]});assert.equal(fx.counts.projectiles,0);assert.equal(fx.counts.effects,0);assert.equal(fx.counts.particles,0);
 }
 fx.update(.04,{projectiles});fx.clear();assert.equal(fx.counts.projectiles,0);assert.equal(fx.counts.particles,0);assert.equal(scene.getObjectByName('spell-effects').children.length,1);fx.dispose();assert.equal(scene.children.length,0);
});
