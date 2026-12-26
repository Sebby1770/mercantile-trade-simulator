import * as T from '../vendor/three.module.js';
import {beam,rod,gem,orb,hoop,joint,sides,batchRig} from './sculpt.js';
import {teak,cedar,brass,rope,deck} from './sailboat-hull.js';

const palettes=[
  [0xffe2aa,0x08606c,0xc7532f,0xe6a13d],
  [0x058279,0xffe7ac,0x143b55,0xffbb46],
  [0x183f71,0x81f6cb,0x0c8394,0xffc24b]
];

// Paint the bolt seams, rope border and mariner's rose directly into the
// sail's triangular UV domain. The same embroidery follows every cloth fold.
function embroidery(tier){
  const size=512, pixels=new Uint8Array(size*size*4);
  const [linen,ink,edge,leaf]=palettes[tier];
  for(let i=0;i<size;i++)for(let j=Math.max(0,i-12);j<size;j++){
    const u=j/size,v=i/size,d=Math.min(v,1-u,(u-v)*.7071);
    let dye=linen;
    if(d<.058)dye=ink;
    if(d<.049)dye=edge;
    if(d<.043)dye=leaf;
    if(d<.035)dye=edge;
    if(d<.011)dye=leaf;
    if(d>.012&&d<.034){
      const along=v<.035?u:(1-u)<.035?v:(v+u)*.7071;
      if(Math.abs((along*24)%1-.5)+Math.abs(d-.023)*37<.37)dye=leaf;
    }
    const x=u-.71,y=v-.288,r=Math.sqrt(x*x+y*y),angle=Math.atan2(y,x);
    const ray=Math.abs(Math.cos(4*angle));
    if(r<.226&&r>.221)dye=ink;
    if(r<.207&&r>.186)dye=leaf;
    if(r<.197&&r>.186)dye=ink;
    if(r<.179&&r>.155&&Math.cos(angle*24)>.913)dye=ink;
    if(r<.218&&r>.181&&Math.cos(angle*16)>.93)dye=edge;
    if(r<.083+(.111+.046*Math.cos(angle*4))*ray**7)dye=Math.sin(angle*8)<0?leaf:ink;
    if(r<.084)dye=ink;
    if(r<.063)dye=linen;
    if(tier===2){
      if(r<.052)dye=leaf;
      if(r<.042)dye=0xb8ece9;
      if((x+.006)**2+(y-.008)**2<.00091)dye=0xfffbea;
    }else if(Math.abs(x)+.692*Math.abs(y)<.047)dye=leaf;
    // The long corners carry clustered compass stars.
    const t=Math.max(.71-u,v-.288),s=u<.52?v:1-u;
    if(t>.245&&s<.26&&d>.059){
      const sy=.157-(t-.245)*.345;
      const dx=Math.abs(((t-.206)*11.5)%1-.5),dy=Math.abs(s-sy)*9;
      if(dx+dy+dx*dy*10<.51)dye=ink;
    }
    const fold=(u*11)%1,thread=1-.054*Math.sin(u*69.115)-.024*((i^j)%3)+(fold<.021?-.132:fold<.046?.065:0);
    const n=(i*size+j)*4;
    pixels[n]=Math.min(255,(dye>>16)*thread);
    pixels[n+1]=Math.min(255,((dye>>8)&255)*thread);
    pixels[n+2]=Math.min(255,(dye&255)*thread);
    pixels[n+3]=255;
  }
  const map=new T.DataTexture(pixels,size,size);
  map.colorSpace=T.SRGBColorSpace;map.generateMipmaps=true;
  map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;
  map.anisotropy=4;map.needsUpdate=true;
  return map;
}

function cloth(g,name,tack,peak,clew,map,light){
  const n=light?13:24,positions=[],tri=[],uv=[],bias=[];
  const a=new T.Vector3(...tack),b=new T.Vector3(...peak),c=new T.Vector3(...clew);
  const wind=c.clone().sub(a).cross(b.clone().sub(a)).normalize();
  if(wind.z>0)wind.negate();
  for(let i=0;i<=n;i++)for(let j=i;j<=n;j++){
    const u=j/n,v=i/n,w=u-v,l=positions.length/3;
    uv.push(u,v);
    for(let k=0;k<3;k++)positions.push((1-u)*tack[k]+v*peak[k]+w*clew[k]);
    // Three fixed corners, fixed luff. The foot and leech are free to breathe.
    bias.push(w*(1-w)*(1+3.7*v*(1-u)),w*(1-w)*.24,u*6+v*3);
    if(j<n){
      const upper=l+n+1-i;
      tri.push(l,l+1,upper);
      if(j>i)tri.push(l,upper,upper-1);
    }
  }
  const geo=new T.BufferGeometry();
  const pos=new T.Float32BufferAttribute(positions,3).setUsage(T.DynamicDrawUsage);
  geo.setAttribute('position',pos);geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(tri);
  const material=new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:.87,emissiveMap:map,emissive:0xffffff,emissiveIntensity:.135});
  material.shadowSide=T.DoubleSide;
  const sheet=new T.Mesh(geo,material);
  sheet.name=name;sheet.castShadow=sheet.receiveShadow=true;g.add(sheet);
  function set(time,drive,motion){
    const pressure=(light?.76:1.56)*(.52+drive*.48);
    for(let i=0;i<positions.length;i+=3){
      const pulse=Math.sin(bias[i+2]-time*2.71);
      const billow=pressure*(bias[i]+motion*bias[i+1]*pulse);
      pos.array[i]=positions[i]+billow*wind.x;
      pos.array[i+1]=positions[i+1]+billow*wind.y-(1-drive)*bias[i+1];
      pos.array[i+2]=positions[i+2]+billow*wind.z;
    }
    pos.needsUpdate=true;
    geo.computeVertexNormals();
  }
  set(0,0,0);
  geo.computeBoundingSphere();geo.boundingSphere.radius+=.6;
  return {set,dispose(){material.dispose();}};
}

