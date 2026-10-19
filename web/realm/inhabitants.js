import * as T from '../vendor/three.module.js';

// A shared sculpted kit: articulation stays on groups, so the world can instance
// every visible piece without losing blinking, grazing or joint animation.
const geo={round:new T.SphereGeometry(1,12,8),wool:new T.IcosahedronGeometry(1,1),box:new T.BoxGeometry(1,1,1),rod:new T.CylinderGeometry(.78,1,1,8),cone:new T.ConeGeometry(1,1,8)};
const materials=new Map();
const C={ivory:0xe4d9bf,dark:0x252c2d,leather:0x594337,gold:0xbfa06a,pink:0xb98075,hoof:0x383633,antler:0xb6a486};
function material(color,metal=false){const key=`${color}:${metal}`;if(!materials.has(key))materials.set(key,new T.MeshStandardMaterial({color,roughness:metal?.4:.86,metalness:metal?.65:0}));return materials.get(key);}
function part(p,type,color,x,y,z,sx,sy=sx,sz=sx){const m=new T.Mesh(geo[type],material(color));m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=m.receiveShadow=true;p.add(m);return m;}
const orb=(p,c,x,y,z,sx,sy=sx,sz=sx)=>part(p,'round',c,x,y,z,sx,sy,sz);
const box=(p,c,x,y,z,sx,sy,sz)=>part(p,'box',c,x,y,z,sx,sy,sz);
function joint(p,x,y,z,name){const g=new T.Group();g.name=name;g.position.set(x,y,z);p.add(g);return g;}
function beam(p,c,a,b,r=.025){const va=new T.Vector3(...a),d=new T.Vector3(...b).sub(va),m=part(p,'rod',c,...va.addScaledVector(d,.5).toArray(),r,d.length(),r);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return m;}
function eye(p,s,x,y,z,size=.032){orb(p,C.dark,s*x,y,z,size,size*1.1,size*.65);orb(p,C.ivory,s*x-size*.18,y+size*.27,z+size*.52,size*.22);}
function ear(p,c,x,y,z,sx,sy,sz,tilt){const e=joint(p,x,y,z,'ear');orb(e,c,0,0,0,sx,sy,sz);orb(e,C.pink,0,.006,sz*.7,sx*.57,sy*.72,sz*.35);e.rotation.z=tilt;return e;}
function leg(p,c,x,y,z,length,thickness,back=false){const g=joint(p,x,y,z,'leg'),knee=length*.48;
 orb(g,c,0,-knee*.42,0,thickness*1.5,knee*.7,thickness*1.5);
 beam(g,c,[0,-knee*.6,0],[0,-knee,back?-.08:.035],thickness);
 beam(g,c,[0,-knee,back?-.08:.035],[0,-length+.07,.015],thickness*.65);
 orb(g,C.hoof,0,-length+.045,.045,thickness*1.12,.07,thickness*1.55);return g;}

