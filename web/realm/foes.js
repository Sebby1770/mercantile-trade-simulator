// Creature proportions and equipment are independent of the playable cast.
import * as T from '../vendor/three.module.js';
import {mat, orb, cube, gem, beam, stone, rod, sides, joint, loft, relief, hoop, spike} from './sculpt.js';
const bone=0xe0d2ac,coal=0x1b1927,leather=0x673a2c,brass=mat(0xd49845,.45);
const fire=mat(0xff742b,0,2),frost=mat(0x99edff,0,1.4),hex=mat(0xb2ef65,0,1.7),rift=mat(0xc19dff,0,1.9);

function biped(name,w=1,skin=coal,armLength=1) {
  const g=new T.Group(), legs=[],arms=[];
  g.name=name;
  for(const s of sides){
    const hip=joint(g,'leg',s*.144*w,.761,0);
    hip.rotation.z=s*.054;
    loft(hip,skin,[[-.685,.074*w,.092],[-.34,.086*w,.091],[0,.119*w,.126]]);
    stone(hip,coal,0,-.663,.049,.123*w,.107,.208);
    legs.push(hip);
    const arm=joint(g,'arm',s*.333*w,1.374,0);
    arm.rotation.z=s*.13;
    arm.scale.set(w,armLength,w);
    loft(arm,skin,[[-.588,.071,.092,0,.064],[-.324,.101,.104],[0,.117,.134]]);
    stone(arm,skin,0,-.62,.069,.108,.13,.113);
    arms.push(arm);
  }
  loft(g,skin,[[.638,.245*w,.172],[.88,.202*w,.142],[1.314,.37*w,.225],[1.411,.276*w,.16]]);
  g.userData={arms,legs};
  return g;
}

export function raider(imp,blade) {
  const color=imp?0xb8311a:0x5e9146,accent=imp?coal:0xb72c30,glow=imp?fire:mat(0xffda51,0,1.2);
  const g=biped(imp?'cinder-imp':'road-goblin',.94,color,1.19);
  const head=joint(g,'head',0,1.589,.136);
  stone(head,color,0,0,.026,.319,.31,.261);
  orb(head,color,0,-.132,.128,.221,.154,.168);
  orb(head,coal,0,-.156,.295,.149,.024,.018);
  spike(head,color,[0,-.021,.243],[0,-.121,.398],.07);
  for(const s of sides){
    spike(head,color,[s*.189,.037,0],[s*.559,.215,-.062],.135);
    spike(head,0x99504a,[s*.279,.038,.076],[s*.462,.169,.014],.059);
    hoop(head,brass,s*.327,-.018,.041,.043,.009);
    orb(head,coal,s*.116,.008,.242,.098,.063,.044).rotation.z=s*.34;
    orb(head,glow,s*.112,.006,.267,.061,.036,.036).rotation.z=s*.36;
    spike(head,bone,[s*.112,-.213,.283],[s*.133,-.108,.312],.028);
    const arm=g.userData.arms[s<0?0:1];
    stone(arm,accent,0,-.45,.032,.127,.164,.135);
    if(imp){
      spike(head,coal,[s*.154,.19,0],[s*.243,.56,-.046],.095);
      relief(g,0x722627,[[0,0],[s*.269,.536],[s*.531,.644],[s*.461,.203],[s*.239,.27],[s*.151,.029]],s*.156,1.065,-.134);
      orb(arm,fire,0,-.61,.139,.118);
    }
  }
  loft(g,leather,[[.571,.309,.237],[.872,.255,.198]]);
  loft(g,brass,[[.749,.287,.22],[.796,.277,.219]]);
  if(imp){
    const tail=joint(g,'tail',0,.734,-.115);
    beam(tail,color,[0,0,0],[.044,-.349,-.64],.049);
    spike(tail,coal,[.044,-.349,-.64],[.044,-.289,-.903],.106);
    g.scale.setScalar(.68);
  }else{
    loft(head,accent,[[.097,.329,.291],[.211,.289,.249],[.302,.164,.14,-.083,-.064]]);
    spike(head,accent,[-.26,.171,-.122],[-.417,-.204,-.1],.119);
    orb(g,leather,0,1.099,-.18,.344,.43,.235);
    rod(g.userData.arms[0],brass,0,-.418,.023,.143,.062);
    blade.rotation.z=-.57;blade.position.set(.024,-.721,.163);g.userData.arms[1].add(blade);
    g.scale.setScalar(.789);
  }
  return g;
}

