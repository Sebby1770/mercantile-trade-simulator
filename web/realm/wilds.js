import * as T from '../vendor/three.module.js';
import {FRONTIERS} from './frontiers.js';
import {BOSSES} from './bosses.js';
import {foliageMaterial} from './materials.js';

const TAU = Math.PI * 2;

// One indexed mesh per primitive and material in each region. Instance tints
// let neighbouring trees, stones and cap clusters vary without new draws.
function nursery(scene,name){
  const root=new T.Group(), piles=new Map(), scratch=new T.Object3D(), color=new T.Color();
  root.name=name;
  scene.add(root);
  function plant(geo,mat,tint,x,y,z,w,h=w,d=w,yaw=0,lean=0,pitch=0){
    const key=geo.uuid+mat.uuid;
    if(!piles.has(key))piles.set(key,{geo,mat,transforms:[],colors:[]});
    const pile=piles.get(key);
    scratch.position.set(x,y,z);
    scratch.scale.set(w,h,d);
    scratch.rotation.set(pitch,yaw,lean,'YXZ');
    scratch.updateMatrix();
    pile.transforms.push(scratch.matrix.clone());
    pile.colors.push(color.set(tint).clone());
  }
  function finish(){
    for(const {geo,mat,transforms,colors} of piles.values()){
      const mesh=new T.InstancedMesh(geo,mat,transforms.length);
      transforms.forEach((m,i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,colors[i]);});
      mesh.castShadow=!mat.isMeshBasicMaterial;
      mesh.receiveShadow=true;
      if(mat.userData.depthMaterial)mesh.customDepthMaterial=mat.userData.depthMaterial;
      mesh.computeBoundingSphere();
      root.add(mesh);
    }
    piles.clear();
    return root;
  }
  return {plant,finish};
}