export function animalModel(kind,index=0){const g=new T.Group();g.name=`wildlife-${kind}`;const body=joint(g,0,0,0,'body'),legs=[],ears=[];let head,tail;
 if(kind==='deer'){
  const fur=index%3===0?0x9b6e45:0xaf8353;
  orb(body,fur,0,1.01,-.06,.32,.4,.67);orb(body,C.ivory,0,.83,.09,.255,.18,.49);
  orb(body,fur,0,1.08,.4,.28,.38,.29);orb(body,fur,0,1.03,-.51,.29,.36,.3);
  head=joint(body,0,1.18,.45,'head');orb(head,fur,0,.19,.05,.16,.37,.2);orb(head,C.ivory,0,.14,.21,.095,.26,.09);
  orb(head,fur,0,.59,.16,.17,.21,.25);orb(head,fur,0,.5,.34,.13,.12,.24);orb(head,C.ivory,0,.45,.36,.11,.055,.18);orb(head,C.dark,0,.51,.54,.092,.07,.045);
  for(const s of [-1,1]){eye(head,s,.154,.61,.3,.033);ears.push(ear(head,fur,s*.21,.75,.09,.085,.21,.045,-s*.95));
   if(index%4!==1){const a=s*.12;beam(head,C.antler,[a,.72,.12],[s*.2,1.05,-.03],.029);beam(head,C.antler,[s*.2,1.05,-.03],[s*.4,1.3,-.2],.02);beam(head,C.antler,[s*.23,1.08,-.07],[s*.4,1.22,.1],.016);beam(head,C.antler,[s*.32,1.2,-.14],[s*.27,1.4,-.11],.013);}
   legs.push(leg(body,fur,s*.21,.91,.43,.9,.055),leg(body,fur,s*.23,.88,-.5,.87,.06,true));
   // Pale flank markings break up the silhouette without a texture download.
   for(let j=0;j<4;j++)orb(body,C.ivory,s*.295,1.14+(j%2)*.09,.18-j*.17,.024,.023,.035);
  }
  tail=joint(body,0,1.17,-.68,'tail');orb(tail,fur,0,0,-.08,.09,.09,.19);orb(tail,C.ivory,0,-.045,-.13,.07,.05,.14);
 }else if(kind==='sheep'){
  const wool=index%3===0?0xcfc3a8:0xe4d9bf,skin=0x635d51;
  orb(body,wool,0,.74,0,.39,.37,.57);
  for(let i=0;i<26;i++){const a=i*2.39996,y=1-2*(i+.5)/26,r=Math.sqrt(1-y*y);part(body,'wool',wool,Math.cos(a)*r*.33,.74+y*.31,Math.sin(a)*r*.5,.19,.18,.21);}
  head=joint(body,0,.83,.46,'head');orb(head,skin,0,-.03,.16,.165,.235,.23);orb(head,skin,0,-.12,.28,.14,.13,.17);orb(head,C.dark,0,-.105,.42,.075,.045,.035);
  for(const s of [-1,1]){eye(head,s,.142,.025,.3,.026);ears.push(ear(head,skin,s*.22,.04,.1,.16,.065,.055,-s*.2));for(const z of [-.36,.35])legs.push(leg(body,skin,s*.24,.51,z,.5,.058,z<0));}
  for(let i=0;i<5;i++)part(head,'wool',wool,(i-2)*.075,.16,.11,.105,.1,.13);
  tail=joint(body,0,.83,-.54,'tail');orb(tail,wool,0,-.09,-.06,.085,.18,.11);
 }else if(kind==='rabbit'){
  const fur=index%3===0?0x7e7566:0xac967d;
  orb(body,fur,0,.27,-.025,.2,.24,.31);orb(body,C.ivory,0,.23,.16,.14,.17,.15);
  head=joint(body,0,.4,.18,'head');orb(head,fur,0,0,.03,.145,.155,.16);
  for(const s of [-1,1]){orb(head,C.ivory,s*.047,-.057,.166,.06,.044,.055);eye(head,s,.12,.038,.107,.026);ears.push(ear(head,fur,s*.073,.215,-.005,.052,.235,.047,-s*.19));
   const back=joint(body,s*.14,.24,-.15,'haunch');orb(back,fur,0,-.03,0,.12,.19,.16);orb(back,fur,0,-.175,.105,.085,.05,.19);legs.push(back);
   const front=joint(body,s*.094,.24,.19,'foreleg');orb(front,fur,0,-.09,0,.044,.12,.049);orb(front,C.ivory,0,-.2,.036,.055,.035,.084);legs.push(front);
  }
  orb(head,C.pink,0,-.028,.207,.027,.019,.014);tail=joint(body,0,.28,-.32,'tail');part(tail,'wool',C.ivory,0,0,0,.095);
 }else if(kind==='chicken'){
  const feather=index%3===0?0x885735:0xd9c6a0;
  orb(body,feather,0,.41,0,.215,.26,.3);orb(body,C.ivory,0,.51,.15,.155,.25,.17);
  head=joint(body,0,.68,.19,'head');orb(head,feather,0,.02,.04,.12,.145,.13);
  for(const s of [-1,1]){eye(head,s,.105,.04,.12,.022);const wing=orb(body,feather,s*.19,.39,-.015,.058,.18,.23);wing.rotation.x=-.3;for(let j=0;j<3;j++)orb(body,index%3===0?0x593e30:0xb6a07c,s*.217,.36-j*.037,-.08+j*.04,.025,.07,.14);
   const l=joint(body,s*.092,.235,.03,'leg');beam(l,0xb89752,[0,0,0],[0,-.19,0],.022);for(let j=-1;j<=1;j++)beam(l,0xb89752,[0,-.19,0],[j*.045,-.22,.1],.012);legs.push(l);
  }
  const beak=part(head,'cone',0xc9a357,0,.005,.205,.046,.13,.045);beak.rotation.x=Math.PI/2;
  for(let i=0;i<3;i++)orb(head,0xa84232,0,.16+(i===1?.025:0),-.045+i*.065,.035,.062,.047);orb(head,0xa84232,0,-.09,.12,.035,.057,.033);
  tail=joint(body,0,.5,-.23,'tail');for(let i=-1;i<=1;i++){const m=orb(tail,index%3===0?0x364b47:0x9f835e,i*.054,.13,-.12,.06,.23,.095);m.rotation.x=-.65;m.rotation.z=i*.2;}
 }else throw new Error(`Unknown wildlife kind: ${kind}`);
 g.userData={kind,body,head,legs,ears,tail,phase:index*1.8};return g;
}

