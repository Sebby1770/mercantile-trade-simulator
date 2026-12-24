import * as T from '../vendor/three.module.js';
import {TOWNS,heightAt,blocksAt} from './world.js';
import {horseModel,animateHorse} from './mount.js';
import {batchRig,cube,rod,mesh,gem,beam,spike,sides} from './sculpt.js';

// The marker sits on the walkable rug in front of the serving hatch. The
// Mossbrook wagon stands a few paces farther south to clear the old oak.
export const CARAVAN_STOPS = TOWNS.map(({id,x,z})=>({
  town:id, x:x-11.5, z:z+(id==='mossbrook'?20:15.55),
}));

const palette = {
  eldermere: {paint:0x11675e, trim:0xb53f37, linen:0xffedc6, coats:['chestnut','dapple']},
  mossbrook: {paint:0x557126, trim:0xcf761b, linen:0xffe9b8, coats:['chestnut','midnight']},
  ironhold: {paint:0x2f4f74, trim:0xab3837, linen:0xf6daad, coats:['midnight','chestnut']},
  frostwatch: {paint:0x573f79, trim:0x268696, linen:0xe0eff5, coats:['dapple','midnight']},
};
const oak=0x985a32, dark=0x4b2a21, walnut=0x70402a, bronze=0xbd813b, gold=0xf9c566, iron=0x303033;
const tau=2*Math.PI, circle=new T.CylinderGeometry(1,1,1,20);
const round=new T.SphereGeometry(1,8,5), rim=new T.TorusGeometry(1,.087,6,24);
const scallop=new T.CylinderGeometry(.5,.5,1,12,1,false,-Math.PI/2,Math.PI);
const disk=(p,c,x,y,z,r,d)=>{const m=mesh(p,circle,c,x,y,z,r,d,r);m.rotation.x=Math.PI/2;return m;};
const fruit=(p,c,x,y,z,w,h=w,d=w)=>mesh(p,round,c,x,y,z,w,h,d);

// Paired wagon lanterns have one shared emissive finish. They don't add
// point lights or shadow passes to the scene.
function lantern(p,light,x,y,z,size=1){
  const q=(dy)=>y+dy*size;
  rod(p,light,x,y,z,.135*size,.39*size);
  for(const side of sides){
    rod(p,iron,x,q(side*.208),z,.174*size,.052*size);
    for(const a of sides)rod(p,bronze,x+side*.095*size,y,z+a*.095*size,.014*size,.401*size);
  }
  spike(p,bronze,[x,q(.22),z],[x,q(.394),z],.212*size);
  gem(p,gold,x,q(-.28),z,.072*size,.107*size,.072*size);
}

function wheel(p,x,z,side,paint){
  const y=.67;
  mesh(p,rim,iron,x,y,z,.67,.67,1.76);
  mesh(p,rim,oak,x,y,z+side*.058,.607,.607,1.06);
  for(let j=0;j<10;j++){
    const a=tau*j/10,c=Math.cos(a),s=Math.sin(a);
    beam(p,oak,[x,y,z],[x+c*.604,y+s*.604,z],.036);
    disk(p,gold,x+c*.596,y+s*.596,z+side*.113,.031,.019);
  }
  disk(p,walnut,x,y,z,.215,.27);
  disk(p,bronze,x,y,z+side*.143,.178,.087);
  disk(p,paint,x,y,z+side*.195,.128,.031);
  gem(p,gold,x,y,z+side*.23,.073,.086,.048);
}

