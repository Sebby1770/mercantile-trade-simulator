// First-person gauntlets. Distances are camera-space metres, independent of
// the equipped weapon's scale. A grip is centred on the shaft at local (0,0,0).
import * as T from '../vendor/three.module.js';
import {mat,orb,gem,beam,loft,joint,batchRig} from './sculpt.js';

const brass=mat(0xdea448,.42),steel=mat(0xa4c2d5,.46);
const styles={
  human:{glove:0x462e2a,leather:0x75422f,cloth:0x244e73,plate:steel,stone:0xd93438,scale:1},
  elf:{glove:0x55372a,leather:0x985e36,cloth:0x155847,plate:0x298468,stone:0x77eab8,scale:.94},
  wizard:{glove:0x472542,leather:0x8d4b51,cloth:0x41246d,plate:0x7443a5,stone:0x83c9ff,scale:.98},
  ogre:{glove:0x547552,leather:0x755137,cloth:0x612923,plate:0xa25334,stone:0xffae31,scale:1.16}
};

// Rounded finger joints with a second layer of stitched leather over each knuckle.
function finger(g,points,r,palette){
  const {glove,leather,plate}=palette;
  for(let i=0;i<points.length;i++){
    const c=i===1?leather:glove;
    orb(g,c,...points[i],r);
    if(i)beam(g,c,points[i-1],points[i],r);
  }
  const [x,y,z]=points[1];
  orb(g,plate,x,y+.001,z+.004,r*1.06,r*.88,r*.86);
}

function cuff(g,s,style,wrist){
  const {glove,cloth,plate,stone}=style;
  const arm=joint(g,'bracer',...wrist);
  arm.rotation.order='ZXY';
  arm.rotation.x=-.79;
  arm.rotation.z=s*.57;
  loft(arm,cloth,[[-.32,.087,.072],[-.15,.071,.069],[-.066,.045,.05]]);
  loft(arm,glove,[[-.07,.056,.054],[0,.04,.038],[.042,.047,.039]]);
  loft(arm,plate,[[-.145,.079,.07],[-.083,.061,.06],[-.027,.057,.055]]);
  for(const [y,r] of [[-.137,.079],[-.072,.063],[-.031,.059]])loft(arm,brass,[[y-.004,r,r*.98],[y+.004,r,r*.98]]);
  gem(arm,brass,0,-.066,.058,.029,.036,.011);
  gem(arm,mat(stone,.1,.4),0,-.066,.066,.015,.023,.01);
}
function grip(g,style){
  const {glove,leather,plate}=style;
  orb(g,glove,.033,-.006,.016,.05,.068,.049).rotation.z=.24;
  orb(g,plate,.049,-.007,.039,.033,.052,.03).rotation.z=.24;
  for(let i=0;i<4;i++){
    const y=.043-.028*i;
    finger(g,[[.043,y,-.003],[.023,y,-.031],[-.018,y,-.033],[-.034,y-.004,.004]],i===3?.012:.014,style);
    orb(g,leather,-.029,y-.005,.01,.014,.012,.016);
  }
  finger(g,[[.039,-.022,.053],[.011,.001,.054],[-.021,.034,.043],[-.027,.045,.028]],.019,style);
  gem(g,brass,.014,.007,.072,.01,.013,.004);
  cuff(g,1,style,[.05,-.038,.059]);
}

function castingPalm(g,style){
  const {glove,leather,plate,stone}=style;
  // A concave palm under the focus, thumb to the right of the four fingers.
  const palm=joint(g,'open palm');
  palm.rotation.y=.21;
  orb(palm,glove,0,-.005,0,.062,.037,.08).rotation.x=.22;
  orb(palm,leather,0,.013,-.02,.05,.024,.048);
  for(let i=0;i<4;i++){
    const x=-.05+i*.029,spread=(i-1.8)*.014,len=[.78,.94,1,.96][i];
    finger(palm,[[x,.007,-.042],[x+spread,.032,-.084],[x+spread*1.45,.059*len,-.122*len],[x+spread*1.55,.1*len,-.13*len]],.0128,style);
  }
  finger(palm,[[.031,.005,.017],[.069,.021,.021],[.097,.053,.016],[.108,.079,.005]],.017,style);
  orb(palm,plate,-.003,-.008,.034,.057,.032,.052);
  gem(palm,brass,.004,.019,.047,.026,.012,.026);
  gem(palm,mat(stone,.1,.45),.004,.027,.047,.015,.009,.015);
  cuff(g,-1,style,[-.012,-.022,.047]);
}

const cache=new Map();
export function gauntlet(id,casting=false){
  const key=id+':'+casting;
  if(!cache.has(key)){
    const g=new T.Group(),style=styles[id]||styles.human;
    (casting?castingPalm:grip)(g,style);
    batchRig(g);
    g.name=casting?'casting hand':'weapon grip';
    g.scale.setScalar(style.scale);
    g.traverse(o=>{if(o.isMesh){o.castShadow=false;o.geometry.userData.shared=true;}});
    cache.set(key,g);
  }
  return cache.get(key).clone();
}
