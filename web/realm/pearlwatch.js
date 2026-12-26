import * as T from '../vendor/three.module.js';
import {cube,rod,gem,mesh,beam,mat,sides,spike,batchRig} from './sculpt.js';
import {projectedMaterial} from './materials.js';
import {proceduralTextures} from './textures.js';

const X=-145,Z=-190,pi=Math.PI,tau=2*pi;
const ivory=0xffefd5, chalk=0xf5f6e9, shell=0xd6cbad, slate=0x566679;
const jade=0x128778, deep=0x124959, lagoon=0x3dbfb1, blue=0x205275, coral=0xc54c38;
const gold=0xffc45a, brass=0xc68739, wood=0x60402e, timber=0x99603b, ink=0x243242;
const glaze=0x58e1c1, ashlar=0xf4fafe, plaster=0xfffdeb, oak=0xfceec8, paving=0xffeacf;
const warm=0xffdc90;
const circle=new T.CylinderGeometry(1,1,1,32);
const ball=new T.SphereGeometry(1,8,5);
const torus=new T.TorusGeometry(1,.085,5,24);
const cap=new T.CylinderGeometry(.5,.5,1,14,1,false,-pi/2,pi);
const drum=(g,c,x,y,z,r,h)=>mesh(g,circle,c,x,y,z,r,h,r);
const ring=(g,c,x,y,z,r)=>mesh(g,torus,c,x,y,z,r,r,r);
const orb=(g,c,x,y,z,r,h=r,d=r)=>mesh(g,ball,c,x,y,z,r,h,d);
function group(parent,x,y,z,yaw=0) {
  const g=new T.Group();
  g.position.set(x,y,z);g.rotation.y=yaw;
  parent.add(g);
  return g;
}

// The masonry, awnings and brasswork share only a handful of shapes. Keep
// the modelling transforms local, then instance by shape and surface finish.
function buildDistrict(plan,root,windows){
  const t=proceduralTextures();
  const plain=new T.MeshStandardMaterial({roughness:.85});
  const metallic=new T.MeshStandardMaterial({roughness:.36,metalness:.34});
  const leaves=new T.MeshStandardMaterial({roughness:.93,side:T.DoubleSide});
  const surfaces=new Map([[mat(warm),windows],[mat(gold),metallic],[mat(brass),metallic]]);
  for(const [color,key,scale,bounce] of [
    [ashlar,'stone',.27,2.6],[glaze,'roof',.35,2.3],[plaster,'plaster',.44,1.3],
    [oak,'planks',.46,1.2],[paving,'cobble',.27,1.5]
  ]){
    surfaces.set(mat(color),projectedMaterial(new T.Color().setScalar(bounce),t[key],scale,t[key+'Normal']));
  }
  const batches=new Map();
  plan.updateMatrixWorld(true);
  plan.traverse(o=>{
    if(!o.isMesh)return;
    const surface=o.geometry===frond?leaves:surfaces.get(o.material)??plain;
    const key=o.geometry.id+'-'+surface.id;
    if(!batches.has(key))batches.set(key,{geometry:o.geometry,surface,parts:[]});
    batches.get(key).parts.push(o);
  });
  const draws=[];
  for(const {geometry,surface,parts} of batches.values()){
    // Keep the skyline, cull tiny details out at sea. Larger pieces occupy
    // the start of each instance buffer so no matrices change on approach.
    if(!geometry.boundingSphere)geometry.computeBoundingSphere();
    const radius=geometry.boundingSphere.radius;
    const size=o=>radius*o.matrixWorld.getMaxScaleOnAxis();
    parts.sort((a,b)=>size(b)-size(a));
    const instance=new T.InstancedMesh(geometry,surface,parts.length);
    for(const [i,o] of parts.entries()){
      instance.setMatrixAt(i,o.matrixWorld);
      instance.setColorAt(i,o.material.color);
    }
    instance.castShadow=surface!==windows;
    instance.receiveShadow=true;
    instance.computeBoundingSphere();
    root.add(instance);
    draws.push({instance,mid:parts.filter(o=>size(o)>.46).length,far:parts.filter(o=>size(o)>1.54).length});
  }
  return distance=>{
    for(const {instance,mid,far} of draws){
      instance.count=distance>174?far:distance>98?mid:instance.instanceMatrix.count;
      instance.visible=instance.count>0;
    }
  };
}

function lantern(g,x,y,z){
  rod(g,warm,x,y,z,.18,.51).userData.lantern=true;
  for(const s of sides){
    rod(g,ink,x,y+s*.27,z,.223,.069);
    for(const a of sides)rod(g,brass,x+s*.126,y,z+a*.126,.016,.525);
  }
  spike(g,deep,[x,y+.3,z],[x,y+.53,z],.297);
  gem(g,gold,x,y-.36,z,.093,.148,.093);
}

