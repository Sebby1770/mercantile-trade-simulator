import * as T from '../vendor/three.module.js';
import {RIVER} from './world.js';
import {sunUniforms} from './materials.js';
// Sky, sun/moon path, light colours, river water and door lanterns. Everything here runs in Node too (no DOM).
const DEG=Math.PI/180,TILT=62*DEG,clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x,smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
const lin=(r,g,b)=>new T.Color(r,g,b);
// Sun rises in the east (+x) at 6:00, peaks ~62° toward the south (+z) at 12:45 and sets in the west (-x) at 19:30.
export function sunPath(hour,out=new T.Vector3()){const h=((hour%24)+24)%24;let th;if(h>=6&&h<=19.5)th=-Math.PI/2+(h-6)/13.5*Math.PI;else th=Math.PI/2+((h<6?h+24:h)-19.5)/10.5*Math.PI;return out.set(-Math.sin(th),Math.cos(th)*Math.sin(TILT),Math.cos(th)*Math.cos(TILT)).normalize();}
// Linear-light palette keyed to night, blue hour and full day.
const P={zenith:[lin(.0042,.0072,.02),lin(.03,.052,.13),lin(.11,.26,.6)],horizon:[lin(.018,.026,.048),lin(.15,.14,.19),lin(.32,.43,.5)],
 hemiSky:[lin(.3,.38,.62),lin(.58,.55,.7),lin(.72,.82,.95)],hemiGround:[lin(.1,.1,.12),lin(.3,.26,.24),lin(.44,.39,.27)],sunset:lin(1,.42,.16),moon:lin(.62,.72,1)};