// Arched canvas bows over the wagon box. Narrow painted ribs sit on the
// seams, and the broad outside flap turns into a scalloped shop awning.
function coveredRoof(p,{paint,linen}){
  const n=11,width=4.8/n;
  for(let i=0;i<n;i++){
    const x=(i-5)*width, color=i%2?linen:paint;
    for(let j=0;j<10;j++){
      const a=(j+.5)*Math.PI/10;
      const dy=.98*Math.sin(a),dz=-1.27*Math.cos(a);
      const angle=Math.atan2(.98*Math.cos(a),1.27*Math.sin(a));
      const length=Math.hypot(.98*Math.cos(a),1.27*Math.sin(a))*.33;
      cube(p,color,x,2.89+dy,dz,width+.006,.075,length).rotation.x=-angle;
    }
    cube(p,color,x,2.86,1.56,width+.005,.08,.68).rotation.x=.15;
    cube(p,color,x,2.73,1.885,width+.008,.21,.052);
    mesh(p,scallop,color,x,2.65,1.885,width,.063,.358).rotation.x=Math.PI/2;
    gem(p,i%2?bronze:gold,x,2.67,1.925,.045,.068,.018);
  }
  cube(p,bronze,0,2.834,1.903,4.86,.057,.062);
  cube(p,oak,0,2.85,-1.27,4.84,.15,.11);
  for(const side of sides) {
    const x=side*2.29;
    // Oak end caps, fitted to the bows and inset with brass medallions.
    for(let i=-5;i<=5;i++){
      const z=i*.213,h=.98*Math.sqrt(1-(z/1.24)**2);
      cube(p,i%2?oak:walnut,x,2.84+h*.5,z,.088,h,.215);
    }
    for(let i=0;i<14;i++){
      const a=i*Math.PI/14,b=(i+1)*Math.PI/14;
      beam(p,bronze,[x+side*.13,2.91+Math.sin(a),1.26*Math.cos(a)],
        [x+side*.13,2.91+Math.sin(b),1.26*Math.cos(b)],.054);
    }
    rod(p,gold,x+side*.071,3.27,0,.348,.086).rotation.z=Math.PI/2;
    rod(p,paint,x+side*.114,3.27,0,.29,.064).rotation.z=Math.PI/2;
    gem(p,gold,x+side*.154,3.27,0,.03,.249,.126);
  }
}

function wagon(p,light,palette) {
  const {paint,trim,linen}=palette;
  for (const side of sides) {
    const x=side*1.51;
    rod(p,iron,x,.67,0,.085,2.64).rotation.x=Math.PI/2;
    for(const s of sides)wheel(p,x,s*1.17,s,paint);
    cube(p,dark,0,.86,side*.76,4.63,.23,.17);
  }
  cube(p,oak,0,1.02,0,4.66,.16,2.12);
  for(let i=0;i<8;i++)cube(p,i%2?walnut:oak,0,1.2+i*.223,-1.05,4.4,.209,.12);
  for(const side of sides){
    const x=2.22*side;
    for(let i=0;i<5;i++){
      const y=1.24+i*.308;
      cube(p,i%2?paint:walnut,x,y,-.03,.145,.308,2.09);
      for(const s of sides)gem(p,gold,x+side*.075,y,.89*s,.027,.044,.044);
    }
    for(const s of sides) {
      cube(p,dark,x,1.98,1.04*s,.2,2.02,.21);
      for (const y of [1.13,1.35,2.54,2.82]) cube(p,bronze,x,y,1.04*s,.214,.086,.226);
    }
    beam(p,dark,[x,2.08,1.1],[x,2.79,1.83],.078);
    cube(p,walnut,x,2.78,1.39,.105,.133,1.21);
    rod(p,iron,x,2.574,1.79,.019,.375);
    lantern(p,light,x,2.118,1.79,1.02);
    // Stock cabinets frame the open ledger and coins.
    for(const z of [-.44,.52]){
      cube(p,oak,x*.826,1.94,z,.64,1.74,.819);
      cube(p,paint,x*.826,1.9,z+.417,.53,1.46,.026);
    }
    for(let i=0;i<3;i++) {
      cube(p,bronze,x*.826,1.48+.54*i,.944,.438,.03,.03);
      gem(p,gold,x*.826,1.77+.54*i,.958,.109,.154,.03);
    }
  }
  cube(p,paint,0,1.16,1.11,4.38,.54,.13);
  cube(p,walnut,0,1.413,1.35,4.61,.105,.75);
  cube(p,gold,0,1.397,1.736,4.59,.039,.041);
  cube(p,trim,0,.814,1.214,1.27,.965,.039);
  for(const s of sides){
    cube(p,bronze,s*.546,.82,1.242,.06,.91,.02);
    beam(p,oak,[s*.72,.8,1.137],[s*.72,1.388,1.65],.052);
  }
  cube(p,gold,0,.877,1.256,.42,.42,.021).rotation.z=Math.PI/4;
  cube(p,paint,0,.877,1.272,.285,.285,.025).rotation.z=Math.PI/4;
  gem(p,gold,0,.877,1.297,.057,.258,.021);
  // Cashbook and quill sit beneath the sign.
  for (const s of sides) {
    cube(p,dark,s*.205,1.489,1.416,.404,.031,.524).rotation.z=s*.14;
    cube(p,linen,s*.205,1.539,1.416,.395,.085,.509).rotation.z=s*.14;
    for(let i=0;i<6;i++)cube(p,walnut,s*.209,1.585,1.241+i*.056,.265,.01,.008).rotation.z=s*.14;
  }
  rod(p,iron,.6,1.554,1.5,.089,.181);
  spike(p,linen,[.6,1.6,1.5],[.806,1.984,1.42],.055);
  for(const y of [1.45,2.05,2.65])cube(p,oak,0,y,-.71,3.67,.112,.63);
  coveredRoof(p,palette);
}