function canopy(map){
  const leaves=foliageMaterial({map,alphaTest:.42,sway:1,translucency:.55});
  const compile=leaves.onBeforeCompile;
  leaves.onBeforeCompile=shader=>{
    compile(shader);
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
      vec4 foliage=texture2D(map,vMapUv);
      diffuseColor*=vec4(vec3(.65+foliage.g*2.8),foliage.a);
    `);
  };
  leaves.customProgramCacheKey=()=>'frontier-foliage';
  return leaves;
}

export function buildWilds(scene,{random:rand,heightAt,obstacle,forest,clear}){
  const block=new T.BoxGeometry(), rock=new T.DodecahedronGeometry(1),
    trunk=new T.CylinderGeometry(.72,1,1,8), point=new T.OctahedronGeometry(),
    flat=new T.CylinderGeometry(1,1,1,8), ring=new T.TorusGeometry(1,.065,6,40),
    cap=new T.LatheGeometry([[.03,.08],[.52,.05],[1,0],[.89,.33],[.57,.63],[.27,.76],[0,.8]].map(v=>new T.Vector2(...v)),14),
    stone=new T.MeshStandardMaterial({roughness:.9,flatShading:true}),
    light=new T.MeshBasicMaterial(), skin=new T.MeshStandardMaterial({roughness:.46,side:T.DoubleSide}),
    leaves=canopy(forest.materials.leaves.map);
  const amber=[0xfeb82c,0xd95514,0xf48e18,0xffdd57], violet=[0xe089c2,0x7779b4,0xdf93f3,0x997acc];
  const choose=arr=>arr[Math.floor(rand()*arr.length)];
  return FRONTIERS.map(region=>{
    const {id,name}=region, lair=BOSSES[id], sun=id==='sun', bloom=id==='bloom';
    const {plant,finish}=nursery(scene,name);
    const crystal=bloom?0x98fff1:sun?0xffeb7b:0xffca52;

    function scatter(n,r,fn){
      for(let i=0,placed=0;placed<n && i<8*n;i++){
        const a=rand()*TAU,d=(region.radius-9)*Math.sqrt(rand());
        const x=region.x+Math.cos(a)*d,z=region.z+Math.sin(a)*d;
        if(clear(x,z,r)){fn(x,heightAt(x,z),z,placed);placed++;}
      }
    }
    if(id==='storm'){
      // Brass conductors and floating fragments frame the open arena.
      const cyan=0x68e3ff,gold=0xffc780,dark=0x223559,iron=0x5e6986;
      for(let i=0;i<12;i++){
        const a=TAU*i/12+.24,x=region.x+32*Math.sin(a),z=region.z+32*Math.cos(a),y=heightAt(x,z);
        if(!clear(x,z,1.3))continue;
        const h=i%3===0?18:7+rand()*5;
        plant(flat,stone,dark,x,y+.48,z,2.25,.95,2.25,a);
        plant(trunk,stone,iron,x,y+h/2,z,1.7,h,1.7,a);
        for(const v of [1,h-.9,h]){
          plant(flat,stone,dark,x,y+v,z,1.78,.6,1.78,a);
          plant(flat,light,v===1?gold:cyan,x,y+v+.31,z,1.68,.09,1.68,a);
        }
        for(let j=0;j<4;j++){
          const t=a+j*TAU/4;
          plant(block,light,cyan,x-1.54*Math.sin(t),y+h*.5,z-1.54*Math.cos(t),.14,h*.63,.14,t);
        }
        plant(point,light,cyan,x,y+h+2.2,z,.75,1.95,.75,a);
        plant(ring,stone,gold,x,y+h+2.2,z,2.5,2.5,2.5,a);
        obstacle(x,z,3.1,3.1);
      }
      for(let i=0;i<128;i++){
        const a=i*TAU/128,r=25.6,x=region.x+r*Math.sin(a),z=region.z+r*Math.cos(a);
        plant(block,i%4?stone:light,i%4?iron:cyan,x,9.04,z,1.18,.055,i%4?.33:1.5,a);
      }
      scatter(47,2.6,(x,y,z)=>{
        const h=3+rand()*14;
        for(let j=-2;j<=2;j++){
          const d=h*(1-.21*Math.abs(j));
          plant(trunk,stone,j%2?dark:iron,x+j,y+d*.47-1,z+j*.4,1.3,d,1.28,.3,-.15);
        }
        plant(point,light,cyan,x+.9,y+h-.5,z,.39,1.6,.4,.3,-.15);
        obstacle(x,z,3.6,2.5);
      });
      scatter(170,.25,(x,y,z,i)=>{
        const h=.24+rand()*.66;
        plant(rock,stone,dark,x,y+.13,z,h,.33,h);
        if(i%4===0)for(let j=-1;j<=1;j++)plant(point,light,cyan,x+j*.32,y+.53,z,.15,.42+h*.65,.18,i,j*.48);
      });
      for(let i=0;i<26;i++){
        const a=TAU*i/26,d=38+rand()*28,x=region.x+d*Math.sin(a),z=region.z+d*Math.cos(a),y=21+rand()*22,s=1.6+rand()*4.2;
        plant(rock,stone,iron,x,y,z,s,s*.4,s,a);
        plant(point,stone,dark,x,y-s*.89,z,s*.96,s*1.56,s*.92,a);
        plant(flat,light,cyan,x,y+.12,z,s*1.02,.14,s*1.02,a);
        for(let j=1;j<6;j++)plant(rock,stone,iron,x+j*.45,y-j*s*.52,z+j*.24,s*.13,s*.21,s*.13,j);
      }
      return {region,group:finish()};
    }
    function tree(x,y,z,s){
      const type=bloom?'willow':rand()<.73?'birch':'oak', t=forest.types[type], a=rand()*TAU;
      plant(t.trunk,t.trunkMaterial,0xffffff,x,y,z,s,s,s,a);
      plant(t.leaves,leaves,choose(bloom?violet:amber),x,y,z,s,s,s,a);
      obstacle(x,z,s*.52,s*.52);
    }
    function mushroom(x,y,z,s){
      const hue=choose([0xa546b5,0x7859c3,0xd861af,0x5944a0]),a=rand()*TAU;
      plant(trunk,skin,0x9f89b7,x,y+s*.75,z,s*.16,s*1.6,s*.16);
      plant(flat,light,crystal,x,y+s*1.49,z,s*.92,s*.065,s*.92,a);
      plant(cap,skin,hue,x,y+1.5*s,z,s,s,s,a);
      for(let i=0;i<8;i++){
        const t=i*TAU/8+a, r=i%2?.78:.43;
        plant(rock,light,i%2?0xffcae9:0xc4f8ff,x+s*Math.sin(t)*r,y+s*(i%2?1.94:2.205),z+s*Math.cos(t)*r,.075*s,.05*s,.085*s,t);
        if(s>1.5){
          const h=s*(.13+rand()*.52),px=x+s*Math.sin(t)*.75,pz=z+s*Math.cos(t)*.75;
          plant(trunk,skin,0x7a788e,px,y+s*1.49-h*.5,pz,.02,h,.02);
          plant(point,light,crystal,px,y+s*1.49-h,pz,.083,.19,.083);
        }
      }
      if(s>1.4)obstacle(x,z,s*.29,s*.29);
    }
    function mesa(x,y,z,s){
      const a=rand()*TAU, layers=[0x8e4333,0xb05933,0xd78a4e,0xad5e3d,0xe0a162,0xb05631,0xefad69];
      let h=y-s*.2;
      layers.forEach((tint,i)=>{
        const r=s*(1.15-i*.083+(i===6?.25:0)),hh=s*(i%2?.155:.37);
        plant(flat,stone,tint,x,h+hh/2,z,r,hh+.04,r*.88,a+i*.024);
        h+=hh;
      });
      obstacle(x,z,1.84*s,1.84*s);
    }
    function cactus(x,y,z,s){
      const tint=choose([0x428378,0x78985d,0x357163]);
      plant(flat,stone,tint,x,y+1.26*s,z,.25*s,2.6*s,.25*s);
      for(const side of [-1,1]){
        const dy=side>0?.65:1.2;
        plant(block,stone,tint,x+side*.37*s,y+s*dy,z,.64*s,.31*s,.33*s);
        plant(flat,stone,tint,x+side*.64*s,y+s*(dy+.45),z,.16*s,1.2*s,.16*s);
        plant(rock,stone,0xe74648,x+side*.64*s,y+s*(dy+1.1),z,.13*s,.18*s,.13*s);
      }
      obstacle(x,z,s*.53,s*.53);
    }

    // Flowering crystal spires, stepped solar pylons and branch archways
    // give each approach a different skyline. All supports are outside the lair.
    const forward=sun?-2.5:bloom?2.7:Math.PI/2;
    const base=sun?0xd99854:bloom?0x544369:0x716043, trim=sun?0x843e28:bloom?0x92759b:0xc6a576;
    for(let i=1;i<16;i++){
      const a=forward+i*TAU/16,r=lair.arena+5,x=lair.x+r*Math.sin(a),z=lair.z+r*Math.cos(a);
      if(!clear(x,z,.7))continue;
      const y=heightAt(x,z),h=i===8?12:i%4===0?9:3+rand()*4;
      const u=Math.cos(a),v=-Math.sin(a);
      if(bloom){
        obstacle(x,z,1.9,1.9);
        plant(rock,stone,base,x,y+.18,z,1.9,1.15,1.9);
        plant(point,skin,0x8155b2,x,y+h*.42,z,1.32,h*.62,1.32,a);
        for(let j=0;j<6;j++){
          const angle=a+TAU*j/6,dx=Math.sin(angle),dz=Math.cos(angle);
          plant(point,skin,j%2?0xa98ace:0xf679bf,x+dx,y+h*.51,z+dz,.58,h*.35,.47,angle,0,.47);
          plant(point,light,crystal,x+dx*1.42,y+h*.68,z+dz*1.42,.14,.44,.14,angle,0,.47);
        }
        plant(point,light,crystal,x,y+h,z,.38,.86,.38,a);
        if(i%4===0){
          for(let j=0;j<=32;j++){
            const q=j/32,theta=-.72*Math.PI+q*1.44*Math.PI,sz=Math.sin(q*Math.PI);
            const offset=-Math.cos(theta)*2.85;
            plant(rock,light,0xffc9ed,x+offset*u,y+h+4.6+Math.sin(theta)*2.85,z+offset*v,.1+.55*sz,.39,.1+.34*sz,a,-theta);
          }
          plant(point,light,crystal,x,y+h+4.4,z,.37,1.33,.37);
        }
      } else if(sun){
        obstacle(x,z,3.5,3.5);
        for(let j=0;j<5;j++){
          const d=4.5-j*.52;
          plant(block,stone,j===3?trim:base,x,y+.38*j,z,d,.42,d,a);
        }
        plant(block,stone,base,x,y+h/2+1.5,z,1.75,h,1.75,a);
        for(let j=0;j<=4;j++)plant(block,stone,trim,x,y+1.8+j*(h-.6)/4,z,1.85,.16,1.85,a);
        plant(block,light,crystal,x-Math.sin(a)*.95,y+h/2+1.5,z-u*.95,.15,h*.8,.08,a);
        plant(block,stone,trim,x,y+h+1.55,z,2.62,.47,2.62,a);
        plant(point,stone,0xfac262,x,y+h+1.9,z,1.74,2.25,1.74,a+Math.PI/4);
        if(i%4===0){
          plant(ring,light,crystal,x,y+h+6.8,z,2.48,2.48,2.48,a);
          plant(flat,light,0xffcb49,x,y+h+6.8,z,1.68,.35,1.68,a,0,Math.PI*.5);
          for(let j=0;j<16;j++){
            const theta=j*TAU/16, k=Math.cos(theta)*3.13;
            plant(point,stone,trim,x+u*k,y+h+6.8+Math.sin(theta)*3.13,z+v*k,.27,j%2?.42:.98,.27,a,theta-Math.PI/2);
          }
        }
      } else {
        obstacle(x,z,2,2);
        plant(rock,stone,0x695c44,x,y,z,1.86,1.57,1.95,a);
        plant(trunk,stone,0x573720,x,y+h/2,z,.85,h,.85,a);
        for(const side of [-1,1]){
          const k=side*1.58;
          plant(trunk,stone,0x61462b,x+k*u,y+h+.85,z+k*v,.37,4.42,.37,a,-side*1.08);
          plant(point,stone,trim,x+k*2*u,y+h+2.78,z+k*2*v,.32,2.14,.32,a,-side*.49);
          plant(point,stone,trim,x+k*1.3*u,y+h+2.15,z+k*1.3*v,.22,1.92,.22,a,side*.2);
          plant(trunk,stone,0x593827,x+k*1.78*u,y+h+.24,z+k*1.78*v,.037,2.6,.037);
          plant(rock,light,0xffad38,x+k*1.78*u,y+h-.99,z+k*1.78*v,.44,.56,.44);
          plant(point,stone,0x983e1b,x+k*1.78*u,y+h-1.56,z+k*1.78*v,.14,.38,.14);
        }
        plant(flat,stone,trim,x,y+h-.32,z,.76,.34,.76);
        plant(point,light,crystal,x,y+h+1.33,z,.55,1.36,.55,a);
      }
    }

    // A broken, flush mosaic defines the arena boundary without hindering movement.
    for(let j=0;j<96;j++){
      const a=j*TAU/96,r=lair.arena-.1,x=lair.x+r*Math.sin(a),z=lair.z+r*Math.cos(a);
      plant(block,stone,j%6===0?crystal:trim,x,heightAt(x,z)+.004,z,1.15,.05,j%6===0?1:.38,a);
    }

    if(sun){
      scatter(17,5.2,(x,y,z)=>mesa(x,y,z,2.3+rand()*3.7));
      scatter(69,1.4,(x,y,z)=>cactus(x,y,z,.5+rand()*.8));
    } else {
      scatter(bloom?58:148,1.6,(x,y,z)=>tree(x,y,z,bloom?.68+rand()*.52:.86+rand()*.7));
      if(bloom)scatter(60,2.75,(x,y,z,i)=>mushroom(x,y,z,i%4?1.75+rand()*2.1:4.5+rand()*2.25));
    }
    // Low ground clusters give scale without walls of collision at ankle height.
    scatter(310,.1,(x,y,z,i)=>{
      if(bloom && i%4===0){mushroom(x,y,z,.25+rand()*.38);return;}
      const s=.14+rand()*.44;
      plant(rock,stone,sun?0xb26b43:bloom?0x434766:0x756341,x,y,z,s*1.4,s*.7,s,rand()*TAU);
      const tint=sun?0xe6bb73:bloom?0x65bcb8:choose(amber);
      for(let j=0;j<6;j++){
        const a=j*TAU/6;
        plant(point,stone,tint,x+.27*Math.sin(a),y+s*.49,z+.27*Math.cos(a),s*.16,s*.94,s*.09,a,0,.52+rand()*.66);
      }
      if(i%3===0)plant(point,light,crystal,x,y+s*1.59,z,s*.13,s*.38,s*.13);
    });
    return {region,group:finish()};
  });
}
