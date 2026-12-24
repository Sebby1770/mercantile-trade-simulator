// Vaelith faces +Z. All joints are local, including the sail, which is attached
// to the wrist so that the long outer wing can lag the shoulder on each stroke.
import * as T from '../vendor/three.module.js';
import {BOSSES} from './bosses.js';
import {mat,mesh,joint,orb,gem,stone,beam,spike,loft,hoop,rod,sides,batchRig} from './sculpt.js';

const hide=0x192546, scale=0x345483, rim=0x5481ac, throat=0x9cc5d4;
const gold=0xd59a36, ivory=0xffebbe, charge=mat(0x49e5ff,.12,1.35);
const silk=new T.MeshStandardMaterial({vertexColors:true,roughness:.68,side:T.DoubleSide,emissive:0x0e1547,emissiveIntensity:.3});

function wing(parent,side){
  const arm=joint(parent,'Shoulder',side*.8,.43,.35),hand=joint(arm,'Wrist',side*3.52,2.05,.7);
  const elbow=[side*1.55,1.2,-.85],wrist=hand.position.toArray();
  beam(arm,hide,[0,0,0],elbow,.3);
  beam(arm,scale,elbow,wrist,.215);
  spike(arm,gold,[side*.55,.72,-.45],[side*1.88,1.86,-1.7],.23);
  spike(arm,hide,elbow,wrist,.37);
  stone(arm,rim,...elbow,.35);
  stone(hand,gold,0,0,0,.32);
  spike(hand,ivory,[-.13*side,0,.02],[side*.05,.93,.15],.22);
  spike(hand,gold,[0,0,0],[side*.62,.64,.08],.18);
  // Tapered, scalloped webs. Every ray starts at the carpal joint.
  const tips=[[4.92,.96,-1.85],[4.12,-1.72,-3.45],[2.16,-2.7,-4.86],[-.26,-2.82,-4.28],[-2.05,-2.3,-3.2],[-3.52,-2.05,-.7],[-1.97,-.85,-1.55]];
  const pos=[],colors=[],ix=[],N=8;
  const amethyst=new T.Color(0x533184),lake=new T.Color(0x14639a),edge=new T.Color(0x49e1ef);
  for(let j=0;j<tips.length-1;j++){
    const a=new T.Vector3(...tips[j]),b=new T.Vector3(...tips[j+1]),base=pos.length/3;
    const at=(u,v)=>{
      const p=a.clone().lerp(b,u).multiplyScalar(v*(1-(j<5?.16:0)*Math.sin(Math.PI*u)*v*v));
      p.x*=side;
      p.z+=.29*Math.sin(Math.PI*u)*Math.sin(Math.PI*v);
      return p.toArray();
    };
    for(let v=0;v<=N;v++)for(let u=0;u<=N;u++){
      pos.push(...at(u/N,v/N));
      const color=amethyst.clone().lerp(lake,v/N).lerp(edge,v===N?.95:v===N-1?.41:.12*Math.sin(u*Math.PI/N));
      colors.push(color.r,color.g,color.b);
      const k=base+v*(N+1)+u;
      if(v&&u){ix.push(k-1,k-N-2,k);if(v>1)ix.push(k,k-N-2,k-N-1);}
    }
    spike(hand,j===0?rim:hide,[0,0,0],at(0,1.06),j===0?.26:.15);
    if(j<5){
      spike(hand,ivory,at(0,.9),at(0,1.11),.09);
      beam(hand,gold,at(0,.75),at(0,.92),.052);
      // A branching lightning vein on either side of each finger.
      const vein=[[0,.18],[.31,.4],[.56,.56],[.31,.52],[.56,.67],[.8,.86]];
      let prev=null;
      for(const [u,v]of vein){
        const p=at(u,v);p[2]+=.082;
        if(prev)beam(hand,charge,prev,p,.033);
        prev=p;
      }
    }else beam(hand,hide,[0,0,0],at(0,1),.075);
  }
  const geo=new T.BufferGeometry();
  geo.setIndex(ix);
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.computeVertexNormals();
  mesh(hand,geo,silk);
  return {arm,hand,side};
}

