import * as T from '../vendor/three.module.js';
import {mat, orb, cube, gem, beam, stone, rod, sides, joint, loft, relief, hoop, spike, batchRig} from './sculpt.js';

const gold=mat(0xf2b852,.48), steel=mat(0xb6d2df,.46), blue=mat(0x4d7089,.46);
const ivory=0xffebc2, leather=0x683c2b, dark=0x2a1d25, wine=0xae283f;
const styles={
  human:{cloth:0x285883,trim:gold,lining:wine,skin:0xb06a4d,eye:0x67c3eb,hair:0x45291f,width:1},
  elf:{cloth:0x1d8774,trim:gold,lining:0x064b47,skin:0xb97850,eye:0x4eeac9,hair:0xffedbd,width:.88},
  wizard:{cloth:0x6945af,trim:gold,lining:0x332568,skin:0xdf966e,eye:0xb396ff,hair:0xe5e8f9,width:.97},
  ogre:{cloth:0x643937,trim:gold,lining:0x892c22,skin:0x76a676,eye:0xffb23c,hair:0x2c2630,width:1.51}
};

function face(head,style,ogre) {
  const {skin,eye,hair}=style;
  loft(head,skin,[[-.211,.085,.085,0,.055],[-.135,.17,.155,0,.038],[.035,.208,.191,0,.018],[.16,.19,.18],[.236,.11,.115]]);
  for(const s of sides) {
    orb(head,skin,s*.198,-.001,0,.045,.069,.039);
    const iris=joint(head,'eye',s*.087,.011,.19);
    iris.rotation.y=s*.25;
    orb(iris,dark,0,0,0,.055,.038,.017);
    orb(iris,ivory,0,-.005,.002,.049,.03,.018);
    orb(iris,eye,-s*.004,-.003,.016,.025,.028,.009);
    orb(iris,dark,-s*.004,-.003,.021,.013,.023,.007);
    orb(iris,0xffffff,-.009,.008,.028,.006);
    const brow=orb(head,hair,s*.089,.065,.191,.073,.019,.019);
    brow.rotation.z=ogre?s*.31:s*.16;
    brow.rotation.y=s*.28;

  }
  orb(head,skin,0,-.045,.209,ogre?.069:.036,.049,.037);
  orb(head,0x652d2d,0,-.118,.188,.057,.009,.008);
}

function ironbound(head,arms) {
  const plume=0xe63549;
  // Open-faced, fluted sallet with a swept horsehair crest.
  loft(head,steel,[[.091,.232,.236],[.16,.225,.212],[.249,.15,.158],[.285,.053,.087]]);
  loft(head,gold,[[.087,.241,.246],[.116,.239,.242]]);
  gem(head,blue,0,.173,.201,.047,.118,.063);
  for(let i=0;i<6;i++){
    const z=-i*.058;
    orb(head,i%2?wine:plume,0,.353+.043*Math.sin(i*.95),z,.061,.104,.093).rotation.x=-.75;
  }
  spike(head,wine,[0,.304,-.32],[0,.042,-.45],.071);
  for(const s of sides){
    const cheek=joint(head,'cheekguard',s*.185,-.01,.05);
    cheek.rotation.y=s*1.08;
    relief(cheek,blue,[[-.082,.103],[.099,.104],[.082,-.142],[0,-.182],[-.083,-.095]],0,0,0,.03);
    orb(cheek,gold,0,.014,.028,.027);
    const arm=arms[s<0?0:1];
    loft(arm,steel,[[-.071,.19,.191],[.045,.174,.173],[.121,.111,.109],[.144,.037,.052]]);
    for(let k=0;k<2;k++)loft(arm,k?gold:blue,[[-.13+k*.06,.199,.203],[-.079+k*.04,.194,.198]]);
  }
  const shield=joint(arms[0],'sunshield',-.089,-.428,.23);
  shield.rotation.y=-.36;
  const outline=[[-.277,.3],[0,.378],[.277,.3],[.262,-.044],[.198,-.208],[0,-.407],[-.198,-.208],[-.262,-.044]];
  relief(shield,gold,outline,0,0,0,.05,.012);
  relief(shield,0x18456b,outline,0,0,.05).scale.set(.898,.907,1);
  hoop(shield,gold,0,.025,.082,.124);
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4;
    gem(shield,gold,Math.sin(a)*.105,.025+Math.cos(a)*.105,.088,.037,i%2?.064:.103,.018).rotation.z=-a;
  }
  orb(shield,wine,0,.025,.103,.072,.072,.038);
}

