import * as T from '../vendor/three.module.js';
import {ARCHETYPES,WEAPONS} from './rpg.js';
import {BOSSES} from './bosses.js';
import {mat,mesh,cube,orb,rod,gem,stone,beam,cone,hoop,batchRig,joint,sides,spike} from './sculpt.js';
import {reefCrab,undertow} from './reef-crab.js';
import {stormDrake,skyfork} from './storm-drake.js';
import {wildEnemyModel,wildWeaponModel} from './wild-models.js';
import {makeHero} from './heroes.js';
import {sunGuard,stonebreaker,moonBow,emberStaff} from './armory.js';
import {guardian, raider, revenant, fallenKnight} from './foes.js';
export {mat,mesh,cube,orb,rod,beam} from './sculpt.js';
export function weaponModel(id){if(id==='undertow')return undertow();if(id==='skyfork')return skyfork();const wild=wildWeaponModel(id);if(wild)return wild;const w=WEAPONS[id]||WEAPONS.sword,g=new T.Group(),steel=mat(w.color,.75),gold=mat(0xc7a967,.65),wood=mat(0x664530),leather=mat(0x413029);g.name=id;
 if(['sword','dagger','greatsword','frostfang','riftblade'].includes(id)){const length={dagger:.6,greatsword:1.45,frostfang:1.15,riftblade:1.6}[id]||1.05,wide=id==='riftblade'?1.45:id==='frostfang'?1.12:1,frost=id==='frostfang',rift=id==='riftblade';rod(g,leather,0,.12,0,.042,.26);orb(g,rift?mat(0xc6a4ff,.2,2):gold,0,-.035,0,.07);cube(g,gold,0,.28,0,rift?.5:.35,.07,.095);const blade=new T.Shape();blade.moveTo(-.055*wide,0);blade.lineTo(-.065*wide,length-.2);blade.lineTo(0,length);blade.lineTo(.065*wide,length-.2);blade.lineTo(.055*wide,0);blade.closePath();const geo=new T.ExtrudeGeometry(blade,{depth:.025,bevelEnabled:true,bevelThickness:.009,bevelSize:.009,bevelSegments:1,steps:1});mesh(g,geo,frost?mat(0xbfe9ff,.55,.35):rift?mat(0x2b2536,.8):steel,0,.3,-.0125);cube(g,frost?mat(0xe6fbff,.3,1.6):rift?mat(0xc6a4ff,.2,1.9):mat(0xe6eff1,.9),0,.3+length*.4,.018,.015,length*.73,.008);
  // Legendary blades: Frostfang grows ice along its guard and edges; the Riftblade carries burning runes.
  if(id==='sword')sunGuard(g);
  if(frost){for(const sx of [-1,1]){gem(g,mat(0xa8e8ff,.3,1.2),sx*.2,.28,0,.05,.13,.05);for(let i=0;i<3;i++)gem(g,mat(0xd6f6ff,.2,1.4),sx*.075,.45+i*.28,0,.02,.07,.02);}}
  if(rift){for(let i=0;i<5;i++)cube(g,mat(0xe2ccff,0,2.4),0,.48+i*.26,.024,.045,.045,.008);for(const sx of [-1,1])beam(g,gold,[sx*.24,.28,0],[sx*.36,.44,0],.022);}}
 else if(id==='emberstaff')emberStaff(g);
 else if(id==='axe'){rod(g,wood,0,.45,0,.044,1.05);const blade=new T.Shape();blade.moveTo(-.06,.65);blade.quadraticCurveTo(.35,.83,.48,1.04);blade.quadraticCurveTo(.56,.6,.39,.34);blade.quadraticCurveTo(.2,.57,-.06,.56);blade.closePath();mesh(g,new T.ExtrudeGeometry(blade,{depth:.07,bevelEnabled:true,bevelThickness:.015,bevelSize:.01,bevelSegments:1}),steel,0,0,-.035);rod(g,gold,0,.65,0,.067,.16);}
 else if(id==='mace'){rod(g,wood,0,.4,0,.043,.92);orb(g,steel,0,.94,0,.17,.22,.17);for(let i=0;i<6;i++){const a=i/6*Math.PI*2;const fin=cube(g,gold,Math.cos(a)*.17,.94,Math.sin(a)*.17,.09,.28,.1);fin.rotation.y=-a;}}
 else if(id==='warhammer')stonebreaker(g);
 else if(id==='cindermaul'){const lava=mat(0xff7a2e,0,2.4);rod(g,mat(0x2c211c),0,.55,0,.06,1.25);stone(g,mat(0x2e2624,.1),0,1.22,0,.42,.26,.24);for(const x of [-.36,.36])stone(g,mat(0x1a1719,.4),x,1.22,0,.14,.22,.2);for(const [x,r]of [[-.14,.5],[.1,-.4],[.22,.3]]){const seam=cube(g,lava,x,1.22,.2,.035,.3,.02);seam.rotation.z=r;}orb(g,mat(0xffb347,0,3),0,1.22,-.2,.07);rod(g,lava,0,.95,0,.066,.05);}
 else if(id==='spear'){rod(g,wood,0,.72,0,.035,1.8);mesh(g,cone,steel,0,1.85,0,.1,.5,.06);rod(g,gold,0,1.57,0,.053,.13);}
 else if(id==='longbow')moonBow(g);
 else if(id==='crossbow'){cube(g,wood,0,.25,-.1,.12,.17,.7);const bow=new T.TorusGeometry(.36,.025,6,24,2.5);const b=mesh(g,bow,steel,0,.32,-.37);b.rotation.x=Math.PI/2;b.rotation.z=.32;beam(g,0xd0c3a1,[-.32,.33,-.3],[0,.33,.15],.009);beam(g,0xd0c3a1,[.32,.33,-.3],[0,.33,.15],.009);cube(g,steel,0,.4,-.2,.04,.05,.6);}
 else if(id==='chakram'){mesh(g,new T.TorusGeometry(.3,.035,8,40),gold,0,.32,0);mesh(g,new T.TorusGeometry(.25,.016,6,40),mat(0xffc779,.3,1),0,.32,0);for(let i=0;i<5;i++){const a=i/5*6.28;mesh(g,cone,steel,Math.cos(a)*.32,.32+Math.sin(a)*.32,0,.06,.18,.035).rotation.z=a-Math.PI/2;}}
 else if(id==='rapier'){rod(g,leather,0,.12,0,.034,.24);orb(g,gold,0,-.03,0,.055);cube(g,gold,0,.26,0,.2,.04,.05);mesh(g,new T.TorusGeometry(.085,.012,6,20),gold,.03,.2,0).rotation.y=Math.PI/2;for(const sx of [-1,1])beam(g,gold,[0,.26,0],[sx*.08,.12,.05],.008);mesh(g,new T.CylinderGeometry(.006,.018,1.18,6),steel,0,.86,0);}
 else if(id==='halberd'){rod(g,wood,0,.6,0,.035,2);rod(g,gold,0,1.5,0,.045,.1);const blade=new T.Shape();blade.moveTo(0,1.42);blade.quadraticCurveTo(.34,1.5,.42,1.78);blade.quadraticCurveTo(.3,1.62,0,1.72);blade.closePath();mesh(g,new T.ExtrudeGeometry(blade,{depth:.03,bevelEnabled:true,bevelThickness:.008,bevelSize:.008,bevelSegments:1}),steel,0,0,-.015);mesh(g,cone,steel,0,1.93,0,.04,.36,.03);mesh(g,cone,steel,-.14,1.58,0,.03,.22,.02).rotation.z=Math.PI/2;}
 else if(id==='flail'){rod(g,wood,0,.25,0,.04,.55);rod(g,gold,0,.53,0,.05,.05);for(let i=0;i<4;i++){const link=mesh(g,new T.TorusGeometry(.03,.008,4,10),steel,.02*i,.6+i*.055,0);link.rotation.y=i%2?Math.PI/2:0;}orb(g,steel,.09,.88,0,.11);for(let i=0;i<8;i++){const a=i/8*Math.PI*2,b=(i%2?.6:-.6);const sp=mesh(g,cone,steel,.09+Math.cos(a)*.11,.88+Math.sin(b)*.07,Math.sin(a)*.11,.025,.09,.025);sp.lookAt(new T.Vector3(.09+Math.cos(a)*2,.88+Math.sin(b)*1.3,Math.sin(a)*2));sp.rotateX(Math.PI/2);}}
 else if(id==='scythe'){beam(g,wood,[0,-.1,0],[.05,1.1,0],.035);beam(g,wood,[.05,1.1,0],[-.02,1.95,0],.033);rod(g,wood,.02,.65,.06,.02,.14).rotation.x=Math.PI/2;const blade=new T.Shape();blade.moveTo(0,0);blade.quadraticCurveTo(.5,.18,.95,-.12);blade.quadraticCurveTo(.5,.05,0,-.1);blade.closePath();const bm=mesh(g,new T.ExtrudeGeometry(blade,{depth:.018,bevelEnabled:true,bevelThickness:.006,bevelSize:.006,bevelSegments:1}),mat(0xbfc3cc,.85),-.03,1.9,0);bm.rotation.y=Math.PI/2;cube(g,mat(0x6a4f86,.2,.6),-.02,1.86,0,.07,.07,.07);}
 else if(id==='shortbow'){const points=[];for(let i=0;i<=20;i++){const a=-1.15+i/20*2.3;points.push(new T.Vector3(Math.cos(a)*.28-.09+Math.cos(a*2.6)*.02,Math.sin(a)*.55+.38,0));}mesh(g,new T.TubeGeometry(new T.CatmullRomCurve3(points),26,.024,6,false),mat(0x6e5236));beam(g,0xd8cfad,[.02,.38-.5,0],[.02,.38+.5,0],.007);cube(g,leather,.18,.38,0,.06,.2,.06);}
 else if(id==='repeater'){cube(g,wood,0,.25,-.1,.12,.17,.72);const bow=new T.TorusGeometry(.33,.024,6,24,2.5),b=mesh(g,bow,steel,0,.32,-.38);b.rotation.x=Math.PI/2;b.rotation.z=.32;beam(g,0xd0c3a1,[-.3,.33,-.3],[0,.33,.12],.008);beam(g,0xd0c3a1,[.3,.33,-.3],[0,.33,.12],.008);cube(g,mat(0x5a4632),0,.44,-.15,.1,.16,.3);cube(g,gold,0,.53,-.15,.11,.02,.31);beam(g,steel,[.07,.3,.05],[.15,.45,-.05],.012);}
 else if(id==='orb'){rod(g,wood,0,.12,0,.03,.3);rod(g,gold,0,.29,0,.05,.05);orb(g,mat(w.color,.1,2.2),0,.46,0,.12);for(const r of [[.19,0],[.23,1.2]]){const ring=mesh(g,new T.TorusGeometry(r[0],.008,5,32),mat(0xe8dcff,.2,1.2),0,.46,0);ring.rotation.set(Math.PI/2+r[1],r[1],0);}}
 else if(id==='stormrod'){rod(g,mat(0x8a96a8,.8),0,.42,0,.03,.9);rod(g,gold,0,.12,0,.04,.12);for(const sx of [-1,1])beam(g,mat(0x8a96a8,.8),[0,.86,0],[sx*.08,1.05,0],.014);orb(g,mat(0xb9d4ff,0,3),0,1.02,0,.05);for(let i=0;i<3;i++)beam(g,mat(0xdbe8ff,0,2.6),[0,.92+i*.04,0],[(i-1)*.06,.98+i*.03,.03],.004);}
 else if(id==='thornstaff'){const bark=mat(0x3f3122),thorn=mat(0x6a7d45),glow=mat(0x9bff7a,.1,2.4);for(const [a,b]of [[[0,0,0],[.04,.6,.02]],[[.04,.6,.02],[-.03,1.05,-.02]],[[-.03,1.05,-.02],[.02,1.3,0]]])beam(g,bark,a,b,.045);for(let i=0;i<7;i++){const y=.15+i*.16,a=i*2.3;mesh(g,cone,thorn,Math.cos(a)*.05,y,Math.sin(a)*.05,.018,.09,.018).rotation.z=Math.cos(a)*1.4;}orb(g,glow,.02,1.42,0,.12,.14,.12);for(let i=0;i<5;i++){const a=i/5*Math.PI*2;beam(g,bark,[.02,1.28,0],[.02+Math.cos(a)*.14,1.55,Math.sin(a)*.14],.014);}}
 else{const wand=id==='wand',len=wand?.55:1.25;rod(g,wood,0,len*.42,0,wand?.023:.04,len);for(let j=0;j<3;j++)rod(g,gold,0,len*(.55+j*.13),0,wand?.031:.055,.04);gem(g,mat(w.color,.3,.45),0,len,0,wand?.065:.12,wand?.09:.2);if(!wand)for(const s of [-1,1])beam(g,gold,[s*.035,len-.25,0],[s*.18,len+.05,0],.025);}
 return batchRig(g);
}
export function adventurerModel(id='human'){
  if(!Object.hasOwn(ARCHETYPES,id))id='human';
  return makeHero(id,weaponModel(ARCHETYPES[id].gear[0]));
}
function wolfModel(frost){const g=new T.Group(),fur=frost?0xcbd9df:0x606961,light=frost?0xe9eef0:0xa1a18b,dark=frost?0x7b939e:0x3e4742;
 orb(g,fur,0,.82,-.07,.32,.34,.72);orb(g,light,0,.71,.28,.27,.27,.32);orb(g,fur,0,.87,.46,.34,.4,.35);orb(g,fur,0,.83,-.57,.27,.3,.3);
 // The mane overlaps the shoulders; a narrow muzzle and raised cheek planes read as canine.
 for(let i=0;i<7;i++){const a=i/7*6.28;const tuft=mesh(g,cone,i%2?fur:light,Math.cos(a)*.26,1+Math.sin(a)*.23,.36,.12,.32,.12);tuft.rotation.x=-.8;tuft.rotation.z=-Math.cos(a)*.6;}
 const head=new T.Group();head.position.set(0,1.06,.61);g.add(head);orb(head,fur,0,.045,0,.23,.22,.25);orb(head,light,0,-.052,.22,.138,.105,.28);orb(head,0x252d2d,0,-.025,.458,.093,.059,.044);orb(head,dark,0,-.12,.25,.11,.029,.19);
 for(const side of [-1,1]){const ear=mesh(head,cone,dark,side*.16,.3,-.065,.105,.31,.095);ear.rotation.z=-side*.2;mesh(head,cone,frost?0xb6c5cb:0x967b6f,side*.16,.3,-.003,.064,.21,.027).rotation.z=-side*.2;
 orb(head,0x252d2d,side*.17,.098,.16,.044,.03,.02);orb(head,mat(frost?0x9edcff:0xc9a660,0,.35),side*.17,.1,.178,.023,.018,.013);orb(head,0xe6e2cc,side*.165,.11,.188,.006);
 const brow=orb(head,dark,side*.167,.141,.15,.065,.025,.035);brow.rotation.z=-side*.22;}
 const legs=[];for(const side of [-1,1])for(const z of [-.51,.45]){const l=new T.Group();l.position.set(side*.235,.77,z);g.add(l);orb(l,fur,0,-.13,z<0?-.035:0,.115,.23,.125);beam(l,fur,[0,-.23,0],[0,-.42,z<0?-.09:.035],.06);beam(l,dark,[0,-.42,z<0?-.09:.035],[0,-.67,.025],.04);orb(l,dark,0,-.7,.076,.075,.065,.13);legs.push(l);}
 const tail=new T.Group();tail.position.set(0,.9,-.68);g.add(tail);const brush=orb(tail,fur,0,-.12,-.27,.14,.16,.4);brush.rotation.x=-.4;orb(tail,dark,0,-.26,-.53,.1,.115,.17);
 if(frost){const ice=mat(0xa8d6e5,.25,.4);for(let i=0;i<5;i++)gem(g,ice,0,1.14-Math.abs(i-2)*.02,.27-i*.2,.055,.16+(i%2)*.06,.055);g.scale.setScalar(1.12);}
 for(const s of sides){
   for(let i=0;i<3;i++)spike(head,i%2?fur:light,[s*.169,.096-i*.063,.01],[s*(.341-i*.021),-.019-i*.101,-.165],.071);
   spike(head,0xeee7ca,[s*.092,-.081,.355],[s*.092,-.206,.338],.022);
   if(!frost)spike(g,0x452d28,[s*.17,1.096,.19],[s*.25,1.43,-.105],.052);
 }
 g.userData={legs,head,tail};return g;}