function crown(parent){
  const head=joint(parent,'Skull',0,1.15,1.4);
  stone(head,hide,0,0,0,.87,.75,1.04);
  stone(head,scale,0,.22,.23,.83,.62,.95);
  stone(head,scale,0,-.03,.96,.58,.38,.81);
  stone(head,hide,0,-.07,1.46,.61,.32,.43);
  const jaw=joint(head,'Jaw',0,-.32,.37);
  stone(jaw,rim,0,-.12,.7,.53,.22,.94);
  stone(jaw,0x2d1633,0,-.02,.79,.47,.135,.88);
  stone(jaw,charge,0,.02,.53,.26,.08,.51);
  spike(jaw,gold,[0,-.2,1.22],[0,-.64,1.58],.17);
  for(const s of sides){
    // Swept brow horns, smaller cheek spurs and a gilded collar at their roots.
    loft(head,ivory,[[.22,.27,.31,s*.52,-.27],[.68,.25,.29,s*.88,-.78],[1.1,.19,.24,s*1.16,-1.47],[1.51,.095,.13,s*1.29,-1.94],[2.19,.005,.005,s*1.17,-2.34]],10,.1);
    spike(head,gold,[s*.54,.26,-.23],[s*1.36,1.26,-1.85],.39);
    spike(head,scale,[s*.52,.01,-.11],[s*1.69,.62,-1.38],.36);
    spike(head,charge,[s*.95,.22,-.7],[s*1.74,.63,-1.41],.13);
    spike(head,rim,[s*.57,-.24,-.04],[s*1.38,-.41,-.89],.26);
    stone(head,hide,s*.5,.16,.79,.32,.22,.215).rotation.z=s*.32;
    orb(head,charge,s*.5,.155,.855,.23,.102,.154).rotation.z=s*.34;
    orb(head,0x152445,s*.51,.16,1,.026,.083,.025);
    spike(head,gold,[s*.27,.28,.92],[s*1.18,.7,.22],.157);
    stone(head,0x060d1e,s*.28,.085,1.746,.096,.073,.088);
    spike(head,ivory,[s*.4,-.21,1.4],[s*.375,-.68,1.5],.105);
    for(const z of [.8,1.04,1.23])spike(head,ivory,[s*.454,-.23,z],[s*.455,-.5,z+.065],.068);
    spike(jaw,ivory,[s*.415,-.08,1.16],[s*.456,.21,1.23],.075);
  }
  gem(head,gold,0,.62,.81,.31,.49,.195).rotation.x=-.43;
  gem(head,charge,0,.62,.894,.18,.34,.15).rotation.x=-.43;
  for(let i=0;i<3;i++)spike(head,i===0?gold:rim,[0,.61,.51-i*.49],[0,1.41-i*.14,-.18-i*.67],.22);
  return {head,jaw};
}

function leg(parent,s,rear){
  const p=joint(parent,'Haunch',s*.79,-.27,rear?-1.29:.96);
  const knee=[s*.43,-.91,rear?.44:-.37],heel=[s*.54,-1.67,rear?-.25:.02];
  stone(p,scale,s*.15,-.22,0,.5,.65,.64);
  beam(p,hide,[0,0,0],knee,.37);
  beam(p,rim,knee,heel,.228);
  stone(p,gold,...knee,.295);
  spike(p,hide,knee,[s*.69,-.76,knee[2]-.74],.21);
  const paw=joint(p,'Talons',...heel);
  stone(paw,hide,0,-.23,.17,.375,.31,.46);
  for(let i=-1;i<=1;i++)spike(paw,ivory,[i*.21,-.27,.31],[i*.33,-.56,.91-Math.abs(i)*.13],.131);
  return {p,paw,offset:(s<0)!==rear?0:Math.PI};
}

