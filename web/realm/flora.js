import * as T from '../vendor/three.module.js';
import * as M from './materials.js';
// Procedural vegetation: trees, boulders and the camera-following grass field. Deterministic, no canvas (Node-safe).
const rng=s=>{s=s>>>0||1;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};
const hash=(x,y,z,s)=>{let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(z|0,1440662683)+Math.imul(s|0,1274126177)|0;h=Math.imul(h^h>>>13,1103515245);h^=h>>>16;return(h>>>0)/4294967296;};
const fade=t=>t*t*(3-2*t),clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,sstep=(a,b,v)=>fade(clamp((v-a)/(b-a)));
const wrap=(v,p)=>(v%p+p)%p;
// Tileable 2D value noise (periods px,py in lattice cells) and fbm.
function noise2(x,y,px,py,s){const xi=Math.floor(x),yi=Math.floor(y),fx=fade(x-xi),fy=fade(y-yi),x0=wrap(xi,px),x1=wrap(xi+1,px),y0=wrap(yi,py),y1=wrap(yi+1,py);const a=hash(x0,y0,0,s),b=hash(x1,y0,0,s),c=hash(x0,y1,0,s),d=hash(x1,y1,0,s);return a+(b-a)*fx+(c-a)*fy+(a-b-c+d)*fx*fy;}
function fbm2(x,y,px,py,s,o=4){let v=0,a=.5,t=0;for(let i=0;i<o;i++){v+=noise2(x,y,px,py,s+i*17)*a;t+=a;x*=2;y*=2;px*=2;py*=2;a*=.5;}return v/t;}
function noise3(x,y,z,s){const xi=Math.floor(x),yi=Math.floor(y),zi=Math.floor(z),fx=fade(x-xi),fy=fade(y-yi),fz=fade(z-zi),h=(i,j,k)=>hash(xi+i,yi+j,zi+k,s);return lerp(lerp(lerp(h(0,0,0),h(1,0,0),fx),lerp(h(0,1,0),h(1,1,0),fx),fy),lerp(lerp(h(0,0,1),h(1,0,1),fx),lerp(h(0,1,1),h(1,1,1),fx),fy),fz);}
function fbm3(x,y,z,s,o=4){let v=0,a=.5,t=0;for(let i=0;i<o;i++){v+=noise3(x,y,z,s+i*31)*a;t+=a;x*=2.03;y*=2.03;z*=2.03;a*=.5;}return v/t;}
const hsl=(h,s,l)=>{const c=new T.Color();c.setHSL(h,s,l,T.SRGBColorSpace);return c.getRGB({r:0,g:0,b:0},T.SRGBColorSpace);};

// ---------- texture painting (premultiplied float RGBA, y up) ----------
function canvasF(w,h){return{w,h,d:new Float32Array(w*h*4)};}
function over(c,x,y,r,g,b,a){if(a<=0||x<0||y<0||x>=c.w||y>=c.h)return;const i=(y*c.w+x)*4,d=c.d,k=1-a;d[i]=r*a+d[i]*k;d[i+1]=g*a+d[i+1]*k;d[i+2]=b*a+d[i+2]*k;d[i+3]=a+d[i+3]*k;}
// Pointed leaf blade from base (x,y) along angle; col {r,g,b} sRGB 0..1.
function leaf(c,x,y,ang,len,wid,col,rnd){const dx=Math.cos(ang),dy=Math.sin(ang),R=len+2,x0=Math.floor(x-R),x1=Math.ceil(x+R),y0=Math.floor(y-R),y1=Math.ceil(y+R);for(let py=y0;py<=y1;py++)for(let px=x0;px<=x1;px++){const qx=px+.5-x,qy=py+.5-y,u=(qx*dx+qy*dy)/len,v=(-qx*dy+qy*dx);if(u<0||u>1)continue;const hw=Math.pow(Math.sin(Math.PI*Math.pow(u,.8)),.8)*wid*.5,e=hw-Math.abs(v);if(e<=-.5)continue;let a=clamp(e+.5);a*=clamp(u*len*1.2)*clamp((1-u)*len*.8+.3);let k=.8+.32*u-.18*Math.abs(v)/(hw+.01);if(Math.abs(v)<.55&&u<.88)k*=.72;k*=.94+rnd()*.12;over(c,px,py,col.r*k,col.g*k,col.b*k,a);}}
// Anti-aliased capsule line (twigs, needles).
function line(c,ax,ay,bx,by,w,col,a0=1){const x0=Math.floor(Math.min(ax,bx)-w-1),x1=Math.ceil(Math.max(ax,bx)+w+1),y0=Math.floor(Math.min(ay,by)-w-1),y1=Math.ceil(Math.max(ay,by)+w+1),vx=bx-ax,vy=by-ay,L2=vx*vx+vy*vy||1;for(let py=y0;py<=y1;py++)for(let px=x0;px<=x1;px++){const qx=px+.5-ax,qy=py+.5-ay,t=clamp((qx*vx+qy*vy)/L2),ex=qx-vx*t,ey=qy-vy*t,e=w*.5-Math.hypot(ex,ey);if(e<=-.5)continue;const k=.85+.25*t;over(c,px,py,col.r*k,col.g*k,col.b*k,clamp(e+.5)*a0);}}
function disc(c,x,y,r,col,a0=1,soft=1.5){for(let py=Math.floor(y-r-1);py<=y+r+1;py++)for(let px=Math.floor(x-r-1);px<=x+r+1;px++){const e=r-Math.hypot(px+.5-x,py+.5-y);if(e>-.5){const sh=1-.18*clamp((y-py)/r);over(c,px,py,col.r*sh,col.g*sh,col.b*sh,clamp(e/soft+.5)*a0);}}}
// Un-premultiply to bytes; fill transparent texels with the mean colour so mips/bilinear edges don't halo.
function toBytes(c){const n=c.w*c.h,o=new Uint8Array(n*4),d=c.d;let mr=0,mg=0,mb=0,ma=0;for(let i=0;i<n*4;i+=4){mr+=d[i];mg+=d[i+1];mb+=d[i+2];ma+=d[i+3];}mr/=ma||1;mg/=ma||1;mb/=ma||1;for(let i=0;i<n*4;i+=4){const a=d[i+3];if(a>.004){o[i]=clamp(d[i]/a)*255+.5;o[i+1]=clamp(d[i+1]/a)*255+.5;o[i+2]=clamp(d[i+2]/a)*255+.5;}else{o[i]=mr*255*.8;o[i+1]=mg*255*.8;o[i+2]=mb*255*.8;}o[i+3]=clamp(a)*255+.5;}return o;}
// Mip chain that preserves alpha-test coverage so canopies don't thin out with distance.
function alphaMips(data,w,h,cut=.45){const C=cut*255,cov=(d,s=1)=>{let n=0;for(let i=3;i<d.length;i+=4)if(d[i]*s>C)n++;return n/(d.length/4);},c0=cov(data),mips=[{data,width:w,height:h}];let d=data;while(w>1||h>1){const nw=Math.max(1,w>>1),nh=Math.max(1,h>>1),o=new Uint8Array(nw*nh*4);for(let y=0;y<nh;y++)for(let x=0;x<nw;x++)for(let ch=0;ch<4;ch++){let s=0;for(let k=0;k<4;k++){const sx=Math.min(w-1,x*2+(k&1)),sy=Math.min(h-1,y*2+(k>>1));s+=d[(sy*w+sx)*4+ch];}o[(y*nw+x)*4+ch]=s/4+.5;}let lo=1,hi=4;for(let it=0;it<12;it++){const m=(lo+hi)/2;if(cov(o,m)<c0)lo=m;else hi=m;}for(let i=3;i<o.length;i+=4)o[i]=Math.min(255,o[i]*hi);mips.push({data:o,width:nw,height:nh});d=o;w=nw;h=nh;}return mips;}
function dataTexture(bytes,w,h,{srgb=true,mips=null,clampEdge=false}={}){const t=new T.DataTexture(bytes,w,h,T.RGBAFormat,T.UnsignedByteType);t.wrapS=t.wrapT=clampEdge?T.ClampToEdgeWrapping:T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;if(mips){t.mipmaps=mips;t.generateMipmaps=false;}else t.generateMipmaps=true;if(srgb)t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;return t;}