function wyrm(){const g=new T.Group(),hide=mat(0xa9c2d6,.15),belly=mat(0xdbe7ee),ice=mat(0x9fdcff,.2,.9),horn=mat(0x5d7385,.3),eye=mat(0x9ff6ff,0,3.2),tooth=mat(0xf2f7f8);
 for(const [y,z,r]of [[2.05,-2.4,1.1],[2.25,-.9,1.3],[2.2,.6,1.2]]){orb(g,hide,0,y,z,r*1.05,r*.92,r*1.1);orb(g,belly,0,y-r*.42,z+.05,r*.78,r*.5,r*.95);gem(g,ice,0,y+r*.9,z,.16,.55+r*.25,.16);for(const sx of [-1,1])gem(g,ice,sx*r*.55,y+r*.6,z-.2,.07,.28,.07);}
 const tail=new T.Group();tail.position.set(0,2,-3.2);g.add(tail);let tz=0;[[.85,-.85],[.7,-.85],[.55,-.85],[.42,-.8],[.3,-.75],[.2,-.7]].forEach(([r,dz],i)=>{tz+=dz;const y=-i*.2;orb(tail,hide,0,y,tz,r,r*.85,r*1.25);gem(tail,ice,0,y+r*.8,tz,.09,.28+r*.3,.09);});gem(tail,ice,0,-1.1,tz-.6,.3,.16,.7);
 const legs=[];for(const sx of [-1,1])for(const [z,front]of [[-2.2,false],[.7,true]]){const hip=[sx*1,1.9,z],knee=[sx*1.55,1,z+(front?.35:-.25)],foot=[sx*1.35,.12,z+(front?.55:.1)];beam(g,hide,hip,knee,.32);beam(g,hide,knee,foot,.24);orb(g,hide,knee[0],knee[1],knee[2],.3);orb(g,belly,foot[0],.14,foot[2],.28,.14,.34);for(let c=-1;c<=1;c++)mesh(g,cone,horn,foot[0]+c*.12,.1,foot[2]+.3,.05,.24,.05).rotation.x=Math.PI/2;}
 const neck=new T.Group();neck.position.set(0,2.6,1.5);g.add(neck);for(const [y,z,r]of [[.35,.45,.8],[.8,.9,.68],[1.25,1.3,.58],[1.6,1.7,.5]]){orb(neck,hide,0,y,z,r,r*.95,r*1.05);orb(neck,belly,0,y-r*.45,z+.2,r*.7,r*.45,r*.8);gem(neck,ice,0,y+r*.85,z-.1,.1,.35,.1);}
 const head=new T.Group();head.position.set(0,1.85,2.05);neck.add(head);orb(head,hide,0,0,.1,.62,.5,.75);orb(head,hide,0,.02,.85,.42,.28,.65);for(const sx of [-1,1]){orb(head,horn,sx*.3,.28,.45,.16,.1,.4);orb(head,eye,sx*.33,.13,.66,.075,.06,.07);beam(head,horn,[sx*.3,.3,-.1],[sx*.75,.9,-.8],.09);beam(head,horn,[sx*.75,.9,-.8],[sx*.85,1.12,-1.3],.05);gem(head,ice,sx*.5,.1,-.35,.06,.3,.06);for(let i=0;i<4;i++)mesh(head,cone,tooth,sx*(.14+i*.03),-.18,.62+i*.17,.03,.12,.03).rotation.x=Math.PI;}
 const jaw=new T.Group();jaw.position.set(0,-.25,.35);head.add(jaw);orb(jaw,belly,0,-.08,.55,.36,.14,.62);for(let i=0;i<5;i++)for(const sx of [-1,1])mesh(jaw,cone,tooth,sx*(.12+i*.02),.05,.3+i*.17,.03,.12,.03);
 const membrane=new T.MeshStandardMaterial({color:0xa9d3ea,emissive:0x2d5b78,emissiveIntensity:.35,roughness:.5,transparent:true,opacity:.8,side:T.DoubleSide}),wings=[];
 for(const sx of [-1,1]){const w=new T.Group();w.position.set(sx*.95,3.05,.2);w.userData.side=sx;g.add(w);const shape=new T.Shape();shape.moveTo(0,0);shape.lineTo(sx*2.4,1.5);shape.lineTo(sx*5.2,.9);shape.lineTo(sx*6,-.4);shape.lineTo(sx*4.3,-1.1);shape.lineTo(sx*2.6,-1.5);shape.lineTo(sx*1,-1.2);shape.closePath();const m=mesh(w,new T.ShapeGeometry(shape),membrane,0,0,0);m.rotation.x=Math.PI/2;m.castShadow=false;const wrist=[sx*2.4,.08,1.5];beam(w,horn,[0,0,0],wrist,.1);for(const tip of [[sx*5.2,.04,.9],[sx*6,0,-.4],[sx*4.3,0,-1.1],[sx*2.6,0,-1.5]])beam(w,horn,wrist,tip,.045);gem(w,ice,wrist[0],.2,wrist[2],.08,.3,.08);w.rotation.z=sx*.35;wings.push(w);}
 for(const sx of sides){
   for(let i=0;i<4;i++){
     spike(head,ice,[sx*.417,.129-i*.097,.141],[sx*(1.012-i*.069),.385-i*.189,-.721],.142);
     spike(neck,horn,[sx*.39,.488+i*.332,.429+i*.395],[sx*.976,1.236+i*.345,-.296+i*.342],.119);
   }
   spike(head,horn,[sx*.261,.316,.484],[sx*.317,.574,1.095],.106);
   orb(head,horn,sx*.174,.218,1.289,.083,.038,.081);
 }
 for(const c of g.children)c.position.z+=.6;g.userData={neck,head,jaw,wings,tail,legs,size:BOSSES.frost.size,boss:true};return g;}
