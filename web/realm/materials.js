import * as T from '../vendor/three.module.js';
import {proceduralTextures} from './textures.js';
// Shared uniforms: wind time (seconds, set by world.update) and the sun as seen by foliage translucency (set by atmosphere.update).
export const windUniform={value:0};
export const sunUniforms={direction:{value:new T.Vector3(0,1,0)},color:{value:new T.Color(0,0,0)}};
// World-space position varying (instancing aware), injected just before projection.
const WORLD_VERT=`vec4 realmPos=vec4(transformed,1.0);
#ifdef USE_INSTANCING
realmPos=instanceMatrix*realmPos;
#endif
vRealmPosition=(modelMatrix*realmPos).xyz;
#include <project_vertex>`;
// Triplanar sampling helpers; realmWorldNormal converts the shaded view-space normal back to world space.
const TRI_PARS=`varying vec3 vRealmPosition;
uniform float realmTileScale;
vec3 realmBlend(vec3 n){vec3 b=pow(abs(n),vec3(5.0));return b/max(dot(b,vec3(1.0)),0.001);}
vec4 realmTri(sampler2D t,vec3 p,vec3 b){return texture2D(t,p.zy)*b.x+texture2D(t,p.xz)*b.y+texture2D(t,p.xy)*b.z;}
// Whiteout-blended triplanar normal map in world space.
vec3 realmTriNormal(sampler2D t,vec3 p,vec3 n,vec3 b,float s){vec3 tx=texture2D(t,p.zy).xyz*2.-1.,ty=texture2D(t,p.xz).xyz*2.-1.,tz=texture2D(t,p.xy).xyz*2.-1.;tx.xy*=s;ty.xy*=s;tz.xy*=s;
tx=vec3(tx.xy+n.zy,abs(tx.z)*n.x);ty=vec3(ty.xy+n.xz,abs(ty.z)*n.y);tz=vec3(tz.xy+n.xy,abs(tz.z)*n.z);return normalize(tx.zyx*b.x+ty.xzy*b.y+tz.xyz*b.z);}`;
export function projectedMaterial(color,texture,scale=1,normalMap=null){const m=new T.MeshStandardMaterial({color,map:texture,roughness:.89});if(!texture)return m;m.onBeforeCompile=shader=>{shader.uniforms.realmTileScale={value:scale};shader.uniforms.realmNormal={value:normalMap};shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vRealmPosition;');shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>',WORLD_VERT);
 shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\n'+TRI_PARS+(normalMap?'\nuniform sampler2D realmNormal;':''));shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#ifdef USE_MAP
vec3 rn=normalize(cross(dFdx(vRealmPosition),dFdy(vRealmPosition)));
vec3 rb=realmBlend(rn);
vec4 rx=texture2D(map,vRealmPosition.zy*realmTileScale);
vec4 ry=texture2D(map,vRealmPosition.xz*realmTileScale);
vec4 rz=texture2D(map,vRealmPosition.xy*realmTileScale);
diffuseColor*=rx*rb.x+ry*rb.y+rz*rb.z;
#endif`);
 if(normalMap)shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{vec3 wn=normalize((vec4(normal,0.)*viewMatrix).xyz);wn=realmTriNormal(realmNormal,vRealmPosition*realmTileScale,wn,realmBlend(wn),1.);normal=normalize((viewMatrix*vec4(wn,0.)).xyz);}`);};
 m.customProgramCacheKey=()=>normalMap?'realm-triplanar-n-v2':'realm-triplanar-v1';return m;}
// Cheap hash value noise for macro variation over world xz.
const NOISE=`float realmHash(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float realmNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(realmHash(i),realmHash(i+vec2(1,0)),f.x),mix(realmHash(i+vec2(0,1)),realmHash(i+vec2(1,1)),f.x),f.y);}`;
// Terrain: grass sampled at two scales, macro colour patches, rock on steep slopes, detail normals, and per-vertex
// blends toward snow, marsh and ash from the `biome` (frost, mire, ash) attribute.
export function terrainMaterial(texture,scale=.28,{rock,rockNormal,groundNormal}={}){if(!texture)return new T.MeshStandardMaterial({vertexColors:true,roughness:1});const tex=proceduralTextures();rock??=tex.rock;rockNormal??=tex.rockNormal;groundNormal??=tex.groundNormal;
 const m=new T.MeshStandardMaterial({color:0xcad6aa,map:texture,roughness:.92});m.onBeforeCompile=shader=>{Object.assign(shader.uniforms,{realmTileScale:{value:scale},realmRock:{value:rock},realmRockN:{value:rockNormal},realmGroundN:{value:groundNormal}});
 shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 biome;\nattribute vec4 frontier;\nvarying vec4 vFrontier;\nvarying vec3 vRealmBiome;\nvarying vec3 vRealmPosition;\nvarying vec3 vRealmNormal;').replace('#include <begin_vertex>','#include <begin_vertex>\nvFrontier=frontier;vRealmBiome=biome;vRealmNormal=normalize(mat3(modelMatrix)*objectNormal);').replace('#include <project_vertex>',WORLD_VERT);
 shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
${TRI_PARS}
${NOISE}
varying vec4 vFrontier;varying vec3 vRealmBiome;varying vec3 vRealmNormal;uniform sampler2D realmRock;uniform sampler2D realmRockN;uniform sampler2D realmGroundN;
float realmRockMix(vec3 n,vec2 p){return smoothstep(.84,.66,n.y+(realmNoise(p*.21)-.5)*.12);}`).replace('#include <map_fragment>',`vec3 rp=vRealmPosition,rwn=normalize(vRealmNormal);
vec4 rg=mix(texture2D(map,rp.xz*realmTileScale),texture2D(map,rp.xz*realmTileScale*.29+vec2(.37,.11)),.42);
float rmac=realmNoise(rp.xz*.012)*.6+realmNoise(rp.xz*.047)*.4,rrk=realmRockMix(rwn,rp.xz);
vec3 rgrass=diffuseColor.rgb*rg.rgb*mix(vec3(.8,.9,.74),vec3(1.14,1.07,.84),smoothstep(.2,.8,rmac))*(.92+realmNoise(rp.xz*.31)*.16);
vec3 rrock=realmTri(realmRock,rp*.17,realmBlend(rwn)).rgb*vec3(.92,.9,.86);
diffuseColor.rgb=mix(rgrass,rrock,rrk);`).replace('#include <alphamap_fragment>',`vec3 rw=clamp(vRealmBiome,0.,1.);float rl=dot(diffuseColor.rgb,vec3(.299,.587,.114));rw.x*=1.-rrk*.55;
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.78,.83,.9)*(.64+rl*.5),rw.x);
diffuseColor.rgb*=mix(vec3(1.),vec3(.52,.55,.38),rw.y);
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.14,.13)*(.6+rl*1.4),rw.z);
float litter=realmNoise(rp.xz*3.5)*.25+rl*1.45+rmac*.25;
vec3 amberCover=mix(vec3(.19,.075,.018),vec3(.66,.34,.063),litter);
vec3 bloomCover=mix(vec3(.048,.026,.097),vec3(.094,.29,.31),litter);
float wave=sin(rp.x*5.+rp.z*1.5+8.*realmNoise(rp.xz*.15));
vec3 sand=mix(vec3(.56,.29,.12),vec3(.98,.7,.35),.24+rmac*.46+wave*.045+realmNoise(rp.xz*9.)*.15);
diffuseColor.rgb=mix(diffuseColor.rgb,amberCover,vFrontier.x);
diffuseColor.rgb=mix(diffuseColor.rgb,bloomCover,vFrontier.y);
diffuseColor.rgb=mix(diffuseColor.rgb,sand,vFrontier.z);
float coast=(1.-smoothstep(-130.,-106.,rp.x))*(1.-smoothstep(-154.,-133.,rp.z));
float grit=realmNoise(rp.xz*11.)*.15+realmNoise(rp.xz*.51)*.24;
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.92,.69,.39)*(.77+grit),coast);
vec3 slate=mix(vec3(.041,.066,.099),vec3(.19,.34,.39),rmac);
diffuseColor.rgb=mix(diffuseColor.rgb,slate*(.44+1.7*rrock.rgb)+vec3(.04,.047,.11)*litter,vFrontier.w);
#include <alphamap_fragment>`).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{float rfade=1.-smoothstep(25.,90.,length(vViewPosition));vec3 wn=normalize((vec4(normal,0.)*viewMatrix).xyz);
vec3 gn=texture2D(realmGroundN,rp.xz*.5).xyz*2.-1.;vec3 wg=normalize(vec3(wn.x+gn.x*.55*rfade,wn.y,wn.z+gn.y*.55*rfade));
vec3 wr=realmTriNormal(realmRockN,rp*.17,wn,realmBlend(wn),1.3*rfade+.3);wn=normalize(mix(wg,wr,rrk*(1.-rw.x*.7)));normal=normalize((viewMatrix*vec4(wn,0.)).xyz);}`);};
 m.customProgramCacheKey=()=>'realm-terrain-v3';return m;}
// Wind bend shared by bark and leaves so canopies stay attached: grows with height² above the instance base,
// phase from the instance position so neighbouring trees never move in lockstep. Leaves add a fast flutter.
const SWAY_PARS='uniform float realmWind;uniform float realmSway;';
const swayVert=flutter=>`#include <begin_vertex>
{vec3 rbase=modelMatrix[3].xyz;
#ifdef USE_INSTANCING
rbase+=instanceMatrix[3].xyz;
#endif
float rh=max(transformed.y,0.),rph=dot(rbase.xz,vec2(.071,.053)),rt=realmWind;
float rgust=.65+.35*sin(rt*.31+rph*.7)*sin(rt*.17+rph*1.3);
float rbend=realmSway*rh*rh*.0014*rgust*(sin(rt*1.13+rph)+.35*sin(rt*2.37+rph*1.7)+.6);
transformed.x+=rbend;transformed.z+=rbend*.45;transformed.y-=abs(rbend)*rbend*.02;
${flutter?'float rf=realmSway*min(rh,4.)*.006*sin(rt*7.3+dot(transformed,vec3(2.1,1.7,2.9))+rph*3.);transformed+=vec3(rf,rf*.6,-rf*.7);':''}}`;
function swayHook(shader,sway,flutter){shader.uniforms.realmWind=windUniform;shader.uniforms.realmSway={value:sway};shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\n'+SWAY_PARS).replace('#include <begin_vertex>',swayVert(flutter));}
// Shadow caster that sways with the leaves (assign to mesh.customDepthMaterial).
function swayDepth(map,alphaTest,sway,flutter){const d=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map,alphaTest:map?alphaTest:0,side:T.DoubleSide});d.onBeforeCompile=s=>swayHook(s,sway,flutter);d.customProgramCacheKey=()=>'realm-sway-depth-'+(flutter?1:0);return d;}
export function foliageMaterial({map=null,color=0xffffff,alphaTest=.45,sway=1,translucency=.35}={}){const m=new T.MeshStandardMaterial({map,color,alphaTest:map?alphaTest:0,side:T.DoubleSide,vertexColors:true,roughness:.82});
 m.onBeforeCompile=shader=>{swayHook(shader,sway,true);shader.uniforms.realmTrans={value:translucency};shader.uniforms.realmSunDir=sunUniforms.direction;shader.uniforms.realmSunColor=sunUniforms.color;
  shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vRealmPosition;').replace('#include <project_vertex>',WORLD_VERT);
  // Fake translucency: leaves glow with sunlight when the sun is behind them relative to the viewer.
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vRealmPosition;uniform float realmTrans;uniform vec3 realmSunDir;uniform vec3 realmSunColor;').replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
{vec3 rv=normalize(vRealmPosition-cameraPosition);float rbk=pow(max(dot(rv,realmSunDir),0.),5.);totalEmissiveRadiance+=diffuseColor.rgb*realmSunColor*realmTrans*(rbk*.9+.08);}`);};
 m.customProgramCacheKey=()=>'realm-foliage-v1';m.userData.depthMaterial=swayDepth(map,alphaTest,sway,true);return m;}
export function barkMaterial({map=null,normalMap=null,color=0xffffff,sway=1}={}){const m=new T.MeshStandardMaterial({map,normalMap,color,vertexColors:true,roughness:.95});m.onBeforeCompile=shader=>swayHook(shader,sway,false);m.customProgramCacheKey=()=>'realm-bark-v1';m.userData.depthMaterial=swayDepth(null,0,sway,false);return m;}