export function stormDrake(){
  const root=new T.Group(),body=joint(root,'Vaelith',0,2.96,0);
  stone(body,hide,0,0,-.59,1.18,1.05,2.17);
  stone(body,scale,0,.03,.61,1.23,1.26,1.49);
  for(let i=0;i<5;i++)stone(body,throat,0,-.77+i*.24,1.32+i*.111,.69,.34,.4);
  const neck=joint(body,'Neck',0,.2,1.07);
  loft(neck,scale,[[-.57,.94,.85],[.4,.91,.83,0,.37],[.84,.72,.73,0,.74],[1.39,.57,.59,0,1.29],[1.75,.5,.47,0,1.52]],12);
  for(let i=0;i<4;i++)stone(neck,throat,0,.04+i*.246,1.05+i*.198,.56-i*.045,.315,.245);
  for(const s of sides){
    for(let i=0;i<5;i++){
      const z=1.32-i*.57;
      gem(body,i%2?rim:scale,s*.94,.32,z,.37,.54,.6).rotation.z=-s*.32;
      spike(body,gold,[s*1.03,.56,z],[s*1.49,.86,z-.59],.18);
    }
    for(let i=0;i<3;i++)spike(neck,i===1?gold:rim,[s*.61,.37+i*.31,.37+i*.31],[s*1.24,.83+i*.32,-.62+i*.21],.24);
  }
  gem(body,gold,0,-.3,1.92,.57,.67,.224);
  gem(body,charge,0,-.3,2.01,.35,.5,.19);
  const {head,jaw}=crown(neck),wings=sides.map(s=>wing(body,s)),feet=sides.flatMap(s=>[leg(body,s,false),leg(body,s,true)]);
  const crest=joint(body,'Storm crest',0,.8,0);
  for(let i=0;i<6;i++){
    const z=1.4-i*.6;
    spike(crest,i%2?gold:charge,[0,0,z],[0,1.5-i*.15,z-.63],.285-i*.02);
  }
  const tail=[];
  let anchor=body;
  for(let i=0;i<7;i++){
    const link=joint(anchor,'Tail '+i,0,i===0?-.16:0,i===0?-2.04:-.84),r=.682-i*.078;
    stone(link,i%2?scale:hide,0,0,-.3,r,r,.93);
    spike(link,i%2?gold:rim,[0,r*.75,0],[0,r*1.72,-.75],r*.42);
    tail.push(link);anchor=link;
  }
  gem(anchor,charge,0,0,-1,.31,.39,.93);
  for(const s of sides)spike(anchor,gold,[s*.13,0,-.49],[s*.59,.03,-1.59],.21);
  const storm=joint(head,'Thunder crown',0,1.93,-.93);
  hoop(storm,charge,0,0,0,1.69,.021).rotation.x=Math.PI/2;
  for(let i=0;i<7;i++){
    const a=i*Math.PI*2/7;
    gem(storm,charge,Math.cos(a)*1.69,0,Math.sin(a)*1.69,.087,.37,.087);
  }
  function poseWild(t,moving,wind=0,attack,enemy={}){
    const phase=enemy.phase||0,down=enemy.stagger>0;
    const dive=attack==='swoop',gust=attack==='gust',bite=attack==='fang',f=enemy.flight;
    const lift=f?f.remaining/f.duration:dive?Math.sin(wind*Math.PI*.5):0;
    const beat=Math.sin(t*3.12),windup=Math.sin(wind*Math.PI),stroke=gust?Math.sin(wind*Math.PI*2)*(wind<.5?.46:.23):0;
    body.position.y=(down?2.84:2.99)+beat*(down?.03:.11)+lift*2.45;
    body.rotation.x=(down?.14:f?.3*lift:0)-windup*(bite?.083:.04)+Math.sin(t*1.4)*.033;
    neck.rotation.x=(down?.6:.18)+Math.cos(t*1.6)*.036+(bite?Math.sin(Math.PI*wind**4)*.51:-.13*windup);
    head.rotation.y=Math.sin(t*1.3)*(attack?.025:.135);
    head.rotation.x=(down?.09:.145)+.035*beat+lift*.2;
    jaw.rotation.x=.1+(bite?.69:.37)*windup+Math.sin(t*1.45)*.042;
    for(const {arm,hand,side} of wings){
      arm.rotation.z=side*((down?-.1:.071)+beat*.18+(dive?-.15*lift:stroke));
      arm.rotation.y=side*((down?.96:.28)+.093*Math.cos(t*3.12)+lift*.53-.17*windup);
      hand.rotation.z=side*(.17*Math.sin(t*3.12-1.15)+stroke*.47+.11);
    }
    for(const {p,paw,offset} of feet){
      const stride=Math.sin(t*5.6+offset);
      p.rotation.x=(down?.83:.17)+lift*.68+stride*(moving?.38:.1);
      paw.rotation.x=-.4*p.rotation.x;
    }
    for(const [i,link] of tail.entries()){
      link.rotation.y=.16*Math.sin(t*1.64-i*.48);
      link.rotation.x=(i===0?-.38:i===4?.39:.043)+.043*Math.cos(t*2-i*.55);
    }
    crest.scale.y=.65+phase*.26+windup*.27;
    storm.visible=phase>0&&!down;
    storm.rotation.y=t*(phase===2?2.8:1.3);
    storm.scale.y=.48+phase*.37+windup*.45;
  }
  poseWild(0,false);
  root.userData={boss:true,size:BOSSES.storm.size,poseWild};
  return root;
}

export function skyfork(){
  const g=new T.Group();
  g.name='skyfork';
  rod(g,hide,0,.23,0,.039,1.53);
  rod(g,gold,0,.625,0,.046,.52);
  for(const y of [-.48,-.08,.28,.86,.98])rod(g,ivory,0,y,0,.053,.046);
  for(const s of sides){
    beam(g,charge,[s*.038,.34,.023],[s*.038,.84,.023],.012);
    loft(g,gold,[[.88,.048,.046],[1.05,.06,.045,s*.24],[1.24,.043,.038,s*.186],[1.31,.073,.036,s*.23],[1.54,.003,.003,s*.172]],8);
    spike(g,charge,[s*.235,1.29,0],[s*.17,1.57,0],.038);
    gem(g,charge,s*.23,1.312,.034,.032,.075,.022).rotation.z=s*.18;
  }
  hoop(g,ivory,0,1.1,0,.135,.023);
  gem(g,charge,0,1.1,0,.068,.137,.068);
  gem(g,charge,0,-.546,0,.05,.108,.05);
  gem(g,ivory,0,1.395,0,.089,.258,.046);
  spike(g,charge,[0,1.34,0],[0,1.79,0],.062);
  return batchRig(g);
}
