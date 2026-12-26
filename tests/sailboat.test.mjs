import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../web/vendor/three.module.js';
import {createSailboat} from '../web/realm/sailboat.js';
import {ARCHETYPES} from '../web/realm/rpg.js';
import {seaLevel} from '../web/realm/coast.js';

const base={x:-202,z:-208,yaw:.181,speed:0,turn:0,time:1,archetype:null,tier:0};
const world=o=>o.getWorldPosition(new T.Vector3());
const frame=(scene,tier=0)=>scene.getObjectByName('trader-'+tier);
function check(scene){
  scene.updateMatrixWorld(true);
  let draws=0;
  scene.traverseVisible(o=>{
    assert.ok(o.matrixWorld.elements.every(Number.isFinite),o.name);
    if(!o.geometry)return;
    draws++;
    const {attributes,index}=o.geometry;
    for(const a of Object.values(attributes))assert.ok(a.array.every(Number.isFinite),o.name);
    if(index)assert.ok(index.array.every(n=>n<attributes.position.count),o.name);
  });
  assert.ok(draws<=55,'batched draws: '+draws);
}

test('all three tiers float at sea level with distinct sailcloth and a clear forward axis',()=>{
  const scene=new T.Scene(),boat=createSailboat(scene);
  const dyes=new Set();
  for(let tier=0;tier<=2;tier++){
    boat.update(.016,{...base,tier,yaw:Math.PI/2});
    const root=scene.getObjectByName('sailboat');
    assert.equal(root.children.length,1);
    assert.deepEqual(root.position.toArray(),[base.x,seaLevel,base.z]);
    const hull=frame(scene,tier).getObjectByName('laid-hull');
    hull.geometry.computeBoundingBox();
    const size=hull.geometry.boundingBox.getSize(new T.Vector3());
    assert.ok(size.x>2&&size.x<2.4&&size.z>5.1&&size.z<5.6);
    assert.ok(world(scene.getObjectByName('helm')).x>base.x);
    const sail=scene.getObjectByName('jade-lateen');
    assert.equal(!!scene.getObjectByName('jib'),tier===2);
    const {data,width}=sail.material.map.image;
    const panel=4*(width*(width/2)+Math.floor(.864*width));
    dyes.add(data.slice(panel,panel+3).join(','));
    const pos=sail.geometry.attributes.position;
    for(let i=0;i<pos.count;i++)if(pos.getY(i)>3)assert.ok(pos.getX(i)<-.58);
    assert.equal(scene.getObjectByName('trader-wake').visible,false);
    check(scene);
  }
  assert.equal(dyes.size,3);
  boat.dispose();
});

test('every unarmed helmsman grips the moving wheel and steps away when moored',()=>{
  const scene=new T.Scene(),boat=createSailboat(scene);
  for(const archetype of Object.keys(ARCHETYPES)){
    for(const turn of [-1,0,1]){
      boat.update(1,{...base,archetype,turn,speed:12.6,tier:2});
      const hero=scene.getObjectByName('adventurer-'+archetype),wheel=scene.getObjectByName('helm');
      assert.equal(hero.visible,true);
      assert.equal(hero.userData.weapon,undefined);
      assert.ok(Math.abs(wheel.rotation.z+.423*turn)<.003);
      hero.userData.arms.forEach((arm,i)=>{
        const grip=world(arm.getObjectByName('wheel-grip'));
        const handle=wheel.localToWorld(new T.Vector3(i?-.34:.34,0,0));
        assert.ok(grip.distanceTo(handle)<.001,archetype+' grip');
      });
      check(scene);
    }
    boat.update(.04,{...base,tier:2});
    assert.equal(scene.getObjectByName('adventurer-'+archetype).visible,false);
  }
  boat.dispose();
});

test('luff and sheet stay pinned while the sail fills, and reduced motion calms the deck',()=>{
  const scene=new T.Scene(),boat=createSailboat(scene);
  boat.update(.03,base);
  const body=frame(scene),sail=scene.getObjectByName('jade-lateen');
  const pos=sail.geometry.attributes.position,uv=sail.geometry.attributes.uv;
  const rest=pos.array.slice();
  boat.update(1,{...base,time:2,speed:13,turn:1});
  const roll=body.rotation.z;
  let flex=0;
  for(let i=0;i<pos.count;i++){
    const change=Math.abs(pos.getX(i)-rest[i*3]);
    if(uv.getX(i)===uv.getY(i)||(uv.getX(i)===1&&uv.getY(i)===0))assert.equal(change,0);
    flex=Math.max(change,flex);
  }
  assert.ok(flex>.05);
  boat.update(0,{...base,time:2,speed:13,turn:1,reducedMotion:true});
  assert.ok(Math.abs(body.rotation.z)<Math.abs(roll)*.2);
  assert.ok(Math.abs(body.position.y)<.012);
  boat.dispose();
});

test('wake stays on the water through turns and clears with the boat on hide or disposal',()=>{
  const scene=new T.Scene(),boat=createSailboat(scene);
  for(let i=0;i<90;i++){
    const t=i/60;
    boat.update(1/60,{...base,x:base.x+10*Math.cos(t),z:base.z-10*Math.sin(t),speed:10,time:t,yaw:t,turn:-1});
  }
  const foam=scene.getObjectByName('trader-wake');
  assert.ok(foam.visible);
  const p=foam.geometry.attributes.position;
  for(let i=0;i<p.count;i++)assert.ok(Math.abs(p.getY(i)-seaLevel)<.04);
  assert.ok(p.getZ(0)<p.getZ(Math.floor(p.count/3)-1));
  boat.hide();
  assert.equal(foam.visible,false);
  assert.equal(scene.getObjectByName('sailboat').visible,false);
  boat.update(.02,{...base,speed:-4});
  check(scene);
  let released=0;
  const sail=scene.getObjectByName('jade-lateen');
  for(const item of [sail.material,sail.material.map,sail.geometry,foam.geometry,foam.material]){
    item.addEventListener('dispose',()=>released++);
  }
  boat.dispose();boat.dispose();boat.update(.04,base);
  assert.equal(released,5);
  assert.equal(scene.children.length,0);
});
