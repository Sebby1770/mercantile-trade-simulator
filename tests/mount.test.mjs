import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../web/vendor/three.module.js';
import {animateHorse,horseModel,createMount} from '../web/realm/mount.js';
import {ARCHETYPES} from '../web/realm/rpg.js';

const coats=['chestnut','dapple','midnight','celestial'];
const position={x:4,z:-17,yaw:Math.PI*.5,pitch:.25};
const ground=2.34;
const worldPosition=o=>o.getWorldPosition(new T.Vector3());
const close=(actual,expected)=>assert.ok(Math.abs(actual-expected)<.0001,actual+' vs '+expected);

function validate(g){
  let draws=0;
  g.updateMatrixWorld(true);
  g.traverse(o=>{
    assert.ok(o.matrixWorld.elements.every(Number.isFinite),o.name);
    if(!o.geometry)return;
    draws++;
    const {index,attributes}=o.geometry;
    for(const a of Object.values(attributes))assert.ok(a.array.every(Number.isFinite),o.name);
    if(index)assert.ok(index.array.every(i=>i<attributes.position.count));
  });
  return draws;
}

test('all coats face north with four planted hooves, swishing tails and idle head motion',()=>{
  for(const coat of coats){
    const g=horseModel(coat),{legs,head,tail,saddle}=g.userData;
    assert.equal(g.userData.coat,coat);
    assert.equal(legs.length,4);
    assert.ok(worldPosition(head).z<-.9);
    assert.ok(worldPosition(saddle).y>1.5);
    const a=worldPosition(head),b=tail.rotation.z;
    for(const time of [0,.84,1.8,2.6]){
      animateHorse(g,time);
      for(const {hoof} of legs)close(worldPosition(hoof).y,0);
      assert.ok(validate(g)<36);
    }
    assert.ok(a.distanceTo(worldPosition(head))>.01);
    assert.notEqual(b,tail.rotation.z);
    assert.deepEqual(g.position.toArray(),[0,0,0]);
  }
});

test('each rider stays seated, unarmed and connected to the correct side of the bridle',()=>{
  const scene=new T.Scene(),mount=createMount(scene);
  const coat='chestnut';
  for(const archetype of Object.keys(ARCHETYPES)){
    mount.update(1/60,{position,archetype,coat,ground});
    const root=scene.getObjectByName('mount');
    const horse=root.getObjectByName('horse-'+coat);
    const hero=horse.getObjectByName('adventurer-'+archetype);
    assert.equal(root.visible,true);
    assert.deepEqual(root.position.toArray(),[position.x,ground,position.z]);
    close(root.rotation.y,position.yaw);
    assert.ok(worldPosition(horse.userData.head).x<position.x-.9);
    assert.equal(hero.userData.weapon,undefined);
    assert.equal(hero.parent.parent,horse.userData.saddle);
    assert.ok(hero.getObjectByName('riding-cloak'));
    assert.ok(validate(scene)<76);
    for(const {hoof} of horse.userData.legs)close(worldPosition(hoof).y,ground);
    const lines=horse.children.filter(o=>o.name==='rein');
    assert.equal(lines.length,2);
    lines.forEach((line,i)=>{
      const p=line.geometry.attributes.position;
      const a=new T.Vector3().fromBufferAttribute(p,0).applyMatrix4(line.matrixWorld);
      const b=new T.Vector3().fromBufferAttribute(p,p.count-1).applyMatrix4(line.matrixWorld);
      const bit=worldPosition(horse.userData.bits[i]);
      const hand=worldPosition(hero.userData.arms[1-i].getObjectByName('grip'));
      assert.ok(a.distanceTo(bit)<.014 && b.distanceTo(hand)<.014);
      assert.equal(Math.sign(bit.z-position.z),Math.sign(hand.z-position.z));
    });
  }
  mount.dispose();
});

