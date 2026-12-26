// One chart drives terrain, pier collisions, navigation, delivery checks and the map.
// The dock is the walkable end of the jetty, the berth is the boat's centre.
export const ports=[
  {id:'pearl',name:'Pearlwatch',x:-145,z:-190,r:32,dock:[-182,-190],berth:[-188,-190],yaw:Math.PI/2,goods:'Saffron',price:12,detail:'A lighthouse, shipyard and spice exchange on the mainland.'},
  {id:'gull',name:'Gullrock',x:-267,z:-166,r:13,dock:[-249,-166],berth:[-244,-166],yaw:-Math.PI/2,goods:'Sea silk',price:18,detail:'The weavers trade silk under the palms of the southern cay.'},
  {id:'wind',name:'Silkwind Key',x:-201,z:-273,r:12,dock:[-201,-255],berth:[-201,-250],yaw:Math.PI,goods:'Blue jade',price:24,detail:'Glowing veins of jade line the shore below a hilltop shrine.'},
  {id:'crown',name:'Sunken Crown',x:-248,z:-236,r:30,dock:[-213,-236],berth:[-208,-236],yaw:-Math.PI/2,goods:'Black pearls',price:32,detail:'Marrox guards the ruined palace. Stay by the pier to trade safely.'}
];
export const port=id=>ports.find(p=>p.id===id);
export const coastRegion={id:'coast',name:'The Jade Coast',tag:'THE SAPPHIRE SEA',x:-215,z:-210,radius:92};
export const coastStone={id:'pearl',name:'Pearlwatch',x:-134,z:-176};
export const flotsam=[[-216,-177],[-191,-221],[-231,-196],[-280,-204],[-272,-271],[-225,-282],[-284,-161],[-205,-209]];
export const seaLevel=-.54;
export function coastWeight(x,z){
  return Math.min(1,Math.max(0,(-x-106)/24))*Math.min(1,Math.max(0,(-z-133)/21));
}
// Positive numbers mark dry land. Leave the quay straight, scallop the exposed shores.
export function shore(x,z){
  if(x>-165||z>-128)return 14;
  let d=Math.max(x+176+(z< -222?Math.sin((z+222)*.14)*3:0),z+142+Math.sin(x*.107)*3);
  if(d>1)return d;
  for(let i=1;i<ports.length;i++){
    const p=ports[i];
    d=Math.max(d,p.r-Math.hypot(x-p.x,z-p.z));
  }
  return d;
}
export function pier(x,z,pad=0){
  if(x> -170||z> -140)return false;
  return ports.some(({x:cx,z:cz,dock:[a,b]})=>{
    const r=2.55+pad;
    if(a===cx)return Math.abs(x-a)<=r&&z<=b+.9+pad&&z>=b-10;
    const sign=a<cx?-1:1;
    return Math.abs(z-b)<=r&&(x-a)*sign<=.9+pad&&(x-a)*sign>=-10;
  });
}
export const waterAt=(x,z,pad=0)=>shore(x,z)<.55+pad&&!pier(x,z,-pad);
export const navigable=(x,z)=>x>=-296&&z>=-296&&shore(x,z)<-3.2&&!pier(x,z,2.65);
export function coastHeight(x,z,h){
  const w=coastWeight(x,z);
  if(!w)return h;
  const d=shore(x,z);
  const land=d<0?Math.max(-2.7,d*.68):0;
  const blend=Math.max(w,Math.min(1,Math.max(0,(-x-108)/6))*Math.min(1,Math.max(0,(-z-149)/6)));
  return h+(land-h)*blend;
}
export const distance=(p,[x,z])=>Math.hypot(p.x-x,p.z-z);
export function landPort(p){
  return ports.find(t=>Math.hypot(p.x-t.x,p.z-t.z)<=t.r||distance(p,t.dock)<10);
}
export const alongside=p=>ports.find(t=>distance(p,t.berth)<7.25);
export const relics=[
  {id:'gull',name:'West needle',x:-267,z:-166,color:0xff8449,hint:'Between the two weaving huts on Gullrock.'},
  {id:'wind',name:'North needle',x:-201,z:-267,color:0x5effe0,hint:'At the jade shrine on Silkwind Key.'}
];
export const throne={id:'throne',name:'Pearl Compass',x:-145,z:-218.4};
export const compassParts=s=>s.coast.relics.length+Number(s.hero.bosses.includes('tide'));
export const objective=s=>{
  const t=landPort(s.position),c=s.coast;
  if(!t||c.sailing||c.compass)return;
  if(t.id==='pearl'&&compassParts(s)===3)return throne;
  return relics.find(r=>r.id===t.id&&!c.relics.includes(r.id));
};
export const heading=(p,[x,z])=>Math.atan2(p.x-x,p.z-z);
export function navigate(position,input,dt,speed,tier,compass=false){
  const turn=input.turn*(speed>8?1.48:2.02);
  position.yaw-=turn*dt;
  const thrust=input.drive*(input.drive<0?4:(input.sprint?10.5:7.8)+tier*1.25)*(compass?1.12:1);
  speed+=(thrust-speed)*(1-Math.exp(-dt*(input.drive?3.5:2.55)));
  const x=position.x-Math.sin(position.yaw)*speed*dt,z=position.z-Math.cos(position.yaw)*speed*dt;
  if(navigable(x,z)){position.x=x;position.z=z;return speed;}
  // Slide along headlands instead of embedding the bow in the beach.
  if(navigable(x,position.z))position.x=x;
  if(navigable(position.x,z))position.z=z;
  return speed*.65;
}
