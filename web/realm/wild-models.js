// The legends and their smaller kin share articulated rigs, facing local +Z.
// Rigid details are batched once per joint, then reused across camps and summons.
import * as T from '../vendor/three.module.js';
import {joint, loft, beam, gem, mat, mesh, orb, spike, rod, hoop, relief, batchRig, sides} from './sculpt.js';
import {BOSSES} from './bosses.js';

const gold=mat(0xe8ad4a,.52), bronze=mat(0x9f5626,.52), ivory=0xffe7b6, ink=0x1e192b;
const amber=mat(0xffad37,.1,1.4), pearl=mat(0xffacd9,.1,1.45), jade=mat(0x35ebd2,.1,1.3);
const tau=Math.PI*2;
function chain(g,c,points,r){
  for(let i=1;i<points.length;i++)beam(g,c,points[i-1],points[i],r);
}

// Oren has a winter-white coat, a copper leaf mantle and suspended amber bells.
function hart(king){
  const g=new T.Group(),coat=king?0xf6dbad:0x9c4226,shadow=king?0xab6034:0x512923;
  const leg=king?0x513128:0x382523, horn=king?gold:0x573626;
  const body=joint(g,'shoulders',0,2,0);
  orb(body,coat,0,.07,0,.7,.75,1.73);
  orb(body,coat,0,.12,-1.02,.71,.78,.78);
  orb(body,shadow,0,.22,1,.77,.96,.78);
  orb(body,ivory,0,-.18,.03,.57,.57,1.5);
  orb(body,ivory,0,.33,-1.72,.17,.21,.41).rotation.x=.5;
  for(const s of sides){
    for(let i=0;i<7;i++)gem(body,king?bronze:ivory,s*(.55+.06*Math.sin(i)),.43-.1*(i%2),-1.33+i*.31,.07,.13,.1);
    for(const f of [-1,1]){
      const l=joint(g,'leg',s*.46,2,f*1.03);
      const knee=[0,-.94,-f*.2],ankle=[0,-1.78,.02];
      beam(l,coat,[0,0,0],knee,.175);
      orb(l,coat,0,-.22,0,.255,.62,.38);
      orb(l,shadow,...knee,.17,.19,.18);
      beam(l,leg,knee,ankle,.116);
      if(king)for(const y of [-1.29,-1.45])rod(l,gold,0,y,-f*(1.78+y)*.26,.15,.075);
      orb(l,ink,0,-1.85,.105,.15,.15,.237);
    }
  }
  const neck=joint(body,'mane',0,.45,1.03);
  loft(neck,shadow,[[-.82,.53,.51,0,.1],[.1,.61,.65,0,.22],[1.04,.42,.46,0,.62],[1.32,.4,.38,0,.7]]);
  for(const s of sides)for(let i=0;i<6;i++){
    const x=.57-i*.04,y=i*.24-.38,z=.49+i*.075;
    spike(neck,[0xc14a21,0xed8227,0x7d2e1f][i%3],[s*x,y,z],[s*(x+.21),y-.48,z-.44],.225);
    if(king)spike(neck,bronze,[s*x,y,z],[s*(x+.3),y-.35,z-.52],.126);
  }
  if(king){
    for(const s of sides)chain(neck,gold,[[s*.56,.6,.35],[s*.46,.21,.75],[0,-.08,.88]],.045);
    gem(neck,gold,0,-.25,.905,.295,.43,.09);
    gem(neck,amber,0,-.25,.985,.18,.3,.09);
    hoop(neck,gold,0,-.28,.96,.34,.025);
  }
  const head=joint(neck,'crown',0,1.28,.78);
  orb(head,coat,0,0,.09,.48,.5,.6);
  orb(head,shadow,0,-.17,.6,.34,.3,.59).rotation.x=.3;
  orb(head,ink,0,-.295,1.09,.28,.16,.16);
  gem(head,ivory,0,.12,.54,.16,.36,.16);
  for(const s of sides){
    orb(head,shadow,s*.53,.17,-.08,.18,.45,.12).rotation.z=-s*.98;
    orb(head,0xdd946f,s*.55,.17,.02,.105,.32,.066).rotation.z=-s*.98;
    orb(head,ink,s*.298,.057,.47,.154,.135,.156);
    orb(head,king?amber:ivory,s*.339,.062,.57,.087,.088,.079);
    beam(head,shadow,[s*.14,.16,.605],[s*.49,.27,.39],.078);
    const crown=[[s*.25,.33,0],[s*.55,.85,-.16],[s*1.31,1.19,-.45],[s*1.84,1.69,-.7]];
    for(let i=1;i<crown.length;i++){
      beam(head,horn,crown[i-1],crown[i],.18-i*.03);
      orb(head,horn,...crown[i],.18-i*.03);
      const [x,y,z]=crown[i];
      spike(head,horn,crown[i],[x-s*.07,y+.73-i*.064,z+.16],.145-i*.014);
      if(king){
        spike(head,gold,crown[i],[x+s*.47,y+.28,z+.28],.089);
        gem(head,amber,x,y+.64-i*.064,z+.15,.057,.15,.056);
        if(i>1){
          beam(head,bronze,[x,y,z],[x,y-.42,z],.018);
          gem(head,amber,x,y-.44,z,.084,.18,.084);
        }
      }
    }
    spike(head,horn,crown[3],[s*2.11,2.22,-.59],.1);
  }
  if(king){
    hoop(head,gold,0,1.32,-.37,.57,.034);
    const sun=joint(head,'sun',0,1.32,-.37);
    gem(sun,amber,0,0,0,.26,.43,.26);
    for(let j=0;j<10;j++)gem(head,amber,.69*Math.cos(j*tau/10),1.32+.69*Math.sin(j*tau/10),-.37,.042,.065,.05);
  }
  return g;
}
function poseHart(g,king){
  const neck=g.getObjectByName('mane'),head=g.getObjectByName('crown'),sun=g.getObjectByName('sun');
  const legs=g.children.filter(o=>o.name==='leg');
  return (time,moving,wind,attack)=>{
    const stride=moving?.32:0;
    for(let i=0;i<legs.length;i++)legs[i].rotation.x=Math.sin(time*8+(i===0||i===3?0:Math.PI))*stride;
    neck.rotation.x=.05*Math.sin(time*2)+wind*(attack==='herd'?-.34:.56);
    head.rotation.x=.12+wind*.24;
    head.rotation.y=.1*Math.sin(time*1.5)+(attack==='sweep'?Math.sin(wind*Math.PI*1.5)*.6:0);
    if(king){sun.rotation.y=time;sun.scale.setScalar(1+wind*.5);}
  };
}

