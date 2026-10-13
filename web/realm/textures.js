import * as T from '../vendor/three.module.js';
// Procedural, tileable surface textures built from seeded noise into DataTextures (no canvas, works in Node).
const S=256;
// Integer lattice hash → [0,1); periodic value noise and fbm wrap at power-of-two periods so every map tiles.
function hash(x,y,s){let h=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(s,2246822519)|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296;}
function vnoise(x,y,p,s){const ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy,ux=fx*fx*(3-2*fx),uy=fy*fy*(3-2*fy),m=p-1,x0=ix&m,y0=iy&m,x1=(ix+1)&m,y1=(iy+1)&m;
 const a=hash(x0,y0,s),b=hash(x1,y0,s),c=hash(x0,y1,s),d=hash(x1,y1,s);return a+(b-a)*ux+(c-a)*uy+(a-b-c+d)*ux*uy;}
// u,v in [0,1); base = lattice cells across the tile at octave 0.
function fbm(u,v,base,oct,s,gain=.5){let sum=0,amp=1,norm=0,p=base;for(let o=0;o<oct;o++){sum+=vnoise(u*p,v*p,p,s+o*101)*amp;norm+=amp;amp*=gain;p*=2;}return sum/norm;}
// Periodic Worley noise: returns [F1,F2,cellId] for jittered points on an n×n grid.
function worley(u,v,n,s,out){const x=u*n,y=v*n,ix=Math.floor(x),iy=Math.floor(y);let f1=9,f2=9,id=0;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const cx=ix+i,cy=iy+j,wx=((cx%n)+n)%n,wy=((cy%n)+n)%n,px=cx+.15+.7*hash(wx,wy,s),py=cy+.15+.7*hash(wx,wy,s+7),d=Math.hypot(px-x,py-y);if(d<f1){f2=f1;f1=d;id=wx+wy*n;}else if(d<f2)f2=d;}out[0]=f1;out[1]=f2;out[2]=id;return out;}
const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x,smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
function dataTexture(data,srgb){const t=new T.DataTexture(data,S,S,T.RGBAFormat,T.UnsignedByteType);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.needsUpdate=true;return t;}
// Albedo from three float planes (0..1 sRGB) → RGBA8.
function albedo(r,g,b){const d=new Uint8Array(S*S*4);for(let i=0;i<S*S;i++){d[i*4]=clamp(r[i])*255;d[i*4+1]=clamp(g[i])*255;d[i*4+2]=clamp(b[i])*255;d[i*4+3]=255;}return dataTexture(d,true);}
// Tangent-space normal map from a wrapped height field (central differences).
function normalMap(h,strength){const d=new Uint8Array(S*S*4),m=S-1;for(let y=0;y<S;y++)for(let x=0;x<S;x++){const dx=(h[y*S+((x+1)&m)]-h[y*S+((x-1)&m)])*strength,dy=(h[((y+1)&m)*S+x]-h[((y-1)&m)*S+x])*strength,l=Math.hypot(dx,dy,1),i=(y*S+x)*4;d[i]=(-dx/l*.5+.5)*255;d[i+1]=(-dy/l*.5+.5)*255;d[i+2]=(1/l*.5+.5)*255;d[i+3]=255;}return dataTexture(d,false);}
const planes=()=>[new Float32Array(S*S),new Float32Array(S*S),new Float32Array(S*S),new Float32Array(S*S)];
// Each generator fills [r,g,b,height] planes; u,v are pixel centres in [0,1).
function gen(fn){const [r,g,b,h]=planes(),c=[0,0,0,0];for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x;fn((x+.5)/S,(y+.5)/S,x,y,c);r[i]=c[0];g[i]=c[1];b[i]=c[2];h[i]=c[3];}return{r,g,b,h};}
// Lime plaster: soft trowel undulation, damp stains, fine grit, rare hairline cracks.
function plaster(){const w=[0,0,0];return gen((u,v,x,y,c)=>{const stain=fbm(u,v,4,4,11),trowel=fbm(u,v,8,4,12),grit=hash(x,y,13);worley(u,v,6,14,w);const crack=(1-smooth(0,.02,w[1]-w[0]))*smooth(.66,.76,fbm(u,v,4,3,15));
 const k=.93+(trowel-.5)*.12+(grit-.5)*.05-crack*.14,s=smooth(.45,.9,stain)*.13;c[0]=(.88-s*.5)*k;c[1]=(.85-s*.7)*k;c[2]=(.78-s)*k;c[3]=trowel*.7+grit*.08-crack*.35;});}
// Overlapping tiles in offset rows: dark covered tops, rounded lips, per-tile shade and faint lichen.
function roof(){const R=8,C=16;return gen((u,v,x,y,c)=>{const row=Math.floor(v*R),ty=v*R-row,col=Math.floor(u*C+(row&1)*.5),tx=u*C+(row&1)*.5-col,id=hash(col&(C-1),row,21),lip=ty+(1-Math.sin(Math.PI*(u*C+(row&1)*.5-Math.floor(u*C+(row&1)*.5))))*.22+(vnoise(u*64,v*8,64,22)-.5)*.06;
 const edge=smooth(0,.1,tx)*smooth(1,.9,tx),arch=Math.sin(Math.PI*clamp(tx)),h=clamp(lip)*.75+arch*.22-(1-edge)*.3,ao=.62+.38*smooth(0,.9,lip);
 const lichen=smooth(.68,.8,fbm(u,v,16,3,23))*.5,k=(.88+id*.2)*ao*(.94+(hash(x,y,24)-.5)*.08),warm=(hash(col,row,25)-.5)*.06;
 c[0]=(.62+warm)*k*(1-lichen*.1);c[1]=.58*k*(1+lichen*.05);c[2]=(.54-warm)*k*(1-lichen*.35);c[3]=lip<1?h:0;if(lip>=1){const f=.45;c[0]*=f;c[1]*=f;c[2]*=f;}});}