const dyes=[0xac3430,0xedac43,0x346296,0x558364,0x815b92];
function bottle(p,x,y,z,hue){
  fruit(p,hue,x,y+.113,z,.1,.13,.1);
  rod(p,hue,x,y+.232,z,.045,.125);
  rod(p,bronze,x,y+.295,z,.053,.041);
  rod(p,oak,x,y+.326,z,.042,.026);
}
function stock(p,town){
  for(let j=0;j<2;j++)for(let i=0;i<8;i++){
    const x=(i-3.5)*.373,y=1.51+j*.6,hue=dyes[(i+j*2)%5];
    if (town==='ironhold'){
      for(let k=0;k<3;k++)cube(p,(i+j)%2?0xa1a8ad:bronze,x,y+.066+.125*k,-.584,.298,.116,.302);
    }else if(town==='frostwatch'){
      disk(p,hue,x,y+.189,-.64,.157,.465);
      disk(p,0xe7d8c9,x,y+.189,-.407,.097,.023);
      disk(p,walnut,x,y+.189,-.393,.032,.024);
    }else if(town==='mossbrook'){
      rod(p,i%2?0xc29961:0xb26c36,x,y+.158,-.63,.138,.285);
      rod(p,0xedde9e,x,y+.3,-.63,.157,.042);
      fruit(p,0xfcbd50,x,y+.325,-.63,.124,.067,.124);
    }else bottle(p,x,y,-.61,hue);
  }
  for(let i=0;i<3;i++){
    const x=.989+.223*i;
    bottle(p,x,1.47,1.36,dyes[(i+2)%5]);
    for(let j=0;j<3+i;j++)rod(p,gold,-x,1.492+j*.04,1.424,.092,.036);
  }
}