// The two pairs of wings are cut from contrasting, nested silhouettes. The
// reverse side bears the same eyespots so they read when circling the queen.
const fore=[[.04,.12],[.48,1.18],[1.52,2.11],[2.56,2.5],[3.4,2.52],[3.17,1.69],[2.87,.94],[2.42,.55],[1.77,.32],[.3,-.13]];
const hind=[[.16,.1],[1.87,.48],[2.71,.32],[2.57,-.46],[2.02,-1.13],[1.64,-1.19],[1.44,-1.62],[1.51,-2.14],[1.09,-1.79],[.91,-.98],[.4,-.79]];
function wing(g,s,queen){
  const wing=joint(g,'wing',s*.21,0,-.1);
  const outlines=[fore,hind];
  for(let i=0;i<2;i++){
    const cx=i?1.44:1.7,cy=i?-.32:1.25;
    const palette=queen?[0x201934,0xffbc9c,0x753679,i?0xdf629b:0xc768ae]:[0x25204e,0x81e6e4,0x4947a4,0x9082e2];
    for(const [n,k] of [1,.924,.884,.72].entries()){
      const outline=outlines[i].map(([x,y])=>[s*(cx+(x-cx)*k),cy+(y-cy)*k]);
      const thick=.025+n*.018;
      relief(wing,palette[n],outline,0,0,-thick/2,thick,.004);
    }
    const x=i?1.66:2.19,y=i?-.45:1.45,r=i?.35:.48;
    for(const v of sides){
      if(!queen&&v===-1)continue;
      const line=queen?0x713473:0x343472;
      for(const [dx,dy]of (i?[[1.21,-1.49],[2.24,-.78],[2.46,.05]]:[[1.77,2.03],[2.96,2.22],[2.74,1.04],[2.17,.62]])){
        beam(wing,line,[s*.26,.08,.044*v],[s*dx,dy,.044*v],.024);
        gem(wing,ivory,s*dx,dy,.052*v,.071,.11,.02);
      }
      orb(wing,ink,s*x,y,.061*v,r,r,.04);
      orb(wing,queen?0x6ee4da:0xffc5ee,s*x,y,.081*v,.76*r,.76*r,.045);
      orb(wing,ink,s*x,y,.108*v,.56*r,.59*r,.04);
      gem(wing,queen?pearl:ivory,s*x,y,.14*v,.24*r,.48*r,.03);
    }
  }
}
function moth(queen){
  const g=new T.Group(),body=joint(g,'thorax',0,2.25,0);
  for(const s of sides)wing(body,s,queen);
  loft(body,0x40245d,[[-1.75,.05,.05,0,-.6],[-1.11,.34,.31,0,-.35],[-.5,.25,.25,0,-.09],[.05,.41,.39],[.41,.23,.2]]);
  for(let i=0;i<4;i++)gem(body,pearl,0,-.41-i*.28,.243-i*.084,.091,.154,.091);
  for(const s of sides){
    for(let i=0;i<3;i++){
      const k=1-i*.2;
      chain(body,ink,[[s*.27,.06-i*.28,.16],[s*.74*k,-.09-i*.21,.38],[s*.56*k,-.35-i*.24,.73]],.046);
      spike(body,queen?gold:ivory,[s*.56*k,-.35-i*.24,.73],[s*.38*k,-.53-i*.24,.88],.061);
    }
    for(let i=0;i<4;i++)spike(body,i%2?0xffd6cf:0xff9bae,[s*.26,.19,.11],[s*(.67-.16*i),.15-i*.17,.3+i*.055],.18);
    chain(body,queen?gold:ink,[[s*.17,.79,0],[s*.37,1.42,.05],[s*.8,1.7,.2]],.036);
    for(let j=0;j<4;j++)spike(body,queen?gold:ivory,[s*(.37+j*.11),1.42+j*.07,.05+j*.04],[s*(.36+j*.12),1.75+j*.049,.12],.046);
    gem(body,pearl,s*.8,1.7,.2,.07,.12,.07);
  }
  orb(body,ink,0,.65,.13,.45,.43,.41);
  for(const s of sides){
    orb(body,queen?gold:ivory,s*.232,.65,.416,.195,.25,.149).rotation.z=-s*.45;
    orb(body,ink,s*.238,.65,.49,.168,.217,.126).rotation.z=-s*.45;
    orb(body,pearl,s*.231,.66,.54,.096,.165,.092).rotation.z=-s*.45;
    if(queen)spike(body,gold,[s*.087,.89,.48],[s*.51,1.33,.24],.135);
  }
  if(queen){
    gem(body,gold,0,1.05,.45,.161,.4,.12);
    gem(body,jade,0,1.05,.51,.105,.2,.09);
    hoop(body,gold,0,.92,-.31,.83,.034);
    for(let j=0;j<7;j++){
      const a=j*Math.PI/6;
      gem(body,gold,.94*Math.cos(a),.92+.94*Math.sin(a),-.31,.075,.14,.051).rotation.z=a-Math.PI/2;
    }
  }
  return g;
}
function poseMoth(g,queen){
  const body=g.getObjectByName('thorax'),wings=body.children.filter(o=>o.name==='wing');
  return (time,moving,wind)=>{
    body.position.y=(queen?2.25:3.95)+Math.sin(time*2)*.18+wind*.3;
    body.rotation.x=(moving?.16:0)-wind*.22;
    const flap=Math.sin(time*(queen?4.8:10))*(.42+wind*.16);
    for(const w of wings)w.rotation.y=Math.sign(w.position.x)*(.2+flap+wind*.13);
  };
}