function moonwood(g,head,arms) {
  const leaf=0x45a581;
  orb(head,ivory,0,.053,-.115,.223,.241,.161);
  for(const s of sides){
    const ear=joint(head,'ear',s*.155,.012,0);
    ear.rotation.y=-s*.21;
    relief(ear,0xc78059,[[0,-.07],[s*.1,-.021],[s*.233,.153],[s*.064,.086],[0,.034]],0,0,0);
    spike(ear,0x9c493e,[s*.054,.008,.035],[s*.178,.106,.03],.028);
    hoop(ear,gold,s*.089,-.038,.03,.037,.007);
    gem(ear,0x58d4ab,s*.089,-.094,.03,.014,.037,.014);
    const lock=orb(head,ivory,s*.155,.124,.123,.068,.152,.072);
    lock.rotation.z=s*.34;
    spike(head,ivory,[s*.177,.126,.114],[s*.158,-.225,.191],.043);
    for(let i=0;i<4;i++){
      const a=orb(arms[s<0?0:1],i%2?leaf:0x205e49,s*(.043*i),.042-i*.052,0,.124,.059,.149);
      a.rotation.z=-s*.48;
    }
    beam(head,gold,[0,.1,.21],[s*.181,.16,.136],.012);
  }
  orb(head,ivory,0,.189,.032,.186,.099,.169);
  const hood=loft(head,0x104e40,[[.01,.239,.17,0,-.134],[.177,.25,.216,0,-.064],[.291,.18,.182,0,-.02],[.366,.054,.087,0,-.024]]);
  hood.rotation.x=.18;
  gem(head,gold,0,.119,.215,.047,.076,.014);
  gem(head,0x1ac5a0,0,.119,.227,.029,.049,.012);
  const quiver=joint(g,'quiver',-.32,1.42,-.229);
  quiver.rotation.z=.43;
  rod(quiver,leather,0,-.198,0,.108,.62);
  rod(quiver,gold,0,.106,0,.114,.035);
  for(let i=0;i<4;i++) {
    const x=(i-1.5)*.039;
    beam(quiver,0x966442,[x,.11,0],[x*1.87,.44+.033*(i%2),0],.011);
    gem(quiver,i%2?ivory:leaf,x*1.8,.39+.033*(i%2),0,.031,.088,.034).rotation.z=-x*3;
  }
}

function scholar(head,arms) {
  const hat=0x5635a0, silk=0x342164, light=mat(0x87f4ff,.1,1.2);
  for(let i=-3;i<=3;i++){
    const x=i*.048, n=Math.abs(i);
    loft(head,n%2?0xc1cbea:0xf4f3fe,[[-.574+n*.074,.004,.004,x*.61+.045,.298],[-.318+n*.043,.052,.049,x,.268-n*.021],[-.13,.057,.051,x,.157-n*.019]]);
  }
  for(const s of sides){
    orb(head,ivory,s*.078,-.097,.201,.096,.04,.048).rotation.z=-s*.29;
    hoop(head,gold,s*.091,-.005,.231,.067,.008);
    orb(head,0xd2d7f1,s*.18,.019,-.068,.066,.16,.118);
    beam(head,gold,[0,.003,.234],[s*.034,.003,.232],.008);
  }
  const cap=joint(head,'astral-hat',0,.102,0);
  cap.rotation.z=-.059;
  loft(cap,hat,[[-.012,.411,.344],[.016,.425,.366],[.071,.24,.227],[.237,.178,.18,0,-.011],[.408,.116,.114,-.032,-.043],[.51,.066,.069,-.116,-.038],[.541,.011,.011,-.271,-.024]],24);
  loft(cap,gold,[[-.01,.419,.355],[.009,.433,.369]],24);
  loft(cap,silk,[[.063,.262,.245],[.154,.222,.211]]);
  loft(cap,gold,[[.145,.232,.218],[.162,.226,.214]]);
  gem(cap,gold,0,.111,.244,.058,.094,.026);
  gem(cap,light,0,.111,.262,.034,.062,.019);
  beam(cap,gold,[-.251,.527,-.02],[-.254,.388,-.02],.005);
  gem(cap,light,-.254,.356,-.02,.026,.058,.026);
  const spell=joint(arms[0],'astrolabe',-.04,-.381,.285);
  orb(spell,light,0,0,0,.059);
  hoop(spell,gold,0,0,0,.102,.008).rotation.y=.4;
  hoop(spell,gold,0,0,0,.139,.007).rotation.set(.82,0,.4);
  return spell;
}