export function revenant(kind) {
  const bog=kind==='thrall',witch=kind==='hexer';
  const robe=bog?0x6a7443:witch?0x24453a:0x302759;
  const trim=bog?0x465536:witch?0x7f994a:0x675a99;
  const glow=bog||witch?hex:rift;
  const g=biped(kind,bog?1:.87,robe,1.16);
  const head=joint(g,'cowl',0,bog?1.431:1.641,bog?.344:.053);
  loft(head,trim,[[-.252,.302,.253],[.12,.267,.228],[.273,.135,.164,0,-.039],[.387,.018,.04,0,-.141]]);
  orb(head,coal,0,.008,.156,.192,.213,.12);
  for(const s of sides){
    orb(head,glow,s*.071,.024,.262,.034,.052,.018).rotation.z=-s*.34;
    const arm=g.userData.arms[s<0?0:1];
    loft(arm,trim,[[-.546,.148,.151,0,.032],[-.234,.099,.127]]);
    for(let i=-1;i<=1;i++)spike(arm,bone,[i*.053,-.641,.12],[i*.077,-.798,.248],.033);
    if(witch)spike(head,bone,[s*.132,.13,.051],[s*.384,.409,-.103],.061);
    if(!bog)beam(g,brass,[s*.221,1.411,.11],[0,1.117,.212],.016);
  }
  if(bog){
    for(let i=0;i<7;i++) {
      const x=.373*Math.sin(i*2.4),y=1.54+.21*Math.sin(i*1.72),z=.06+Math.cos(i*2.4)*.15;
      beam(g,0x829158,[x*.73,1.259,0],[x,y,z],.059);
      orb(g,i%2?0x9c4831:0xbd7940,x,y,z,.159,.085,.16);
      orb(g,hex,x,y-.029,z,.157,.037,.155);
      spike(g,0x415526,[x,1.29,.194],[x-.078,.654+Math.abs(x),.293],.051);
    }
  }else{
    loft(g,robe,[[.145,.48,.389],[.899,.207,.156],[1.3,.317,.247]],20,.156);
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6,x=Math.sin(a),z=Math.cos(a);
      spike(g,trim,[x*.301,.613,z*.242],[x*.507,.008+.136*(i%3),z*.394],.124);
    }
    gem(g,glow,0,1.084,.233,.068,.127,.061);
    if(witch){
      const staff=g.userData.arms[1];
      beam(staff,leather,[0,-1.309,.073],[0,.443,.073],.034);
      hoop(staff,brass,0,.56,.073,.147,.027);
      orb(staff,glow,0,.56,.073,.077);
    }else{
      const nimbus=hoop(head,rift,0,.106,-.21,.367);
      nimbus.rotation.x=-.22;
    }
  }
  return g;
}

export function guardian(kind) {
  const sentinel=kind==='sentinel',ember=kind==='cinderbrute';
  const rock=sentinel?0x687d73:ember?0x473333:0x7e9caf;
  const light=sentinel?mat(0x78ffe3,0,1.4):ember?fire:frost;
  const armor=sentinel?0xb3a379:ember?0x261c29:0xe3eeff;
  const g=biped(kind,1.69,rock,1.39);
  stone(g,rock,0,1.248,-.08,.684,.454,.414);
  const head=joint(g,'mask',0,1.622,.136);
  if(sentinel) {
    cube(head,rock,0,.045,0,.456,.542,.416);
    cube(head,armor,0,.286,0,.567,.123,.488);
    cube(head,coal,0,.015,.204,.39,.123,.05);
    gem(head,light,0,.015,.239,.159,.044,.035);
    for(const s of sides)beam(g,light,[s*.329,1.34,.273],[0,.933,.264],.019);
    hoop(g,brass,0,1.223,.344,.169,.037);
    gem(g,light,0,1.22,.35,.106,.155,.093);
  }else{
    stone(head,rock,0,0,.039,.29,.304,.279);
    stone(head,rock,0,-.126,.209,.262,.156,.142);
    for(const s of sides) {
      stone(head,coal,s*.119,.058,.266,.106,.057,.031).rotation.z=s*.218;
      orb(head,light,s*.119,.054,.294,.059,.028,.012);
      spike(head,bone,[s*.161,-.148,.301],[s*.207,.031,.336],.053);
      beam(head,armor,[s*.177,.124,0],[s*.392,.305,-.024],.081);
      spike(head,armor,[s*.392,.305,-.024],[s*.314,.524,-.133],.084);
    }
    for(let i=-2;i<3;i++) {
      if(ember)beam(g,light,[i*.136,.942,.132],[i*.119,1.284,.343],.019);
      else spike(head,armor,[i*.081,-.159,.263],[i*.069,-.506+Math.abs(i)*.091,.228],.086);
    }
  }
  for(const s of sides) {
    const arm=g.userData.arms[s<0?0:1];
    stone(arm,armor,0,.018,0,.186,.169,.176);
    stone(arm,rock,0,-.555,.082,.147,.264,.148);
    rod(arm,light,0,-.36,.028,.128,.044);
    if(sentinel)cube(arm,armor,0,.062,0,.353,.219,.342);
    else for(let i=-1;i<2;i++)spike(arm,ember?coal:light,[i*.086,.086,0],[i*.175,.23+.034*i,-.067],.055);
    for(let i=-1;i<2;i++)stone(arm,armor,i*.066,-.73,.117,.042,.069,.071);
  }
  g.scale.setScalar(sentinel?1.53:1.62);
  return g;
}

