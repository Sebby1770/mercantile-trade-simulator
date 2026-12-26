// Marrox carries a ship's strongbox on a spiral shell. Its lid, pearl,
// stalks, walking legs and both halves of each claw move independently.
import * as T from '../vendor/three.module.js';
import {BOSSES} from './bosses.js';
import {mat,mesh,joint,orb,gem,stone,beam,spike,hoop,rod,cube,relief,sides,batchRig} from './sculpt.js';

const dark=0x123442,jade=0x14625f,sea=0x27a29b,foam=0x87dbbe;
const red=0xb73442,coral=0xf35b4e,apricot=0xff9858,ivory=0xffe9b1;
const bronze=0x965127,gold=0xf4b748,light=mat(0x61ffdf,.12,1.2),eye=mat(0xffcc54,.1,.73);
const TAU=2*Math.PI;
const nacre=new T.MeshStandardMaterial({color:0xfff4d6,metalness:.23,roughness:.2,emissive:0x91ffe9,emissiveIntensity:.54});

function reef(g,s,x,y,z){
  // Branching staghorn coral grows up the shell's shoulders.
  function branch(start,len,angle,n){
    const [x,y,z]=start;
    const end=[x+s*Math.sin(angle)*len,y+Math.cos(angle)*len,z+.1*len*(n-1)];
    const r=.13*len+.046;
    beam(g,n===0?apricot:n===1?coral:red,start,end,r);stone(g,n?coral:ivory,...end,r*1.15);
    if(n>0){
      branch(end,len*.77,angle*.62+.53,n-1);
      branch(end,len*.69,angle*.45-.46,n-1);
    }
  }
  branch([s*x,y,z],.9,.55,3);
  branch([s*(x+.47),y-.47,z-.58],.75,1.07,2);
}

function armour(body){
  const shell=joint(body,'Nautilus',0,.98,-.53);
  orb(shell,dark,0,0,-.12,2.06,1.85,1.76);
  // Two raised coils on opposite sides of the shell meet along its spine.
  for(const s of sides){
    const side=joint(shell,'Whorl',s*1.05,.11,-.12);
    side.rotation.y=s*1.02;
    orb(side,jade,0,0,0,1.65,1.58,.92);
    for(const [material,r,offset] of [[gold,.076,0],[sea,.19,.232],[foam,.03,.305]]){
      const curve=[];
      for(let i=0;i<=72;i++){
        const t=i/72,a=t*2.17*TAU+.24,d=(1-t)*1.43+.08;
        curve.push(new T.Vector3(s*Math.sin(a)*d,Math.cos(a)*d,.93*Math.sqrt(1-(d/1.69)**2)+offset*.28));
      }
      mesh(side,new T.TubeGeometry(new T.CatmullRomCurve3(curve),88,r,7,false),material);
    }
    for(let i=0;i<17;i++){
      const a=i/17*TAU;
      const p=[Math.cos(a)*1.56,Math.sin(a)*1.54,.3];
      stone(side,i%3?jade:gold,...p,.225,.17,.24);
      if(!(i%3))gem(side,light,p[0],p[1],.52,.09,.13,.09);
    }
    reef(shell,s,1.24,.74,-.55);
    for(let i=0;i<6;i++){
      const a=(i-3)*.23;
      stone(shell,bronze,s*(.45+i*.16),.25+Math.cos(a),1.16-i*.1,.19,.22,.18);
      orb(shell,i%2?ivory:apricot,s*(.45+i*.16),.25+Math.cos(a),1.27-i*.1,.115);
    }
  }
  for(let i=0;i<7;i++){
    const a=(i-3)*.42;
    stone(shell,i%2?sea:jade,0,Math.sin(a)*1.53,-.25-Math.cos(a)*1.52,.74,.52,.48);
    spike(shell,gold,[0,Math.sin(a)*1.54,-.25-Math.cos(a)*1.56],[0,Math.sin(a)*2.25,-.25-Math.cos(a)*2.22],.24);
  }
  return shell;
}

function treasure(shell){
  const vault=joint(shell,'Strongbox',0,1.39,.29);
  cube(vault,0x642f26,0,.31,0,1.64,.68,1.18);
  const lid=joint(vault,'Lid',0,.65,-.56);
  cube(lid,0x562528,0,.11,.56,1.66,.22,1.18);
  cube(lid,gold,0,.024,.56,1.72,.052,1.24);
  for(const s of sides){
    for(const x of [.51,.8]){
      cube(vault,gold,s*x,.35,0,.09,.69,1.24);
      cube(lid,bronze,s*x,.115,.56,.1,.25,1.22);
    }
    cube(vault,gold,0,.32+s*.32,0,1.73,.086,1.24);
    for(const y of [.18,.48])orb(vault,ivory,s*.51,y,.633,.045);
  }
  // A gold escutcheon with a keyhole, spilled coins and a strand of pearls.
  gem(vault,gold,0,.44,.65,.32,.33,.09);
  orb(vault,dark,0,.51,.75,.066);cube(vault,dark,0,.42,.748,.065,.14,.022);
  for(let i=0;i<24;i++){
    const a=i*2.4,r=.66*Math.sqrt(i/24);
    rod(vault,i%3?gold:ivory,Math.sin(a)*r,.79-r*.18,Math.cos(a)*r*.7,.13,.07).rotation.x=.3*Math.sin(i);
  }
  for(let i=0;i<12;i++)orb(vault,ivory,.73+.2*Math.sin(i*.32),.82-.092*i,i*.092,.068);
  const pearl=joint(vault,'Moon pearl',0,1.05,.04);
  orb(pearl,nacre,0,0,0,.434);
  orb(pearl,light,-.115,.17,.37,.071);
  const halo=joint(pearl,'Vault flare');
  hoop(halo,light,0,0,0,.626,.023);
  for(let i=0;i<8;i++){
    const a=i*TAU/8;
    gem(halo,i%2?gold:light,.718*Math.sin(a),.718*Math.cos(a),0,.057,.185,.057).rotation.z=-a;
  }
  return {lid,pearl,halo};
}