export function animateAnimal(g,time,moving=false,flee=false,travelPhase=null){const {kind,body,head,legs,ears,tail,phase}=g.userData,t=time+phase;
 const blend=typeof moving==='number'?Math.max(0,Math.min(1,moving)):moving?1:0,cycle=travelPhase??t*(flee?13:kind==='chicken'?9:5),step=Math.sin(cycle);
 body.position.y=blend*Math.abs(step)*(kind==='rabbit'?.15:.022)+(1-blend)*Math.sin(t*1.5)*.006;
 legs.forEach((l,i)=>{const offset=kind==='rabbit'?i%2*Math.PI:(i===0||i===3?0:Math.PI);l.rotation.x=Math.sin(cycle+offset)*(flee?.65:.34)*blend;});
 const grazing=(1-blend)*(flee?0:Math.max(0,Math.sin(t*.45))**3);
 head.rotation.x=grazing*(kind==='chicken'?1.1:kind==='deer'?.9:kind==='sheep'?.72:.15)+(kind==='chicken'?step*.12*blend:0);
 head.rotation.y=Math.sin(t*.63)*.08;tail.rotation.z=Math.sin(t*3.7)*.08;
 ears.forEach((e,i)=>e.rotation.x=Math.max(0,Math.sin(t*2.1+i*2)-.82)*1.6);
}

