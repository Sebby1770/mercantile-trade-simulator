import * as T from '../vendor/three.module.js';

// A shared sculpted kit: articulation stays on groups, so the world can instance
// every visible piece without losing blinking, grazing or joint animation.
const geo={round:new T.SphereGeometry(1,12,8),wool:new T.IcosahedronGeometry(1,1),box:new T.BoxGeometry(1,1,1),rod:new T.CylinderGeometry(.78,1,1,8),cone:new T.ConeGeometry(1,1,8)};
const materials=new Map();
const C={ivory:0xe4d9bf,dark:0x252c2d,leather:0x594337,gold:0xbfa06a,pink:0xb98075,hoof:0x383633,antler:0xb6a486};
function material(color,metal=false){const key=`${color}:${metal}`;if(!materials.has(key))materials.set(key,new T.MeshStandardMaterial({color,roughness:metal?.4:.86,metalness:metal?.65:0}));const mat=materials.get(key);mat.userData.tintable=!metal;return mat;}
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

export function animateAnimal(g,time,moving=false,flee=false){const {kind,body,head,legs,ears,tail,phase}=g.userData,t=time+phase,pace=flee?13:kind==='chicken'?9:5;
 const step=moving?Math.sin(t*pace):0;body.position.y=moving?Math.abs(step)*(kind==='rabbit'?.15:.022):Math.sin(t*1.5)*.006;
 legs.forEach((l,i)=>{const offset=kind==='rabbit'?i%2*Math.PI:(i===0||i===3?0:Math.PI);l.rotation.x=moving?Math.sin(t*pace+offset)*(flee?.65:.34):0;});
 const grazing=!moving&&!flee?Math.max(0,Math.sin(t*.45))**3:0;
 head.rotation.x=grazing*(kind==='chicken'?1.1:kind==='deer'?.9:kind==='sheep'?.72:.15)+(moving&&kind==='chicken'?step*.12:0);
 head.rotation.y=Math.sin(t*.63)*.08;tail.rotation.z=Math.sin(t*3.7)*.08;
 ears.forEach((e,i)=>e.rotation.x=Math.max(0,Math.sin(t*2.1+i*2)-.82)*1.6);
}

// Give each resident a recognizable palette, profile and stance, with the same
// five geometries as the wildlife so the whole cast can share instance buffers.
const wardrobe={
  rowan:[0x206768,0x9c5f40,0x38212a,1.02],elin:[0x477540,0xc88766,0x993b24,.97],
  agnes:[0xc97b30,0x8f5136,0x341f24,.95],tilda:[0x983c5f,0xc78c6d,0xd49e52,.98],
  gareth:[0x464c5e,0x713d2c,0x302833,1.06],ida:[0x315579,0xc17753,0x3e2333,.99],
  halvard:[0x38536a,0xb58267,0xaba49b,1.06],brenna:[0x1a7267,0x89533e,0x39262f,1.03],
  edric:[0x822e46,0xd89a73,0xa79d96,1.04],maelis:[0x51308a,0x8e4c3a,0xe3d2fe,1.02],
  cadoc:[0x235580,0x904c36,0x412326,1.08],eyra:[0x383886,0xb5805f,0xe1ae74,1.04],
  nora:[0x91437c,0x8a533e,0x2b1c1d,.95],mira:[0x43796b,0xb87950,0x66382b,.93],
  toren:[0x77413b,0xa87051,0x371e21,1.03],hilda:[0x884646,0xca9876,0xc3b7a5,1.01],
  ivar:[0x685142,0xb97552,0x9f4933,1.07],orrin:[0x2d7359,0x925a41,0x422d2d,.96],
  'eldermere-innkeeper':[0xa13635,0xaf7158,0x683a23,1.01],
  'mossbrook-innkeeper':[0x317a56,0xad7358,0x593f2d,.93],
  'ironhold-innkeeper':[0x3e6981,0x86503c,0x94897b,1.03],
  'frostwatch-innkeeper':[0x784269,0xc18467,0x794932,.95]
};
const staffLight=new T.MeshStandardMaterial({color:0xcbb4ff,emissive:0x9a7cff,emissiveIntensity:2.2});