const BIOME_FOG={coast:lin(.36,.71,.78),storm:lin(.32,.51,.74),amber:lin(.94,.64,.28),bloom:lin(.48,.26,.68),sun:lin(.98,.71,.43),frost:lin(.62,.7,.8),mire:lin(.3,.36,.26),ash:lin(.42,.3,.22)},BIOME_GROUND={coast:lin(.71,.5,.28),storm:lin(.21,.29,.44),amber:lin(.57,.28,.07),bloom:lin(.25,.13,.39),sun:lin(.85,.5,.23),frost:lin(.72,.76,.82),mire:lin(.26,.3,.2),ash:lin(.28,.2,.16)};
// Sunlight through the air mass (Kasten–Young), normalised so the brightest channel is 1.
const EXT=[.03,.075,.17];
function sunTint(sy,out){const e=Math.max(-.5,Math.asin(clamp(sy,-1,1))/DEG),m=1/(Math.max(0,Math.sin(Math.max(e,0)*DEG))+.50572*Math.pow(Math.max(e,0)+6.07995,-1.6364)),r=Math.exp(-EXT[0]*m),g=Math.exp(-EXT[1]*m),b=Math.exp(-EXT[2]*m),k=Math.max(r,g,b);return out.setRGB(r/k,g/k,b/k);}
const NOISE2=`float hash12(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float vnoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash12(i),hash12(i+vec2(1,0)),f.x),mix(hash12(i+vec2(0,1)),hash12(i+vec2(1,1)),f.x),f.y);}`;
const SKY_FRAG=`varying vec3 vDir;uniform float uTime,uNight,uCover;uniform vec3 uSun,uMoon,uZenith,uHorizon,uFog,uSunset,uSunColor,uMoonColor,uCloudLit,uCloudShade;
${NOISE2}
float hash13(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
const mat2 ROT=mat2(1.6,1.2,-1.2,1.6);
float fbm(vec2 p,int o){float s=0.,a=.5;for(int i=0;i<5;i++){if(i>=o)break;s+=vnoise(p)*a;p=ROT*p+vec2(3.1,1.7);a*=.5;}return s;}
void main(){vec3 d=normalize(vDir);float y=d.y,h=max(y,0.),sd=dot(d,uSun);
 vec3 col=mix(uHorizon,uZenith,pow(h,.45));
 // Mie forward scattering around the sun.
 float fs=max(sd,0.);col+=uSunColor*(pow(fs,10.)*.05+pow(fs,90.)*.12);
 #ifndef ENV_SKY
 col+=uSunColor*smoothstep(.99988,.99994,sd)*14.;
 #endif
 // Night: stars on a 3D cell grid (no polar pinching) and a mottled moon with a halo.
 if(uNight>.01){vec3 sp=d*230.,c=floor(sp);float r=hash13(c);if(r>.9965){vec3 o=vec3(hash13(c+7.),hash13(c+13.),hash13(c+29.))-.5;float st=smoothstep(.3,0.,length(fract(sp)-.5-o*.5));col+=st*uNight*smoothstep(0.,.2,y)*(.5+.5*sin(uTime*(1.5+r*40.)+r*90.))*mix(vec3(.8,.85,1.),vec3(1.,.9,.75),hash13(c+3.))*1.6;}
  float md=dot(d,uMoon);vec3 mp=d-uMoon*md;col+=uMoonColor*(smoothstep(.99955,.99968,md)*(.7+.3*vnoise(mp.xz*900.+mp.y*500.))*3.+pow(max(md,0.),300.)*.12+pow(max(md,0.),20.)*.015)*uNight;}
 // Clouds: a cumulus layer self-shadowed toward the sun plus faster wispy cirrus.
 vec2 cuv=d.xz/(h+.1);float fade=smoothstep(.0,.16,y);
 if(fade>0.){vec2 w=vec2(uTime*.006,uTime*.0025);vec2 p1=cuv*.55+w;float den=fbm(p1,5),th=mix(.74,.36,uCover),c1=smoothstep(th,th+.2,den)*fade;
  float den2=fbm(p1+uSun.xz*.09,3),lit=clamp(1.-(den2-den*.6)*2.-c1*.25,0.,1.);
  vec3 cc=mix(uCloudShade,uCloudLit,lit)+uSunColor*pow(fs,6.)*(1.-c1)*.5+uSunset*(1.-h)*.35*lit;
  vec2 p2=cuv*vec2(.12,.35)+w*2.2;float c2=smoothstep(.55,.85,fbm(p2,3))*.42*fade*(1.-c1);
  col=mix(col,uCloudLit*1.05+uSunset*.3,c2);col=mix(col,cc,c1*.94);}
 // Haze toward the horizon matches the scene fog; a warm dusk band glows above it toward the sun.
 col=mix(col,uFog,pow(1.-h,8.)*.92);
 vec2 dh=normalize(d.xz+1e-4),sh=normalize(uSun.xz+1e-4);col+=uSunset*pow(dot(dh,sh)*.5+.5,3.)*pow(1.-h,5.)*.6;
 if(y<0.)col=mix(uFog,uFog*.75,smoothstep(0.,-.4,y));
 gl_FragColor=vec4(col,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
// River: summed travelling waves (+z flow) plus scrolling noise ripples, Fresnel sky reflection, sharp sun glints,
// deep-to-shallow tint across the channel and foam along the banks. Single pass, no render targets.
const WATER_VERT=`varying vec2 vUv;varying vec3 vWorld;uniform float uTime;
#include <fog_pars_vertex>
void main(){vUv=uv;vec4 w=modelMatrix*vec4(position,1.);w.y+=sin(w.x*1.3+uTime*1.1)*sin(w.z*.37-uTime*1.4)*.018;vWorld=w.xyz;vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`;
const WATER_FRAG=`varying vec2 vUv;varying vec3 vWorld;uniform float uTime,uDay;uniform vec3 uSun,uSunColor,uZenith,uHorizon,uMoon,uMoonColor;
#include <fog_pars_fragment>
${NOISE2}
vec2 wave(vec2 p,vec2 dir,float f,float a,float s){vec2 k=normalize(dir)*f;return k*a*cos(dot(k,p)-uTime*s);}
void main(){vec2 p=vWorld.xz;float dist=length(cameraPosition-vWorld),across=abs(vUv.x-.5)*2.;
 vec2 g=wave(p,vec2(.15,1.),1.1,.05,1.6)+wave(p,vec2(-.4,1.),1.9,.03,2.3)+wave(p,vec2(.6,1.),3.1,.016,3.1)+wave(p,vec2(-.2,.9),5.3,.009,4.2)+wave(p,vec2(.9,.5),7.7,.005,5.5);
 vec2 q=p*vec2(1.6,.9)-vec2(0.,uTime*1.1);float e=.08,n0=vnoise(q),nx=vnoise(q+vec2(e,0.)),nz=vnoise(q+vec2(0.,e));g+=vec2(nx-n0,nz-n0)/e*.045;
 g*=1./(1.+dist*.03);g*=1.-across*.4;
 vec3 N=normalize(vec3(-g.x,1.,-g.y)),V=normalize(cameraPosition-vWorld),R=reflect(-V,N);R.y=abs(R.y);
 float F=.02+.98*pow(1.-max(dot(N,V),0.),5.);
 vec3 sky=mix(uHorizon,uZenith,pow(R.y,.5));
 float depth=1.-across*across;vec3 body=mix(vec3(.05,.075,.052),vec3(.01,.03,.034),smoothstep(.15,.85,depth))*(.12+uDay*.95);
 vec3 col=mix(body,sky*.72,min(F,.72));
 float sr=max(dot(R,uSun),0.);col+=uSunColor*(pow(sr,1200.)*5.+pow(sr,140.)*.22)*(1.-across*.5);
 col+=uMoonColor*pow(max(dot(R,uMoon),0.),600.)*1.2;
 // Foam: churn along both banks and a few drifting streaks mid-stream.
 float fn=vnoise(vec2(p.x*2.6,p.y*.7-uTime*1.3))*.6+vnoise(p*vec2(5.,1.8)-vec2(0.,uTime*2.))*.4;
 float foam=smoothstep(.8,.97,across)*smoothstep(.35,.7,fn)+smoothstep(.8,.92,vnoise(p*vec2(1.2,.25)-vec2(0.,uTime*1.4)))*smoothstep(.75,.3,across)*.22;
 col=mix(col,vec3(.75,.8,.8)*(.1+uDay*.85),clamp(foam,0.,1.)*.85);
 gl_FragColor=vec4(col,clamp(mix(.94,.62,smoothstep(.86,1.,across))+foam*.3,0.,1.));
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 #include <fog_fragment>
}`;
function blend3(arr,twi,day,out){return out.copy(arr[0]).lerp(arr[1],twi).lerp(arr[2],day);}
export function createAtmosphere(scene,settings={}){
 const sunDirection=new T.Vector3(0,1,0),moonDirection=new T.Vector3(0,-1,0),sunColor=new T.Color(1,1,1),moonColor=P.moon.clone(),skyColor=new T.Color(),groundColor=new T.Color(),fogColor=new T.Color(),zenithColor=new T.Color(),horizonColor=new T.Color(),sunsetColor=new T.Color(),tmp=new T.Color(),tint=new T.Color();
 const atm={sunDirection,moonDirection,sunColor,moonColor,skyColor,groundColor,fogColor,zenithColor,horizonColor,daylight:1,sunIntensity:3.2,moonIntensity:0,hemiIntensity:1.3,exposure:1,cloudCover:.42,hour:12};
 function light(hour,biome){sunPath(hour,sunDirection);moonDirection.copy(sunDirection).negate();moonDirection.x*=.9;moonDirection.normalize();const sy=sunDirection.y,day=smooth(-.04,.35,sy),twi=smooth(-.3,.02,sy),dusk=Math.exp(-(((sy-.03)/.13)**2));
  atm.daylight=smooth(-.12,.3,sy);sunTint(sy,sunColor);atm.sunIntensity=3.2*smooth(-.015,.5,sy);atm.moonIntensity=.35*smooth(-.05,.25,moonDirection.y)*(1-day);
  blend3(P.zenith,twi,day,zenithColor);blend3(P.horizon,twi,day,horizonColor);horizonColor.lerp(tmp.copy(P.sunset).multiplyScalar(.5+.4*day),dusk*.42);sunsetColor.copy(P.sunset).multiplyScalar(dusk*1.1*smooth(-.25,0,sy));
  blend3(P.hemiSky,twi,day,skyColor).lerp(tmp.setRGB(.95,.72,.55),dusk*.45);blend3(P.hemiGround,twi,day,groundColor);atm.hemiIntensity=.22+.95*day+.25*twi*(1-day);
  fogColor.copy(horizonColor).lerp(sunsetColor,.12);
  // Region haze: frost pales, mire greens, ash browns the horizon, scaled to the current brightness so nights stay dark.
  if(biome)for(const k in BIOME_FOG){const w=clamp(Number(biome[k])||0);if(w<=.001)continue;const lum=c=>c.r*.2126+c.g*.7152+c.b*.0722,f=lum(fogColor)/lum(BIOME_FOG[k]);tint.copy(BIOME_FOG[k]).multiplyScalar(f);fogColor.lerp(tint,w*.85);horizonColor.lerp(tint,w*.85);groundColor.lerp(tmp.copy(BIOME_GROUND[k]).multiplyScalar(.25+.75*day),w*.7);}
  if(biome?.coast>0)zenithColor.lerp(tmp.setRGB(.043,.31,.56),clamp(biome.coast)*day*.35);
  if(biome?.bloom>0){
    const v=clamp(biome.bloom);
    zenithColor.lerp(tmp.setRGB(.057,.039,.24),v*day*.92);
    skyColor.lerp(tmp.setRGB(.43,.33,.7),v*day*.8);
    fogColor.multiplyScalar(1-v*.65);horizonColor.multiplyScalar(1-v*.61);
    atm.sunIntensity*=1-v*.69;
  }
  if(biome?.storm>0){
    const v=clamp(biome.storm);
    zenithColor.lerp(tmp.setRGB(.011,.016,.073),v*.98);
    skyColor.lerp(tmp.setRGB(.36,.44,.73),v*day*.84);
    fogColor.multiplyScalar(1-v*.76);horizonColor.multiplyScalar(1-v*.74);
    atm.sunIntensity*=1-v*.72;
  }
  atm.exposure=.85+.15*day+.05*dusk;}
 // Sky dome: gradient + Mie halo + dusk band, sun and moon discs, twinkling stars and two lit cloud layers, hazed into the fog.
 const u={uTime:{value:0},uSun:{value:sunDirection},uMoon:{value:moonDirection},uZenith:{value:zenithColor},uHorizon:{value:horizonColor},uFog:{value:fogColor},uSunset:{value:sunsetColor},uSunColor:{value:new T.Color()},uMoonColor:{value:new T.Color()},uCloudLit:{value:new T.Color()},uCloudShade:{value:new T.Color()},uNight:{value:0},uCover:{value:atm.cloudCover}};
 const skyVert='varying vec3 vDir;void main(){vDir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
 const skyMaterial=env=>new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:u,defines:env?{ENV_SKY:1}:{},vertexShader:skyVert,fragmentShader:SKY_FRAG});
 const sky=new T.Mesh(new T.SphereGeometry(460,40,24),skyMaterial(false));sky.renderOrder=-10;sky.frustumCulled=false;scene.add(sky);
 // A copy without the sun disc for the PMREM environment (avoids a double highlight next to the directional light).
 const envScene=new T.Scene(),envSky=new T.Mesh(sky.geometry,skyMaterial(true));envSky.frustumCulled=false;envScene.add(envSky);
 // River surface (same span as before: tarn outflow to the southern edge).
 const wu=T.UniformsUtils.merge([T.UniformsLib.fog,{uTime:{value:0},uDay:{value:1}}]);Object.assign(wu,{uSun:u.uSun,uSunColor:u.uSunColor,uZenith:u.uZenith,uHorizon:u.uHorizon,uMoon:u.uMoon,uMoonColor:u.uMoonColor});
 const riverLength=300-RIVER.north,river=new T.Mesh(new T.PlaneGeometry(11.7,riverLength,12,Math.round(riverLength/2.4)),new T.ShaderMaterial({transparent:true,depthWrite:false,fog:true,uniforms:wu,vertexShader:WATER_VERT,fragmentShader:WATER_FRAG}));
 river.rotation.x=-Math.PI/2;river.position.set(RIVER.x,.06,(RIVER.north+300)/2);scene.add(river);
 // Warm pools of light at doors make interiors legible without a light per prop.
 const lanterns=[];for(const [x,z]of [[-7,13],[7,13],[-11,-15],[11,-14],[-111,-93],[97,-120]]){const l=new T.PointLight(0xffc780,5,13,2);l.position.set(x,2.4,z);scene.add(l);lanterns.push(l);}
 light(12,null);
 atm.update=function(time,hour,cameraPosition,biome){if(!Number.isFinite(hour))hour=12;atm.hour=hour;light(hour,biome);const si=atm.sunIntensity,mi=atm.moonIntensity;
  u.uTime.value=time;u.uNight.value=1-smooth(0,.6,atm.daylight);u.uCover.value=clamp(atm.cloudCover+(biome?.storm||0)*.48);u.uSunColor.value.copy(sunColor).multiplyScalar(si/3.2);u.uMoonColor.value.copy(moonColor).multiplyScalar(.35+mi*1.8);
  u.uCloudLit.value.copy(sunColor).multiplyScalar(si*.3).add(tmp.copy(zenithColor).multiplyScalar(.25)).add(tmp.copy(horizonColor).multiplyScalar(.4)).add(tmp.copy(moonColor).multiplyScalar(mi*.2));
  u.uCloudShade.value.copy(horizonColor).multiplyScalar(.55).add(tmp.copy(zenithColor).multiplyScalar(.35)).add(tmp.copy(sunColor).multiplyScalar(si*.05)).add(tmp.copy(moonColor).multiplyScalar(mi*.06));
  sunUniforms.direction.value.copy(sunDirection);sunUniforms.color.value.copy(sunColor).multiplyScalar(si/3.2);
  if(cameraPosition)sky.position.copy(cameraPosition);wu.uTime.value=time;wu.uDay.value=atm.daylight;
  const night=1-atm.daylight;for(const l of lanterns){const x=l.position.x;l.intensity=(1.5+night*6)*(1+Math.sin(time*9.3+x)*.04+Math.sin(time*23.7+x*1.7)*.03+Math.sin(time*2.1+x*.3)*.03);}};
 // PMREM environment from the sky (no sun disc); call every few seconds of game time on high/ultra, never per frame.
 let pmrem=null,envTarget=null;
 atm.updateEnvironment=function(renderer,size=128){pmrem??=new T.PMREMGenerator(renderer);const next=pmrem.fromScene(envScene,0,.1,600,{size});envTarget?.dispose();envTarget=next;return next.texture;};
 atm.dispose=function(){for(const o of [sky,river,...lanterns])o.removeFromParent();sky.geometry.dispose();sky.material.dispose();envSky.material.dispose();river.geometry.dispose();river.material.dispose();envTarget?.dispose();pmrem?.dispose();};
 Object.assign(atm,{sky,envScene,river,lanterns,uniforms:u});
 return atm;
}
