import * as T from '../vendor/three.module.js';
import {makeHero} from './heroes.js';
import {disposeModel} from './models.js';
import {joint,loft,beam,gem,cube,hoop,orb,mat,sides,batchRig} from './sculpt.js';

const brass=mat(0xf2bc57,.41), leather=0x523128;
const dyes={
  human:[0xa92a3d,0x662033,0x76dafa],
  wizard:[0x5532a1,0x292052,0xb2eeff],
  ogre:[0x813728,0x432328,0xffcc65],
  elf:[0x186450,0x0c3c38,0x85f2ce]
};

// Fit the existing joint meshes to a riding pose once when the hero changes.
// Leave shared primitives untouched, and keep the shoulders free to follow
// the horse. Head, hair, armour and costume come from the regular hero rig.
function tailor(joint,fit) {
  const v=new T.Vector3();
  for(const m of joint.children){
    if(!m.isMesh)continue;
    if(m.geometry.userData.shared){
      m.geometry=m.geometry.clone();
      m.geometry.userData={};
    }
    m.updateMatrix();
    const geo=m.geometry;
    geo.applyMatrix4(m.matrix);
    m.position.set(0,0,0);m.rotation.set(0,0,0);m.scale.setScalar(1);
    const p=geo.attributes.position;
    for(let i=0;i<p.count;i++){
      fit(v.fromBufferAttribute(p,i));
      p.setXYZ(i,v.x,v.y,v.z);
    }
    p.needsUpdate=true;
    geo.computeVertexNormals();
    geo.computeBoundingSphere();
  }
}

// Details visible over the shoulders in the chase camera.
function finishSilhouette(head,id) {
  if(id==='human'){
    const steel=mat(0xb6d2df,.46), blue=mat(0x4d7089,.46);
    for(const [y,r,c] of [[-.071,.224,blue],[.001,.229,steel],[.073,.238,steel]]){
      orb(head,c,0,y,-.109,r,.081,.136);
      beam(head,brass,[-.181,y-.024,-.198],[0,y-.024,-.247],.009);
      beam(head,brass,[0,y-.024,-.247],[.181,y-.024,-.198],.009);
    }
    gem(head,brass,0,-.013,-.261,.041,.071,.009);
  }else if(id==='elf'){
    const flax=0xffdda1,pale=0xffedbd;
    for(let i=0;i<6;i++) {
      const x=i%2?.034:-.034;
      orb(head,i%2?flax:pale,x,-.038-.058*i,-.241,.068,.083,.061).rotation.z=x*12;
    }
    orb(head,brass,0,-.372,-.247,.061,.027,.067);
    gem(head,flax,0,-.442,-.26,.049,.081,.057);
  }else if(id==='wizard'){
    for(let i=-3;i<=3;i++){
      const x=i*.049;
      const hair=orb(head,i%2?0xbfbfdd:0xdee0fc,x,-.038,-.158+Math.abs(x)*.229,.063,.181,.079);
      hair.rotation.z=-x*1.28;
    }
  }else{
    loft(head,0x282236,[[-.121,.08,.065,0,-.122],[.051,.16,.086,0,-.133],[.21,.146,.079,0,-.097]],12,.063);
    for(let i=-1;i<=1;i++)orb(head,0x302a3a,i*.061,-.023,-.183,.056,.121,.052);
    orb(head,brass,0,-.098,-.202,.051,.022,.03);
  }
  batchRig(head);
}

function ridingCloak(hero,id) {
  const [base,shade,accent]=dyes[id];
  const cloak=joint(hero,'riding-cloak',0,1.424,-.139);
  cloak.scale.x=id==='ogre'?1.32:1;
  loft(cloak,shade,[[-.631,.392,.078,0,-.255],[-.53,.377,.085,0,-.237],[-.28,.337,.079,0,-.162],[.008,.309,.084]],20,.08);
  loft(cloak,base,[[-.57,.402,.088,0,-.249],[-.32,.387,.084,0,-.199],[-.178,.354,.084,0,-.124],[.013,.31,.088]],20,.092);
  loft(cloak,brass,[[-.596,.399,.089,0,-.255],[-.572,.403,.089,0,-.252]],20,.073);
  for(const s of sides){
    for(const [c,x,r] of [[shade,.335,.028],[brass,.302,.007]]){
      beam(cloak,c,[s*x*.866,-.019,-.063],[s*x,-.326,-.258],r);
      beam(cloak,c,[s*x,-.326,-.258],[s*(x+.029),-.537,-.298],r);
    }
    gem(cloak,brass,s*.233,-.153,-.146,.021,.048,.023);
  }
  const insignia=joint(cloak,'road-star',0,-.332,-.285);
  insignia.rotation.x=.394;
  hoop(insignia,brass,0,0,0,.119,.008);
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4;
    gem(insignia,brass,Math.sin(a)*.11,Math.cos(a)*.11,-.006,.026,i%2?.053:.097,.012).rotation.z=-a;
  }
  gem(insignia,brass,0,0,-.006,.081,.115,.021);
  gem(insignia,accent,0,0,-.027,.051,.081,.012);
  return batchRig(cloak);
}