function dress({role,head,torso,arms,color,hair,female,winter,seed}) {
  const trim=[0xe1a044,0xd15c40,0x779da7,0x65a494][seed%4];
  const gold=0xe2b15a,berry=0xab3446,berryDark=0x5e2036;
  const band=(p,c,y,r,h)=>part(p,'rod',c,0,y,0,r,h,r*.93);
  const feather=(p,x,y,z,r,col)=>{
    const plume=orb(p,col,x,y,z,.037,.137,.019);plume.rotation.z=r;
    beam(p,C.gold,[x+.112*Math.sin(r),y-.112*Math.cos(r),z+.02],[x-.1*Math.sin(r),y+.1*Math.cos(r),z+.02],.006);
  };
  // Local trade insignia and tools read at conversation distance.
  if(role==='merchant'||role==='steward'){
    const hat=role==='merchant'?berry:berryDark;
    if(!winter){
      orb(head,hat,.041,.363,-.012,.254,.091,.202).rotation.z=.151;
      band(head,hat,.299,.223,.07);band(head,gold,.277,.219,.019);
      feather(head,-.19,.431,.131,.442,C.ivory);
      orb(head,gold,-.144,.324,.148,.038);
    }
    for(const s of [-1,1])orb(torso,hat,s*.137,.487,.133,.193,.071,.107).rotation.z=s*.296;
    box(torso,berryDark,0,.069,-.211,.501,.994,.081).rotation.x=.081;
    const book=joint(arms[0],-.03,-.485,.115,'ledger');book.rotation.z=.173;
    box(book,hat,0,0,0,.211,.278,.087);box(book,C.ivory,0,0,.012,.198,.261,.073);
    box(book,hat,0,0,.063,.211,.278,.019);
    box(book,gold,0,0,.075,.079,.079,.013).rotation.z=Math.PI/4;
  }
  if(role==='herbalist'||role==='weaver'||role==='arcanist'){
    if(!winter){
      for(let i=-3;i<=3;i++){
        const x=Math.sin(i*.412)*.187,y=.327-.032*Math.cos(i*.412),z=.149*Math.cos(i*.412);
        orb(head,role==='arcanist'?gold:0x3a6c34,x,y,z,.044,.021,.043);
        if(i%2===0)orb(head,role==='arcanist'?0xa897fd:i===0?berry:C.ivory,x,y+.011,z+.026,.032,.034,.028);
      }
    }
    for(let k=0;k<5;k++)orb(head,hair,-.176+.019*Math.sin(k*3),.131-k*.063,.066+k*.029,.047,.065,.053);
    orb(head,gold,-.185,-.119,.191,.055,.023,.053);
    const sleeve=arms[0];
    if(role==='weaver'){
      for(let k=0;k<3;k++)orb(sleeve,[berry,0xe9ac68,0x32819d][k],-.065+k*.045,-.532,.127,.062,.081,.067);
      for(const s of [-1,1])beam(sleeve,C.leather,[-.053,-.57,.134],[s*.093,-.303,.199],.009);
    }else if(role==='herbalist'){
      part(sleeve,'rod',C.leather,-.052,-.448,.132,.045,.071,.045);
      orb(sleeve,0x824b9b,-.052,-.541,.132,.081,.093,.082);
      band(torso,trim,-.407,.344,.03).scale.z=.231;
      for(let i=-1;i<=1;i++)orb(torso,i?0xf9d456:0xebb3f3,i*.044,.441,.22,.031,.034,.033);
    }
  }
  if(role==='farmer'&&!winter){
    band(head,0xd5a254,.265,.343,.048);
    orb(head,0xe5b35f,0,.328,-.021,.211,.141,.194);
    band(head,berry,.317,.226,.054);
    for(let i=0;i<4;i++){
      const x=i*.043;
      beam(arms[0],0xc88232,[0,-.58,.145],[x-.066,-.292+i*.021,.161],.013);
      orb(arms[0],0xefbc63,x-.066,-.286+i*.021,.161,.025,.068,.021);
    }
  }
  if(role==='smith'){
    for(const s of [-1,1]){
      orb(arms[s<0?0:1],0x813e27,s*.042,-.414,.026,.093,.132,.104);
      orb(torso,gold,s*.133,.347,.245,.023);
      if(!winter)orb(head,0x352936,s*.077,.337,.153,.073,.066,.039);
      if(!winter)orb(head,0xab7955,s*.077,.337,.176,.054,.046,.023);
    }
    if(!winter)band(head,C.leather,.328,.21,.042);
  }
  if(role==='captain'||role==='guard'){
    for(const s of [-1,1]){
      const arm=arms[s<0?0:1];
      orb(arm,0x8eafbf,0,-.018,0,.162,.113,.145);
      part(arm,'rod',gold,0,-.078,0,.162,.022,.144);
      box(head,0x7193a9,s*.182,.154,.066,.058,.16,.117);
      orb(head,gold,s*.19,.196,.133,.024);
    }
    const shield=joint(arms[0],-.063,-.432,.185,'buckler');
    orb(shield,gold,0,0,0,.232,.243,.052);
    orb(shield,color,0,0,.017,.207,.219,.051);
    box(shield,gold,0,0,.073,.129,.129,.014).rotation.z=.785;
    orb(shield,0x6c8f99,0,0,.092,.046);
  }
  if(role==='innkeeper'){
    box(torso,color,0,-.198,.242,.41,.026,.021);
    orb(torso,C.leather,0,.451,.199,.118,.032,.031);
    if(!female)for(const s of [-1,1])orb(head,hair,s*.045,.051,.165,.053,.018,.019).rotation.z=s*.203;
  }
  if(role==='trapper'||role==='villager'){
    const pack=joint(torso,0,.163,-.23,'pack');
    box(pack,0x844535,0,0,0,.487,.581,.223);
    part(pack,'rod',trim,0,.315,-.064,.108,.644,.115).rotation.z=1.571;
    for(const s of [-1,1]){
      box(pack,C.leather,s*.15,0,-.122,.04,.568,.03);
      if(role==='trapper')orb(torso,0x7f655f,s*.19,.483,.066,.215,.113,.196);
    }
    if(!winter){
      orb(head,color,0,.309,-.017,.219,.126,.187);
      band(head,trim,.262,.221,.043);
    }
  }
  if(female&&role!=='guard'&&role!=='captain'){
    for(const side of [-1,1])orb(head,gold,side*.196,.066,.033,.013,.025,.013);
  }
}