function witch(){const g=new T.Group(),body=new T.Group();g.add(body);const robe=mat(0x1d2a20),rag=mat(0x2c3b29),skin=mat(0xaab79a),bone=mat(0xd8d0b0),glow=mat(0x9bff7a,0,3),dark=mat(0x121812),bark=mat(0x3f3122);
 mesh(body,new T.CylinderGeometry(.38,1.15,2.2,9,1,true),robe,0,1.2,0);for(let i=0;i<11;i++){const a=i/11*Math.PI*2,r=cube(body,rag,Math.cos(a)*1.08,.22+(i%3)*.05,Math.sin(a)*1.08,.36,.5,.05);r.rotation.y=-a+Math.PI/2;r.rotation.x=.12;}
 rod(body,robe,0,2.65,0,.42,.8);orb(body,rag,0,2.95,0,.62,.28,.42);orb(body,skin,0,3.12,.12,.12,.14,.12);
 const head=new T.Group();head.position.set(0,3.3,.22);body.add(head);orb(head,skin,0,0,0,.24,.3,.24);const nose=mesh(head,cone,skin,0,-.02,.26,.05,.18,.05);nose.rotation.x=Math.PI/2+.3;mesh(head,new T.ConeGeometry(.44,.95,8,1,true),dark,0,.17,-.08);
 for(const sx of [-1,1]){orb(head,glow,sx*.09,.05,.2,.045);beam(head,bone,[sx*.12,.3,-.05],[sx*.45,.85,-.2],.035);beam(head,bone,[sx*.3,.6,-.12],[sx*.62,.72,.05],.025);beam(head,bone,[sx*.45,.85,-.2],[sx*.52,1.15,-.1],.022);beam(head,bone,[sx*.45,.85,-.2],[sx*.75,1,-.35],.02);}
 const arms=[];for(const sx of [-1,1]){const arm=new T.Group();arm.position.set(sx*.55,2.95,.05);body.add(arm);beam(arm,rag,[0,0,0],[sx*.25,-.6,.35],.11);beam(arm,skin,[sx*.25,-.6,.35],[sx*.35,-1.05,.7],.05);for(let f=-1;f<=1;f++){const c=mesh(arm,cone,bone,sx*.35+f*.05,-1.15,.78,.018,.14,.018);c.rotation.x=Math.PI*.8;}arms.push(arm);}
 const staff=new T.Group();staff.position.set(1.05,0,.55);body.add(staff);for(const [a,b]of [[[0,.2,0],[.05,1.8,.05]],[[.05,1.8,.05],[-.05,3.2,0]],[[-.05,3.2,0],[.12,3.8,.05]],[[.12,3.8,.05],[-.1,4.05,.02]]])beam(staff,bark,a,b,.05);orb(staff,glow,.02,3.95,.12,.17);for(let i=0;i<3;i++)orb(staff,bone,-.1+i*.1,3.55-i*.12,.12,.06,.07,.06);
 const orbs=new T.Group();orbs.position.set(0,2.6,0);body.add(orbs);for(let i=0;i<3;i++){const a=i/3*Math.PI*2,y=(i-1)*.35;orb(orbs,bone,Math.cos(a)*1.55,y,Math.sin(a)*1.55,.14,.15,.14);orb(orbs,glow,Math.cos(a)*1.55,y,Math.sin(a)*1.55+.1,.06);}
 for(const side of sides){
   for(let i=0;i<4;i++)spike(body,bark,[side*.382,2.975,.142],[side*(.511+i*.129),3.672-i*.136,-.092],.092);
   for(let i=0;i<6;i++)orb(body,bone,side*i*.084,2.271+.094*i,.424,.052);
   hoop(head,glow,side*.23,-.079,.122,.081);
 }
 gem(body,glow,0,2.154,.439,.103,.204,.078);
 hoop(head,glow,0,.471,-.388,.782,.013);
 g.userData={arms,orbs,head,body,size:BOSSES.mire.size,boss:true,hover:true};return g;}