export function seatRider(saddle,id) {
  if(!Object.hasOwn(dyes,id))id='human';
  // Skip constructing weapon art for the riding rig.
  const hero=makeHero(id,new T.Group());
  const {weapon,arms,legs,spell,head}=hero.userData;
  for(const prop of [weapon,spell,hero.getObjectByName('sunshield'),hero.getObjectByName('quiver')]){
    if(prop)disposeModel(prop);
  }
  delete hero.userData.weapon;
  delete hero.userData.spell;
  const large=id==='ogre';
  const hips=joint(saddle,'rider');
  hips.rotation.set(0,Math.PI,0,'YXZ');
  hero.scale.multiplyScalar(large?.83:.926);
  hero.position.y=-.736*hero.scale.y;
  hips.add(hero);
  tailor(hero.getObjectByName('body'),v=>{
    if(v.z<-.135)v.z*=.64;
    if(v.y<.811){
      v.x*=.6;
      v.y=.795-(.811-v.y)*.119;
    }
  });
  const grips=[];
  for(let i=0;i<2;i++){
    const s=sides[i],arm=arms[i],leg=legs[i];
    arm.rotation.set(-.315,-s*(large?.583:.278),0,'YXZ');
    const bend=v=>{
      const t=T.MathUtils.smoothstep(-v.y,.281,.349)*-.793;
      const y=v.y+.301,z=v.z;
      v.y=y*Math.cos(t)-z*Math.sin(t)-.301;
      v.z=z*Math.cos(t)+y*Math.sin(t);
      return v;
    };
    tailor(arm,bend);
    const grip=bend(new T.Vector3(0,-.596,.14));
    grips.push(joint(arm,'grip',...grip.toArray()));
    // Splay the thigh to clear the barrel, flex the knee and keep the boot
    // horizontal under the rider's centre of mass.
    leg.rotation.set(0,s*.092,0);
    leg.position.set(.172*s,.76,0);
    leg.scale.x=leg.scale.z=large?1.14:1;
    tailor(leg,v=>{
      const upper=T.MathUtils.smoothstep(-v.y,0,.342);
      const shin=T.MathUtils.smoothstep(-v.y,.342,.648);
      v.x+=s*(large?.272:.289)*upper;
      v.y+=upper*.111;
      v.z+=upper*.257-shin*.112;
    });
    const stirrup=joint(leg,'stirrup',s*(large?.272:.289),-.64,.194);
    const out=s*.137;
    beam(stirrup,leather,[out,.038,0],[s*.077,.369,.052],.017);
    beam(stirrup,leather,[s*.077,.369,.052],[-s*.161,.693,-.214],.017);
    cube(stirrup,brass,0,-.006,0,.305,.029,.105);
    for(const k of sides)beam(stirrup,brass,[k*.139,0,0],[k*.127,.143,0],.016);
    batchRig(stirrup);
  }
  finishSilhouette(head,id);
  const cloak=ridingCloak(hero,id);
  return {hips,hero,head,arms,cloak,grips};
}

// Two lightweight leather lines with a little slack. Store endpoints in
// horse-local space so translation and yaw never stretch the reins.
export function bridle(horse,rider) {
  const {bits}=horse.userData;
  const reins=[];
  const inverse=new T.Matrix4(),from=new T.Vector3(),to=new T.Vector3();
  const direction=new T.Vector3(),center=new T.Vector3();
  for(let i=0;i<2;i++){
    const geometry=new T.CylinderGeometry(.012,.012,1,5,10,true);
    const mesh=new T.Mesh(geometry,mat(leather));
    mesh.name='rein';
    mesh.frustumCulled=false;
    horse.add(mesh);
    const position=geometry.attributes.position;
    position.setUsage(T.DynamicDrawUsage);
    reins.push({mesh,position,base:position.array.slice()});
  }
  function update() {
    horse.updateWorldMatrix(true,false);
    inverse.copy(horse.matrixWorld).invert();
    for(let i=0;i<2;i++){
      const {position,base}=reins[i];
      bits[i].getWorldPosition(from).applyMatrix4(inverse);
      // The rider faces +Z in model space and the horse faces -Z.
      rider.grips[1-i].getWorldPosition(to).applyMatrix4(inverse);
      direction.subVectors(to,from);
      const angle=-Math.atan2(direction.z,-direction.y);
      const sin=Math.sin(angle),cos=Math.cos(angle);
      for(let j=0;j<position.count;j++){
        const t=.5-base[j*3+1], z=base[j*3+2], sag=Math.sin(Math.PI*t);
        center.lerpVectors(from,to,t);
        position.setXYZ(j,center.x+base[j*3]+sag*.13*sides[i],center.y-sag*.103-z*sin,center.z+z*cos);
      }
      position.needsUpdate=true;
      reins[i].mesh.geometry.computeVertexNormals();
    }
  }
  return {update,dispose(){for(const {mesh} of reins)disposeModel(mesh);}};
}