function claw(body,s){
  const arm=joint(body,'Claw',s*1.18,.1,.73);
  const elbow=[s*1.43,-.24,-.22],wrist=[s*1.86,.17,1.09];
  beam(arm,dark,[0,0,0],elbow,.37);
  stone(arm,red,...elbow,.47);
  beam(arm,coral,elbow,wrist,.303);
  spike(arm,ivory,elbow,[s*2.31,.03,-.8],.25);
  const palm=joint(arm,'Pincer',...wrist);
  if(s<0)palm.scale.setScalar(1.21);
  stone(palm,red,0,0,0,.86,.81,.72);
  stone(palm,coral,s*.16,.08,.21,.8,.78,.58);
  const thumb=joint(palm,'Movable finger',-s*.44,.39,.07);
  // Both blades curve toward the bite. Mirrored outlines keep their bevels.
  const plate=(g,c,coords,z,d)=>relief(g,c,coords.map(([x,y])=>[s*x,y]),0,0,z,d,.068);
  plate(palm,coral,[[.03,.37],[.2,1.15],[.11,1.63],[-.1,1.97],[.51,1.63],[.82,1.14],[.81,.35],[.56,-.23]],-.285,.69);
  plate(thumb,red,[[.27,-.11],[.24,.36],[.14,.64],[.2,1.02],[.36,1.36],[-.13,1.06],[-.35,.62],[-.34,.07]],-.254,.55);
  spike(palm,ivory,[s*.26,1.62,.051],[-s*.16,2.07,.051],.211);
  spike(thumb,ivory,[0,1.06,.014],[s*.39,1.43,.014],.157);
  for(let i=0;i<3;i++){
    spike(palm,ivory,[s*.29,.78+i*.26,.076],[-s*.035,.8+i*.26,.076],.143);
    spike(thumb,ivory,[s*.12,.24+i*.26,.024],[s*.36,.27+i*.26,.024],.115);
    spike(palm,apricot,[s*.66,.11+i*.38,.11],[s*(1.16-i*.09),.44+i*.39,.11],.169);
  }
  gem(palm,gold,s*.19,.095,.768,.37,.49,.11);
  gem(palm,light,s*.19,.095,.824,.223,.32,.086);
  for(let i=0;i<5;i++)orb(palm,apricot,s*(-.28+i*.185),-.25-.19*Math.sin(i*.8),.628,.077);
  return {arm,palm,thumb,s};
}

function walker(body,s,i){
  const leg=joint(body,'Walking leg',s*1.27,-.23,.47-i*.75);
  const hinge=[s*(1.22-.12*i),.47,.36-i*.81];
  const end=[s*(1.83-.14*i),-1.03,.61-i*.94];
  beam(leg,dark,[0,0,0],hinge,.25);
  stone(leg,coral,...hinge,.34,.37,.35);
  spike(leg,apricot,hinge,[s*(1.52-.12*i),.91,hinge[2]],.208);
  spike(leg,red,hinge,end,.338);
  spike(leg,ivory,hinge.map((x,j)=>x*.39+end[j]*.61),end,.138);
  return {leg,s,i};
}