function streamer(g,top,tier){
  const n=15,pos=[],tri=[],tint=[];
  for(let i=0;i<=n;i++){
    const cut=Math.max(0,i/n-.72);
    for(let j=0;j<5;j++){
      const k=pos.length/3;
      const x=i/n-(j===2?cut*.85:0);
      pos.push(top[0]-.049-.642*x,top[1]+.081-j*.068-.17*x,top[2]+1.137*x);
      const dye=new T.Color(j===0||j===4||i===n?0xffcf64:tier===1?0xde7625:0xd32e40);
      tint.push(dye.r,dye.g,dye.b);
      if(i&&j)tri.push(k-6,k-1,k,k-6,k,k-5);
    }
  }
  const geo=new T.BufferGeometry(),material=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.8});
  const attr=new T.Float32BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage);
  geo.setIndex(tri);geo.setAttribute('position',attr);geo.setAttribute('color',new T.Float32BufferAttribute(tint,3));
  const flag=new T.Mesh(geo,material);flag.name='swallowtail';g.add(flag);
  return {
    set(time,drive,motion){
      for(let i=0;i<=n;i++){
        const t=i/n,wave=Math.sin(t*9-time*5.45)*motion;
        for(let j=0;j<5;j++){
          const k=(i*5+j)*3;
          attr.array[k]=pos[k]+wave*t*.211;
          attr.array[k+1]=pos[k+1]+t*(wave*.036-(1-drive)*.316);
        }
      }
      attr.needsUpdate=true;geo.computeVertexNormals();
    },
    dispose(){material.dispose();}
  };
}

export function lateen(frame,tier){
  const rig=joint(frame,'lateen-rig');
  // Align the yard with its halyard, leaving the horizon clear to starboard.
  const tack=[.122,1.286,-2.386];
  const peak=[-1.763-.098*tier,5.39,.477+.085*tier],clew=[-2.172-.173*tier,1.742,1.219+.139*tier];
  const along=t=>tack.map((x,i)=>x+(peak[i]-x)*t);
  const [x,y,z]=along(.481);
  const base=[x,deck,z],top=[x,4.62,z];
  beam(rig,cedar,base,top,.092);
  beam(rig,teak,along(-.055),along(1.044),.059);
  for(const t of [-.032,.035,.449,.492,.969,1.019]){
    beam(rig,t<0||t>1?brass:rope,along(t),along(t+.016),.069);
  }
  for(const h of [.56,.742,2.956,3.168,3.408,4.361,4.578])rod(rig,h<1||h>4?brass:rope,x,h,z,.109,.081);
  for(const s of sides){
    const lower=[s*.863,.754,-1.558];
    beam(rig,teak,top,lower,.014);
    orb(rig,cedar,...lower,.072);
  }
  const pulley=[x,4.445,z+.083];
  beam(rig,rope,pulley,along(.626),.016);
  beam(rig,rope,pulley,[x+.126,.745,z+.116],.016);
  hoop(rig,brass,...pulley,.086,.022).rotation.y=.56;
  beam(rig,teak,along(-.026),[0,1.137,-2.88],.017);
  beam(rig,teak,clew,[-1.061,.706,.985],.018);
  beam(rig,rope,clew,[-.835,.88,1.496],.014);
  for(const p of [tack,peak,clew])orb(rig,brass,...p,.074);
  gem(rig,brass,x,4.711,z,.089,.208,.089);
  if(tier){
    const a=[x,4.62,z],b=[-.863,.754,-1.558],c=[-1.084,.706,.255];
    beam(rig,teak,a,c,.014);
    for(let k=1;k<=8;k++){
      const t=.219+k*.083;
      beam(rig,rope,a.map((n,i)=>n+(b[i]-n)*t),a.map((n,i)=>n+(c[i]-n)*t),.011);
    }
    beam(rig,brass,[x,4.031,z],[x-1.063,4.031,z],.028);
    for(let k=1;k<=3;k++)gem(rig,brass,x-k*.319,3.962,z,.058,.13,.041);
  }
  // A light-weather headsail is set low and forward of the main yard.
  const jib=[[.016,1.187,-2.917],[.784,3.162,-1.782],[1.493,1.407,-.287]];
  if(tier===2){
    beam(rig,teak,[.677,.739,-1.731],jib[1],.043);
    beam(rig,rope,jib[1],jib[0],.019);
    beam(rig,rope,jib[1],top,.014);
    beam(rig,teak,jib[2],[1.01,.669,.164],.016);
    gem(rig,brass,...jib[1],.075,.152,.075);
  }
  batchRig(rig);
  const map=embroidery(tier);
  const sails=[cloth(rig,'jade-lateen',tack,peak,clew,map,false),streamer(rig,along(1.037),tier)];
  if(tier===2)sails.push(cloth(rig,'jib',...jib,map,true));
  return {
    set(t,drive,motion){for(const sail of sails)sail.set(t,drive,motion);},
    dispose(){for(const sail of sails)sail.dispose();map.dispose();}
  };
}