function colossus(){const g=new T.Group(),rockM=mat(0x3a3431,.08),rock2=mat(0x4a403b,.05),obs=mat(0x17151a,.55),lava=mat(0xff7a2e,0,2.6);
 for(const sx of [-1,1]){stone(g,rock2,sx,1.3,0,.75,1.3,.8);stone(g,rockM,sx*1.05,1.55,.25,.55);cube(g,rockM,sx*1.05,.25,.25,1.1,.5,1.5);cube(g,lava,sx*1.05,1.1,.62,.08,.8,.05);}
 stone(g,rockM,0,2.7,0,1.5,.8,1.1);stone(g,rock2,0,4.1,0,2.1,1.6,1.5);stone(g,rockM,-.8,4.6,.8,.8,.6,.5);stone(g,rockM,.85,4.5,.75,.75,.55,.5);
 const core=orb(g,mat(0xffb347,0,3.2),0,4.15,1.1,.5);for(let i=0;i<6;i++){const a=i/6*Math.PI*2,seam=cube(g,lava,Math.cos(a)*.75,4.15+Math.sin(a)*.75,1.12,.07,.6,.05);seam.rotation.z=a+Math.PI/2;}for(const [x,y,r]of [[-1.2,3.6,.5],[1.3,3.7,-.4],[-.4,3.2,.2],[.6,4.9,-.7]]){const seam=cube(g,lava,x,y,1.02,.07,.7,.05);seam.rotation.z=r;}
 const arms=[];for(const sx of [-1,1]){stone(g,rockM,sx*2.1,5,0,.95);mesh(g,cone,obs,sx*2.25,5.85,-.1,.22,.95,.22).rotation.z=-sx*.35;mesh(g,cone,obs,sx*1.8,5.7,-.4,.16,.7,.16).rotation.z=-sx*.15;const arm=new T.Group();arm.position.set(sx*2.2,4.9,0);g.add(arm);stone(arm,rock2,sx*.25,-1,0,.6,1.05,.6);stone(arm,rockM,sx*.3,-1.65,.1,.45);stone(arm,rock2,sx*.35,-2.3,.2,.68,1.1,.7);cube(arm,lava,sx*.35,-2.3,.9,.06,.9,.05);stone(arm,rockM,sx*.4,-3.35,.35,.9);for(let k=0;k<3;k++)cube(arm,lava,sx*.4+(k-1)*.28,-3.1,1.1,.12,.12,.05);arms.push(arm);}
 stone(g,rockM,0,5.7,.35,.72,.6,.68);cube(g,obs,0,5.95,.9,.95,.14,.22);for(const sx of [-1,1])orb(g,lava,sx*.25,5.72,.98,.09);stone(g,rock2,0,5.3,.7,.45,.25,.35);for(let i=0;i<5;i++)mesh(g,cone,obs,(i-2)*.45,5+Math.abs(i-2)*-.2,-1.2,.2,1,.2).rotation.x=-.5;
 for(const side of sides){
   for(let i=0;i<3;i++){
     const arm=arms[side<0?0:1];
     stone(arm,obs,side*.39+(i-1)*.439,-3.629,.893,.249,.484,.34);
     spike(g,obs,[side*.941,4.607-i*.47,.984],[side*1.968,5.512-i*.472,1.323],.254);
   }
   spike(g,obs,[side*.433,5.861,.34],[side*1.071,7.124,.008],.262);
 }
 hoop(g,lava,0,4.152,1.439,.664,.063);
 g.userData={arms,core,size:BOSSES.cinder.size,boss:true};return g;}