export function fallenKnight(sword,king=false) {
  const g=biped(king?'hollow-sovereign':'knight',king?1.15:.89,king?coal:bone);
  const steel=mat(king?0x433366:0x4d5f66,.48);
  const glow=king?rift:fire;
  const head=joint(g,'skull',0,1.7,.04);
  stone(head,bone,0,0,0,.212,.239,.195);
  cube(head,bone,0,-.142,.084,.232,.158,.171);
  cube(head,coal,0,-.158,.176,.211,.022,.016);
  gem(head,coal,0,-.089,.203,.039,.044,.014);
  for(let i=-2;i<3;i++)cube(head,bone,i*.038,-.14,.187,.027,.046,.022);
  for(const s of sides) {
    stone(head,coal,s*.088,.003,.166,.074,.066,.045);
    orb(head,glow,s*.088,.004,.207,.039,.025,.012);
    const arm=g.userData.arms[s<0?0:1];
    loft(arm,steel,[[-.094,.184,.187],[.094,.156,.142],[.159,.068,.058]]);
    rod(arm,brass,0,-.09,0,.19,.024);
    rod(arm,steel,0,-.474,.034,.098,.157);
    if(king){
      spike(arm,brass,[0,.121,0],[s*.187,.384,0],.056);
      spike(arm,steel,[s*.103,.079,0],[s*.27,.283,-.053],.072);
    }
    beam(g,brass,[s*.237,1.389,.132],[0,1.188,.249],.021);
  }
  loft(g,steel,[[.843,.251,.176],[1.272,.336,.238],[1.421,.231,.172]]);
  loft(g,king?0x2a1945:0x762330,[[king?.12:.574,king?.51:.344,.285],[.89,.257,.192]],20,.153);
  loft(g,brass,[[.828,.269,.205],[.881,.267,.199]]);
  gem(g,glow,0,1.187,.238,.061,.112,.051);
  sword.position.set(.03,-.737,.123);sword.rotation.z=-.393;
  g.userData.arms[1].add(sword);
  if(king) {
    loft(head,brass,[[.103,.239,.231],[.201,.25,.241]]);
    for(let i=0;i<9;i++){
      const a=i*2*Math.PI/9;
      spike(head,brass,[Math.sin(a)*.207,.18,Math.cos(a)*.211],[Math.sin(a)*.329,.398+.077*(i%2),Math.cos(a)*.345],.077);
    }
    gem(head,rift,0,.173,.251,.046,.119,.025);
    for(let i=-4;i<=4;i++){
      const a=i*.361;
      gem(g,brass,Math.sin(a)*.693,1.657+Math.cos(a)*.693,-.25,.031,.126,.033).rotation.z=-a;
    }
    hoop(g,rift,0,1.657,-.249,.695,.011);
    loft(g,0x391953,[[.05,.73,.124,0,-.434],[1.441,.47,.109,0,-.141]],24,.137);
    g.scale.setScalar(1.778);
  }else{
    loft(head,steel,[[.088,.227,.211],[.227,.176,.147],[.252,.085,.077]]);
    for(let i=0;i<3;i++)rod(g,brass,0,.957+i*.07,0,.219+i*.017,.022);
    const buckler=g.userData.arms[0];
    orb(buckler,steel,0,-.538,.204,.257,.257,.053);
    hoop(buckler,brass,0,-.538,.224,.25);
  }
  return g;
}