// ---------- leaf / needle / bark textures ----------
// Leaves atlas: u 0..LEAF_U is a rounded broadleaf cluster, u STRAND_U0..1 a hanging willow strand.
const LEAF_U=.735,STRAND_U0=.775;
function paintLeaves(){const c=canvasF(256,256),r=rng(7001),brown={r:.3,g:.22,b:.15};const cx=95,cy=134,rx=86,ry=116,p1=r()*6,p2=r()*6,edge=(x,y)=>{const a=Math.atan2((y-cy)/ry,(x-cx)/rx);return Math.hypot((x-cx)/rx,(y-cy)/ry)/(1+.13*Math.sin(3*a+p1)+.08*Math.sin(5*a+p2));};
 const twigs=[[cx,4,cx+4,cy+10]];line(c,cx,4,cx+4,cy+10,3,brown);for(let i=0;i<9;i++){const t=.35+i/9*.65,ox=cx+4*t,oy=4+(cy+6)*t,a=(i/9)*Math.PI*2+r()*.5,L=lerp(.55,.85,r()),ex=cx+Math.cos(a)*rx*L,ey=cy+Math.sin(a)*ry*L;twigs.push([ox,oy,ex,ey]);line(c,ox,oy,ex,ey,1.6,brown);}
 for(let n=0,k=0;n<240&&k<2000;k++){const [ax,ay,bx,by]=twigs[1+Math.floor(r()*(twigs.length-1))],t=.15+r()*.85,x=lerp(ax,bx,t),y=lerp(ay,by,t),ta=Math.atan2(by-ay,bx-ax),ang=ta+(r()<.5?-1:1)*(.35+r()*.8),len=15+r()*9,tx=x+Math.cos(ang)*len,ty=y+Math.sin(ang)*len;if(edge(tx,ty)>1||x<4||tx<4||tx>186||ty<4||ty>252)continue;n++;const top=clamp((y-30)/200),yellow=r()<.07;const col=hsl(yellow?.15+r()*.04:.22+r()*.08,.42+r()*.16,.27+r()*.12+top*.1);leaf(c,x,y,ang,len,6.5+r()*3.5,col,r);}
 // Willow strands: two wavy stems with narrow drooping leaves.
 for(const x0 of [213,239]){const sx=y=>x0+Math.sin(y*.045+x0)*3;line(c,sx(250),252,sx(8),8,1.3,brown);for(let y=248,s=1;y>8;y-=2.6,s=-s){const ang=-Math.PI/2+s*(.45+r()*.55),len=14+r()*8,x=sx(y),tx=x+Math.cos(ang)*len;if(tx<198||tx>254)continue;leaf(c,x,y,ang,len,3.8+r()*2,hsl(.2+r()*.06,.34+r()*.12,.33+r()*.14),r);}}
 return c;}
