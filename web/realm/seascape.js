import * as T from '../vendor/three.module.js';
import {ports,flotsam,shore,seaLevel,relics,throne,compassParts} from './coast.js';
import {cube,rod,gem,mat,mesh,orb,beam,spike,hoop,joint,stone,batchRig,cone,sides} from './sculpt.js';

const TAU=Math.PI*2;
const brass=mat(0xe8b455,.42),glow=mat(0xffc75a,.1,1.4),jade=mat(0x46edcb,.2,.45);
const oak=0x724526,wood=0x9e6337,ivory=0xffe5b3,navy=0x16394c,teal=0x15727a;
function ocean(group){
  // The same signed shoreline as the boat's keel drives shallow water,
  // moving foam and the deep-blue channels between islands.
  const g=new T.PlaneGeometry(240,280,160,185);
  g.rotateX(-Math.PI/2);g.translate(-288,seaLevel,-274);
  const a=g.attributes.position,depth=new Float32Array(a.count);
  for(let i=0;i<a.count;i++)depth[i]=-shore(a.getX(i),a.getZ(i));
  g.setAttribute('depth',new T.BufferAttribute(depth,1));
  const uniforms={time:{value:0},light:{value:1},mist:{value:new T.Color(0xb8daca)}};
  const m=new T.ShaderMaterial({uniforms,vertexShader:`
    attribute float depth;
    uniform float time;
    varying vec3 pos;
    varying float coast;
    void main(){
      pos=position;
      coast=depth;
      pos.y+=sin(pos.z*.8+time*1.7)*.065+sin(pos.x*.6+pos.z*.4-time)*.048;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(pos,1.);
    }`,
    fragmentShader:`
    varying vec3 pos;
    varying float coast;
    uniform float time,light;
    uniform vec3 mist;
    float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
    float ripple(vec2 p){
      vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
      return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
    }
    void main(){
      vec2 x=pos.xz;
      vec3 view=normalize(cameraPosition-pos);
      float big=ripple(x*.32+vec2(.12,.27)*time);
      float grain=ripple(x*vec2(1.3,3.6)+big*2.+vec2(-.8,1.)*time);
      float wave=ripple(x*vec2(.86,1.96)-vec2(.1,.85)*time);
      float foam=coast+grain*.64+sin(time*1.7+big*6.)*.44;
      float facing=pow(1.-max(.0,view.y),3.);
      vec3 color=mix(vec3(.025,.46,.32),vec3(.002,.071,.122),smoothstep(1.,22.,coast+big*5.));
      color+=vec3(.019,.096,.12)*(big-.4)+vec3(.006,.037,.042)*grain;
      color=mix(color,vec3(.12,.32,.48),facing*.3);
      float band=1.-smoothstep(.12,.58,abs(foam-2.13));
      color=mix(color,vec3(.72,1.,.96),max(band*.72,1.-smoothstep(1.,1.9,foam)));
      color+=vec3(.32,.75,.82)*smoothstep(.81,.92,wave*.57+grain*.43);
      float shimmer=smoothstep(.939,.99,grain)*(.5+wave)*smoothstep(.32,.75,big);
      color+=vec3(2.1,1.87,1.42)*shimmer;
      color*=vec3(.081,.146,.26)+light*1.27;
      color=mix(color,mist,smoothstep(88.,250.,distance(cameraPosition,pos)));
      gl_FragColor=vec4(color,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`});
  const water=new T.Mesh(g,m);group.add(water);return uniforms;
}
function palms(group,x,z,h,lean=1){
  const base=[x,-.04,z],top=[x+lean,h,z];
  beam(group,oak,base,top,.21);
  for(let i=1;i<12;i++)rod(group,wood,x+lean*i/12,h*i/12,z,.232,.095);
  for(let i=0;i<11;i++){
    const angle=2.4*i,a=Math.cos(angle),b=Math.sin(angle),len=h*(.47+.09*(i%3));
    const v=[top[0]+a*len*.46,h+1+(i%3)*.38,z+b*len*.46];
    const tip=[top[0]+a*len,h-.4+(i%4)*.46,z+b*len];
    const leaf=[0x30964f,0x67a23d,0x198674,0x26744c][i%4];
    spike(group,leaf,v,top,.44);spike(group,leaf,v,tip,.44);
    if(i<3)orb(group,0x865529,top[0]+a*.27,h-.19,z+b*.27,.23,.29,.23);
  }
}
function landing(g,t){
  const [x,z]=t.dock,alongX=t.x!==x;
  const dx=Math.sign(t.x-x),dz=Math.sign(t.z-z);
  for(let i=0;i<20;i++){
    const u=x+dx*.52*i,v=z+dz*.52*i;
    cube(g,i%2?wood:0xad7946,u,-.06,v,alongX?.5:5.3,.2,alongX?5.3:.5);
    for(const sign of sides){
      const a=u+dz*2.57*sign,b=v+dx*2.57*sign;
      if(i%6===0){
        rod(g,oak,a,-.7,b,.19,3.1);
        rod(g,brass,a,.74,b,.21,.1);
        if(!i){rod(g,navy,a,1.01,b,.165,.53);orb(g,glow,a,1.42,b,.19,.28,.19);}
      }
    }
  }
}
function island(g,t,wall){
  const {x,z,r,id}=t;
  landing(g,t);
  for(let i=0;i<36;i++){
    const angle=i*TAU/36,u=x+Math.cos(angle)*(r-.45),v=z+Math.sin(angle)*(r-.45);
    if(Math.hypot(u-t.dock[0],v-t.dock[1])<9)continue;
    stone(g,i%2?0x988878:0xd2b389,u,-.48,v,.7+i%3*.43,.59+i%6*.1,1.4).rotation.y=angle;
  }
  if(id==='gull'){
    for(const [a,b,h] of [[-7,-7,7],[-4,9,6],[6,7,7],[7,-6,5.5],[-11,3,5]]){
      palms(g,x+a,z+b,h,a*.26);wall(x+a,z+b,.5,.5);
    }
    for(const sign of sides){
      const u=x-2,v=z+sign*4.2;
      cube(g,wood,u,.42,v,6,.42,4.65);
      for(const s of sides)for(const n of sides){
        rod(g,oak,u+s*2.64,1.8,v+n*1.92,.14,4.42);
        rod(g,brass,u+s*2.64,3.59,v+n*1.92,.16,.19);
      }
      for(const b of sides)cube(g,0xba7231,u,4.43,v+b*1.45,7,.28,3.8).rotation.x=b*.46;
      for(let i=0;i<13;i++)cube(g,i%2?0x885126:0xf8b65d,u-3+i*.5,3.55,v-2.98,.41,.61,.23);
      for(let j=0;j<3;j++){
        cube(g,[0x2645a4,0x7244ae,0x178bc4][j],u+2.71,2.53,v-1.2+1.22*j,.07,2.45,1);
        gem(g,ivory,u+2.79,2.6,v-1.2+1.22*j,.04,.54,.38);
      }
      wall(u,v,6,4.65);
    }
    for(let i=0;i<5;i++)stone(g,0x806459,x-9+Math.sin(i*2)*1.4,1,z+Math.cos(i*2)*1.4,2,3+i*1.5,2);
    wall(x-9,z,4.5,5);
  }else if(id==='wind'){
    for(let i=0;i<9;i++){
      const a=-2.95+i*.36,u=x+Math.cos(a)*9,v=z+Math.sin(a)*9;
      const h=2+i%5*1.2;
      stone(g,0x425c65,u,1,v,2,h,1.83);wall(u,v,2.8,2.8);
      for(const s of sides)gem(g,jade,u+s*.85,1+h,v,.81,2+i%4,.79).rotation.z=-s*.2;
    }
    for(let n=0;n<3;n++){
      const h=n*3.7+.28,r=4.8-n*1.22;
      cube(g,navy,x,h,z,r*1.7,.5,r*1.7);
      for(const a of sides)for(const b of sides){
        rod(g,0xb23920,x+r*.66*a,h+1.63,z+r*.66*b,.24,3.4);
        orb(g,glow,x+r*.77*a,h+2.25,z+r*.77*b,.29,.52,.29);
      }
      for(let j=0;j<3;j++){
        mesh(g,cone,j===0?brass:teal,x,h+3.84+j*.27,z,r*1.55-j*.57,1.56,r*1.55-j*.57).rotation.y=Math.PI/4;
      }
    }
    spike(g,brass,[x,11.5,z],[x,14.9,z],.5);
    wall(x,z,7.95,7.95);
  }else{
    // Broken aqueduct high above the combat disc. A breach faces the landing.
    const rim=26.8;
    for(let j=2;j<=30;j++){
      const a=j*TAU/32,u=x+Math.cos(a)*rim,v=z+Math.sin(a)*rim;
      const h=j>12&&j<24?8.5:1.4+j%4*1.82;
      rod(g,0xb29d82,u,h/2,v,.8,h);
      for(const y of [.3,h-.15])rod(g,ivory,u,y,v,1.07,.47);
      if(j>12&&j<23){
        const b=a+Math.PI/32;
        cube(g,ivory,x+Math.cos(b)*26.6,h+.38,z+Math.sin(b)*26.6,2,.85,5.6).rotation.y=-b;
        rod(g,brass,u,h+1,v,.6,1.28);gem(g,jade,u,h+2.4,v,.48,1,.48);
      }
      wall(u,v,1.4,1.4);
      const coral=j%2?0xf05243:0xe45690;
      for(let i=-2;i<=2;i++){
        const b=[u+i*.93,1.35+Math.cos(i*j)*.85,v+.73];
        beam(g,coral,[u,0,v+1],b,.164);
        for(const s of sides)spike(g,coral,b,[b[0]+s*.48,b[1]+.69,b[2]-.34],.12);
      }
    }
    for(const r of [11,20,20.42])hoop(g,0xb78440,x,.06,z,r,.061).rotation.x=Math.PI/2;
    for(let i=0;i<12;i++){
      const a=i*TAU/12;
      const tile=cube(g,0xb5a189,x+Math.cos(a)*16,.03,z+Math.sin(a)*16,3.8,.09,3.8);
      tile.rotation.y=-a+Math.PI*.25;
    }
  }
}