// East of each square the porters load wares under a pitched striped fly.
function pavilion(p,light,{paint,trim,linen},town,x){
  const color=town==='mossbrook'?paint:trim;
  for(const side of sides){
    for(const s of sides){
      cube(p,walnut,x+side*1.596,1.38,s*.924,.123,2.886,.123);
      cube(p,bronze,x+side*1.596,2.64,s*.924,.164,.21,.154);
      beam(p,oak,[x+side*1.596,2.01,s*.924],[x+side*1.013,2.73,s*.924],.056);
    }
    cube(p,walnut,x,2.783,side*.927,3.58,.131,.15);
    rod(p,oak,x+1.596*side,3.36,0,.061,1.84);
    gem(p,gold,x+1.596*side,4.29,0,.103,.173,.103);
    rod(p,bronze,x+side*1.57,2.665,1.317,.015,.312);
    lantern(p,light,x+side*1.57,2.16,1.317);
  }
  for(let i=0;i<9;i++){
    const dx=(i-4)*.437,m=i%2?linen:color;
    for(const s of sides)cube(p,m,x+dx,3.27,.69*s,.444,.076,1.632).rotation.x=.537*s;
    mesh(p,scallop,m,x+dx,2.854,1.366,.437,.11,.499).rotation.x=Math.PI/2;
    cube(p,oak,x+dx*.8,.56,.168,.331,1.054,1.696);
  }
  cube(p,dark,x,1.078,.15,3.46,.13,1.845);
  for(const side of sides){
    for(const dy of [.22,.832])cube(p,oak,x,dy,side*1.013,3.36,.114,.064);
    for(const dx of [-1.47,-.57,.57,1.47]){
      cube(p,walnut,x+dx,.521,side*1.022,.124,1.014,.092);
      for(const dy of [.22,.832])gem(p,bronze,x+dx,dy,side*1.086,.043,.043,.018);
    }
    beam(p,oak,[x+side*.61,.25,1.037],[x+side*1.413,.794,1.037],.041);
  }
  cube(p,paint,x,.585,1.045,.889,.92,.058);
  cube(p,gold,x,.556,1.088,.467,.467,.038).rotation.z=Math.PI/4;
  cube(p,trim,x,.556,1.121,.351,.351,.035).rotation.z=Math.PI/4;
  gem(p,gold,x,.559,1.145,.049,.238,.031);

  for(const dx of [-.9,0,.9]) {
    const cx=x+dx;
    for (const s of sides) {
      cube(p,oak,cx,1.251,.34+s*.59,.82,.232,.05);
      cube(p,oak,cx+s*.39,1.251,.34,.057,.231,1.2);
    }
    for(let i=0;i<4;i++)for(let j=0;j<3;j++) {
      const a=cx+(j-1)*.239,b=.341+(i-1.5)*.267,hue=dx<0?0xc94127:dx>0?0x7d9e3b:0xf8b846;
      if (town==='ironhold'){
        cube(p,dx<0?0x9e7762:dx>0?iron:0xacb9be,a,1.297,b,.214,.316,.215);
        cube(p,bronze,a,1.451,b,.131,.02,.132);
      } else if(town==='frostwatch'){
        rod(p,dyes[(i+j)%5],a,1.356,b,.111,.41);
        rod(p,linen,a,1.548,b,.058,.034);
      } else {
        fruit(p,hue,a,1.345+.056*Math.sin(i+j),b,.124,.138,.126);
        gem(p,0x638336,a+.024,1.485+.056*Math.sin(i+j),b,.073,.026,.032).rotation.z=.39;
      }
    }
  }
}