function paintNeedles(snow){const c=canvasF(256,128),r=rng(snow?7303:7302),brown={r:.33,g:.24,b:.16},ty=x=>64+3*Math.sin(x/40),dark={r:.07,g:.13,b:.08};
 // A fir frond: main twig, dense alternating side twigs, needles everywhere, a darker under-layer for body.
 const segs=[[2,ty(2),252,ty(252),1]];for(let x=10,s=1;x<236;x+=7+r()*5,s=-s){const env=(1-Math.pow(x/256,1.4))*46+8,a=s*(.6+r()*.35),L=env/Math.max(.5,Math.sin(Math.abs(a)));segs.push([x,ty(x),x+Math.cos(a)*L*.85,ty(x)+Math.sin(a)*Math.min(env,L)*.85,.6]);}
 for(const [ax,ay,bx,by]of segs)line(c,ax,ay,bx,by,7,dark,.5);for(const [ax,ay,bx,by,w]of segs)line(c,ax,ay,bx,by,.8+w*1.8,brown);
 for(const [ax,ay,bx,by,w]of segs){const L=Math.hypot(bx-ax,by-ay),ta=Math.atan2(by-ay,bx-ax);for(let d=1;d<L;d+=1.7)for(const s of [-1,1]){const t=d/L,x=lerp(ax,bx,t),y=lerp(ay,by,t),gx=x/256,a=ta+s*(.75+r()*.45),nl=(8+r()*5)*(1-.3*gx),fresh=gx>.8||w<1&&t>.82;line(c,x,y,x+Math.cos(a)*nl,y+Math.sin(a)*nl,1.35,fresh?hsl(.24+r()*.05,.45,.3+r()*.08):hsl(.3+r()*.07,.3+r()*.16,.15+r()*.13));}}
 if(snow)for(let i=0;i<44;i++){const x=8+r()*225,y=ty(x)+(r()-.5)*70*(1-x/290);disc(c,x,y,4+r()*9*(1-x/320),{r:.93,g:.95,b:.99},.96,2.2);}
 return c;}
// Bark height fields -> colour + tangent-space normal map.
function barkField(seed,px,py,lo,hi){const N=128,h=new Float32Array(N*N);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const ridge=fbm2(x/N*px,y/N*py,px,py,seed,4),fine=fbm2(x/N*16,y/N*16,16,16,seed+50,2);h[y*N+x]=sstep(lo,hi,ridge)*.82+fine*.18;}return h;}
function barkColour(h,dark,light,seed){const N=128,o=new Uint8Array(N*N*4);for(let i=0;i<N*N;i++){const x=i%N,y=i/N|0,k=.9+.2*fbm2(x/N*24,y/N*6,24,6,seed,2),v=h[i];o[i*4]=clamp(lerp(dark[0],light[0],v)*k)*255;o[i*4+1]=clamp(lerp(dark[1],light[1],v)*k)*255;o[i*4+2]=clamp(lerp(dark[2],light[2],v)*k)*255;o[i*4+3]=255;}return o;}
function normalBytes(h,S=3){const N=128,o=new Uint8Array(N*N*4),at=(x,y)=>h[wrap(y,N)*N+wrap(x,N)];for(let y=0;y<N;y++)for(let x=0;x<N;x++){const dx=(at(x+1,y)-at(x-1,y))*S,dy=(at(x,y+1)-at(x,y-1))*S,l=Math.hypot(dx,dy,1),i=(y*N+x)*4;o[i]=(-dx/l*.5+.5)*255;o[i+1]=(-dy/l*.5+.5)*255;o[i+2]=(1/l*.5+.5)*255;o[i+3]=255;}return o;}
function paintBirch(){const c=canvasF(128,128),r=rng(7404);for(let i=0;i<128*128;i++){const x=i%128,y=i/128|0,k=.86+.14*fbm2(x/128*8,y/128*24,8,24,404,3);over(c,x,y,.93*k,.91*k,.87*k,1);}
 const dark={r:.2,g:.19,b:.18};for(let i=0;i<70;i++){const x=r()*128,y=r()*128,L=5+r()*16,w=.9+r()*1.4;for(const o of [0,-128])line(c,x+o,y,x+o+L,y+(r()-.5),w,dark,.85);}
 for(let i=0;i<6;i++){const x=r()*128,y=r()*128;for(let k=0;k<4;k++)for(const o of [0,-128])disc(c,x+o+(r()-.5)*8,y+(r()-.5)*5,2.5+r()*4,{r:.12,g:.11,b:.1},.9);}
 return toBytes(c);}
let texCache=null;
export function floraTextures(){if(texCache)return texCache;const lv=toBytes(paintLeaves()),nd=toBytes(paintNeedles(false)),sn=toBytes(paintNeedles(true)),bh=barkField(501,8,2,.3,.62),dh=barkField(502,6,1,.25,.7);
 texCache={leaves:dataTexture(lv,256,256,{mips:alphaMips(lv,256,256),clampEdge:true}),needles:dataTexture(nd,256,128,{mips:alphaMips(nd,256,128),clampEdge:true}),snowNeedles:dataTexture(sn,256,128,{mips:alphaMips(sn,256,128),clampEdge:true}),
  bark:dataTexture(barkColour(bh,[.17,.14,.12],[.6,.56,.5],511),128,128),barkNormal:dataTexture(normalBytes(bh,3.2),128,128,{srgb:false}),birch:dataTexture(paintBirch(),128,128),
  deadBark:dataTexture(barkColour(dh,[.3,.29,.28],[.74,.72,.68],512),128,128),deadNormal:dataTexture(normalBytes(dh,2.6),128,128,{srgb:false})};return texCache;}