function chest(group,x,z){
  const c=joint(group,'flotsam',x,seaLevel,z);
  cube(c,oak,0,.18,0,1.5,.84,.88);
  cube(c,wood,0,.67,0,1.56,.22,.99);
  for(const s of sides)cube(c,brass,s*.51,.38,0,.114,.87,1.015);
  gem(c,glow,0,1.59,0,.29,.56,.29);
  hoop(c,brass,0,1.59,0,.58,.035);
  return batchRig(c);
}
export function createSeascape(scene,world){
  const g=joint(scene,'Jade Coast');
  const sea=ocean(g);
  function wall(x,z,w,d){world.colliders.push({x1:x-w/2,x2:x+w/2,z1:z-d/2,z2:z+d/2});}
  for(const t of ports.slice(1)){
    const isle=joint(g,t.name);
    island(isle,t,wall);
    batchRig(isle);
  }
  const needles=[...relics,throne].map(item=>{
    const {x,z,color}=item;
    const base=joint(g,item.name,x,0,z);
    const relic=joint(base,'Needle',0,1.34,0);
    if(item!==throne){
      rod(base,navy,0,.38,0,.24,.76);rod(base,brass,0,.17,0,.45,.29);rod(base,brass,0,.74,0,.37,.14);
    }
    hoop(relic,brass,0,0,0,.49,.035);
    gem(relic,color?mat(color,.21,1.43):glow,0,0,0,.13,.43,.12);
    orb(relic,ivory,0,0,0,.105);
    for(let i=0;i<8;i++)gem(relic,glow,Math.cos(i*Math.PI/4)*.61,Math.sin(i*Math.PI/4)*.61,0,.043);
    batchRig(relic);
    return {relic,item};
  });
  const chests=flotsam.map(p=>chest(g,...p));
  const beacons=ports.map(t=>{
    const b=joint(g,t.id,t.berth[0],seaLevel,t.berth[1]);
    for(const r of [6.85,7.25])hoop(b,glow,0,.22,0,r,.064).rotation.x=Math.PI/2;
    const gemTop=gem(b,glow,0,6.3,0,.51,.94,.51);
    const dial=hoop(b,glow,0,6.3,0,1.19,.055);
    return {b,t,gemTop,dial};
  });
  // Beyond the navigable waters, distant spires break up the horizon.
  const cliffs=joint(g,'Sea stacks');
  for(let i=0;i<56;i++){
    const k=i%28,side=i<28,far=-323-Math.sin(i*5)*13,q=-340+k*5.9;
    const x=side?far:q,z=side?q:far,h=3+Math.pow(Math.sin(i*1.35),4)*16;
    stone(cliffs,i%3?0x5f7772:0x60777f,x,0,z,4+i%3,h,5.9);
    if(i%4===0)stone(cliffs,0x598154,x,h*.83,z,3.4,h*.22,4.1);
  }
  batchRig(cliffs);
  // Passing gulls bank around the cliffs in small, staggered groups.
  const flock=Array.from({length:12},()=>{
    const bird=joint(g,'Gull');
    orb(bird,ivory,0,0,0,.14,.11,.42);
    spike(bird,0xea9a32,[0,0,-.36],[0,-.014,-.62],.078);
    const wings=sides.map(s=>{
      const wing=joint(bird,'Wing');
      spike(wing,ivory,[s*.5,.13,0],[0,0,0],.15);
      spike(wing,navy,[s*.49,.13,0],[s*1.02,.06,.1],.115);
      return wing;
    });
    return {bird,wings};
  });
  return {
    hideMarkers(){for(const {b} of beacons)b.visible=false;},
    update(s,time,daylight,settings){
      const {x,z,yaw}=s.position;
      g.visible=x<85&&z<100&&Math.hypot(x+210,z+210)<350;
      if(!g.visible)return;
      const now=settings.reducedMotion?time*.28:time;
      sea.time.value=now;sea.light.value=daylight;sea.mist.value.copy(scene.fog.color);
      for(const {relic,item} of needles){
        relic.visible=item===throne?compassParts(s)===3&&!s.coast.compass:!s.coast.relics.includes(item.id);
        relic.rotation.y=now*1.5;
        relic.position.y=1.36+.12*Math.sin(now*2.5);
      }
      for(const [i,c] of chests.entries()){
        c.visible=!s.coast.salvage.includes(i);
        c.position.y=seaLevel+.11*Math.sin(now*2+i);c.rotation.y=now*.62+i;
      }
      for(const {b,t,gemTop,dial} of beacons){
        b.visible=s.coast.sailing&&s.coast.target===t.id;
        dial.rotation.y=yaw;gemTop.rotation.y=now;
        dial.position.y=gemTop.position.y=6.35+Math.sin(now*2)*.23;
      }
      for(const [i,{bird,wings}] of flock.entries()){
        const a=now*.22+i*.36+Math.floor(i/4)*1.4;
        bird.position.set(-216+Math.cos(a)*(32+i*2),12+i*.93+Math.sin(a*3),-205+Math.sin(a)*53);
        bird.rotation.y=Math.PI-a;
        wings[0].rotation.z=Math.sin(now*4+i)*.44;
        wings[1].rotation.z=-wings[0].rotation.z;
      }
    }
  };
}