// Irregular ashlar courses: rows of differing height, staggered block widths, chamfered faces and recessed mortar.
function stone(){const rows=[40,52,36,48,44,36],cuts=[];let top=0;for(let r=0;r<rows.length;r++){const o=Math.floor(hash(r,1,31)*S),list=[];let p=0;while(p<S){const wdt=48+Math.floor(hash(r,list.length,32)*56);if(S-p-wdt<36){list.push(S);break;}p+=wdt;list.push(p);}cuts.push({top,h:rows[r],o,list});top+=rows[r];}
 return gen((u,v,x,y,c)=>{let r=0;while(y>=cuts[r].top+cuts[r].h)r++;const row=cuts[r],xx=((x-row.o)%S+S)%S;let k=0,left=0;while(xx>=row.list[k]){left=row.list[k];k++;}const right=row.list[k],id=hash(r,k,33);
  const jag=(vnoise(u*48,v*48,48,34)-.5)*3,ed=Math.min(xx-left,right-xx,y-row.top,row.top+row.h-y)+jag,face=fbm(u,v,16,4,35),mortar=ed<2.2;
  const chip=smooth(.6,.85,fbm(u,v,32,2,36))*(1-smooth(2,9,ed)),h=mortar?.05+face*.1:smooth(1.5,7,ed)*.55+face*.4-chip*.35+id*.1;
  const tone=.8+id*.3+(face-.5)*.25-chip*.15,warm=(hash(r,k,37)-.5)*.08;
  if(mortar){c[0]=.55*(.9+face*.2);c[1]=.52*(.9+face*.2);c[2]=.46*(.9+face*.2);}else{c[0]=(.62+warm)*tone;c[1]=.6*tone;c[2]=(.56-warm)*tone;}c[3]=h;});}
// Rounded field cobbles bedded in dark soil.
function cobble(){const w=[0,0,0];return gen((u,v,x,y,c)=>{worley(u+(fbm(u,v,8,2,41)-.5)*.03,v,10,42,w);const e=w[1]-w[0],m=smooth(.04,.16,e),id=hash(w[2],0,43),n=fbm(u,v,32,3,44),h=m*(1-w[0]*w[0]*.9)*.85+n*.15;
 const tone=(.72+id*.38)*(.86+n*.25)*(.7+.3*m),warm=(hash(w[2],1,45)-.5)*.1;if(m<.5){c[0]=.3;c[1]=.26;c[2]=.21;}else{c[0]=(.6+warm)*tone;c[1]=.58*tone;c[2]=(.54-warm)*tone;}c[3]=h;});}
// Natural rock: ridged fbm with faint strata and dark fissures.
function rock(){const w=[0,0,0];return gen((u,v,x,y,c)=>{const n=fbm(u,v,4,5,51),ridge=1-Math.abs(2*fbm(u,v,8,4,52)-1),strata=.5+.5*Math.sin((v*6+n*1.6)*Math.PI*2);worley(u,v,5,53,w);const crack=(1-smooth(0,.025,w[1]-w[0]))*smooth(.5,.62,fbm(u,v,4,2,55)),h=n*.55+ridge*.35+strata*.14-crack*.35;
 const tone=.66+h*.5-crack*.25,lichen=smooth(.62,.75,fbm(u,v,8,3,54))*.25;c[0]=(.52+(n-.5)*.08)*tone;c[1]=(.5+lichen*.08)*tone;c[2]=(.46-lichen*.1)*tone;c[3]=h;});}
// Vertical boards with stretched grain, end joints, gaps and iron nails.
function planks(){const B=8;return gen((u,v,x,y,c)=>{const b=Math.floor(u*B),bx=u*B-b,id=hash(b,0,61),seam=(hash(b,1,62)+v)%1,grain=vnoise(u*S*.5,v*6,128,63)*.6+vnoise(u*S*.25,v*3,64,64)*.4,ring=.5+.5*Math.sin(grain*18+id*20);
 const gap=smooth(0,.04,bx)*smooth(1,.96,bx)*smooth(0,.012,seam)*smooth(1,.988,seam),nail=Math.hypot((bx-.5)*32/B*8,(seam-.03)*S)<2.2||Math.hypot((bx-.5)*32/B*8,(seam-.97)*S)<2.2;
 const tone=(.82+id*.3)*(.88+ring*.16)*(.35+.65*gap);c[0]=nail?.2:.58*tone;c[1]=nail?.19:.42*tone;c[2]=nail?.18:.28*tone;c[3]=gap*.6+ring*.12+grain*.2-(nail?.1:0);});}
// Ground micro-relief for terrain detail normals: soil clumps and small pebbles.
function ground(){const w=[0,0,0];return gen((u,v,x,y,c)=>{worley(u,v,24,71,w);const r=.12+hash(w[2],1,74)*.22,peb=smooth(r,r*.4,w[0])*(hash(w[2],0,72)>.7?1:0);c[0]=c[1]=c[2]=0;c[3]=fbm(u,v,16,4,73)*.8+peb*.35;});}
let cache=null;
export function proceduralTextures(){if(cache)return cache;cache={};
 for(const [key,fn,strength]of [['plaster',plaster,2.2],['roof',roof,5],['stone',stone,5],['cobble',cobble,5],['rock',rock,7],['planks',planks,4]]){const p=fn();cache[key]=albedo(p.r,p.g,p.b);cache[key+'Normal']=normalMap(p.h,strength);}
 cache.groundNormal=normalMap(ground().h,4);
 return cache;}
