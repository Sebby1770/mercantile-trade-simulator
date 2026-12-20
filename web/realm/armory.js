// Hand-scale versions are also used by the hero and decoy rigs. The grip
// surrounds the local origin so the existing guard and swing poses still fit.
import * as T from '../vendor/three.module.js';
import {mat, mesh, gem, rod, beam, orb, sides, relief, loft, hoop, spike} from './sculpt.js';

const brass=mat(0xf0b857,.39),bronze=mat(0x8a542d,.39),iron=mat(0x394957,.39);
const dark=0x342037, leather=0x7f4228;
function twine(g,c,y,length,r,turns,t=.004){
  const path=[];
  for(let i=0;i<=turns*14;i++){
    const a=i*Math.PI/7;
    path.push(new T.Vector3(r*Math.cos(a),y+length*i/(turns*14),r*Math.sin(a)));
  }
  mesh(g,new T.TubeGeometry(new T.CatmullRomCurve3(path),turns*14,t,5),c);
}

export function emberStaff(g) {
  const ember=mat(0xff6923,0,1.75),heart=mat(0xffd488,0,2.2);
  loft(g,dark,[[-.13,.039,.039],[.31,.041,.041],[.859,.034,.034],[.991,.064,.064]]);
  twine(g,leather,-.112,.427,.039,10,.009);
  twine(g,bronze,.349,.46,.039,3);
  twine(g,brass,.352,.453,.039,3,.002);
  for(const y of [-.125,.312,.807,.936])rod(g,brass,0,y,0,.053,.028);
  loft(g,bronze,[[.83,.05,.05],[.877,.042,.042],[.951,.073,.073],[1.01,.096,.096]]);
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3;
    gem(g,i%2?brass:ember,.079*Math.sin(a),.978,.079*Math.cos(a),.014,.054,.014);
  }
  // A crown of swept prongs around a suspended, double-pointed ember.
  for(const s of sides){
    loft(g,brass,[[.957,.049,.029],[1.047,.053,.045,s*.099],[1.157,.024,.027,s*.159],[1.276,.017,.021,s*.179],[1.401,.003,.004,s*.147]]);
    spike(g,bronze,[s*.091,1.027,0],[s*.224,1.173,.005],.029);
    gem(g,ember,s*.176,1.25,0,.03,.073,.029);
    gem(g,brass,s*.235,1.221,0,.008,.042,.009);
  }
  const star=hoop(g,brass,0,1.225,0,.161,.008);
  star.rotation.set(.498,.49,.077);
  hoop(g,ember,0,1.225,0,.141,.003).rotation.set(-.5,-.49,.07);
  gem(g,ember,0,1.23,0,.094,.192,.091);
  gem(g,heart,0,1.23,.056,.049,.109,.049);
  gem(g,heart,0,1.489,0,.016,.042,.016);
}

export function moonBow(g) {
  const leaf=0x25866b,mint=mat(0x83f6c1,0,.69);
  rod(g,dark,0,.071,0,.034,.312);
  twine(g,leather,-.068,.293,.036,7,.006);
  for(const s of sides) {
    const y=v=>.071+v*s;
    const line=[[0,y(.131),0],[-.021,y(.278),-.014],[-.11,y(.512),-.044],[-.237,y(.727),-.069],[-.209,y(.849),-.078]];
    const path=new T.CatmullRomCurve3(line.map(p=>new T.Vector3(...p)));
    mesh(g,new T.TubeGeometry(path,36,.027,8),leather);
    const inlay=mesh(g,new T.TubeGeometry(path,36,.007,6),brass);
    inlay.position.z=.024;
    rod(g,brass,0,y(.145),0,.048,.037);
    spike(g,brass,line[3],line[4],.038);
    const limb=relief(g,leaf,[[0,0],[.041,.101],[-.047,.244],[-.079,.207],[-.087,.063]],0,y(.155),.018);
    if(s<0)limb.rotation.x=Math.PI;
    gem(g,brass,-.014,y(.258),.049,.042,.139,.013).rotation.z=s*.171;
    gem(g,mint,-.014,y(.258),.061,.021,.074,.009).rotation.z=s*.171;
    beam(g,0xf7e2b6,line[3],[-.243,.185,-.029],.004);
    for(let k=0;k<3;k++){
      const point=path.getPointAt(.48+k*.031);
      orb(g,k%2?leaf:brass,...point.toArray(),.034,.017,.033).rotation.z=s*.523;
    }
  }
  // Nock the arrow against the string. It projects forward along camera -Z.
  beam(g,0xb58a59,[-.243,.185,-.029],[.029,.185,-.757],.009);
  spike(g,iron,[.022,.185,-.737],[.068,.185,-.861],.034);
  for(const s of sides)gem(g,leaf,-.21,.185+s*.016,-.093,.011,.018,.076).rotation.y=-.34;
}

export function stonebreaker(g) {
  const jade=mat(0x69eac9,0,1.14);
  rod(g,leather,0,.512,0,.05,1.265);
  twine(g,dark,-.104,.671,.051,11,.008);
  for(const y of [-.12,.567,.602,.891])rod(g,brass,0,y,0,.063,.034);
  loft(g,iron,[[.878,.068,.068],[.946,.072,.072],[1.088,.14,.133]],8);
  const flanks=[[-.326,-.132],[-.26,-.171],[.26,-.171],[.326,-.132],[.326,.132],[.26,.171],[-.26,.171],[-.326,.132]];
  relief(g,iron,flanks,0,1.196,-.126,.252,.012);
  for(const s of sides) {
    const band=loft(g,brass,[[-.091,.182,.174],[-.051,.223,.189],[-.033,.182,.164],[.018,.181,.165],[.059,.227,.188],[.078,.218,.186]],8);
    band.rotation.set(Math.PI/8,0,-s*Math.PI/2);
    band.position.set(s*.278,1.196,0);
    const end=rod(g,iron,s*.362,1.196,0,.177,.035);
    end.rotation.z=Math.PI/2;
    for(const q of sides){
      beam(g,brass,[s*.071,1.196,.139],[s*.222,1.196+q*.133,.139],.012);
      beam(g,jade,[s*.114,1.196,.141],[s*.183,1.196+q*.063,.141],.009);
    }
  }
  gem(g,brass,0,1.196,.132,.104,.177,.055);
  gem(g,jade,0,1.196,.161,.068,.127,.044);
  rod(g,brass,0,1.389,0,.08,.029);
}

export function sunGuard(g) {
  const enamel=mat(0x254968,.39),light=mat(0xaadeff,0,.69);
  twine(g,0x79302e,.021,.211,.042,6,.006);
  for(const s of sides){
    relief(g,brass,[[s*.028,0],[s*.19,.034],[s*.228,.121],[s*.143,.076],[s*.028,.069]],0,.239,-.029,.058);
    gem(g,enamel,s*.145,.302,.041,.054,.014,.014).rotation.z=s*.24;
    gem(g,brass,s*.054,.372,.024,.013,.103,.011);
  }
  gem(g,enamel,0,.29,.04,.074,.126,.033);
  hoop(g,brass,0,.291,.076,.049,.009);
  gem(g,light,0,.291,.077,.033,.05,.021);
  for(let j=0;j<3;j++)gem(g,brass,0,.436+j*.041,.035,.018-j*.003,.024,.006);
  beam(g,light,[0,.544,.032],[0,1.229,.032],.004);
}
