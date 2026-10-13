import * as T from '../vendor/three.module.js';
import {EffectComposer} from '../vendor/addons/postprocessing/EffectComposer.js';
import {RenderPass} from '../vendor/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from '../vendor/addons/postprocessing/UnrealBloomPass.js';
import {ShaderPass} from '../vendor/addons/postprocessing/ShaderPass.js';
import {OutputPass} from '../vendor/addons/postprocessing/OutputPass.js';
import {GTAOPass} from '../vendor/addons/postprocessing/GTAOPass.js';
// Display-space colour grade after tone mapping: warmth white balance, saturation, gentle filmic S-curve, vignette, fine grain.
const GradeShader={uniforms:{tDiffuse:{value:null},uWarmth:{value:.22},uSaturation:{value:1.06},uContrast:{value:.14},uVignette:{value:.22},uGrain:{value:.006},uTime:{value:0}},
 vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform sampler2D tDiffuse;uniform float uWarmth,uSaturation,uContrast,uVignette,uGrain,uTime;varying vec2 vUv;
float hash(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
void main(){vec4 t=texture2D(tDiffuse,vUv);vec3 c=t.rgb;
 c*=vec3(1.+uWarmth*.05,1.+uWarmth*.008,1.-uWarmth*.07);
 float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,uSaturation);
 c=clamp(c,0.,1.);c=mix(c,c*c*(3.-2.*c),uContrast);
 vec2 q=vUv-.5;c*=1.-uVignette*smoothstep(.25,.95,dot(q,q)*2.2);
 c+=(hash(gl_FragCoord.xy+fract(uTime)*157.)-.5)*uGrain*(1.-l*.6);
 gl_FragColor=vec4(c,t.a);}`};
// Quality: 'low' renders directly; 'high' adds bloom + grade; 'ultra' also GTAO (half resolution). Unknown → 'high'.
export function createPostProcessing(renderer,scene,camera,settings){const mode=()=>settings.quality==='low'?'low':settings.quality==='ultra'?'ultra':'high';
 const grade={warmth:.22,saturation:1.06,contrast:.14,vignette:.22,grain:.006};let built=null,composer=null,gradePass=null,gtao=null,time=0;
 const size=()=>[globalThis.innerWidth||1280,globalThis.innerHeight||720];
 function dispose(){if(!composer)return;for(const p of composer.passes)p.dispose?.();composer.dispose();composer=gradePass=gtao=null;built=null;}
 function build(){dispose();built=mode();if(built==='low')return;const [w,h]=size(),target=new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,samples:Math.min(4,renderer.capabilities?.maxSamples||0)});composer=new EffectComposer(renderer,target);composer.addPass(new RenderPass(scene,camera));
  if(built==='ultra'){gtao=new GTAOPass(scene,camera,w,h);const set=gtao.setSize.bind(gtao);gtao.setSize=(x,y)=>set(Math.max(1,x>>1),Math.max(1,y>>1));gtao.blendIntensity=.85;gtao.updateGtaoMaterial({radius:.6,distanceExponent:1.2,thickness:1.2,scale:1,samples:12,distanceFallOff:1});gtao.updatePdMaterial({lumaPhi:10,depthPhi:2,normalPhi:3,radius:6,rings:2,samples:12});
   // Alpha-tested cards and transparent surfaces would occlude as solid quads: hide them from the AO G-buffer.
   const hide=gtao._overrideVisibility.bind(gtao);gtao._overrideVisibility=()=>{hide();const cache=gtao._visibilityCache;scene.traverse(o=>{if(o.isMesh&&o.visible){const m=o.material;if(m&&(m.transparent||m.alphaTest>0||m.userData?.noAO)){o.visible=false;cache.push(o);}}});};composer.addPass(gtao);}
  composer.addPass(new UnrealBloomPass(new T.Vector2(w,h),.16,.35,1.35));composer.addPass(new OutputPass());gradePass=new ShaderPass(GradeShader);composer.addPass(gradePass);applyGrade();resize();}
 function applyGrade(){if(!gradePass)return;const g=gradePass.uniforms;g.uWarmth.value=grade.warmth;g.uSaturation.value=grade.saturation;g.uContrast.value=grade.contrast;g.uVignette.value=grade.vignette;g.uGrain.value=grade.grain;}
 function resize(){if(built!==mode()){build();return;}if(!composer)return;const [w,h]=size();composer.setPixelRatio(renderer.getPixelRatio());composer.setSize(w,h);}
 return{render(dt=0){if(built!==mode())build();const reset=renderer.info.autoReset;renderer.info.autoReset=false;renderer.info.reset();try{if(!composer){renderer.render(scene,camera);return;}time+=dt;gradePass.uniforms.uTime.value=time;composer.render(dt);}finally{renderer.info.autoReset=reset;}},resize,
  setGrade(o={}){if(Number.isFinite(o.exposure))renderer.toneMappingExposure=o.exposure;for(const k of Object.keys(grade))if(Number.isFinite(o[k]))grade[k]=o[k];applyGrade();},
  get mode(){return built;},dispose};}