// Local wind clock used only when materials.js has no windUniform yet.
const localWind={value:0},wind=()=>M.windUniform||localWind;
// Foliage keeps its outward canopy normals on back faces (no gl_FrontFacing flip) so canopies shade as volumes.
function keepNormals(m,tag){const b=m.onBeforeCompile,k=m.customProgramCacheKey;m.onBeforeCompile=function(s,r){if(b)b.call(this,s,r);s.fragmentShader=s.fragmentShader.replace('float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;','float faceDirection = 1.0;');};m.customProgramCacheKey=function(){return(k?k.call(this):'')+'|flora-'+tag;};return m;}
function swayFallback(m,amp){m.onBeforeCompile=s=>{s.uniforms.floraWind=wind();s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float floraWind;').replace('#include <begin_vertex>',`#include <begin_vertex>
#ifdef USE_INSTANCING
vec2 fph=instanceMatrix[3].xz*.21;
#else
vec2 fph=vec2(0.);
#endif
float fh=max(position.y-1.5,0.)*${amp.toFixed(3)};transformed.x+=sin(floraWind*1.3+fph.x+position.y*.35)*fh*fh*.012;transformed.z+=sin(floraWind*1.1+fph.y+position.x*.5)*fh*fh*.01;`);};m.customProgramCacheKey=()=>'flora-sway-'+amp;return m;}
function leafMaterial(map,sway){let m;if(typeof M.foliageMaterial==='function')m=M.foliageMaterial({map,alphaTest:.42,sway,translucency:.4});else m=swayFallback(new T.MeshStandardMaterial({map,alphaTest:.42,side:T.DoubleSide,vertexColors:true,roughness:.82,metalness:0}),sway);m.vertexColors=true;m.side=T.DoubleSide;return keepNormals(m,'ff');}
function woodMaterial(map,normalMap){let m;if(typeof M.barkMaterial==='function')m=M.barkMaterial({map,normalMap,color:0xffffff});else m=new T.MeshStandardMaterial({map,normalMap,roughness:.95,metalness:0});if(normalMap&&m.normalScale)m.normalScale.set(1.2,1.2);m.vertexColors=true;return m;}

// ---------- geometry builder ----------
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),UP=V(0,1,0);
class Geo{constructor(){this.p=[];this.n=[];this.t=[];this.c=[];this.i=[];}
 v(p,n,u,v,c){this.p.push(p.x,p.y,p.z);this.n.push(n.x,n.y,n.z);this.t.push(u,v);this.c.push(c[0],c[1],c[2]);return this.p.length/3-1;}
 tri(a,b,c){this.i.push(a,b,c);}
 build(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));g.setAttribute('uv',new T.Float32BufferAttribute(this.t,2));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));g.setIndex(this.i);g.computeBoundingBox();g.computeBoundingSphere();return g;}}
// Tube along P with radius rad(ring,angle); parallel-transport frames; normals radial.
function tube(g,P,rad,sides,col,uRep,vScale){const n=P.length,Tn=V(),N=V(),B=V(),q=V(),dir=V(),base=g.p.length/3;let s=0;
 for(let i=0;i<n;i++){Tn.subVectors(P[Math.min(i+1,n-1)],P[Math.max(i-1,0)]).normalize();if(i===0){N.set(0,1,0);if(Math.abs(Tn.y)>.9)N.set(1,0,0);}else s+=P[i].distanceTo(P[i-1]);N.addScaledVector(Tn,-N.dot(Tn)).normalize();B.crossVectors(Tn,N);const c=col(P[i],i/(n-1));
  for(let j=0;j<=sides;j++){const a=j/sides*Math.PI*2;dir.copy(N).multiplyScalar(Math.cos(a)).addScaledVector(B,Math.sin(a));q.copy(P[i]).addScaledVector(dir,rad(i,a));g.v(q,dir,j/sides*uRep,s*vScale,c);}}
 for(let i=0;i<n-1;i++)for(let j=0;j<sides;j++){const a=base+i*(sides+1)+j,b=a+sides+1;g.tri(a,a+1,b);g.tri(a+1,b+1,b);}
 // Cap blunt ends (broken/burnt tops) with a small fan.
 if(rad(n-1,0)>.07){const ci=g.v(P[n-1],Tn,.5,s*vScale,col(P[n-1],1)),r0=base+(n-1)*(sides+1);for(let j=0;j<sides;j++)g.tri(r0+j,r0+j+1,ci);}}
// Two-vertex-wide strip along P (cards for needles / willow strands). uvf(t,s) -> [u,v]; vf(pos,t,s,faceN) -> {n,c}.
function ribbon(g,P,side,W,uvf,vf){const n=P.length,base=g.p.length/3,q=V(),along=V(),fn=V();for(let k=0;k<n;k++){const t=k/(n-1),sd=Array.isArray(side)?side[k]:side;along.subVectors(P[Math.min(k+1,n-1)],P[Math.max(k-1,0)]).normalize();fn.crossVectors(along,sd).normalize();for(let s=0;s<2;s++){q.copy(P[k]).addScaledVector(sd,(s-.5)*W[k]);const [u,v]=uvf(t,s),o=vf(q,t,s,fn);g.v(q,o.n,u,v,o.c);}}for(let k=0;k<n-1;k++){const a=base+k*2;g.tri(a,a+1,a+3);g.tri(a,a+3,a+2);}}
// Single quad centred at c facing n, rotated by roll in-plane.
function card(g,c,n,roll,w,h,uv,vf){const side=V().crossVectors(UP,n);if(side.lengthSq()<1e-4)side.set(1,0,0);side.normalize();const up=V().crossVectors(n,side),cr=Math.cos(roll),sr=Math.sin(roll),sx=side.clone().multiplyScalar(cr).addScaledVector(up,sr),uy=up.multiplyScalar(cr).addScaledVector(side,-sr),base=g.p.length/3,q=V();
 for(const [a,b]of [[-1,-1],[1,-1],[1,1],[-1,1]]){q.copy(c).addScaledVector(sx,a*w/2).addScaledVector(uy,b*h/2);const o=vf(q,n);g.v(q,o.n,a<0?uv[0]:uv[2],b<0?uv[1]:uv[3],o.c);}g.tri(base,base+1,base+2);g.tri(base,base+2,base+3);}
function path(r,o,d,len,seg,bend,grav,up){const P=[o.clone()],dir=d.clone().normalize(),p=o.clone(),st=len/seg;for(let i=0;i<seg;i++){dir.x+=(r()-.5)*bend;dir.z+=(r()-.5)*bend;dir.y+=(r()-.5)*bend*.4+up-grav;dir.normalize();p.addScaledVector(dir,st);P.push(p.clone());}return P;}
const at=(P,t)=>{const f=clamp(t)*(P.length-1),i=Math.min(P.length-2,Math.floor(f));return V().lerpVectors(P[i],P[i+1],f-i);};
const dirAt=(P,t)=>{const f=clamp(t)*(P.length-1),i=Math.min(P.length-2,Math.floor(f));return V().subVectors(P[i+1],P[i]).normalize();};
const randUnit=r=>{const z=r()*2-1,a=r()*Math.PI*2,s=Math.sqrt(1-z*z);return V(Math.cos(a)*s,z,Math.sin(a)*s);};
const pick=(r,[a,b])=>a+(b-a)*r();
// Recursive branching: cfg.lv[k] = {seg,sides,kids,t,ang,len,rs,bend,grav,up,tip,shorten}. Collects tips/branches in out.
function grow(g,r,cfg,lvl,o,d,len,r0,out){const L=cfg.lv[lvl],P=path(r,o,d,len,L.seg,L.bend,L.grav,L.up),tip=L.tip??.15,last=lvl===cfg.lv.length-1,
 rad=(i,a)=>{const t=i/L.seg;let k=r0*lerp(1,tip,Math.pow(t,.85));if(lvl===0&&cfg.flare){const f=Math.max(0,1-t*L.seg*.9);k*=1+cfg.flare*f*(.55+.45*Math.sin(a*3+1.3)**2);}return k;},uRep=lvl?1:2;
 tube(g,P,rad,L.sides,(p,t)=>cfg.wood(p,lvl,t,r),uRep,Math.min(3,uRep/(Math.PI*2*r0)));out.branches.push({P,lvl,len,r0});
 if(last||L.anchor)out.anchors.push({p:P[P.length-1].clone(),d:dirAt(P,1),lvl});if(last&&len>1.2)out.anchors.push({p:at(P,.55),d:dirAt(P,.55),lvl,mid:true});
 if(last)return P;const C=cfg.lv[lvl+1],n=Math.round(pick(r,C.kids));let az=r()*6.28;
 for(let k=0;k<n;k++){const t=lerp(C.t[0],C.t[1],(k+.2+r()*.6)/n),p=at(P,t),D=dirAt(P,t);az+=2.4+(r()-.5)*.7;const ang=pick(r,C.ang),ax=Math.abs(D.y)<.95?UP:V(1,0,0),u=V().crossVectors(D,ax).normalize(),w=V().crossVectors(D,u),nd=D.clone().multiplyScalar(Math.cos(ang)).addScaledVector(u,Math.sin(ang)*Math.cos(az)).addScaledVector(w,Math.sin(ang)*Math.sin(az));
  grow(g,r,cfg,lvl+1,p,nd,len*pick(r,C.len)*(1-(C.shorten||0)*t),Math.max(.02,rad(t*L.seg,0)*C.rs),out);}return P;}

// ---------- canopies ----------
// Canopy ellipsoid around the anchors: outward normals + vertex AO (dark inside/below, light on the sunny outer shell).
function shell(anchors,pad,lift=0){const C=V();for(const a of anchors)C.add(a.p);C.divideScalar(anchors.length||1);C.y+=lift;let Rx=.6,Ry=.6;for(const a of anchors){Rx=Math.max(Rx,Math.hypot(a.p.x-C.x,a.p.z-C.z));Ry=Math.max(Ry,Math.abs(a.p.y-C.y));}Rx+=pad;Ry+=pad;
 const e=q=>V((q.x-C.x)/Rx,(q.y-C.y)/Ry,(q.z-C.z)/Rx),out=q=>{const k=e(q);return V(k.x/Rx,k.y/Ry,k.z/Rx).normalize();};return{C,Rx,Ry,e,out};}
function shade(S,q,fn,tint,j,bias=0){const k=S.e(q),d=Math.min(k.length(),1.15),o=S.out(q),f=fn.dot(o)<0?fn.clone().negate():fn.clone(),n=f.multiplyScalar(.3).addScaledVector(o,.7).addScaledVector(UP,.18).normalize(),ao=clamp(.3+.55*d+.17*k.y+bias,.24,1.1)*j;return{n,c:[tint[0]*ao,tint[1]*ao,tint[2]*ao]};}
function canopy(g,r,anchors,o){const S=shell(anchors,o.spread,o.lift),uv=[.006,.006,LEAF_U,.994];for(const a of anchors){const per=a.mid?o.midPer:o.per;for(let k=0;k<per;k++){const c=a.p.clone().addScaledVector(randUnit(r),o.spread*Math.sqrt(r())),n=S.out(c).addScaledVector(randUnit(r),o.jit).normalize(),s=pick(r,o.size),j=.88+r()*.24,tint=[o.tint[0]*(1+(r()-.5)*.08),o.tint[1],o.tint[2]*(1+(r()-.5)*.15)];card(g,c,n,(r()-.5)*1.4,s*LEAF_U,s,uv,(q,fn)=>shade(S,q,fn,tint,j));}}return S;}
const woodCol=(tint,lv=.08)=>(p,l)=>{const ao=(.56+.44*sstep(0,1.5,p.y))*(1-l*lv);return[tint[0]*ao,tint[1]*ao,tint[2]*ao];};
function finish(trunk,leaves,radius,mats){const b=trunk.build(),l=leaves?leaves.build():null,box=b.boundingBox.clone();if(l)box.union(l.boundingBox);const tris=(b.index.count+(l?l.index.count:0))/3;return{trunk:b,leaves:l,height:box.max.y,radius,canopy:Math.max(-box.min.x,box.max.x,-box.min.z,box.max.z),tris,trunkMaterial:mats[0],leavesMaterial:mats[1]||null};}

// ---------- tree species ----------
function oak(M2){const r=rng(1101),g=new Geo(),out={anchors:[],branches:[]};
 const cfg={flare:.5,wood:woodCol([.78,.7,.6]),lv:[{seg:6,sides:7,tip:.32,bend:.13,grav:0,up:.03},
  {kids:[6,6],t:[.42,.97],ang:[.75,1.15],len:[.55,.72],shorten:.35,rs:.62,seg:4,sides:5,tip:.25,bend:.3,grav:.05,up:.05,anchor:true},
  {kids:[3,3],t:[.35,.95],ang:[.55,.95],len:[.4,.55],rs:.6,seg:2,sides:3,tip:.3,bend:.35,grav:.07,up:0}]};
 grow(g,r,cfg,0,V(),V(.09,1,.03),6.1,.34,out);const l=new Geo();canopy(l,r,out.anchors,{per:5,midPer:3,size:[2,2.8],spread:1.15,jit:.75,tint:[.82,.95,.74],lift:-.3});return finish(g,l,.34,[M2.bark,M2.leaves]);}
function birch(M2){const r=rng(1202),g=new Geo(),out={anchors:[],branches:[]},bw=woodCol([1,1,1],0);
 const cfg={flare:.3,wood:(p,l)=>{const c=bw(p,l),k=l?.4:lerp(1,.5,sstep(6.5,9.5,p.y));return[c[0]*k,c[1]*k*.95,c[2]*k*.9];},lv:[{seg:7,sides:6,tip:.18,bend:.14,grav:0,up:.02,anchor:true},
  {kids:[9,9],t:[.32,.97],ang:[.5,.85],len:[.26,.38],shorten:.45,rs:.55,seg:3,sides:4,tip:.25,bend:.3,grav:.12,up:0,anchor:true},
  {kids:[2,2],t:[.4,.95],ang:[.45,.8],len:[.45,.6],rs:.6,seg:2,sides:3,tip:.3,bend:.3,grav:.15,up:0}]};
 grow(g,r,cfg,0,V(),V(.05,1,0),9.8,.21,out);const l=new Geo();canopy(l,r,out.anchors,{per:4,midPer:2,size:[1.3,1.8],spread:.95,jit:.8,tint:[.98,1.1,.7]});return finish(g,l,.21,[M2.birchBark,M2.leaves]);}
function willow(M2){const r=rng(1505),g=new Geo(),out={anchors:[],branches:[]};
 const cfg={flare:.55,wood:woodCol([.66,.6,.52]),lv:[{seg:3,sides:7,tip:.72,bend:.1,grav:0,up:0},
  {kids:[5,5],t:[.82,1],ang:[.5,.95],len:[1.5,1.8],rs:.6,seg:4,sides:5,tip:.3,bend:.25,grav:.13,up:.04,anchor:true},
  {kids:[3,3],t:[.35,1],ang:[.6,1],len:[.35,.5],rs:.6,seg:2,sides:3,tip:.3,bend:.3,grav:.2,up:0}]};
 grow(g,r,cfg,0,V(),V(.2,1,.05),2.9,.44,out);const l=new Geo(),tint=[.8,.94,.64],S=canopy(l,r,out.anchors.filter(a=>!a.mid),{per:1,midPer:0,size:[1.7,2.3],spread:.9,jit:.6,tint});
 // Hanging strands: vertical cards falling from every anchor, drifting slightly outward.
 for(const a of out.anchors)for(let k=0;k<4;k++){const top=a.p.clone().addScaledVector(randUnit(r),.75),L=Math.min(pick(r,[2.6,4.3]),top.y-.55);if(L<1)continue;const od=V(top.x,0,top.z);if(od.lengthSq()<.01)od.set(1,0,0);od.normalize();const yaw=(r()-.5)*1.2,sd=V(-od.z,0,od.x).applyAxisAngle(UP,yaw),w=pick(r,[.55,.8]),j=.9+r()*.2,v1=.99,v0=.99-L/4.4;
  ribbon(l,[top,top.clone().addScaledVector(od,.25).add(V(0,-L*.5,0)),top.clone().addScaledVector(od,.45).add(V(0,-L,0))],sd,[w,w*.95,w*.8],(t,s)=>[STRAND_U0+s*(.994-STRAND_U0),lerp(v1,v0,t)],(q,t,s,fn)=>shade(S,q,fn,tint,j,.12*t));}
 return finish(g,l,.44,[M2.bark,M2.leaves]);}
// Conifer: tapered trunk + whorls of drooping needle cards (flat + near-vertical card per limb) forming a layered cone.
function pine(M2,snow){const r=rng(snow?1404:1303),g=new Geo(),H=snow?9.4:10.6,Rm=snow?2.25:2.7,tint=snow?[1,1,1]:[.9,1,.9],wc=woodCol([.86,.6,.46]);
 const P=path(r,V(),V(.03,1,0),H,7,.05,0,0);tube(g,P,(i,a)=>{const t=i/7;let k=.3*lerp(1,.07,Math.pow(t,.9));if(i===0)k*=1.3+.25*Math.sin(a*3)**2;return k;},6,p=>wc(p,0),2,1);
 const n=new Geo(),W=snow?12:11,h0=1.9,uvf=(t,s)=>[.01+t*.98,.02+s*.96],cone=q=>{const k=V(q.x,0,q.z);if(k.lengthSq()<1e-4)k.set(1,0,0);return k.normalize().multiplyScalar(.8).addScaledVector(UP,.55).normalize();};
 const vf=(j,vert)=>(q,t,s,fn)=>{const o=cone(q),f=fn.dot(o)<0?fn.clone().negate():fn.clone(),nn=f.multiplyScalar(.3).addScaledVector(o,.7).normalize(),ao=(.42+.58*t)*(.66+.34*clamp(q.y/H))*(vert&&s===0?.82:1)*j;return{n:nn,c:[tint[0]*ao,tint[1]*ao,tint[2]*ao]};};
 for(let w=0;w<W;w++){const f=w/(W-1),h=h0+(H-1.1-h0)*Math.pow(f,.92)+(r()-.5)*.22,cf=1-(h-h0)/(H-h0+.4),R=.45+Rm*Math.pow(cf,.85)*(.9+r()*.2),nb=Math.round(4+4*cf),az0=w*2.4+r();
  for(let b=0;b<nb;b++){const az=az0+b/nb*Math.PI*2+(r()-.5)*.5,dir=V(Math.cos(az),0,Math.sin(az)),sd=V(-dir.z,(r()-.5)*.5,dir.x).normalize(),Rb=R*(.85+r()*.3),dr=(.22+.2*cf)*Rb,j=.88+r()*.24,
   p0=V(dir.x*.12,h,dir.z*.12),p1=V(dir.x*Rb*.5,h+.08*Rb-dr*.2,dir.z*Rb*.5),p2=V(dir.x*Rb,h-dr,dir.z*Rb),wd=Math.min(1.7,.5+Rb*.45),vs=V().addScaledVector(UP,.9).addScaledVector(sd,.3).normalize();
   ribbon(n,[p0,p1,p2],sd,[wd*.45,wd,wd*.55],uvf,vf(j,false));ribbon(n,[p0,p1,p2],vs,[wd*.3,wd*.7,wd*.38],uvf,vf(j,true));}}
 // Leader tip: two crossed vertical cards.
 for(const sd of [V(1,0,0),V(0,0,1)])ribbon(n,[V(0,H-1.5,0),V(0,H-.7,0),V(0,H+.35,0)],sd,[1,.75,.22],uvf,vf(1.05,false));
 return finish(g,n,.3,[M2.bark,snow?M2.snowNeedles:M2.needles]);}
function dead(M2){const r=rng(1606),g=new Geo(),out={anchors:[],branches:[]};
 const cfg={flare:.45,wood:woodCol([.92,.9,.86],.06),lv:[{seg:6,sides:6,tip:.22,bend:.3,grav:0,up:.03},
  {kids:[5,5],t:[.35,.95],ang:[.6,1.2],len:[.45,.6],shorten:.3,rs:.6,seg:3,sides:4,tip:.25,bend:.45,grav:.03,up:.03},
  {kids:[2,3],t:[.3,.9],ang:[.5,.9],len:[.4,.55],rs:.6,seg:2,sides:3,tip:.25,bend:.45,grav:0,up:.02},
  {kids:[2,2],t:[.4,.9],ang:[.5,.9],len:[.45,.6],rs:.6,seg:1,sides:3,tip:.2,bend:.4,grav:0,up:0}]};
 grow(g,r,cfg,0,V(),V(.1,1,.05),7.6,.3,out);return finish(g,null,.3,[M2.deadBark]);}
function burnt(M2){const r=rng(1707),g=new Geo(),out={anchors:[],branches:[]};
 const cfg={flare:.5,wood:(p,l,t,rr)=>{const k=(.62+.38*sstep(0,1.2,p.y))*(.75+rr()*.5)*(1-l*.1);return[.15*k,.135*k,.125*k];},lv:[{seg:5,sides:6,tip:.42,bend:.25,grav:0,up:0},
  {kids:[3,4],t:[.4,.9],ang:[.7,1.1],len:[.3,.45],rs:.55,seg:2,sides:4,tip:.35,bend:.4,grav:0,up:0},
  {kids:[1,2],t:[.4,.9],ang:[.5,.9],len:[.4,.5],rs:.55,seg:1,sides:3,tip:.3,bend:.4,grav:0,up:0}]};
 grow(g,r,cfg,0,V(),V(.06,1,.04),5.4,.32,out);return finish(g,null,.32,[M2.deadBark]);}

let kit=null;
// treeKit(): {materials:{bark,birchBark,deadBark,leaves,needles,snowNeedles}, types:{oak,birch,pine,snowpine,dead,burnt,willow}}.
// Each type: {trunk,leaves|null,height,radius (trunk base, for colliders),canopy (crown radius),tris,trunkMaterial,leavesMaterial}.
export function treeKit(){if(kit)return kit;const tx=floraTextures(),materials={bark:woodMaterial(tx.bark,tx.barkNormal),birchBark:woodMaterial(tx.birch,null),deadBark:woodMaterial(tx.deadBark,tx.deadNormal),leaves:leafMaterial(tx.leaves,1),needles:leafMaterial(tx.needles,1),snowNeedles:leafMaterial(tx.snowNeedles,1)};
 kit={materials,types:{oak:oak(materials),birch:birch(materials),pine:pine(materials,false),snowpine:pine(materials,true),dead:dead(materials),burnt:burnt(materials),willow:willow(materials)}};return kit;}
// Grass field: dense instanced blades in camera-following 12 m cells. Each cell is a fixed block of instances,
// refilled deterministically when it scrolls into range, so moving never allocates. Low quality has no field.
export function createGrassField(scene,{settings={},heightAt=()=>0,allowed=()=>true,tint=null}={}){
 const q=settings.quality==='ultra'?'ultra':settings.quality==='low'?'low':'high';if(q==='low')return{update(){},dispose(){},mesh:null,get cells(){return 0;}};
 const radius=q==='ultra'?58:44,cell=12,per=q==='ultra'?250:190,span=Math.ceil(radius/cell),side=span*2+1,slots=side*side,count=slots*per;
 // One blade: two crossed tapered quads, dark at the root and sunlit at the tip.
 const pos=[],col=[],nrm=[],idx=[];for(const a of [0,Math.PI/2]){const c=Math.cos(a),s=Math.sin(a),b=pos.length/3;for(const [u,v]of [[-1,0],[1,0],[-.55,.55],[.55,.55],[0,1]]){pos.push(u*.045*c,v,u*.045*s);const k=.45+v*.55;col.push(k,k,k);nrm.push(-s*.35,.9,c*.35);}idx.push(b,b+1,b+2,b+1,b+3,b+2,b+2,b+3,b+4);}
 const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3));geometry.setAttribute('normal',new T.Float32BufferAttribute(nrm,3));geometry.setAttribute('color',new T.Float32BufferAttribute(col,3));geometry.setIndex(idx);
 const fadeU={value:radius},material=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.92,metalness:0});
 material.onBeforeCompile=sh=>{sh.uniforms.realmWind=M.windUniform;sh.uniforms.grassRadius=fadeU;sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform float realmWind;uniform float grassRadius;').replace('#include <begin_vertex>',`#include <begin_vertex>
 #ifdef USE_INSTANCING
 vec3 gp=vec3(instanceMatrix[3][0],instanceMatrix[3][1],instanceMatrix[3][2]);
 float gd=distance(gp.xz,cameraPosition.xz);transformed*=1.-smoothstep(grassRadius*.72,grassRadius,gd);
 float gw=sin(realmWind*1.6+gp.x*.21+gp.z*.17)+.45*sin(realmWind*3.1+gp.x*.53);transformed.x+=gw*.09*position.y*position.y;transformed.z+=gw*.05*position.y*position.y;
 #endif`);};
 material.customProgramCacheKey=()=>'realm-grass-v1';
 const mesh=new T.InstancedMesh(geometry,material,count);mesh.frustumCulled=false;mesh.receiveShadow=true;mesh.castShadow=false;mesh.name='grass-field';mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
 const zero=new T.Matrix4().makeScale(0,0,0),m=new T.Matrix4(),qt=new T.Quaternion(),e=new T.Euler(),v=new T.Vector3(),sc=new T.Vector3(),c=new T.Color(),base=[new T.Color(0x5f7a35),new T.Color(0x6f8a3b),new T.Color(0x7c9440),new T.Color(0x536d30)];
 for(let i=0;i<count;i++){mesh.setMatrixAt(i,zero);mesh.setColorAt(i,base[0]);}
 const owner=new Array(slots).fill(null),where=new Map();let centre=null,dirty=false;scene.add(mesh);
 function fill(slot,ci,cj){const r=rng(Math.imul(ci,73856093)^Math.imul(cj,19349663)^0x5bd1e995),start=slot*per;
  for(let k=0;k<per;k++){const x=(ci+r())*cell,z=(cj+r())*cell,h=.13+r()*.24,yaw=r()*Math.PI,lean=(r()-.5)*.35,shade=r();
   if(!allowed(x,z)){mesh.setMatrixAt(start+k,zero);continue;}
   v.set(x,heightAt(x,z)-.02,z);e.set(lean,yaw,lean*.6);qt.setFromEuler(e);sc.set(1+r()*.5,h,1+r()*.5);m.compose(v,qt,sc);mesh.setMatrixAt(start+k,m);
   const t=tint?.(x,z);c.copy(base[Math.floor(shade*4)%4]);if(t)c.lerp(t,.65);c.multiplyScalar(.85+r()*.3);mesh.setColorAt(start+k,c);}
  owner[slot]=ci+','+cj;where.set(owner[slot],slot);dirty=true;}
 function update(dt,time,cameraPosition){if(!cameraPosition)return;const ci=Math.floor(cameraPosition.x/cell),cj=Math.floor(cameraPosition.z/cell),key=ci+','+cj;if(key===centre)return;centre=key;
  const want=new Set();for(let a=-span;a<=span;a++)for(let b=-span;b<=span;b++)want.add((ci+a)+','+(cj+b));
  const free=[];for(let s=0;s<slots;s++)if(!owner[s]||!want.has(owner[s])){if(owner[s])where.delete(owner[s]);owner[s]=null;free.push(s);}
  for(const k of want)if(!where.has(k)){const [a,b]=k.split(',').map(Number);fill(free.pop(),a,b);}
  if(dirty){mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;dirty=false;}}
 return{update,mesh,get cells(){return where.size;},dispose(){mesh.removeFromParent();geometry.dispose();material.dispose();mesh.dispose?.();}};
}