export function villagerModel({id='',role='',color=0x687e69,town='eldermere'}={}){
 const seed=[...id].reduce((n,c)=>n+c.charCodeAt(0),0),g=new T.Group();g.name=`villager-${id}`;
 const skin=[0xc69573,0xa97553,0xd1a483][seed%3],hair=[0x493931,0x897b69,0x6b4936][seed%3],female=['elin','agnes','tilda','ida','brenna','mara','sigrun'].includes(id),winter=town==='frostwatch';
 const torso=joint(g,0,.86,0,'torso'),head=joint(torso,0,.74,0,'head'),arms=[],eyes=[];
 // Sculpted shoulders, tapered coat, proper boots and layered cloth edges.
 part(torso,'rod',color,0,.16,0,.29,.67,.2);orb(torso,color,0,.44,-.005,.3,.155,.205);
 part(torso,'rod',color,0,-.16,0,.34,female?.57:.31,.23);part(torso,'rod',C.ivory,0,female?-.435:-.315,0,.343,.032,.234);
 const legs=[];for(const s of [-1,1]){const hip=joint(g,s*.13,.56,0,'leg');orb(hip,0x444c43,0,-.2,0,.105,.29,.115);orb(hip,C.leather,0,-.41,.02,.112,.17,.12);orb(hip,C.leather,0,-.491,.105,.12,.075,.21);legs.push(hip);
  const arm=joint(torso,s*.31,.41,0,'arm');orb(arm,color,s*.032,-.135,0,.102,.2,.115);orb(arm,color,s*.048,-.38,.02,.083,.155,.09);part(arm,'rod',C.ivory,s*.048,-.47,.02,.087,.05,.096);orb(arm,skin,s*.048,-.54,.032,.075,.102,.065);arms.push(arm);
 }
 part(torso,'rod',C.leather,0,-.018,0,.3,.085,.213);box(torso,C.gold,.045,-.018,.214,.075,.068,.025);box(torso,C.dark,.045,-.018,.23,.039,.035,.006);
 for(let i=0;i<3;i++)orb(torso,C.gold,.012,.13+i*.12,.198,.018);
 for(const s of [-1,1]){const collar=box(torso,C.ivory,s*.079,.53,.152,.12,.15,.045);collar.rotation.z=s*.48;}
 orb(head,skin,0,-.055,0,.089,.13,.082);orb(head,skin,0,.14,0,.183,.23,.164);orb(head,skin,0,.047,.079,.137,.122,.098);
 for(const s of [-1,1]){orb(head,skin,s*.183,.14,0,.041,.066,.041);orb(head,C.pink,s*.127,.089,.116,.034,.025,.015);
  const e=joint(head,s*.071,.163,.15,'eye');orb(e,C.ivory,0,0,0,.039,.024,.018);orb(e,C.dark,0,0,.013,.016,.019,.009);orb(e,C.ivory,-.004,.006,.021,.005);eyes.push(e);
  const brow=orb(head,hair,s*.074,.207,.139,.049,.012,.017);brow.rotation.z=-s*.1;
 }
 orb(head,skin,0,.116,.18,.034,.06,.044);orb(head,0x925f4e,0,.024,.171,.04,.009,.008);
 orb(head,hair,0,.306,-.027,.19,.108,.163);orb(head,hair,0,.19,-.115,.18,.18,.067);
 for(let i=0;i<4;i++){const lock=orb(head,hair,(i-1.5)*.075,.295+Math.sin(i)*.013,.089,.071,.07,.061);lock.rotation.z=-.35;}
 if(female){for(const s of [-1,1]){orb(head,hair,s*.167,.12,-.05,.058,.16,.079);orb(head,C.gold,s*.196,.092,.005,.023,.03,.016);}orb(head,hair,0,.25,-.19,.09,.09,.075);}
 else if(seed%2){orb(head,hair,0,-.005,.084,.12,.095,.076);orb(head,hair,0,.054,.166,.065,.015,.014);}
 const apron=['innkeeper','smith','farmer','weaver'].includes(role);
 if(apron){const cloth=role==='smith'?C.leather:C.ivory;box(torso,cloth,0,.15,.207,.33,.47,.035);box(torso,cloth,0,-.225,.217,.41,.26,.045);beam(torso,cloth,[-.13,.36,.22],[-.18,.54,.06],.025);beam(torso,cloth,[.13,.36,.22],[.18,.54,.06],.025);box(torso,C.leather,.055,.01,.239,.18,.11,.018);}
 else{const strap=box(torso,C.leather,.025,.22,.218,.053,.61,.026);strap.rotation.z=-.48;orb(torso,C.leather,.29,-.11,.075,.13,.17,.08);box(torso,C.gold,.305,-.08,.151,.045,.05,.016);}
 if(winter){for(let i=0;i<9;i++){const a=i/8*Math.PI;part(torso,'wool',C.ivory,Math.cos(a)*.3,.47,Math.sin(a)*.19,.08);}orb(head,color,0,.31,-.015,.196,.12,.172);part(head,'rod',C.ivory,0,.291,0,.2,.068,.176);}
 if(role==='herbalist'){for(let i=0;i<3;i++){const x=.28+i*.025;beam(torso,0x677b4e,[x,-.13,.16],[x-.04,.15+i*.035,.17],.011);orb(torso,0x8f7699,x-.04,.15+i*.035,.17,.027,.048,.027);}}
 if(role==='smith'){const hand=arms[1];beam(hand,C.leather,[.05,-.53,.06],[.05,-.53,.34],.025);box(hand,0x707777,.05,-.51,.34,.19,.1,.09);}
 if(role==='innkeeper'){const hand=arms[0];part(hand,'rod',C.leather,-.05,-.47,.13,.057,.13,.057);part(hand,'rod',C.gold,-.05,-.403,.13,.059,.014,.059);}
 // Castle folk and the watch wear their office: helms and spears, a captain's plume, the steward's chain, the arcanist's hood and staff.
 if(role==='guard'||role==='captain'){const steel=0x8f9aa0;orb(head,steel,0,.29,-.01,.205,.15,.185);part(head,'rod',steel,0,.215,0,.2,.04,.18);box(head,steel,0,.13,.2,.025,.12,.02);box(torso,color,0,.02,.214,.3,.62,.03);box(torso,C.gold,0,.2,.232,.09,.09,.01);
  if(role==='guard'){const hand=arms[1];beam(hand,0x6b5038,[.05,-.95,.08],[.05,1.25,.08],.022);part(hand,'cone',0xc9d2d6,.05,1.36,.08,.045,.22,.045);}
  else{const plume=orb(head,0xb33a2e,0,.43,-.04,.05,.12,.16);plume.rotation.x=-.4;box(torso,0x7a2a24,0,.0,-.24,.5,1.05,.04);beam(torso,0x9aa3a8,[.24,-.1,.12],[.36,-.72,.2],.018);}}
 if(role==='steward'){part(torso,'rod',color,0,-.38,0,.37,.62,.25);for(let i=0;i<9;i++){const a=i/8*Math.PI;orb(torso,C.gold,Math.cos(a)*.2,.47-Math.sin(a)*.12,.17,.026);}orb(head,0x3b2e45,0,.3,0,.2,.07,.18);}
 if(role==='arcanist'){part(torso,'rod',color,0,-.38,0,.38,.64,.26);part(head,'cone',color,0,.42,-.03,.24,.42,.22);orb(head,color,0,.26,-.05,.22,.16,.21);const hand=arms[1];beam(hand,0x4a3a5a,[.05,-1.05,.1],[.05,1.1,.1],.024);const glow=new T.Mesh(geo.round,new T.MeshStandardMaterial({color:0xcbb4ff,emissive:0x9a7cff,emissiveIntensity:2.2}));glow.position.set(.05,1.2,.1);glow.scale.setScalar(.075);hand.add(glow);}
 g.userData={torso,head,arms,legs,eyes,phase:seed*.13};return g;
}

export function animateVillager(g,time,near=false,walk=0){const {torso,head,arms,legs=[],eyes,phase}=g.userData,t=time+phase,stride=Math.sin(time*7.5+phase)*walk;
 torso.scale.y=1+Math.sin(t*1.7)*.008;torso.position.y=.86+Math.abs(stride)*.03;head.rotation.z=Math.sin(t*.6)*.025;head.rotation.x=near?Math.sin(t*1.3)*.035:.035;
 legs.forEach((l,i)=>l.rotation.x=(i?-1:1)*stride*.55);
 arms.forEach((a,i)=>{a.rotation.z=(i?1:-1)*(.06+Math.sin(t*1.1+i)*.018);a.rotation.x=Math.sin(t*.85+i)*.045+(i?1:-1)*stride*.4;});
 const blink=((t%4.7)+4.7)%4.7;eyes.forEach(e=>e.scale.y=blink<.14?.12:1);
}