// The guild's fringe stays pinned at the cord. The same vertex offset is
// applied to each pennant's gold piping so wind never tears a seam.
function flags(p,paint,trim,linen,wind,dz){
  const cloth=[trim,paint,0xe4a03d,linen];
  const positions=[],colors=[],loose=[],indices=[];
  const vertex=(point,c,s)=>{
    positions.push(...point);
    colors.push(...new T.Color(c).toArray());
    loose.push(s);
    return loose.length-1;
  };
  function cord(a,b,drop,count,width){
    const at=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-4*t*(1-t)*drop,a[2]+(b[2]-a[2])*t];
    for(let i=0;i<count;i++){
      const m=(i+.5)/count;
      const start=at(i/count),end=at((i+1)/count);
      beam(p,walnut,start,end,.023);
      const mid=at(m),h=width*(i%2?.95:1.18);
      const c=cloth[i%cloth.length];
      const point=(dx,t)=>{
        const v=at(m+(dx-.5)*(1-t)*.8/count);
        v[1]-=h*t;
        v[2]+=.12*t;
        return v;
      };
      const row=(t,tint)=>[vertex(point(0,t),tint,t),vertex(point(1,t),tint,t)];
      const quad=([a,b],[c,d])=>indices.push(a,b,c,c,b,d);
      quad(row(0,c),row(.68,c));
      quad(row(.68,gold),row(.747,gold));
      indices.push(...row(.747,c),vertex([mid[0],mid[1]-h,mid[2]+.12],c,1));
    }
  }

  // Extend the existing standards, putting the highest span above the
  // castle silhouette seen from the south road.
  for (const s of sides) {
    const x=11.5+s*6.35,z=15.6-dz;
    rod(p,walnut,x,7.98,z,.064,1.99);
    rod(p,bronze,x,8.81,z,.127,.217);
    gem(p,gold,x,9.144,z,.13,.24,.13);
    const endX=s<0?-1.99:11.5+9.6+1.596;
    const endY=s<0?4.91:4.24,endZ=s<0?0:13.2-dz;
    cord([x,8.85,z],[endX,endY,endZ],.96,10,.55);
    cord([x,6.39,z],[11.5+11*s,5.93,-11-dz],1.02,28,.64);
  }
  cord([5.15,8.85,15.6-dz],[17.85,8.85,15.6-dz],.86,17,.618);

  const geo=new T.BufferGeometry();
  geo.setIndex(indices);
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.setAttribute('loose',new T.Float32BufferAttribute(loose,1));
  geo.computeVertexNormals();
  const fabric=new T.MeshStandardMaterial({vertexColors:true,roughness:1,side:T.DoubleSide});
  fabric.onBeforeCompile=shader=>{
    shader.uniforms.marketWind=wind;
    shader.vertexShader=shader.vertexShader
      .replace('#include <common>','#include <common>\nuniform float marketWind;attribute float loose;')
      .replace('#include <begin_vertex>',`#include <begin_vertex>
        float phase=marketWind*2.37-position.x*1.1+position.z*.666;
        transformed.z+=loose*(.12*sin(phase)+.035*cos(2.13*phase));
        transformed.x+=loose*.084*sin(.87*phase);
        transformed.y+=loose*.047*cos(phase);`);
  };
  const pennants=new T.Mesh(geo,fabric);
  pennants.name='Guild pennants';
  p.add(pennants);
}

function boardArt(label){
  if(typeof document==='undefined')return null;
  const canvas=document.createElement('canvas');
  canvas.width=1024;canvas.height=216;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#152f31';
  ctx.fillRect(0,0,1024,216);
  ctx.strokeStyle='#e2ac59';
  ctx.lineWidth=7;
  ctx.strokeRect(8,8,1008,200);
  ctx.lineWidth=2;
  ctx.strokeRect(21,21,982,174);
  ctx.textAlign='center';
  ctx.fillStyle='#ffe7a9';
  ctx.font='bold 98px Georgia, serif';
  ctx.fillText(label,512,142,910);
  const texture=new T.CanvasTexture(canvas);
  texture.colorSpace=T.SRGBColorSpace;
  texture.anisotropy=4;
  return new T.MeshBasicMaterial({map:texture});
}