test('trot alternates diagonal pairs, gallop breaks the pair and footfalls stay on the road',()=>{
  for(const speed of [8.4,14.6,16.79,-4.3,-2.5]){
    const scene=new T.Scene(),mount=createMount(scene);
    let previous;
    let pairs=false,offset=false,dust=false,groundedSteps=0;
    const dt=1/90;
    for(let i=0;i<135;i++){
      const time=i*dt;
      mount.update(dt,{position:{x:0,z:-speed*time,yaw:0},ground,moving:true,speed,time});
      const horse=scene.getObjectByName('horse-chestnut');
      const legs=horse.userData.legs;
      const sample=legs.map(({hoof})=>worldPosition(hoof));
      const planted=sample.map(p=>p.y===ground);
      for(const side of [0,2])assert.ok(sample[side].distanceTo(sample[side+1])>.159,'hoof clearance');
      for(let j=0;j<legs.length;j++){
        assert.ok(sample[j].y>=ground-.00001);
        if(i&&planted[j]&&previous[j].y===ground){
          close(sample[j].z,previous[j].z);
          groundedSteps++;
        }
      }
      pairs||=planted[0]&&planted[3]&&!planted[1]&&!planted[2];
      offset||=planted[0]!==planted[3];
      dust||=scene.getObjectByName('hoof-dust').visible;
      previous=sample;
    }
    assert.ok(groundedSteps>20);
    if(speed===8.4)assert.ok(pairs&&!offset);
    if(speed===14.6)assert.ok(offset);
    assert.ok(dust);
    assert.ok(validate(scene)<76);
    mount.dispose();
  }
});

test('switching coats, pausing, reducing motion and remounting leave just one rig',()=>{
  const scene=new T.Scene(),mount=createMount(scene);
  for(const coat of coats){
    const props={position,ground,coat,moving:true,sprint:true,reducedMotion:true};
    mount.update(1/30,props);
    const root=scene.getObjectByName('mount'),horse=root.getObjectByName('horse-'+coat);
    assert.equal(root.children.length,1);
    const p=worldPosition(horse.userData.head);
    mount.update(0,props);
    assert.ok(worldPosition(horse.userData.head).equals(p));
    for(let i=0;i<70;i++){
      mount.update(1/60,{...props,time:i/60});
      assert.ok(Math.abs(horse.userData.body.position.y-1.182)<.018);
      assert.equal(scene.getObjectByName('hoof-dust').visible,false);
    }
    mount.hide();
    assert.equal(root.visible,false);
    mount.update(1/30,{position,ground,coat});
    assert.equal(root.visible,true);
    assert.equal(root.children[0],horse);
  }
  mount.dispose();
  mount.dispose();
  assert.equal(scene.children.length,0);
});

test('steering follows the short turn across the yaw seam without rolling the camera root',()=>{
  const scene=new T.Scene(),mount=createMount(scene);
  const move=(yaw,reducedMotion=false)=>mount.update(.04,{position:{x:0,z:0,yaw},moving:true,reducedMotion});
  move(Math.PI-.01);
  move(-Math.PI+.04);
  const horse=scene.getObjectByName('horse-chestnut');
  assert.ok(horse.userData.neck.rotation.y>0);
  assert.ok(horse.userData.body.rotation.z>0);
  assert.equal(horse.parent.rotation.z,0);
  move(-Math.PI+.12,true);
  assert.equal(horse.userData.body.rotation.z,0);
  mount.dispose();
});

test('Aster trails stardust without extra emitters and clears it on dismount or coat changes',()=>{
  const scene=new T.Scene(),mount=createMount(scene);
  const update=(i,coat='celestial')=>mount.update(1/60,{position,ground,coat,moving:true,speed:14.6,time:i/60});
  for(let i=0;i<24;i++)update(i);
  const points=scene.getObjectByName('hoof-dust');
  assert.ok(points.visible);
  assert.equal(points.material.uniforms.stardust.value,true);
  assert.ok(validate(scene)<76);
  mount.hide();
  assert.equal(points.visible,false);
  assert.ok(points.geometry.attributes.age.array.every(n=>n===1));
  update(25,'midnight');
  assert.equal(scene.getObjectByName('hoof-dust'),points);
  assert.equal(points.material.uniforms.stardust.value,false);
  assert.ok(!scene.getObjectByName('horse-celestial'));
  mount.dispose();
  assert.equal(scene.children.length,0);
});