// Khezir has a segmented tail that coils above the carapace and a pair of
// articulated shears. The dune stingers wear ochre shells and smaller barbs.
function scorpion(king){
  const g=new T.Group(),shell=king?0x1f4149:0xa44525,plate=king?0x32737b:0xdf8042;
  const trim=king?gold:0x6b2f21,venom=king?jade:amber;
  for(const s of sides){
    for(let i=0;i<4;i++){
      const leg=joint(g,'stride',s*.93,.96,1.1-.79*i);
      const dz=.63-i*.48,x=1.46-Math.abs(i-1.5)*.17;
      const knee=[s*x,1.02,dz],ankle=[s*(x+.73),.1,dz*1.5];
      beam(leg,ink,[0,0,0],knee,.18);
      beam(leg,plate,knee,ankle,.178);
      orb(leg,trim,...knee,.246);
      spike(leg,shell,ankle,[s*(x+.82),-1,dz*1.57],.217);
      if(king)spike(leg,trim,knee,[s*(x+.26),1.44,dz],.14);
    }
    const arm=joint(g,'claw',s*1.05,1.12,1.19);
    beam(arm,ink,[0,0,0],[s*.9,.24,.55],.28);
    orb(arm,shell,s*.93,.27,1,.57,.62,.83);
    orb(arm,plate,s*.92,.48,1,.53,.51,.7);
    gem(arm,trim,s*.93,.87,1,.33,.18,.48);
    gem(arm,venom,s*.93,1,1,.14,.11,.27);
    beam(arm,plate,[s*1.14,.29,1.1],[s*1.26,.28,2.05],.278);
    spike(arm,trim,[s*1.26,.28,1.94],[s*.66,.25,2.78],.296);
    const jaw=joint(arm,'pincer',s*.58,.23,1.5);
    beam(jaw,shell,[0,0,0],[-s*.29,0,.47],.17);
    spike(jaw,trim,[-s*.29,0,.43],[s*.04,.02,1.07],.185);
  }
  orb(g,ink,0,1.31,0,1.37,.8,2.26);
  for(let i=0;i<6;i++){
    const z=1.32-i*.64,r=1.42-i*.087;
    orb(g,i%2?plate:shell,0,1.41,z,r,.84-i*.057,.72);
    gem(g,trim,0,2.17-i*.058,z,.53,.19,.43);
    if(king)for(const s of sides)spike(g,trim,[s*r*.61,1.92-i*.057,z],[s*r*.85,2.61-i*.08,z-.33],.166);
  }
  for(const s of sides){
    for(let i=0;i<3;i++)orb(g,venom,s*(.32+i*.26),1.6+i*.12,1.99-i*.11,.134-i*.018);
    spike(g,trim,[s*.4,1.3,1.95],[s*.18,.86,2.7],.251);
  }
  const tail=joint(g,'tail arch',0,1.44,-1.78);
  const links=[[0,0,0],[0,.24,-.85],[0,.93,-1.53],[0,1.91,-1.54],[0,2.72,-.89],[0,3.06,.12],[0,3.07,1.24],[0,2.94,2.17]];
  for(let i=1;i<links.length;i++){
    const r=.56-i*.035;
    beam(tail,plate,links[i-1],links[i],r*.81);
    orb(tail,shell,...links[i],r);
    if(king)for(const s of sides)gem(tail,trim,s*r*.91,links[i][1],links[i][2],.11,.18,.19);
  }
  orb(tail,trim,0,2.83,2.55,.53,.55,.64);
  orb(tail,venom,0,2.75,2.78,.49,.48,.63);
  spike(tail,ink,[0,2.71,3.1],[0,1.46,3.64],.34);
  spike(tail,venom,[0,1.92,3.47],[0,1.39,3.65],.135);
  return g;
}
function poseScorpion(g){
  const arch=g.getObjectByName('tail arch'),claws=g.children.filter(o=>o.name==='claw'),legs=g.children.filter(o=>o.name==='stride');
  const jaws=claws.map(c=>c.getObjectByName('pincer'));
  return (time,moving,wind,attack)=>{
    arch.rotation.y=Math.sin(time*1.74)*.125;
    arch.rotation.x=Math.sin(time*1.32)*.045+wind*(attack==='barb'||attack==='venom'?.6:.12);
    for(const [i,arm] of claws.entries()){
      const s=Math.sign(arm.position.x);
      arm.rotation.y=s*(wind*.48-.12);
      arm.rotation.x=-wind*.38+.07*Math.sin(time*2+s);
      jaws[i].rotation.y=-s*(.22+wind*.56);
    }
    for(let i=0;i<legs.length;i++){
      const a=time*9+i*Math.PI+(i<4?0:Math.PI);
      legs[i].rotation.x=moving?Math.sin(a)*.22:0;
      legs[i].position.y=.96+(moving?Math.max(0,Math.cos(a))*.22:0);
    }
  };
}
const rigs={
  goldenhart:[hart,poseHart,1,'amber'],hart:[hart,poseHart,.53],
  mothqueen:[moth,poseMoth,1,'bloom'],moth:[moth,poseMoth,.38],
  sunslayer:[scorpion,poseScorpion,1,'sun'],scorpion:[scorpion,poseScorpion,.42]
};
const templates=new Map();
export function wildEnemyModel(kind){
  if(!Object.hasOwn(rigs,kind))return null;
  const [build,bind,scale,key]=rigs[kind];
  if(!templates.has(kind)){
    const model=batchRig(build(!!key));
    model.scale.setScalar(scale);
    model.traverse(o=>{if(o.geometry)o.geometry.userData.shared=true;});
    templates.set(kind,model);
  }
  const g=new T.Group(),body=templates.get(kind).clone();
  g.name=kind;g.add(body);g.userData.poseWild=bind(body,!!key);
  if(key)Object.assign(g.userData,{boss:true,size:BOSSES[key].size});
  return g;
}