export function villagerModel({id='',role='',color=0x687e69,town='eldermere'}={}){
 const seed=[...id].reduce((n,c)=>n+c.charCodeAt(0),0),g=new T.Group();g.name=`villager-${id}`;
 const [coat,skin,hair,scale]=wardrobe[id]||[color,[0xbf8054,0x8d523c,0xda987a][seed%3],[0x48302d,0x8c7160,0x783726][seed%3],.96+seed%7*.014];
 color=coat;
 const female=['elin','agnes','tilda','ida','brenna','mossbrook-innkeeper','frostwatch-innkeeper','maelis','nora','mira','hilda','eyra','wen','hazel','linn','embla'].includes(id);
 const winter=town==='frostwatch';
 const build=['smith','captain','trapper'].includes(role)?1.137:female?.943:1;
 g.scale.set(scale*build,scale,scale);
 const torso=joint(g,0,.86,0,'torso'),head=joint(torso,0,.74,0,'head'),arms=[],eyes=[];
 // Sculpted shoulders, tapered coat, proper boots and layered cloth edges.
 part(torso,'rod',color,0,.16,0,.29,.67,.2);orb(torso,color,0,.44,-.005,.3,.155,.205);
 part(torso,'rod',color,0,-.16,0,.34,female?.57:.31,.23);part(torso,'rod',C.ivory,0,female?-.425:-.305,0,.348,.048,.237);
 const legs=[];for(const s of [-1,1]){const hip=joint(g,s*.13,.56,0,'leg');orb(hip,0x444c43,0,-.2,0,.105,.29,.115);orb(hip,C.leather,0,-.41,.02,.112,.17,.12);orb(hip,C.leather,0,-.491,.105,.12,.075,.21);legs.push(hip);
  const arm=joint(torso,s*.301,.401,0,'arm');
  orb(arm,color,-s*.019,-.05,0,.132,.144,.157);
  orb(arm,color,s*.032,-.135,0,.108,.209,.128);
  part(arm,'rod',role==='smith'?C.leather:color,s*.042,-.29,.016,.094,.107,.104);
  orb(arm,color,s*.048,-.38,.02,.083,.155,.09);part(arm,'rod',C.ivory,s*.048,-.47,.02,.087,.05,.096);orb(arm,skin,s*.048,-.54,.032,.075,.102,.065);arms.push(arm);
 }
 part(torso,'rod',C.leather,0,-.018,0,.3,.085,.213);box(torso,C.gold,.045,-.018,.214,.075,.068,.025);box(torso,C.dark,.045,-.018,.23,.039,.035,.006);
 if(!['captain','guard','smith','farmer','weaver'].includes(role))for(let i=0;i<3;i++)orb(torso,C.gold,.012,.13+i*.12,.198,.018);
 for(const s of [-1,1]){const collar=box(torso,C.ivory,s*.079,.53,.152,.12,.15,.045);collar.rotation.z=s*.48;}
 orb(head,skin,0,-.094,0,.092,.161,.084);orb(head,skin,0,.14,0,.183,.23,.164);orb(head,skin,0,.047,.079,.137,.122,.098);
 for(const s of [-1,1]){orb(head,skin,s*.183,.14,0,.041,.066,.041);orb(head,skin,s*.113,.084,.106,.049,.047,.028);
  const e=joint(head,s*.071,.163,.15,'eye');orb(e,C.ivory,0,0,0,.039,.024,.018);orb(e,[0x355b64,0x704226,0x477749][seed%3],0,0,.012,.023,.021,.013);orb(e,C.dark,0,0,.021,.014,.019,.009);orb(e,C.ivory,-.004,.006,.03,.005);eyes.push(e);
  const brow=orb(head,hair,s*.074,.207,.139,.049,.012,.017);brow.rotation.z=-s*.1;
 }
 orb(head,skin,0,.116,.18,.034,.06,.044);orb(head,0x925f4e,0,.024,.171,.04,.009,.008);
 orb(head,hair,0,.306,-.027,.19,.108,.163);orb(head,hair,0,.19,-.115,.18,.18,.067);
 if(!['captain','guard','farmer'].includes(role)&&!winter)for(let i=0;i<4;i++){const lock=orb(head,hair,(i-1.5)*.075,.295+Math.sin(i)*.013,.089,.071,.07,.061);lock.rotation.z=-.35;}
 if(female){for(const s of [-1,1]){orb(head,hair,s*.167,.12,-.05,.058,.16,.079);orb(head,C.gold,s*.196,.092,.005,.023,.03,.016);}orb(head,hair,0,.25,-.19,.09,.09,.075);}
 else if(seed%2||role==='smith'||role==='trapper'){orb(head,hair,0,-.005,.084,.12,.095,.076);orb(head,hair,0,.054,.166,.065,.015,.014);}
 if(role==='smith'||role==='trapper'||role==='steward'){
   for(let i=-2;i<=2;i++){
     orb(head,hair,i*.043,-.013+.021*Math.abs(i),.137,.053,.116,.056);
     orb(head,hair,i*.046,.045,.159,.044,.021,.031);
   }
 }
 const apron=['innkeeper','smith','farmer','weaver'].includes(role);
 if(apron){const cloth=role==='smith'?C.leather:C.ivory;box(torso,cloth,0,.15,.207,.33,.49,.035);box(torso,cloth,0,-.203,.217,.41,.284,.045);beam(torso,cloth,[-.13,.36,.22],[-.18,.54,.06],.025);beam(torso,cloth,[.13,.36,.22],[.18,.54,.06],.025);box(torso,C.leather,.055,.01,.239,.18,.11,.018);}
 else if(!['guard','captain','arcanist','steward'].includes(role)){const strap=box(torso,C.leather,.025,.22,.218,.053,.61,.026);strap.rotation.z=-.48;orb(torso,C.leather,.29,-.11,.075,.13,.17,.08);box(torso,C.gold,.305,-.08,.151,.045,.05,.016);}
 if(winter){for(let i=0;i<9;i++){const a=i/8*Math.PI;part(torso,'wool',C.ivory,Math.cos(a)*.3,.47,Math.sin(a)*.19,.08);}orb(head,color,0,.31,-.015,.196,.12,.172);part(head,'rod',C.ivory,0,.26,0,.236,.061,.201);}
 if(role==='herbalist'){for(let i=0;i<3;i++){const x=.28+i*.025;beam(torso,0x677b4e,[x,-.13,.16],[x-.04,.15+i*.035,.17],.011);orb(torso,0x8f7699,x-.04,.15+i*.035,.17,.027,.048,.027);}}
 if(role==='smith'){const hand=arms[1];beam(hand,C.leather,[.05,-.53,.06],[.05,-.53,.34],.025);box(hand,0x707777,.05,-.51,.34,.19,.1,.09);}
 if(role==='innkeeper'){const hand=arms[0];part(hand,'rod',C.leather,-.05,-.47,.13,.057,.13,.057);part(hand,'rod',C.gold,-.05,-.403,.13,.059,.014,.059);}
 // Castle folk and the watch wear their office: helms and spears, a captain's plume, the steward's chain, the arcanist's hood and staff.
 if(role==='guard'||role==='captain'){const steel=0x8f9aa0;orb(head,steel,0,.29,-.01,.205,.15,.185);part(head,'rod',steel,0,.215,0,.2,.04,.18);box(head,steel,0,.13,.2,.025,.12,.02);box(torso,color,0,.028,.218,.3,.661,.03);
   for(const s of [-1,1])box(torso,C.gold,s*.134,.028,.237,.018,.661,.015);
   box(torso,C.gold,0,.188,.239,.112,.112,.012).rotation.z=.785;
  if(role==='guard'){const hand=arms[1];beam(hand,0x6b5038,[.05,-.95,.08],[.05,1.25,.08],.022);part(hand,'cone',0xc9d2d6,.05,1.36,.08,.045,.22,.045);}
  else{const plume=orb(head,0xb33a2e,0,.43,-.04,.05,.12,.16);plume.rotation.x=-.4;box(torso,0x7a2a24,0,.0,-.24,.5,1.05,.04);beam(torso,0x9aa3a8,[.24,-.1,.12],[.36,-.72,.2],.018);}}
 if(role==='steward'){part(torso,'rod',color,0,-.38,0,.37,.62,.25);for(let i=0;i<9;i++){const a=i/8*Math.PI;orb(torso,C.gold,Math.cos(a)*.2,.47-Math.sin(a)*.12,.17,.026);}orb(head,0x3b2e45,0,.3,0,.2,.07,.18);}
 if(role==='arcanist'){part(torso,'rod',color,0,-.38,0,.38,.64,.26);part(head,'cone',color,0,.42,-.03,.24,.42,.22);orb(head,color,0,.26,-.05,.22,.16,.21);const hand=arms[1];beam(hand,0x4a3a5a,[.05,-1.05,.1],[.05,1.1,.1],.024);const glow=new T.Mesh(geo.round,staffLight);glow.position.set(.05,1.2,.1);glow.scale.setScalar(.075);hand.add(glow);}
 dress({role,head,torso,arms,color,hair,female,winter,seed});
 g.userData={torso,head,arms,legs,eyes,role,phase:seed*.13};return g;
}