function sign(p,board,light){
  cube(p,walnut,0,3.362,1.871,3.46,.822,.152);
  for (const side of sides){
    cube(p,gold,0,3.362+side*.434,1.87,3.63,.066,.18);
    cube(p,walnut,side*1.409,3.342,1.327,.079,.114,1.22);
    rod(p,bronze,1.406*side,2.973,1.869,.067,.305);
    gem(p,gold,side*1.876,3.362,1.87,.177,.356,.097);
    gem(p,light,side*1.876,3.362,1.969,.097,.187,.034);
  }
  if(board){
    const m=new T.Mesh(new T.PlaneGeometry(3.33,.728),board);
    m.position.set(0,3.362,1.951);
    p.add(m);
  }
  // A tall brass weathervane anchors the street bunting to the rear bow.
  rod(p,walnut,-1.99,4.34,0,.067,1.135);
  gem(p,gold,-1.99,4.98,0,.151,.244,.151);
  cube(p,bronze,-1.99,4.617,0,.944,.065,.085);
}

function rigTeam(root,p,palette,x,y,z){
  const horses=[];
  const pole=4.69;
  beam(p,walnut,[2.22,.94,0],[5.56,1.13,0],.056);
  for(const side of sides){
    const off=side*.657;
    const ground=heightAt(x+pole,z+off)-y;
    const horse=horseModel(palette.coats[horses.length]);
    plantHooves(horse);
    horse.position.set(pole,ground,off);
    horse.rotation.y=-Math.PI/2;
    horses.push(horse);
    root.add(horse);
    // Short shafts hold the singletrees. The traces pass below each
    // horse's saddlebags, then rise to the brass breastcollar buckles.
    beam(p,walnut,[2.08,.937,off],[pole-1.615,.96,off],.053);
    for(const edge of sides){
      const endZ=off+edge*.384;
      const elbow=[pole+.11,.949+ground,off+edge*.46];
      const buckle=[pole+.56,1.245+ground,endZ];
      beam(p,dark,[pole-1.615,.96,off+edge*.417],elbow,.029);
      beam(p,dark,elbow,buckle,.032);
      disk(p,bronze,...buckle,.069,.093);
      disk(p,gold,pole+.56,1.245+ground,endZ+edge*.048,.041,.01);
    }
    beam(p,bronze,[pole-1.615,.96,off-.45],[pole-1.615,.96,off+.45],.047);
  }
  return horses;
}

// Each promotion adds a permanent layer to the wagon. The footprint never
// changes, so a promotion cannot trap anyone standing at the counter.
function upgrades(root,{paint,linen,trim}){
  const tiers=[];
  for(let i=1;i<=3;i++){
    const p=new T.Group();
    p.name='Guild rank '+i;
    p.visible=false;
    for(const side of sides) {
      if(i===1){
        // An Outrider earns brass hub rings and gilded corner straps.
        for (const z of sides) {
          mesh(p,rim,gold,side*1.51,.67,z*1.304,.423,.423,.276);
          cube(p,bronze,side*2.22,1.92,z*1.158,.166,1.28,.06);
          for(let j=0;j<5;j++)gem(p,gold,side*2.22,1.36+j*.266,z*1.194,.043,.068,.023);
        }
      }
      if (i===2){
        rod(p,bronze,side*1.564,4.517,.816,.05,2.43);
        cube(p,paint,side*1.069,5.174,.816,.943,.626,.071);
        cube(p,linen,side*1.069,5.174,.863,.25,.25,.034).rotation.z=Math.PI/4;
        gem(p,gold,side*1.564,5.715,.816,.093,.161,.093);
      }
      if (i===3) {
        const x=side*.313;
        spike(p,gold,[x,3.831,1.851],[side*.45,4.197,1.851],.157);
        gem(p,0x48cbba,side*.45,4.207,1.85,.074,.09,.062);
      }
    }
    if(i===3){
      cube(p,gold,0,3.835,1.864,1.049,.127,.16);
      gem(p,gold,0,4.043,1.85,.326,.419,.097);
      gem(p,trim,0,4.061,1.951,.149,.21,.039);
    }
    root.add(batchRig(p));
    tiers.push(p);
  }
  return tiers;
}

