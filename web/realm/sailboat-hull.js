import * as T from '../vendor/three.module.js';
import {mat,mesh,cube,orb,gem,beam,rod,loft,hoop,relief,joint,sides,batchRig} from './sculpt.js';

export const brass=mat(0xe6b157,.38), cedar=0x86432b, teak=0x492632, rope=0xd9b477;
const gold=mat(0xffdb84,.38), bronze=mat(0xb56339,.38), slate=0x183345, silk=0x0a7773;
const fire=mat(0xffab49,0,1.13),jade=mat(0x48edd9,0,.63);
const woodSkin=new T.MeshStandardMaterial({vertexColors:true,roughness:.76});
const planks=[0xb56737,0xc57c47,0xa85933,0xb36c3c,0xd18a53,0xbd6b37];
export const deck=.49, quarterdeck=.615, wheelY=quarterdeck+1.053, wheelZ=.976;

// Stations run stem to stern. Topsides flare out above the waterline, then
// sweep up at both ends. Rails, strakes and laid deck use the same offsets.
const stations=[
  [-2.89,.028,1.01],[-2.57,.359,.889],[-2.13,.64,.796],[-1.65,.843,.72],
  [-1.02,1.003,.676],[-.4,1.082,.646],[.36,1.104,.645],[.98,1.069,.701],
  [1.57,1.004,.776],[2.075,.89,.823],[2.485,.793,.867]
];
const levels=[[-.54,.16],[-.36,.559],[-.17,.831],[-.01,.916],[.12,.96],[.25,.98],[.381,.995],[.49,1],[.54,1.008],[null,1.018]];
function skin(frame,tier){
  const paint=[0x136c72,0x065955,0x1a3870][tier];
  const point=(i,s,k)=>{
    const [z,x,h]=stations[i],[y,w]=levels[k];
    const pull=Math.max(0,(.6-y)/1.14);
    return [s*x*w,y??h,z+(y===null?0:pull*(z<0?-.24:-.123)*z)];
  };
  const vertices=[],indices=[],colors=[];
  const tint=new T.Color();
  function quad(c,a,b,d,e,reverse=false){
    tint.setHex(c);
    const n=vertices.length/3;
    vertices.push(...a,...b,...d,...e);
    for(let j=0;j<4;j++)colors.push(tint.r,tint.g,tint.b);
    if(reverse)indices.push(n,n+2,n+1,n,n+3,n+2);
    else indices.push(n,n+1,n+2,n,n+2,n+3);
  }
  for(let i=0;i<stations.length-1;i++){
    const [z,x,h]=stations[i], [z1,x1,h1]=stations[i+1];
    for(const s of sides){
      const at=k=>point(i,s,k),next=k=>point(i+1,s,k);
      const bands=[teak,0x66312b,0x8d3e28,0x9e4930,0xb25c30,0x934125,paint,paint,teak];
      for(let k=0;k<bands.length;k++){
        quad(bands[k],at(k),at(k+1),next(k+1),next(k),s<0);
        if(k>=3)beam(frame,k===6||k===8?brass:teak,at(k),next(k),k===8?.026:.012);
      }
      const top=at(9),end=next(9);
      beam(frame,cedar,top,end,.065);
      beam(frame,tier?gold:rope,[top[0],h+.058,z],[end[0],h1+.058,z1],.015);
      beam(frame,teak,[s*(x-.027),deck,z],top,.051);
      if(i>0){
        gem(frame,gold,s*x*1.017,.453,z,.027,.043,.046);
        if(tier&&i>1)beam(frame,bronze,at(2),at(6),.018);
      }
      // Individual deck planks with a narrow caulk line.
      const n=6;
      for(let k=0;k<n;k++){
        const a=(k+.016)/n,b=(k+.984)/n;
        quad(planks[(k+i%3*2+(s+1))%6],[s*x*a,deck,z],[s*x1*a,deck,z1],
          [s*x1*b,deck,z1],[s*x*b,deck,z],s<0);
      }
      quad(teak,[0,deck-.008,z],[0,deck-.008,z1],[s*x1,deck-.008,z1],[s*x,deck-.008,z],s<0);
      if(i>=7)quad(cedar,[0,quarterdeck-.049,z],[0,quarterdeck-.049,z1],[s*(x1-.02),quarterdeck-.049,z1],[s*(x-.02),quarterdeck-.049,z],s<0);
    }
    quad(teak,point(i,-1,0),point(i,1,0),point(i+1,1,0),point(i+1,-1,0));
  }
  const end=stations.length-1;
  for(const i of [0,end]){
    for(let j=0;j<levels.length-1;j++){
      const a=point(i,-1,j),b=point(i,1,j);
      quad(j>=6?paint:planks[j%6],a,b,point(i,1,j+1),point(i,-1,j+1),i===0);
      beam(frame,j===6||j===8?brass:teak,a,b,j===8?.027:.012);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setIndex(indices);
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
  mesh(frame,geo,woodSkin).name='laid-hull';
  for(let j=0;j<10;j++){
    const z=.866+j*.161;
    const edge=z+.078;
    const i=stations.findIndex(([station])=>station>=edge);
    const [start,x]=stations[i-1],[end,x1]=stations[i];
    const width=T.MathUtils.lerp(x,x1,(edge-start)/(end-start));
    cube(frame,planks[(j*5)%6],0,quarterdeck-.041,z,2*width-.018,.082,.155);
  }
  cube(frame,teak,0,.545,.81,2.095,.122,.077);
  cube(frame,brass,0,.61,.809,2.094,.02,.031);
  beam(frame,teak,[0,-.325,-2.276],[0,1.234,-3.002],.105);
  beam(frame,brass,[0,.193,-2.663],[0,1.211,-3.127],.022);
  beam(frame,cedar,[-.828,.868,2.484],[.828,.868,2.484],.074);
  beam(frame,brass,[-.812,.914,2.5],[.812,.914,2.5],.032);
}

function lamp(g,x,y,z,aqua){
  const glow=aqua?jade:fire;
  rod(g,glow,x,y,z,.082,.215);
  for(const s of sides)rod(g,brass,x,y+s*.112,z,.104,.033);
  loft(g,slate,[[0,.106,.106],[.071,.044,.044]],8).position.set(x,y+.123,z);
  gem(g,gold,x,y+.229,z,.03,.058,.03);
  for(const s of sides)for(const k of sides)rod(g,teak,x+s*.06,y,z+k*.06,.009,.224);
}

function transom(frame,tier){
  // A fan of inlaid kingfisher feathers flanks the transom badge.
  for(const s of sides){
    for(let k=0;k<3;k++){
      const x=s*(.143+.038*k),y=.487-.093*k;
      const shape=[[0,0],[.183,.019],[.47,.113],[.564,.184],[.529,.066],[.322,-.004],[.11,-.052]];
      const wing=relief(frame,k===1?gold:brass,shape.map(([u,v])=>[u*s,v]),x,y,2.493-k*.008,.017,.002);
      wing.rotation.z=s*.067;
    }
    for(let k=0;k<3;k++)gem(frame,gold,s*(.321+.135*k),.779,2.497,.029,.044,.019);
    const x=s*.785;
    rod(frame,teak,x,.949,2.411,.072,.462);
    for(const h of [.82,1.116])rod(frame,brass,x,h,2.411,.081,.053);
    lamp(frame,x,1.303,2.411,tier===2);
    if(tier){
      beam(frame,brass,[x,.902,2.41],[s*1.014,1.016,2.608],.034);
      beam(frame,teak,[s*1.014,1.016,2.608],[s*.935,.793,2.007],.035);
      gem(frame,gold,s*1.014,1.016,2.608,.061,.119,.061);
    }
  }
  hoop(frame,brass,0,.55,2.524,.191,.024);
  rod(frame,slate,0,.55,2.52,.19,.03).rotation.x=Math.PI/2;
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4;
    gem(frame,gold,.157*Math.sin(a),.55+.157*Math.cos(a),2.551,.045,i%2?.071:.128,.021).rotation.z=-a;
  }
  gem(frame,tier===2?jade:brass,0,.55,2.555,.118,.158,.049);
  if(tier===2)orb(frame,mat(0xe7fffa,.38),0,.55,2.609,.083);
  else gem(frame,0x15b6be,0,.55,2.586,.067,.103,.042);
}

function barrel(g,x,z,scale=1){
  const h=.633*scale, r=.246*scale;
  loft(g,0xb76733,[[0,r*.86,r*.86],[h*.45,r,r],[h,r*.86,r*.86]],12).position.set(x,deck,z);
  for(const t of [.08,.46,.92])rod(g,slate,x,deck+h*t,z,r*(t===.46?1.03:.922),.047*scale);
  rod(g,0xd99757,x,deck+h,z,.794*r,.021);
  rod(g,teak,x+.064,deck+h+.014,z,.028,.023);
  for(const s of sides)cube(g,cedar,x+s*.058,deck+h+.012,z,.008,.006,.291*scale);
}
function crate(g,x,y,z,c){
  cube(g,c,x,y+.198,z,.506,.392,.466);
  for(const s of sides){
    beam(g,0xbb7743,[x-s*.214,y+.033,z+.243],[x+s*.214,y+.363,z+.243],.028);
  }
  gem(g,brass,x,y+.201,z+.269,.056,.055,.016);
  for(const s of sides){
    for(const j of sides){
      cube(g,teak,x+s*.252,y+.201,z+j*.226,.036,.426,.041);
      cube(g,0xd59458,x,y+.204+s*.175,z+j*.235,.5,.046,.039);
      beam(g,rope,[x+s*.261,y+.019,z+j*.187],[x+s*.261,y+.382,z-j*.187],.024);
    }
    cube(g,0xe0a15c,x+s*.239,y+.397,z,.044,.038,.467);
    beam(g,rope,[x+s*.177,y+.415,z+.246],[x-s*.177,y+.415,z-.247],.018);
  }
}
function stores(g,tier){
  barrel(g,.497,-1.397,.91);
  barrel(g,-.221,-1.746,.871);
  crate(g,.62,deck,-.713,0x95502d);crate(g,-.627,deck,-.122,0x96542b);
  crate(g,.626,deck,-.126,0x8a4831);
  if(tier)crate(g,.62,deck+.433,-.713,0x945338);
  // Bolts of dyed cloth, waxed lashings, a coil of hawser and cleats.
  for(let i=0;i<(tier?3:2);i++){
    const x=-.63+(i===2?0:(i-.5)*.211),y=.99+(i===2?.186:0);
    for(const [z,r,d,c] of [[-.124,.118,.62,[silk,0xbc4435,0xf8be46][i]],[-.333,.122,.041,rope],[.079,.122,.041,rope],[.19,.081,.019,teak],[.2,.051,.019,rope]]){
      rod(g,c,x,y,z,r,d).rotation.x=Math.PI/2;
    }
  }
  for(let k=0;k<4;k++)hoop(g,rope,.588,.522+k*.029,.396,.198-k*.015,.021).rotation.x=Math.PI/2;
  for(const s of sides){
    rod(g,slate,s*.83,.753,1.535,.044,.292);
    beam(g,brass,[s*.83,.884,1.425],[s*.83,.884,1.645],.038);
    for(let k=0;k<3;k++)rod(g,rope,s*.83,.724+k*.043,1.535,.072,.035);
  }
}

function prow(g,tier){
  // The gilded kingfisher on the upgraded stem leans into the wind.
  if(!tier){gem(g,brass,0,1.238,-3.004,.108,.166,.108);return;}
  loft(g,brass,[[.835,.067,.089,0,-2.891],[1.181,.18,.196,0,-2.981],[1.364,.125,.153,0,-3.051],[1.574,.088,.115,0,-3.182]],10);
  orb(g,silk,0,1.582,-3.205,.169,.154,.182);
  orb(g,0x0e495c,0,1.678,-3.18,.145,.098,.164);
  gem(g,brass,0,1.719,-3.066,.101,.078,.217).rotation.x=-.37;
  gem(g,gold,0,1.532,-3.446,.096,.074,.258);
  for(const s of sides){
    gem(g,gold,s*.155,1.595,-3.242,.035,.062,.061);
    orb(g,slate,s*.179,1.593,-3.246,.026);
    orb(g,jade,s*.201,1.607,-3.251,.01);
    for(let i=0;i<(tier===2?4:2);i++){
      const x=s*(.136+i*.039);
      const wing=relief(g,i%2?gold:brass,[[0,0],[.032,.156],[.206,.422],[.523,.627],[.393,.284],[.142,.037]],x,1.153-i*.048,-3.026+i*.064,.04);
      wing.rotation.y=-Math.PI/2+s*(tier===2?.764:.33);
      wing.rotation.z=-.133*i;
      const enamel=relief(g,i%2?silk:slate,[[.074,.061],[.128,.251],[.439,.547],[.331,.273],[.167,.104]],x+s*.037,1.153-i*.048,-3.026+i*.064,.006,.002);
      enamel.rotation.copy(wing.rotation);
    }
  }
}

function helm(frame){
  cube(frame,teak,0,1.141,.833,.137,1.118,.125);
  for(const y of [.67,1.43])cube(frame,brass,0,y,.833,.196,.075,.205);
  const wheel=joint(frame,'helm',0,wheelY,wheelZ);
  hoop(wheel,teak,0,0,0,.34,.039);
  hoop(wheel,brass,0,0,.033,.34,.009);
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4,x=Math.cos(a),y=Math.sin(a);
    beam(wheel,cedar,[0,0,0],[x*.433,y*.433,0],.024);
    beam(wheel,brass,[x*.293,y*.293,0],[x*.322,y*.322,0],.032);
    orb(wheel,brass,x*.433,y*.433,0,.038);
  }
  rod(wheel,brass,0,0,-.069,.097,.239).rotation.x=Math.PI/2;
  gem(wheel,silk,0,0,.07,.069,.069,.034);
  const rudder=joint(frame,'rudder',0,.23,2.492);
  rod(rudder,teak,0,-.178,0,.074,.738);
  cube(rudder,cedar,0,-.399,.206,.109,.555,.431);
  cube(rudder,brass,0,-.165,.206,.128,.05,.452);
  return {wheel,rudder};
}

export function shipwright(frame,tier){
  skin(frame,tier);stores(frame,tier);transom(frame,tier);prow(frame,tier);
  const steering=helm(frame);
  batchRig(frame);
  return steering;
}