function hollowKing(){
  const g=new T.Group(), knight=fallenKnight(weaponModel('riftblade'),true);
  g.add(knight);
  const orbs=joint(g,'orbs',0,2.3,0);
  for(let i=0;i<4;i++)gem(orbs,mat(0xc6a4ff,0,3),Math.cos(i*Math.PI/2)*1.3,Math.sin(i*1.7)*.3,Math.sin(i*Math.PI/2)*1.3,.09,.2,.09);
  g.userData={...knight.userData,orbs,size:BOSSES.hollow.size,boss:true};
  return g;
}
const BUILDERS={
  reefcrab:reefCrab,stormdrake:stormDrake,
  wyrm,witch,colossus,hollowking:hollowKing,
  frostwolf:()=>wolfModel(true),wolf:()=>wolfModel(false),
  troll:guardian,sentinel:guardian,cinderbrute:guardian,
  imp:()=>raider(true),goblin:()=>raider(false,weaponModel('dagger')),
  hexer:revenant,thrall:revenant,wraith:revenant,
  skeleton:()=>fallenKnight(weaponModel('sword'))
};
export function enemyModel(kind){
  const wild=wildEnemyModel(kind);
  if(wild)return wild;
  if(Object.hasOwn(BUILDERS,kind)){
    const g=BUILDERS[kind](kind);
    return batchRig(g,new Set([g.userData.core]));
  }
 const g=new T.Group(),wood=mat(0x6f503a),straw=mat(0xb99c63);rod(g,wood,0,.8,0,.12,1.6);beam(g,wood,[-.8,1.3,0],[.8,1.3,0],.08);orb(g,straw,0,1.35,.03,.36,.45,.22);orb(g,straw,0,1.94,0,.22,.24,.19);for(const r of [.28,.18,.07]){const ring=mesh(g,new T.TorusGeometry(r,.025,5,24),mat(r===.07?0xa3eaff:0x595b80,0,r===.07?1:0),0,1.35,.26);ring.rotation.x=.1;}rod(g,mat(0x787d77),0,.04,0,.6,.08);return g;
 }
