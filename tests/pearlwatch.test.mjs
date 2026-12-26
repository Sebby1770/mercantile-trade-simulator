import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from '../web/vendor/three.module.js';
import {createPearlwatch} from '../web/realm/pearlwatch.js';
import {createWorld,blocksAt,moveWithCollision,surfaceAt} from '../web/realm/world.js';
import {coastStone,port,landPort} from '../web/realm/coast.js';

function fixture(){
  const previous=globalThis.document;
  try{
    globalThis.document={createElement:()=>({getContext:()=>({fillRect(){},fillText(){},strokeRect(){}})})};
    const scene=new T.Scene(),world=createWorld(scene,{settings:{quality:'low'}});
    const watch=createPearlwatch(scene,world);
    return {world,watch};
  }finally{globalThis.document=previous;}
}
const {world,watch}=fixture();
const {x,z,dock}=port('pearl');
function travel(points,radius=.58){
  const p={x:points[0][0],z:points[0][1]};
  for(const [tx,tz] of points){
    moveWithCollision(p,tx-p.x,tz-p.z,world.colliders,radius);
    assert.ok(Math.hypot(p.x-tx,p.z-tz)<.01,'obstruction riding to '+tx+','+tz);
  }
}
test('Pearlwatch connects the inland roads, open fort and safe pier',()=>{
  for(const side of [-1.35,0,1.35]){
    travel([[-114,z+side],[dock[0],z+side],[-114,z+side]]);
    travel([[x+side,-155],[x+side,-217],[x+side,-155]]);
  }
  assert.equal(surfaceAt(...dock),.05);
  assert.equal(blocksAt(dock[0]-2,dock[1],world.colliders),true);
  assert.equal(blocksAt(-170,-199,world.colliders),true);
  assert.equal(blocksAt(-145,-219.5,world.colliders),true);
});
test('all three traders and the waystone are reachable from the compass',()=>{
  const traders=world.npcs.filter(n=>n.town==='pearl');
  assert.equal(traders.length,3);
  for(const t of traders){
    assert.equal(landPort(t)?.id,'pearl');
    travel([[x,z],[t.x,z],[t.x,t.z]]);
    assert.equal(blocksAt(t.x,t.z+Math.sign(t.z-z)*2.34,world.colliders),true);
  }
  travel([[x,z],[x,coastStone.z],[coastStone.x,coastStone.z]]);
});
test('the beacon sweeps at dusk and the district stays batched and culled',()=>{
  const {root,lens,update}=watch,cone=lens.getObjectByName('Sweeping light');
  update(.1,2,{x,z},1);
  const yaw=lens.rotation.y;
  assert.equal(cone.visible,false);
  update(.1,5,{x,z},0);
  assert.ok(cone.visible&&cone.material.opacity>.95);
  assert.notEqual(lens.rotation.y,yaw);
  root.updateMatrixWorld(true);
  let meshes=0,instances=0;
  root.traverseVisible(o=>{
    if(!o.isMesh)return;
    assert.ok(o.matrixWorld.elements.every(Number.isFinite));
    for(const a of Object.values(o.geometry.attributes))assert.ok(a.array.every(Number.isFinite));
    if(o.isInstancedMesh){
      instances+=o.count;
      assert.ok(o.instanceMatrix.array.every(Number.isFinite));
    }
    meshes++;
  });
  assert.ok(instances>1200&&meshes<56,'batched district meshes');
  update(.1,5.5,{x:x+180,z},1);
  const count=()=>root.children.reduce((n,o)=>n+(o.isInstancedMesh?o.count:0),0);
  assert.ok(count()<instances/3,'distant detail culled');
  update(.1,6,{x:215,z:155},1);
  assert.equal(root.visible,false);
  update(.1,7,{x,z},1);
  assert.equal(root.visible,true);
  assert.equal(count(),instances);
});