export function reefCrab(){
  const root=new T.Group(),body=joint(root,'Marrox',0,1.27,0);
  stone(body,red,0,0,0,2.23,1.07,1.95);
  stone(body,coral,0,.39,.2,2.12,.94,1.81);
  stone(body,dark,0,0,1.39,1.35,.58,.74);
  for(let i=0;i<3;i++)stone(body,i===2?apricot:ivory,0,-.53+i*.145,1.67,.75+i*.11,.17,.34);
  const shell=armour(body),{lid,pearl,halo}=treasure(shell);
  const arms=sides.map(s=>claw(body,s)),legs=sides.flatMap(s=>[0,1,2].map(i=>walker(body,s,i)));
  const face=joint(body,'Brows',0,.36,1.45);
  stone(face,jade,0,.11,.05,1.57,.52,.71);
  const eyes=[];
  for(const s of sides){
    const stalk=joint(face,'Eye stalk',s*.52,.11,.23);
    beam(stalk,coral,[0,0,0],[s*.19,.77,.27],.146);
    stone(stalk,red,s*.19,.79,.26,.353,.364,.31);
    orb(stalk,eye,s*.19,.78,.408,.286,.285,.23);
    orb(stalk,dark,s*.17,.76,.602,.108,.196,.058);
    orb(stalk,ivory,s*.119,.85,.659,.046);
    stone(stalk,jade,s*.236,1.028,.377,.417,.165,.295).rotation.z=s*.41;
    spike(stalk,gold,[s*.31,1.02,.4],[s*.86,1.38,.23],.136);
    eyes.push({stalk,s});
    spike(face,apricot,[s*.67,.06,.53],[s*1.57,1.29,.91],.113);
    spike(face,ivory,[s*.77,-.37,.58],[s*.27,-.66,.91],.166);
    for(let i=0;i<3;i++)spike(face,coral,[s*(.88+i*.21),.23,.15],[s*(1.4+i*.24),.64-i*.073,.18],.19);
  }
  gem(face,gold,0,.27,.694,.315,.57,.123);
  gem(face,light,0,.27,.795,.17,.34,.074);

  function poseWild(t,moving,wind=0,attack,enemy={}){
    const down=enemy.stagger>0,phase=enemy.phase||0;
    const vault=attack==='vault',snap=attack==='pincer',sprint=enemy.flight;
    const lift=Math.sin(wind*Math.PI),brace=vault?Math.min(1,wind*4):0;
    const rush=sprint?Math.sin(Math.PI*sprint.remaining/sprint.duration):0;
    const pace=t*(sprint?17:7);
    body.position.y=1.27+.034*Math.sin(t*2.1)-(down?.13:.08*brace);
    body.rotation.z=Math.sin(pace)*(.018+(moving?.041:0));
    shell.rotation.x=-.135*lift+.043*Math.sin(t*1.75);
    face.position.y=.36-(down?.32:.51*brace);
    for(const {stalk,s} of eyes){
      stalk.rotation.z=s*((down?-.6:0)+.065*Math.sin(t*2.37+s));
      stalk.rotation.x=brace*.75+.067*Math.cos(t*2+s);
    }
    for(const {arm,palm,thumb,s}of arms){
      const active=snap&&s===(enemy.attack?.step===1?-1:1);
      const windup=active?Math.sin(Math.PI*wind**1.7):0;
      const high=attack==='kingtide'?lift*.35:0;
      arm.rotation.y=-s*(.06+.79*brace+.24*windup);
      arm.rotation.z=s*(.06*Math.sin(t*1.97+s)+.53*windup+high-(down?.23:0));
      palm.rotation.z=s*(.23-.43*windup+.2*rush);
      palm.rotation.y=s*.17;
      thumb.rotation.z=s*(.24+.18*Math.sin(t*2.17+s)+.67*windup-.15*brace);
    }
    for(const {leg,s,i}of legs){
      const step=pace+i*Math.PI+(s<0?Math.PI:0);
      leg.rotation.y=moving?.193*Math.sin(step):.031*Math.sin(t+i);
      leg.rotation.z=s*(moving?.21*Math.max(0,Math.cos(step)):0);
    }
    lid.rotation.x=down?-.13:-1.31+.16*Math.cos(t*1.87)-brace*.26;
    pearl.visible=!down;
    pearl.position.y=1.044+.075*Math.sin(t*3.24)+brace*.56+(attack==='pearl'?lift*.33:0);
    pearl.scale.setScalar(1+brace*.4+.097*phase);
    halo.visible=vault||attack==='kingtide';
    halo.rotation.z=t*1.65;
  }
  poseWild(0,false);
  root.userData={boss:true,size:BOSSES.tide.size,poseWild};
  return root;
}

export function undertow(){
  const g=new T.Group();
  g.name='undertow';
  const metal=mat(0x297779,.36),brass=mat(gold,.5);
  rod(g,dark,0,.34,0,.048,1.36);
  rod(g,metal,0,.89,0,.066,1.03);
  for(const y of [-.28,-.1,.33,.85,1.34])rod(g,brass,0,y,0,.066,.047);
  hoop(g,brass,0,-.42,0,.097,.029);
  for(const s of sides){
    const blade=[[0,.72],[.23,.81],[.39,1.02],[.375,1.24],[.49,1.13],[.575,1.21],[.531,.928],[.31,.665],[0,.57]];
    relief(g,metal,blade.map(([x,y])=>[s*x,y]),0,0,-.047,.094,.012);
    for(let i=5;i<8;i++)beam(g,light,[s*blade[i][0],blade[i][1],.056],[s*blade[i+1][0],blade[i+1][1],.056],.017);
    spike(g,brass,[s*.39,1.01,0],[s*.365,1.31,0],.093);
  }
  hoop(g,brass,0,1.48,0,.154,.036);
  orb(g,nacre,0,1.48,0,.10);
  gem(g,brass,0,.75,.072,.124,.204,.068);
  gem(g,light,0,.75,.124,.072,.132,.038);
  return batchRig(g);
}