// The draft teams stay hitched, so bake the sixteen articulated leg segments
// into one grounded mesh per horse. Their heads, manes and tails remain live.
function plantHooves(horse){
  const vertices=[],normals=[],colors=[],indices=[];
  const normalMatrix=new T.Matrix3(),v=new T.Vector3();
  horse.updateMatrixWorld(true);
  for(const {leg} of horse.userData.legs){
    leg.traverse(part=>{
      if(!part.isMesh)return;
      const {attributes,index}=part.geometry;
      const first=vertices.length/3;
      normalMatrix.getNormalMatrix(part.matrixWorld);
      const {r,g,b}=part.material.color;
      for(let j=0;j<attributes.position.count;j++){
        v.fromBufferAttribute(attributes.position,j).applyMatrix4(part.matrixWorld);
        vertices.push(v.x,v.y,v.z);
        v.fromBufferAttribute(attributes.normal,j).applyNormalMatrix(normalMatrix);
        normals.push(v.x,v.y,v.z);
        if(attributes.color)v.fromBufferAttribute(attributes.color,j);
        else v.set(r,g,b);
        colors.push(v.x,v.y,v.z);
      }
      for(let j=0;j<(index?.count??attributes.position.count);j++)indices.push(first+(index?index.getX(j):j));
    });
    leg.removeFromParent();
  }
  horse.userData.legs=[];
  const geo=new T.BufferGeometry();
  geo.setIndex(indices);
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  mesh(horse,geo,new T.MeshStandardMaterial({roughness:.82,vertexColors:true}));
}

function rug(p,{paint,trim,linen}){
  cube(p,trim,0,.039,2.597,2.483,.057,1.924);
  cube(p,paint,0,.072,2.597,2.23,.024,1.663);
  for(const side of sides){
    cube(p,gold,0,.089,2.597+side*.734,2.098,.017,.047);
    cube(p,gold,side*1.036,.089,2.597,.042,.017,1.5);
  }
  for(let i=-2;i<=2;i++)cube(p,i%2?trim:linen,i*.362,.092,2.597,.231,.019,.231).rotation.y=Math.PI/4;
  for(let i=-11;i<=11;i++)cube(p,linen,i*.1,.045,3.611,.048,.041,.203);
}

function tradingPost(stall,{paint},board){
  const p=new T.Group();
  p.name='Trading post';
  for(const side of sides) {
    rod(p,bronze,side*1.059,2.577,1.392,.023,.516);
    cube(p,paint,side*1.344,2.042,1.398,.343,1.041,.041);
    gem(p,gold,side*1.344,1.806,1.429,.144,.168,.035);
    cube(p,gold,0,2.334+side*.306,1.397,2.53,.046,.154);
  }
  cube(p,dark,0,2.334,1.397,2.45,.584,.094);
  if(board){
    const sign=new T.Mesh(new T.PlaneGeometry(2.361,.534),board);
    sign.position.set(0,2.334,1.453);
    p.add(sign);
  }
  stall.add(batchRig(p));
  return p;
}

// Short contact shadows keep hooves and cartwheels grounded with shadow
// maps disabled. A single mesh samples the local slope beneath each team.
function shadows(root,x,y,z,stallZ){
  const geo=new T.BufferGeometry(),positions=[],colors=[],indices=[];
  function patch(a,b,w,d,opacity){
    const first=positions.length/3;
    for(let j=0;j<=12;j++)for(let i=0;i<=12;i++){
      const u=i/6-1,v=j/6-1,dx=a+u*w,dz=b+v*d;
      positions.push(dx,heightAt(x+dx,z+dz)-y+.018,dz);
      colors.push(.016,.011,.007,opacity*Math.max(0,1-u*u-v*v));
      if(i&&j){
        const n=first+13*j+i;
        indices.push(n,n-1,n-13,n-1,n-14,n-13);
      }
    }
  }
  patch(0,0,3.394,2.299,.68);
  patch(21.1,stallZ,2.48,1.64,.57);
  for(const side of sides){
    patch(4.69,side*.657,1.621,.682,.54);
    for(const end of sides){
      patch(1.51*end,side*1.17,.74,.261,.62);
      patch(4.69+.54*end,side*.657,.42,.533,.41);
    }
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,4));
  geo.setIndex(indices);
  const material=new T.MeshBasicMaterial({transparent:true,vertexColors:true,depthWrite:false,side:T.DoubleSide});
  root.add(new T.Mesh(geo,material));
}