// A single batch of warm haloes is inexpensive enough to keep on the pier
// and every market lantern. Occlusion by buildings still works at night.
function lamplight(plan,root,beacon){
  const vertices=[],offsets=[],indices=[];
  function spot(p,r){
    const j=vertices.length/3;
    for(const v of sides)for(const u of sides){
      vertices.push(p.x,p.y,p.z);
      offsets.push(u,v,r);
    }
    indices.push(j,j+1,j+2,j+2,j+1,j+3);
  }
  plan.traverse(o=>{
    if(o.userData.lantern)spot(new T.Vector3().setFromMatrixPosition(o.matrixWorld),1.37);
  });
  spot(beacon.position,7.25);
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geometry.setAttribute('offset',new T.Float32BufferAttribute(offsets,3));
  geometry.setIndex(indices);
  const dusk={value:0};
  const material=new T.ShaderMaterial({
    uniforms:{dusk},blending:T.AdditiveBlending,transparent:true,depthWrite:false,
    vertexShader:`attribute vec3 offset;
      varying vec2 point;
      void main(){
        vec4 eye=modelViewMatrix*vec4(position,1.);
        point=offset.xy;
        eye.xyz+=vec3(point,.281)*offset.z;
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader:`uniform float dusk;
      varying vec2 point;
      void main(){
        float falloff=max(0.,1.-length(point));
        gl_FragColor=vec4(1.,.56,.119,dusk*falloff*falloff*falloff*.55);
      }`
  });
  const halos=new T.Mesh(geometry,material);
  root.add(halos);
  return strength=>{
    dusk.value=strength;
    halos.visible=strength>.012;
  };
}

// A single pennant mesh drives all the mastheads. The lower fly ends in
// two points, with a woven gold-and-ivory chevron near the hoist.
function pennants(root){
  const pos=[],colors=[],weights=[],ix=[];
  function flag(g,x,y,z,size=1,cloth=jade) {
    rod(g,ink,x,y+1.65*size,z,.053*size,3.5*size);
    gem(g,gold,x,y+3.5*size,z,.134*size,.247*size,.134*size);
    g.updateWorldMatrix(true,false);
    const v=new T.Vector3();
    for(let i=0;i<18;i++){
      const shade=i===1||i===6?gold:i>=3&&i<5?ivory:cloth;
      const start=pos.length/3;
      for(let j=0;j<=4;j++)for(const u of [i/18,(i+1)/18]){
        const edge=j/4,fly=u*(1-.269*Math.max(0,1-2*Math.abs(edge-.5))*u**4);
        v.set(x,y+(3.32-edge*1.46-.24*fly)*size,z).applyMatrix4(g.matrixWorld);
        pos.push(v.x+fly*3.74*size,v.y,v.z+.91*fly*size);
        colors.push(...new T.Color(shade).toArray());
        weights.push(fly*size);
        if(j>0&&u===i/18){
          const n=start+2*j;
          ix.push(n-2,n,n+1,n-2,n+1,n-1);
        }
      }
    }
  }
  function finish(){
    const geo=new T.BufferGeometry();
    geo.setIndex(ix);
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    geo.setAttribute('bend',new T.Float32BufferAttribute(weights,1));
    geo.computeVertexNormals();
    const cloth=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:1});
    const wind={value:0};
    cloth.onBeforeCompile=s=>{
      s.uniforms.seaWind=wind;
      s.vertexShader=s.vertexShader.replace('#include <common>',
        '#include <common>\nuniform float seaWind; attribute float bend;')
        .replace('#include <begin_vertex>',`#include <begin_vertex>
          float cycle=3.81*seaWind-2.47*position.x+.49*position.y;
          transformed.z+=bend*(.44*sin(cycle)+.13*sin(cycle*2.3));
          transformed.y+=bend*.123*cos(cycle*.84);`);
    };
    const flags=new T.Mesh(geo,cloth);
    flags.name='Signal flags';
    root.add(flags);
    return wind;
  }
  return {flag,finish};
}

// A true cut-out arch, with solid spandrels and individual voussoirs.
function extrude(points){
  return new T.ExtrudeGeometry(new T.Shape(points.map(([x,y])=>new T.Vector2(x,y))),{depth:1,bevelEnabled:false});
}
const archTop=extrude([
  ...Array.from({length:17},(_,i)=>[-Math.cos(pi*i/16),Math.sin(pi*i/16)]),
  [1,1.58],[-1,1.58]
]);
const gable=extrude([[-1,0],[0,1],[1,0]]);
function arch(g,x,y,z,r,d){
  mesh(g,archTop,ashlar,x,y,z-d/2,r,r,d);
  for(const s of sides){
    cube(g,ashlar,x+s*(r+.31),y/2,z,.62,y,d);
    for(const yy of [.32,y-.18])cube(g,shell,x+s*(r+.31),yy,z,.91,.39,d+.33);
    for(let i=0;i<15;i++){
      const a=pi*(i+.5)/15;
      cube(g,i===7?gold:i%2?ivory:chalk,x+(r+.184)*Math.cos(a),y+(r+.184)*Math.sin(a),
        z+s*(d/2+.083),i===7?.664:.369,(r+.18)*.21,.222).rotation.z=a;
    }
  }
}

function windowBay(g,x,y,z,width=1){
  const a=group(g,x,y,z);
  a.scale.setScalar(width);
  cube(a,deep,0,0,0,1.1,1.43,.161);
  cube(a,warm,0,0,.087,.888,1.29,.028);
  for(const [c,r,t] of [[deep,.55,.161],[warm,.441,.18]])rod(a,c,0,.704,0,r,t).rotation.x=pi/2;
  cube(a,ink,0,.68,.11,1.081,.071,.055);
  cube(a,ink,0,.161,.12,.071,1.86,.062);
  cube(a,shell,0,-.8,.053,1.45,.16,.379);
}
function crest(g,x,y,z,size){
  const p=group(g,x,y,z);p.scale.setScalar(size);
  drum(p,deep,0,0,0,1,.143).rotation.x=pi/2;
  ring(p,gold,0,0,.096,.96);
  for(let i=0;i<8;i++){
    const a=group(p,0,0,.117);a.rotation.z=i*pi/4;
    mesh(a,gable,i%2?ivory:gold,0,0,0,.118,i%2?.643:.849,.046);
  }
  orb(p,chalk,0,0,.195,.263,.263,.183);
}

function spire(p,y,r,h){
  // Copper roofs flare at the eaves, with bright ribs and gilded finials.
  spike(p,deep,[0,y,0],[0,y+h*.36,0],r*1.12);
  spike(p,glaze,[0,y+.23,0],[0,y+h,0],r);
  rod(p,gold,0,y+.06,0,r*1.105,.096);
  for(let i=0;i<6;i++){
    const a=tau*i/6;
    beam(p,lagoon,[r*Math.sin(a),y+.23,r*Math.cos(a)],[0,y+h,0],.048);
  }
  rod(p,brass,0,y+h-.44,0,.224,.92);
  orb(p,gold,0,y+h,0,.32);
}
function tower(g,flag,x,z,h,r){
  const p=group(g,x,0,z);
  rod(p,ashlar,0,h/2,0,r,h);
  for(const [y,dr,dy,c] of [[.43,.28,.86,slate],[.97,.25,.18,shell],[h*.45,.12,.24,jade],
      [h-1.79,.22,.41,shell],[h-1.58,.36,.18,deep],[h-.679,.36,1.51,ashlar]]){
    rod(p,c,0,y,0,r+dr,dy);
  }
  for(let i=0;i<8;i++){
    const a=group(p,0,0,0,i*pi/4);
    for(const y of [h*.28,h*.69])windowBay(a,0,y,r*.975,.75);
    cube(a,ivory,0,h-1.95,r-.052,.451,.795,.45);
    gem(a,gold,0,h-2.01,r+.183,.136,.236,.098);
    cube(a,deep,0,h-.622,r+.303,.274,.834,.114);
  }
  spire(p,h,r+.45,r*2.15);flag(p,0,h+r*2.15,0,1.02);
}

function fortress(plan,flag,block){
  // The gatehouse looks straight down the southern avenue. Its walk-through
  // tunnel opens onto a colonnaded court and the admiral's open dais.
  const gate=group(plan,0,0,-17);
  arch(gate,0,3.19,0,2.85,3.8);
  for(const side of sides){
    block(side*3.18,-17,.84,4.11);
    const x=side*5.81;
    tower(plan,flag,x,-17,12,2.57);
    tower(plan,flag,side*18.5,-19.5,9.67,2.2);
    for(const [dx,z,r] of [[x,-17,2.57],[side*18.5,-19.5,2.2]]){
      block(dx,z,2*r+.51,1.405*r);block(dx,z,1.405*r,2*r+.51);
    }
    for(let i=0;i<6;i++){
      const dx=side*(8.1+i*1.653),z=-17.18-i*.408;
      const p=group(plan,dx,0,z,side*.241);
      cube(p,ashlar,0,2.81,0,1.72,5.62,1.77);
      block(dx,z,1.77,1.96);
      cube(p,slate,0,.341,0,1.73,.683,2.059);
      cube(p,shell,0,5.395,0,1.73,.36,2.01);
      cube(p,ivory,0,6.065,0,.869,1.033,1.64);
      if(i%2)windowBay(p,0,3.63,.85,.616);
      else {
        cube(p,jade,0,3.26,.922,1.105,3.31,.115);
        cube(p,jade,0,1.622,.922,.78,.78,.11).rotation.z=pi/4;
        cube(p,gold,0,4.953,.937,1.42,.105,.167);
        crest(p,0,3.43,.996,.444);
      }
    }
    cube(gate,deep,side*2.875,7.726,0,1.65,.27,4.08);
    lantern(gate,side*3.16,2.89,2.341);
    beam(gate,brass,[side*3.16,3.41,2.341],[side*3.16,3.94,1.92],.064);
  }
  cube(gate,ashlar,0,8.287,0,7.21,1.625,3.796);
  cube(gate,deep,0,9.147,0,7.57,.318,4.2);
  for(let i=-3;i<=3;i++)cube(gate,ivory,i*1.093,9.706,0,.641,1.066,3.931);
  crest(gate,0,7.82,2.091,1.355);
  const hall=group(plan,0,0,-27.57);
  cube(hall,ashlar,0,3.587,-3.688,24,7.174,.82);
  block(0,-31.258,24,.82);
  for(const s of sides){
    cube(hall,ashlar,s*11.672,3.57,0,.66,7.14,7.3);
    block(s*11.672,-27.57,.66,7.3);
    for(const dx of [3.2,7.38,11.48]){
      const x=dx*s;
      rod(hall,ivory,x,3.472,3.2,.364,6.91);
      for(const y of [.323,6.479])rod(hall,shell,x,y,3.2,.574,.55);
      block(x,-24.37,1.16,1.16);
    }
    for(const x of [3.05,5.74,8.43])windowBay(hall,s*x,3.97,-3.247,1.72);
    cube(hall,gold,s*1.902,.131,3.23,.127,.03,11.29);
    lantern(hall,s*2.166,3.14,-2.991);
  }
  cube(hall,blue,0,.093,3.23,4.173,.069,11.33);
  cube(hall,ivory,0,6.93,0,24.55,.58,8.74);
  for(const s of sides)cube(hall,glaze,0,8.433,s*2.338,25.8,.32,5.53).rotation.x=s*.536;
  cube(hall,deep,0,9.837,0,26.099,.25,.29);
  const dome=group(hall,0,0,0);
  drum(dome,ashlar,0,10.44,0,3.34,3.52);
  for(let i=0;i<8;i++)windowBay(group(dome,0,0,0,pi*i/4),0,10.94,3.298,.87);
  orb(dome,glaze,0,12.033,0,3.779,3.38,3.779);
  drum(dome,gold,0,12.21,0,3.825,.265);
  spire(dome,14.755,1.772,5.229);flag(dome,0,20,0,1.39,coral);
  cube(hall,paving,0,-.093,0,23.375,.264,7.257);
  for(const s of sides){
    for(const dx of [3.2,7.38,11.48]){
      for(const y of [1.069,5.82])rod(hall,gold,s*dx,y,3.2,.414,.143);
      cube(hall,deep,s*dx,6.552,0,.633,.394,7.08);
    }
    cube(hall,jade,s*9.41,4.615,3.192,1.758,4.347,.13);
    cube(hall,jade,s*9.41,2.442,3.192,1.248,1.248,.133).rotation.z=pi/4;
    crest(hall,s*9.41,4.213,3.333,.717);
  }
  cube(hall,brass,0,6.622,3.318,23.051,.168,.27);
  // The high seat, framed by a scallop shell of gilded ribs.
  for(let i=-4;i<=4;i++){
    const fan=group(hall,0,1.026,-2.971);
    fan.rotation.z=i*.218;
    orb(fan,i%2?gold:brass,0,1.35,0,.405,1.831,.226);
  }
  cube(hall,jade,0,1.778,-2.44,1.349,2.567,.437);
  crest(hall,0,2.353,-2.158,.51);
  cube(hall,brass,0,.59,-1.92,1.858,.91,1.418);
  cube(hall,coral,0,1.051,-1.92,1.77,.163,1.401);
  for(const s of sides){
    cube(hall,gold,s*.805,1.197,-1.927,.157,.534,1.37);
    orb(hall,ivory,s*.805,1.554,-1.31,.143);
  }
  block(0,-29.54,1.89,1.59);
}

function lighthouse(plan,root,flag,block){
  const x=-25,z=-9,g=group(plan,x,0,z);
  for(const s of sides)block(x,z,s<0?7.45:5.36,s<0?5.36:7.45);
  // Broad courses of lime and verdigris taper into the lantern balcony.
  for(let i=0;i<6;i++){
    const bottom=3.349-i*.245;
    mesh(g,new T.CylinderGeometry(bottom-.245,bottom,3.51,24),i%2?jade:ashlar,0,1.75+i*3.5,0);
    drum(g,ivory,0,i*3.5,0,bottom+.086,.222);
    for(let j=0;j<4;j++)windowBay(group(g,0,0,0,j*pi/2+i*pi/4),0,i*3.5+1.57,bottom-.122,.86);
  }
  for(const [y,r,h,c] of [[.315,3.762,.682,slate],[.779,3.588,.284,shell],
    [20.888,2.115,.424,ivory],[21.34,2.63,.483,shell],[21.673,3.065,.249,deep],
    [21.855,3.122,.116,gold],[22.193,2.167,.618,ashlar],[22.607,2.344,.231,brass],
    [26.048,2.429,.362,deep],[26.261,2.893,.219,gold]]){
    drum(g,c,0,y,0,r,h);
  }
  for(let i=0;i<16;i++){
    const p=group(g,0,0,0,i*pi/8);
    rod(p,ink,0,22.431,2.913,.062,1.083);
    if(i%2===0){
      rod(p,ink,0,24.302,2.101,.098,3.456);
      beam(p,deep,[0,19.707,1.831],[0,21.645,2.944],.143);
    }
    beam(p,brass,[0,22.942,2.913],[1.115,22.942,2.692],.077);
  }
  const door=group(g,0,0,0,pi/2);
  cube(door,deep,0,1.58,3.317,1.951,3.16,.165);
  cube(door,oak,0,1.419,3.414,1.542,2.782,.12);
  crest(door,0,2.095,3.502,.449);
  for(const s of sides)lantern(door,s*1.297,2.72,3.311);
  spire(g,26.378,2.699,4.707);
  flag(g,0,31,0,1.363,coral);

  // The Fresnel lamp and the volumetric beam share a rotating axis. A
  // feathered additive cone avoids a dynamic light or extra shadow map.
  const lens=group(root,x,24.287,z);
  lens.name='Rotating beacon';
  const lamp=new T.MeshStandardMaterial({color:gold,emissive:0xffb42b,roughness:.23});
  orb(lens,lamp,0,0,0,1.31,1.586,1.31);
  for(let i=-3;i<=3;i++)drum(lens,brass,0,i*.387,0,1.387-.044*i*i,.064);
  for(const s of sides){
    drum(lens,lamp,0,0,s*1.216,1.055,.418).rotation.x=pi/2;
    ring(lens,gold,0,0,s*1.42,1.067);
  }
  batchRig(lens,new Set(lens.children.filter(o=>o.material===lamp)));
  const haze=new T.MeshBasicMaterial({transparent:true,depthWrite:false,vertexColors:true,
    blending:T.AdditiveBlending,side:T.BackSide,toneMapped:false});
  const geo=new T.CylinderGeometry(7.69,.72,86,32,14,true);
  const colors=[];
  for(let i=0;i<geo.attributes.position.count;i++){
    const t=geo.attributes.position.getY(i)/86+.5;
    colors.push(1,.72,.284,(1-t)**2*.36);
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,4));
  geo.translate(0,43,0);geo.rotateX(pi/2+.062);
  const cone=new T.Mesh(geo,haze);
  cone.name='Sweeping light';
  lens.add(cone);
  return {lens,lamp,cone};
}

function balcony(g,x,y,z){
  cube(g,oak,x,y,z,3.682,.176,1.097);
  for(let i=-5;i<=5;i++)cube(g,deep,x+i*.328,y+.501,z+.419,.079,.968,.079);
  cube(g,jade,x,y+.989,z+.419,3.676,.126,.145);
  for(const s of sides){
    cube(g,deep,x+s*1.748,y+.477,z,.12,.934,.894);
    beam(g,wood,[x+s*1.352,y-.734,z-.494],[x+s*1.352,y,z+.424],.073);
  }
}
function house(g,block,x,z,angle,accent,tall){
  const p=group(g,x,0,z,angle);
  const d=3.22,h=tall?6.482:4.045;
  block(x,z,6.716,8.254);
  cube(p,plaster,0,h/2,0,8,h,2*d);
  cube(p,ashlar,0,.423,0,8.206,.857,2*d+.223);
  cube(p,accent,0,h-.055,0,8.489,.224,2*d+.387);
  mesh(p,gable,plaster,0,h,-d,4,2.79,d*2);
  const rear=group(p,0,0,-d,pi);
  crest(rear,0,h+.997,.043,.651);
  for(const dx of [-2.41,0,2.41]){
    windowBay(rear,dx,2.074,0,1.021);
    if(tall)windowBay(rear,dx,4.765,0,1.021);
  }
  if(tall)balcony(rear,0,3.491,.459);
  for(const side of sides){
    const r=cube(p,glaze,side*2.193,h+1.282,0,5.556,.238,7.681);
    r.rotation.z=-side*.611;
    cube(p,deep,side*4.431,h-.256,0,.204,.241,7.734);
    for(const s of sides)cube(p,accent,side*3.9,h/2,s*d,.216,h,.187);
    for(const zz of [-1.582,1.582]){
      const end=group(p,side*4,0,zz,side*pi/2);
      windowBay(end,0,2.257,0,.944);
      if(tall)windowBay(end,0,4.969,0,1);
    }
    const dx=side*2.477;
    windowBay(p,dx,2.071,d,.941);
    cube(p,accent,dx,1.19,d+.117,1.729,.289,.442);
    for(let i=0;i<7;i++){
      const a=dx+(i-3)*.213;
      orb(p,0x347457,a,1.381,d+.178,.206,.146,.19);
      gem(p,i%2?0xeb5283:0xfb8cad,a,1.476+i%3*.064,d+.297,.147,.185,.129);
    }
    if(tall)windowBay(p,dx,4.986,d,1.064);
    cube(p,accent,side*.96,1.59,d+.109,.194,3.267,.264);
  }
  cube(p,oak,0,1.444,d+.136,1.802,2.883,.246);
  cube(p,accent,0,3.044,d+.531,2.492,.126,1.343).rotation.x=.247;
  for(const y of [.356,2.587])cube(p,brass,0,y,d+.28,1.756,.093,.046);
  orb(p,gold,.587,1.326,d+.337,.107);
  cube(p,deep,0,h+2.845,0,.239,.208,7.859);
  cube(p,ashlar,2.313,h+1.923,-1.7,.892,2.544,.823);
  cube(p,accent,2.313,h+3.195,-1.7,1.157,.241,1.21);
  crest(p,0,h+.997,d+.058,.713);
  if(tall){
    windowBay(p,0,4.943,d,1.22);
    balcony(p,0,3.675,d+.452);
  }
  lantern(p,-1.115,2.382,d+.323);
}

function market(plan,block,x,z,yaw,color,kind){
  const p=group(plan,x,0,z,yaw);
  block(x,z,4.665,2.213);
  for(const s of sides){
    for(const t of sides){
      cube(p,wood,s*2.186,1.388,t*.986,.159,2.851,.159);
      cube(p,brass,s*2.186,2.548,t*.986,.203,.137,.208);
    }
    beam(p,wood,[s*2.186,2.051,.986],[s*1.469,2.832,.986],.075);
    cube(p,deep,0,2.862,s*.994,4.983,.191,.148);
    lantern(p,s*2.175,2.289,1.281);
    cube(p,oak,s*1.064,.533,0,2.125,1.02,1.964);
    cube(p,color,0,.551,s*.995,3.738,.788,.051);
    for(let i=-3;i<=3;i++)gem(p,gold,i*.474,.567,s*1.042,.121,.219,.061);
  }
  for(let i=-5;i<=5;i++){
    const c=i%2?ivory:color;
    for(const s of sides)cube(p,c,i*.449,3.222,s*.735,.455,.097,1.775).rotation.x=s*.541;
    mesh(p,cap,c,i*.449,2.753,1.474,.451,.086,.632).rotation.x=pi/2;
    cube(p,c,i*.449,2.773,1.476,.455,.123,.084);
  }
  cube(p,wood,0,1.053,0,4.61,.15,2.237);
  for(let i=-1;i<=1;i++){
    const xx=i*1.29;
    for(const s of sides){
      cube(p,timber,xx,1.203,s*.748,1.207,.233,.056);
      cube(p,timber,xx+s*.583,1.203,0,.068,.233,1.496);
    }
    if(kind==='fish'){
      for(let j=-2;j<=2;j++){
        const dz=j*.28;
        const fish=[0x8bc3c4,0xee9e82,0x5f98b8][i+1];
        orb(p,fish,xx,1.332,dz,.367,.125,.122);
        spike(p,fish,[xx-.489,1.336,dz],[xx-.289,1.336,dz],.139);
        orb(p,ink,xx+.229,1.406,dz+.044,.031);
      }
    }else if(kind==='spice'){
      rod(p,brass,xx,1.374,0,.489,.403);
      orb(p,[0xc94323,0xffbb39,0x9fc64d][i+1],xx,1.566,0,.462,.259,.465);
      for(let j=-1;j<=1;j++)orb(p,coral,xx+j*.274,1.332,.579,.129);
    }else{
      for(let j=0;j<4;j++){
        ring(p,shell,xx,1.24+j*.066,.16,.375).rotation.x=pi/2;
      }
      rod(p,[coral,jade,blue][i+1],xx,1.422,-.466,.201,1.049).rotation.z=pi/2;
    }
  }
}

function pier(plan,block,flag){
  // Deck edge exactly x = -183, y = .05. Keep all of the centreline open.
  for(let i=0;i<26;i++){
    const x=-37.75+i*.5;
    cube(plan,i%3?oak:timber,x,-.039,0,.497,.178,6);
    for(const s of sides)rod(plan,ink,x,.055,s*2.371,.028,.011);
  }
  for(const s of sides){
    const z=s*2.752;
    cube(plan,wood,-31.581,-.349,z,13.119,.379,.412);
    for(let i=0;i<5;i++){
      const x=-37.653+i*3.082;
      rod(plan,wood,x,-.451,z,.218,3.344);
      rod(plan,brass,x,1.113,z,.246,.116);
      for(const dy of [.799,.864,.929])rod(plan,shell,x,dy,z,.241,.056);
      block(x,z,.456,.456);
      if(i===0||i===4)lantern(plan,x,1.563,z);
    }
    for(let i=0;i<4;i++){
      const x=-37.653+i*3.082;
      const at=t=>[x+t*3.082,.916-1.859*t*(1-t),z];
      for(let j=0;j<8;j++)beam(plan,shell,at(j/8),at((j+1)/8),.043);
    }
    block(-31.462,z,12.349,.146);
    rod(plan,wood,-29.749,2.949,z,.119,5.994);
    flag(plan,-29.749,5.862,z,.888,s<0?jade:coral);
  }
}

function signboard(plan,root){
  const x=-29.749;
  cube(plan,wood,x,5.67,0,.254,.216,6.193);
  cube(plan,deep,x,4.739,0,.172,1.012,4.532);
  for(const side of sides){
    beam(plan,timber,[x,4.79,side*2.752],[x,5.68,side*1.688],.079);
    rod(plan,brass,x,5.467,side*1.597,.038,.55);
    cube(plan,gold,x,4.739+side*.47,0,.247,.068,4.555);
    lantern(plan,x,3.774,side*2.397);
    beam(plan,brass,[x,4.258,side*2.398],[x,4.689,side*2.754],.039);
    gem(plan,gold,x,4.738,side*2.269,.126,.483,.224);
  }
  if(typeof document==='undefined')return;
  const canvas=document.createElement('canvas');
  canvas.width=1024;canvas.height=192;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#124959';ctx.fillRect(0,0,1024,192);
  ctx.textAlign='center';ctx.fillStyle='#ffecbe';
  ctx.font='bold 129px Georgia, serif';
  ctx.fillText('PEARLWATCH',512,144,942);
  const texture=new T.CanvasTexture(canvas);
  texture.colorSpace=T.SRGBColorSpace;
  texture.anisotropy=4;
  const material=new T.MeshBasicMaterial({map:texture});
  const board=new T.PlaneGeometry(4.283,.804);
  for(const side of sides){
    const sign=new T.Mesh(board,material);
    sign.position.set(x+side*.098,4.739,0);
    sign.rotation.y=side*pi/2;
    root.add(sign);
  }
}

function quay(plan,block){
  // White seawalls, fenders and brass cleats overlook the tide.
  for(const side of sides){
    const p=group(plan,-30.441,0,side*16.521);
    cube(p,ashlar,0,-.39,0,1.094,1.537,26.59);
    cube(p,shell,0,.379,0,1.199,.207,26.599);
    block(-30.441,side*16.521,1.159,26.59);
    for(let i=-3;i<=3;i++){
      rod(p,wood,-.522,-.131,i*4.21,.273,1.718);
      rod(p,brass,-.522,.687,i*4.21,.314,.107);
      if(i%2===0)ring(p,ink,-.826,-.132,i*4.21,.435).rotation.y=pi/2;
    }
  }
  for(const [x,z,yaw] of [[-23,6,.137],[12,-9.041,-.227],[-24.4,14.71,.317]]){
    block(x,z,2.868,1.422);
    const stack=group(plan,x,0,z,yaw);
    for(const [dx,h] of [[-.63,.61],[.63,.61],[.428,1.81]]){
      cube(stack,oak,dx,h,0,1.216,1.197,1.233);
      for(const s of sides){
        cube(stack,wood,dx+.422*s,h,0,.112,1.231,1.292);
        cube(stack,timber,dx,h+.483*s,0,1.23,.124,1.323);
        beam(stack,timber,[dx-.393,h-.464,.649*s],[dx+.393,h+.464,.649*s],.049);
      }
      gem(stack,gold,dx,h,.687,.142,.179,.048);
    }
  }
}

function gardens(plan,block){
  for(const [x,z,w] of [[6,21.56,6.78],[-6,21.56,6.78],[14.49,19.2,4.316],
    [-13.39,17.91,6.26],[-13.39,28.183,5.6]]){
    block(x,z,1.173,w);
    cube(plan,ashlar,x,.255,z,1.176,.546,w);
    cube(plan,ivory,x,.522,z,1.227,.154,w+.139);
    cube(plan,wood,x,.601,z,1.047,.087,w-.147);
    for(let i=0;i<w/.363;i++){
      const dz=z-w*.5+.251+i*.347;
      for(const s of sides){
        const dx=x+s*.201,h=.745+Math.sin(i*2+s)*.099;
        orb(plan,i%2?0x47875a:0x437c4b,dx,h,dz,.327,.272,.308);
        gem(plan,[0xf55a86,ivory,coral,gold][(i+s+2)%4],dx,h+.247,dz,.139,.193,.149);
      }
    }
  }
}

function crane(g,block,x,z){
  const p=group(g,x,0,z);
  block(x,z,2.015,2.015);
  drum(p,ashlar,0,.449,0,1.135,.929);
  drum(p,brass,0,.968,0,1.165,.133);
  cube(p,oak,0,3.819,0,.565,6.151,.565);
  cube(p,wood,-1.179,5.465,0,5.52,.396,.516);
  beam(p,wood,[0,1.716,0],[-3.523,5.435,0],.186);
  for(const s of sides){
    beam(p,shell,[0,6.724,s*.18],[-3.79,5.602,s*.18],.036);
    rod(p,deep,0,2.133,s*.432,.53,.447).rotation.x=pi/2;
    ring(p,brass,0,2.132,s*.647,.51);
    rod(p,brass,-3.65,5.621,s*.23,.244,.144).rotation.x=pi/2;
    beam(p,shell,[-3.646,5.538,s*.226],[-3.646,3.089,s*.479],.044);
    cube(p,wood,-3.644,2.426,s*.562,1.274,1.214,.097);
  }
  cube(p,oak,-3.647,2.431,0,1.217,1.254,1.246);
  for(const y of [1.887,2.98])cube(p,brass,-3.647,y,0,1.282,.143,1.321);
  rod(p,brass,0,6.976,0,.292,.154);
  lantern(p,0,7.398,0);
  for(const dx of [1.942,3.09]){
    rod(p,timber,dx,.681,1.093,.53,1.324);
    for(const y of [.178,1.138])rod(p,ink,dx,y,1.093,.548,.084);
    block(x+dx,z+1.093,1.019,1.019);
  }
}

// Each leaflet bends along a curved spine with a parted outer edge. A single
// double-sided geometry carries every shade, length and droop in the grove.
const frond=(()=>{
  const geo=new T.BufferGeometry(),points=[],indices=[];
  for(let i=0;i<=18;i++){
    const u=i/18,span=Math.sin(u*pi)**.72*(i%2?.326:.492);
    const y=3.477*u-4.67*u*u,z=3.19*u;
    points.push(-span,y-.621*span,z+.461*span,0,y,z,span,y-.578*span,z+.531*span);
    if(!i)continue;
    for(const a of [i*3-3,i*3-2])indices.push(a,a+3,a+1,a+1,a+3,a+4);
  }
  geo.setIndex(indices);
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
  geo.computeVertexNormals();
  return geo;
})();

function palm(plan,block,x,z,height,lean){
  const p=group(plan,x,0,z);
  block(x,z,1.353,1.353);
  rod(p,shell,0,.285,0,.75,.59);
  rod(p,jade,0,.604,0,.795,.154);
  for(let i=0;i<7;i++){
    const point=v=>[lean*v*v,height*v,0];
    beam(p,i%2?wood:timber,point(i/7),point((i+1)/7),.275-i*.016);
  }
  const crown=group(p,lean,height,0);
  for(let i=0;i<14;i++){
    const a=group(crown,0,0,0,i*2.394+height);
    const shade=[0x369266,0x24784f,0x539941,0x6ca651][i%4];
    const leaf=mesh(a,frond,shade,0,0,0,1,.821+i%4*.087,.82+i%3*.137);
    leaf.rotation.x=.58-(i%5)*.219;
  }
  for(let i=-1;i<=1;i++)orb(crown,0xb47e2d,i*.271,-.18,.248,.223,.286,.214);
}

function pavingStones(plan){
  // The compass rose is flush with the plaza and points true north.
  cube(plan,paving,0,-.083,-2.013,37.22,.314,26.17);
  cube(plan,paving,-21.905,-.1,0,7.41,.307,5.99);
  cube(plan,paving,0,-.106,-20.981,26.253,.317,11.842);
  cube(plan,paving,0,-.09,20.569,7.34,.326,19.184);
  for(const s of sides){
    cube(plan,shell,s*3.724,.047,20.611,.263,.099,19.31);
    cube(plan,jade,s*3.258,.074,20.568,.129,.019,19.21);
    for(let i=0;i<9;i++)cube(plan,gold,s*3.256,.093,12.17+i*2.08,.348,.018,.348).rotation.y=pi/4;
  }
  for(const [r,c,y] of [[4.322,ivory,.083],[4.136,deep,.09],[3.801,gold,.097],[3.679,blue,.105]]){
    drum(plan,c,0,y-.079,0,r,.158);
  }
  const rose=group(plan,0,.122,0);
  rose.rotation.x=-pi/2;
  for(let i=0;i<16;i++){
    const spike=group(rose,0,0,.004*(i%4));
    spike.rotation.z=i*pi/8;
    const r=i%2?1.983:i%4?2.671:3.539;
    mesh(spike,gable,i%2?jade:i===0?coral:ivory,0,0,0,.473,r,.007);
    mesh(spike,gable,gold,0,.07,.018,.168,r*.85,.008);
  }
  drum(plan,brass,0,.153,0,.724,.102);
  drum(plan,ivory,0,.199,0,.543,.044);
}

export function createPearlwatch(scene,world){
  const root=group(scene,X,0,Z),plan=new T.Group();
  root.name='Pearlwatch';
  const windows=new T.MeshStandardMaterial({emissive:0xffab49,roughness:.56});
  const {flag,finish}=pennants(root);
  function block(x,z,w,d){
    world.colliders.push({x1:X+x-w/2,x2:X+x+w/2,z1:Z+z-d/2,z2:Z+z+d/2});
  }
  pavingStones(plan);
  fortress(plan,flag,block);
  const {lens,lamp,cone}=lighthouse(plan,root,flag,block);
  pier(plan,block,flag);
  signboard(plan,root);
  quay(plan,block);
  gardens(plan,block);
  market(plan,block,-8,7.335,pi,jade,'fish');
  market(plan,block,8,7.335,pi,coral,'spice');
  market(plan,block,-12,-7.335,0,blue,'chandlery');
  for(const args of [
    [21.75,-8.557,-pi/2,blue,true],[21.75,8.628,-pi/2,coral,true],
    [21.75,18.423,-pi/2,jade,false],[21.75,28.288,-pi/2,blue,true],
    [-18.59,18.423,pi/2,blue,true],[-18.59,28.288,pi/2,coral,false]
  ])house(plan,block,...args);
  crane(plan,block,-28.794,11.617);
  for(const args of [[-6,17.25,5.04,-.76],[6,17.25,5.59,.77],[-6,26,6.09,.75],[6,26,5.14,-.52],
    [-18.23,5.38,6.71,1.27],[15,-7.74,5.69,-.68],[-27.684,21,6.91,-1.43],[14.892,24,5.84,.83]]){
    palm(plan,block,...args);
  }
  const detail=buildDistrict(plan,root,windows);
  const glow=lamplight(plan,root,lens);
  const wind=finish();
  function update(dt,time,position,daylight){
    const distance=Math.hypot(position.x-X,position.z-Z);
    root.visible=distance<284;
    if(!root.visible)return;
    detail(distance);
    wind.value=time;
    const dusk=1-T.MathUtils.smoothstep(daylight,.066,.59);
    glow(dusk*(1-T.MathUtils.smoothstep(distance,72,174)));
    windows.emissiveIntensity=.242+1.269*dusk;
    lamp.emissiveIntensity=.617+3.17*dusk;
    lens.rotation.y=time*.596;
    cone.material.opacity=dusk;
    cone.visible=dusk>.015;
  }
  update(0,0,{x:X,z:Z},1);
  return {root,lens,update};
}
