// The same coordinates drive the ground shader, travel, map and exploration ledger.
export const FRONTIERS = [
  {id:'amber',name:'Amberfall Grove',tag:'THE GILDED WOOD',x:-207,z:-56,radius:73},
  {id:'bloom',name:'Starbloom Vale',tag:'THE TWILIGHT GARDEN',x:-42,z:200,radius:84},
  {id:'sun',name:'Sunspire Basin',tag:'THE GLASS DUNES',x:163,z:155,radius:87},
  {id:'storm',name:'Stormbreak Heights',tag:'THE SHATTERED SPIRES',x:184,z:-185,radius:75}
];
export const TRAILS = [
  [[-100,-52],[-131,-44],[-154,-58],[-184,-60],[-207,-63]],
  [[0,35],[8,88],[-3,123],[-9,162],[-37,186],[-49,205]],
  [[68,32],[84,73],[114,92],[124,122],[154,137],[170,157]],
  [[-9,162],[32,148],[82,148],[124,122]],
  [[139,-106],[151,-119],[153,-146],[161,-165],[180,-181]]
];
export const FRONTIER_STONES = [
  {id:'amber',name:'Amber arch',x:-163,z:-54},
  {id:'bloom',name:'Moonwell',x:-20,z:179},
  {id:'sun',name:'Sun gate',x:137,z:134},
  {id:'storm',name:'Stormwatch',x:149,z:-153}
];
export const FRONTIER_SPOTS = [
  ['berries',-158,-55],['herbs',-181,-66],['berries',-191,-55],['herbs',-218,-97],
  ['mushrooms',-13,153],['mushrooms',-31,188],['berries',-45,190],['herbs',-90,205],
  ['herbs',119,117],['berries',142,142],['herbs',154,130],['berries',201,145],
  ['herbs',149,-125],['berries',158,-147],['mushrooms',161,-159],['herbs',206,-146]
];
export function frontierWeights(x,z,out) {
  for(const r of FRONTIERS) {
    const d=Math.hypot(x-r.x,z-r.z);
    const t=Math.min(1,Math.max(0,(r.radius-d)/24));
    out[r.id]=t*t*(3-2*t);
  }
  return out;
}

// Leave the central fighting grounds level. Low ripples spread out into
// lichen hummocks, wooded ridges and long sand dunes beyond each arena.
export function relief(x,z) {
  if(x<-130 && z<20 && z>-130){
    const d=Math.hypot(x+207,z+56);
    if(d<73)return Math.max(0,Math.min(1,(73-d)/18,(d-33)/22))*1.4*Math.sin(.15*x)*Math.sin(.096*z);
  } else if(x<45 && z>115){
    const d=Math.hypot(x+42,z-200);
    if(d<84)return Math.max(0,Math.min(1,(84-d)/20,(d-43)/17))*.86*Math.sin(.11*x+.05*z)*Math.cos(.18*z);
  } else if(x>75 && z>67){
    const d=Math.hypot(x-163,z-155);
    if(d<87)return Math.max(0,Math.min(1,(87-d)/23,(d-43)/18))*(1.28+.96*Math.cos(.19*x+.09*z+2*Math.sin(z*.06))+.28*Math.sin(x*.32));
  }
  return 0;
}