export function createCaravans(scene,world) {
  const board=boardArt('CARAVAN GUILD'),postBoard=boardArt('TRADING POST'),wind={value:0};
  const light=new T.MeshStandardMaterial({color:0xffb655,emissive:0xffb655});
  const added=[];
  const markets=CARAVAN_STOPS.map(({town,x,z:stopZ})=>{
    const area=TOWNS.find(t=>t.id===town);
    const z=stopZ-2.35,y=heightAt(x,z);
    const root=new T.Group(),p=new T.Group();
    root.name='Caravan · '+town;
    root.position.set(x,y,z);
    const colors=palette[town];
    wagon(p,light,colors);
    stock(p,town);
    rug(p,colors);
    sign(p,board,light);
    const stall=new T.Group();
    stall.position.set(21.1,heightAt(x+21.1,area.z+13.2)-y,area.z+13.2-z);
    pavilion(stall,light,colors,town,0);
    p.add(stall);
    flags(p,colors.paint,colors.trim,colors.linen,wind,z-area.z);
    const hitch=new T.Group();
    hitch.name='Hitch';
    p.add(hitch);
    const horses=rigTeam(root,hitch,colors,x,y,z);
    batchRig(p);
    // batchRig bakes the warm lantern tint. Restore the live light material
    // on those two batches so dusk affects every lamp without extra draws.
    p.traverse(o=>{
      if(o.material?.emissive?.getHex()===0xffb655) o.material=light;
    });
    root.add(p);
    const post=tradingPost(stall,colors,postBoard);
    shadows(root,x,y,z,stall.position.z);
    const tiers=upgrades(root,colors);
    scene.add(root);
    function block(px,pz,w,d){
      added.push({x1:px-w/2,x2:px+w/2,z1:pz-d/2,z2:pz+d/2});
    }
    block(x,z+.189,4.69,2.992);
    block(x+4.22,z,3.814,2.246);
    block(x+21.1,area.z+13.24,3.488,2.116);
    return {root,tiers,horses,hitch,post,town,x,z};
  });
  world.colliders.push(...added);

  // The wildlife spawns first. If a chicken starts under a wheel it would
  // otherwise be stuck inside the collider for the rest of the session.
  for(const a of world.animals??[]){
    const p=a.group.position;
    if(!blocksAt(p.x,p.z,added,.24))continue;
    for(let r=.5;r<=4;r+=.5){
      const x=p.x;
      const z=[p.z+r,p.z-r].find(v=>!blocksAt(x,v,world.colliders,.24));
      if(z===undefined)continue;
      p.set(x,heightAt(x,z),z);
      a.z=a.homeZ=z;
      break;
    }
  }
  function update(dt,time,player,daylight,guild) {
    wind.value=time;
    light.emissiveIntensity=.68+(1-daylight)*2.35+.075*Math.sin(5.82*time);
    for(const {root,tiers,horses,hitch,post,town,x,z} of markets){
      const distance=Math.hypot(player.x-x,player.z-z);
      root.visible=distance<112;
      post.visible=guild?.posts?.includes(town)??false;
      tiers.forEach((tier,i)=>tier.visible=(guild?.rank??0)>i);
      if(!root.visible)continue;
      hitch.visible=distance<69;
      horses.forEach((horse,i)=>{
        horse.visible=hitch.visible;
        if(horse.visible)animateHorse(horse,time+1.79*i);
      });
    }
  }
  update(0,0,{x:0,z:28},1);
  return {stops:CARAVAN_STOPS,update};
}