function stoneborn(head,arms) {
  const hair=0x292337;
  orb(head,0x64916a,0,-.152,.121,.188,.121,.106);
  beam(head,0x322126,[-.118,-.12,.21],[.118,-.12,.21],.009);
  for(const s of sides){
    loft(head,ivory,[[-.194,.043,.043,s*.121,.205],[-.104,.037,.033,s*.133,.249],[-.015,.003,.003,s*.147,.263]]);
    spike(head,0x76a676,[s*.16,.013,0],[s*.337,.13,-.029],.069);
    hoop(head,gold,s*.233,.008,0,.035,.009);
    const arm=arms[s<0?0:1];
    stone(arm,0x41404c,0,.023,0,.26,.203,.271);
    for(let i=0;i<3;i++) {
      const x=(i-1)*.148;
      spike(arm,ivory,[x,.135,0],[x*1.63,.344-.035*i,-.07],.065);
      orb(arm,gold,x,-.029,.238-Math.abs(x)*.29,.027);
    }
  }
  hoop(head,gold,0,-.094,.248,.048,.009);
  orb(head,hair,0,.203,-.051,.192,.082,.191);
  rod(head,wine,0,.284,-.061,.076,.087);
  orb(head,hair,0,.36,-.073,.11,.105,.118);
  for(let i=0;i<4;i++)stone(head,hair,0,.353-i*.039,-.135-i*.053,.073);
}