function hornbow(g){
  const wood=0x6e3824, sinew=0xffe6a9;
  rod(g,ink,0,.11,0,.044,.34);
  for(let i=0;i<8;i++)rod(g,i%2?bronze:wood,0,-.04+i*.04,0,.047,.035);
  for(const s of sides){
    const arm=[[0,.11+s*.16,0],[0,.11+s*.39,.03],[0,.11+s*.76,.25],[0,.11+s*.92,.21]];
    chain(g,wood,arm,.04);
    for(let i=0;i<3;i++){
      const a=i*.17;
      const base=[0,.11+s*(.33+a),a*.52];
      spike(g,gold,base,[-.13,.11+s*(.55+a),-.085+a*.53],.044);
      gem(g,amber,-.03,.11+s*(.3+a),.021+a*.52,.034,.05,.03);
    }
    rod(g,gold,0,.11+s*.17,0,.056,.056);
    spike(g,gold,arm[3],[0,.11+s*1.08,.1],.055);
  }
  beam(g,sinew,[0,-.81,.21],[0,1.03,.21],.0065);
  beam(g,ivory,[-.043,.18,.21],[-.043,.18,-.91],.011);
  spike(g,amber,[-.043,.18,-.84],[-.043,.18,-1.05],.056);
  for(const s of sides)gem(g,0xb53e24,[-.018,-.068][s>0?0:1],.18,.12,.022,.013,.096);
}
function moonloom(g){
  rod(g,0x432449,0,.32,0,.033,.82);
  for(const y of [-.06,.23,.54,.62])rod(g,gold,0,y,0,.045,.028);
  gem(g,pearl,0,-.125,0,.04,.08,.04);
  hoop(g,gold,0,.91,0,.215,.014);
  hoop(g,jade,0,.91,0,.17,.005);
  for(const s of sides){
    const wing=[[0,0],[.3*s,.25],[.28*s,.08],[.13*s,-.04],[.2*s,-.15],[.09*s,-.25]];
    relief(g,0x884275,wing,0,.91,-.016,.032);
    gem(g,pearl,s*.185,.98,.025,.046,.06,.014).rotation.z=-s*.65;
    spike(g,gold,[0,.54,0],[s*.22,.82,0],.035);
  }
  gem(g,pearl,0,.91,0,.088,.205,.075);
  for(let i=0;i<3;i++)gem(g,gold,0,.81+.1*i,.084,.027,.04,.028);
}
function sunsting(g){
  const blacksteel=mat(0x16383e,.45);
  rod(g,blacksteel,0,.51,0,.043,2.08);
  for(let i=0;i<12;i++)rod(g,i%2?0x562d24:0x833e29,0,.015+i*.032,0,.049,.032);
  for(const y of [-.49,-.045,.41,1.17,1.27,1.37])rod(g,gold,0,y,0,.062,.046);
  spike(g,gold,[0,-.51,0],[0,-.78,0],.07);
  relief(g,blacksteel,[[-.06,1.36],[.16,1.57],[.17,1.84],[-.05,2.16],[-.39,2.26],[-.16,2.02],[-.15,1.75],[-.22,1.63]],0,0,-.036,.07,.014);
  relief(g,jade,[[.06,1.59],[.12,1.8],[-.075,2.125],[-.33,2.225],[-.12,2.054],[-.006,1.83]],0,0,.04,.014);
  spike(g,gold,[0,1.36,0],[.34,1.66,0],.079);
  spike(g,blacksteel,[.29,1.61,0],[.33,1.94,0],.065);
  hoop(g,gold,0,1.535,.047,.118,.019);
  gem(g,jade,0,1.535,.065,.076,.115,.052);
}
export function wildWeaponModel(id){
  const build=id==='hornbow'?hornbow:id==='moonloom'?moonloom:id==='sunsting'?sunsting:null;
  if(!build)return null;
  const g=new T.Group();g.name=id;build(g);return batchRig(g);
}