export function disposeModel(g){const unique=new Set();g.traverse(o=>{if(o.geometry&&!o.geometry.userData.shared)unique.add(o.geometry);});for(const geo of unique)geo.dispose();g.removeFromParent();}

// A cool fill and warm key separate the figure from its backlight. Keep the
// plinth inside the frame even for the tallest hero and the widest weapon.
export function heroPreview(canvas,id){
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true});
  renderer.setSize(320,350,false);
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  renderer.toneMapping=T.ACESFilmicToneMapping;
  const scene=new T.Scene(),model=adventurerModel(id);
  const height=new T.Box3().setFromObject(model).max.y;
  const h=height*1.21, lens=h*320/350;
  const camera=new T.OrthographicCamera(-lens/2,lens/2,h/2,-h/2,.1,20);
  camera.position.set(.63,height*.49+1.08,6);
  camera.lookAt(0,height*.475,0);
  scene.add(new T.HemisphereLight(0xeff4ff,0x877490,1.74));
  for(const [color,intensity,x,y,z] of [[0xffe4bf,3.3,-2,4,4],[0xa6cdff,1.4,3,2,1],[0xffe7b7,5,-2,2,-3]]){
    const light=new T.DirectionalLight(color,intensity);
    light.position.set(x,y,z);scene.add(light);
  }
  const brass=mat(0xd5a45f,.4),slate=mat(0x243440,.24);
  const plinth=new T.Group();
  const r=height*.282;
  rod(plinth,slate,0,-.079,0,r,.15);
  rod(plinth,brass,0,-.033,0,r*1.01,.019);
  for(const s of [.94,.78]){
    hoop(plinth,brass,0,-.003,0,r*s,.007).rotation.x=Math.PI/2;
  }
  for(let i=0;i<16;i++){
    const a=i*Math.PI/8;
    gem(plinth,brass,Math.sin(a)*r*.86,.002,Math.cos(a)*r*.86,.029,.005,.042).rotation.y=a;
  }
  for(const leg of model.userData.legs)orb(plinth,0x0f1825,leg.position.x*1.27,.001,leg.position.z,.174,.006,.227);
  scene.add(model,batchRig(plinth));
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let frame,offset=0,last=null;
  function render(t){
    const time=reduced?0:t*.001;
    model.rotation.y=plinth.rotation.y=.26+offset+.286*Math.sin(time*.73);
    model.userData.head.rotation.y=-.081+.046*Math.sin(time*1.37);
    const spell=model.userData.spell;
    if(spell){spell.rotation.y=time;spell.position.y=-.361+.029*Math.sin(time*1.62);}
    renderer.render(scene,camera);
    if(!reduced)frame=requestAnimationFrame(render);
  }
  function drag(e){
    if(last===null)return;
    offset+=(e.clientX-last)*.016;last=e.clientX;
    if(reduced)render(0);
  }
  function grab(e){canvas.setPointerCapture(e.pointerId);last=e.clientX;canvas.style.cursor='grabbing';}
  function release(){last=null;canvas.style.cursor='grab';}
  canvas.style.touchAction='pan-y';release();
  canvas.addEventListener('pointerdown',grab);canvas.addEventListener('pointermove',drag);
  canvas.addEventListener('lostpointercapture',release);
  render(0);
  return ()=>{
    cancelAnimationFrame(frame);
    canvas.removeEventListener('pointerdown',grab);canvas.removeEventListener('pointermove',drag);
    canvas.removeEventListener('lostpointercapture',release);
    disposeModel(model);disposeModel(plinth);renderer.dispose();renderer.forceContextLoss();
  };
}