export function makeHero(id,weapon){
  const g=new T.Group(), style=styles[id], {cloth,lining,skin,width:w}=style;
  const ogre=id==='ogre', wizard=id==='wizard', elf=id==='elf', knight=id==='human';
  g.name='adventurer-'+id;
  const legs=[],arms=[];
  for(const s of sides){
    const hip=joint(g,'leg',s*.141*w,.76,s*.04);
    hip.rotation.z=s*.064;
    hip.rotation.y=s*.18;
    hip.scale.x=hip.scale.z=ogre?1.43:1;
    loft(hip,dark,[[-.474,.081,.087],[-.232,.109,.109],[0,.129,.13]]);
    loft(hip,knight?blue:leather,[[-.689,.101,.117],[-.515,.087,.103],[-.343,.119,.122]]);
    rod(hip,gold,0,-.354,0,.122,.035);
    orb(hip,knight?steel:dark,0,-.671,.058,.113,.089,.204);
    orb(hip,dark,0,-.728,.052,.119,.036,.208);
    if(knight)gem(hip,steel,0,-.319,.119,.103,.145,.064);
    legs.push(hip);

    const arm=joint(g,'arm',s*.321*w,1.365,0);
    arm.rotation.z=s*(ogre?.213:.147);
    arm.rotation.x=-.109;
    const sw=ogre?1.52:1;
    loft(arm,ogre?skin:cloth,[[-.325,.085*sw,.094*sw],[-.15,.117*sw,.127*sw],[0,.118*sw,.116*sw]]);
    loft(arm,wizard?lining:knight?blue:leather,[[-.554,.087*sw,.092*sw,0,.066],[-.308,.109*sw,.114*sw]]);
    for(const b of [0,1])rod(arm,gold,0,-.513+b*.192,.052-b*.044,(.097+b*.018)*sw,.032);
    const glove=knight?blue:skin;
    orb(arm,glove,0,-.595,.098,.079*sw,.098*sw,.086*sw);
    for(let i=0;i<3;i++)orb(arm,glove,.023*s,-.561-.04*i,.153,.056*sw,.028*sw,.04*sw);
    orb(arm,knight?steel:skin,-s*.049*sw,-.577,.145,.044*sw,.053*sw,.049*sw);
    arms.push(arm);
  }
  const body=joint(g,'body');
  body.scale.x=w;
  const hem=wizard?.093:elf?.613:.52;
  loft(body,lining,[[hem,.408,.32],[hem+.076,.375,.291],[.824,.235,.156],[1.35,.298,.195],[1.471,.196,.129]],24,.122);
  loft(body,cloth,[[hem+.044,.397,.317],[.857,.25,.18]],24,.069);
  loft(body,gold,[[hem+.054,.403,.321],[hem+.086,.397,.314]],24,.069);
  const cape=loft(body,lining,[[.209,.53,.166,0,-.351],[.874,.414,.141,0,-.301],[1.401,.356,.112,0,-.113]],24,.15);
  cape.rotation.x=.04;
  const chest=knight?steel:ogre?skin:cloth;
  loft(body,chest,[[.898,.258,.193],[1.206,.322,.225],[1.316,.336,.226],[1.44,.22,.146]]);
  for(const s of sides) {
    if(knight||wizard)beam(body,gold,[s*.294,1.387,.113],[0,1.188,.249],.016);
    if(elf||ogre){
      beam(body,leather,[s*.227,1.382,.137],[0,1.129,.232],.036);
      beam(body,leather,[0,1.129,.232],[-s*.174,.891,.148],.034);
    }
    if(wizard)beam(body,gold,[s*.071,.862,.19],[s*.122,hem+.082,.31],.012);
    orb(body,lining,s*.144,1.393,.081,.212,.088,.16).rotation.z=s*.29;
  }
  loft(body,leather,[[.821,.273,.209],[.933,.264,.205]]);
  cube(body,gold,0,.88,.217,.155,.132,.033);
  cube(body,dark,0,.88,.236,.102,.081,.021);
  for(const y of [.88,1.342]){
    gem(body,gold,0,y,.249,.066,.084,.026);
    gem(body,mat(style.eye,.1,.38),0,y,.266,.047,.063,.024);
  }
  rod(g,skin,0,1.493,0,.111,.261);
  const head=joint(g,'head',0,ogre?1.735:1.721,ogre?.133:.022);
  if(ogre)head.scale.set(1.43,1.275,1.275);
  face(head,style,ogre);
  if(knight)ironbound(head,arms);
  if(elf)moonwood(g,head,arms);
  if(ogre)stoneborn(head,arms);
  const spell=wizard?scholar(head,arms):null;
  if(wizard){
    const mantle=0x392780;
    for(const s of sides){
      const arm=arms[s<0?0:1];
      loft(arm,mantle,[[-.136,.159,.167,-s*.036],[.056,.152,.151,-s*.032],[.109,.06,.061]]);
      rod(arm,gold,0,-.129,0,.149,.027);
      gem(arm,0x9a88e5,0,-.037,.147,.029,.069,.027);
    }
  }
  if(elf) {
    weapon.position.set(0,-.624,.139);
    weapon.rotation.set(.114,-.193,-.519);
  }else{
    weapon.position.set(0,-.709,.145);
    weapon.rotation.set(.11,.128,-(ogre?.301:.296));
    weapon.scale.setScalar(knight?.89:1);
  }
  arms[1].add(weapon);
  if(wizard) {
    rod(weapon,leather,0,-.31,0,.036,.703);
  }
  if(ogre)g.scale.set(1.15,1.186,1.13);
  g.userData={arms,legs,head,spell,weapon};
  return batchRig(g);
}