export function animateVillager(g,time,near=false,walk=0){const {torso,head,arms,legs=[],eyes,phase}=g.userData,t=time+phase,stride=Math.sin(time*7.5+phase)*walk;
 torso.scale.y=1+Math.sin(t*1.7)*.008;torso.position.y=.86+Math.abs(stride)*.03;head.rotation.y=near?Math.sin(t*.71)*.042:Math.sin(t*.66)*.186;head.rotation.z=Math.sin(t*.6)*.025;head.rotation.x=near?Math.sin(t*1.3)*.035:.035;
 legs.forEach((l,i)=>l.rotation.x=(i?-1:1)*stride*.55);
 arms.forEach((a,i)=>{
   const carriesStaff=i&&['arcanist','guard'].includes(g.userData.role);
   const present=!i&&near&&!walk&&['merchant','herbalist','innkeeper','weaver','farmer','steward'].includes(g.userData.role);
   a.rotation.z=(i?1:-1)*(.06+Math.sin(t*1.1+i)*.018);
   a.rotation.x=carriesStaff?Math.sin(t*.85)*.022:Math.sin(t*.85+i)*.045+(i?1:-1)*stride*.4;
   if(present)a.rotation.x-=.32+.18*Math.sin(t*1.77);
 });
 const blink=((t%4.7)+4.7)%4.7;eyes.forEach(e=>e.scale.y=blink<.14?.12:1);
}
