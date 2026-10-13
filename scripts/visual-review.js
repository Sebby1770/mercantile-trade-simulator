// Local visual harness. From the repository root: python3 -m http.server 4174
// Open /scripts/visual-review.html. This page is excluded from the published build.
import * as T from '../web/vendor/three.module.js';
import {animalModel,animateAnimal,villagerModel,animateVillager} from '../web/realm/inhabitants.js';
import {enemyModel,disposeModel} from '../web/realm/models.js';
import {createSpellEffects} from '../web/realm/spell-effects.js';
import {createPostProcessing} from '../web/realm/postprocessing.js';
const $=s=>document.querySelector(s),errors=[];
addEventListener('error',e=>{$('#errors').textContent=errors.concat(e.message).join('\n');errors.push(e.message);});
const scene=new T.Scene();scene.background=new T.Color(0x172522);scene.fog=new T.Fog(0x172522,15,45);
const renderer=new T.WebGLRenderer({canvas:$('#review'),antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
const camera=new T.PerspectiveCamera(38,innerWidth/innerHeight,.1,70);camera.position.set(1.2,3.7,12.8);camera.lookAt(0,1.05,0);
scene.add(new T.HemisphereLight(0xe0e9e5,0x4b4435,1.8));const sun=new T.DirectionalLight(0xffe4c1,3.1);sun.position.set(-3,7,5);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-7,right:7,top:5,bottom:-5});sun.shadow.normalBias=.025;scene.add(sun);const rim=new T.DirectionalLight(0x9bceda,1.4);rim.position.set(3,4,-4);scene.add(rim);
const floor=new T.Mesh(new T.PlaneGeometry(100,100),new T.MeshStandardMaterial({color:0x2c3e35,roughness:.94}));floor.rotation.x=-Math.PI/2;floor.position.y=-.07;floor.receiveShadow=true;scene.add(floor);
const settings={quality:'high'},post=createPostProcessing(renderer,scene,camera,settings),fx=createSpellEffects(scene,settings),models=[],pedestals=[];let view='wildlife',walking=false,time=0,last=performance.now(),pulse=0;
for(let i=0;i<4;i++){const m=new T.Mesh(new T.CylinderGeometry(.82,.85,.07,48),new T.MeshStandardMaterial({color:0x526054,roughness:.85}));m.position.set((i-1.5)*2.3,-.03,0);m.receiveShadow=true;scene.add(m);pedestals.push(m);}
const people=[{id:'rowan',role:'merchant',color:0x53694e},{id:'elin',role:'herbalist',color:0x697548},{id:'gareth',role:'smith',color:0x6c6860},{id:'brenna',role:'herbalist',color:0x697548,town:'frostwatch'}];
function show(next){for(const m of models){if(view==='wolves')disposeModel(m);else m.removeFromParent();}models.length=0;fx.clear();view=next;pulse=0;let labels;
 if(view==='wildlife'){labels=['Red deer','Meadow sheep','Woodland rabbit','Village hen'];['deer','sheep','rabbit','chicken'].forEach((k,i)=>models.push(animalModel(k,i)));}
 if(view==='villagers'){labels=['Rowan · merchant','Elin · herbalist','Gareth · smith','Brenna · Frostwatch'];people.forEach(p=>models.push(villagerModel(p)));}
 if(view==='wolves'){labels=['Grey wolf','Frost wolf','Grey wolf','Frost wolf'];labels.forEach((_,i)=>models.push(enemyModel(i%2?'frostwolf':'wolf')));}
 if(view==='magic')labels=['Ember & flame','Frost crystal','Living seed','Arcane orbit'];
 models.forEach((m,i)=>{m.position.x=(i-1.5)*2.3;m.rotation.y=-.5;scene.add(m);});
 $('#labels').replaceChildren(...labels.map(s=>{const e=document.createElement('span');e.textContent=s;return e;}));
 document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===view)));
}
document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>show(b.dataset.view)));
$('#quality').addEventListener('change',()=>{settings.quality=$('#quality').value;post.resize();});$('#motion').addEventListener('click',()=>{walking=!walking;$('#motion').setAttribute('aria-pressed',String(walking));});
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);post.resize();});
show('wildlife');
function frame(now){requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000);last=now;time+=dt;
 models.forEach((m,i)=>{if(view==='wildlife')animateAnimal(m,time,walking);else if(view==='villagers')animateVillager(m,time,true);else{m.userData.legs.forEach((l,j)=>l.rotation.x=walking?Math.sin(time*6+(j===0||j===3?0:Math.PI))*.4:0);}m.rotation.y=-.5+Math.sin(time*.22+i*.2)*.16;});
 const projectiles=view==='magic'?['fire','ice','nature','arcane'].map((element,i)=>({id:i,element,color:[0xff853e,0x8edcf0,0x9edb72,0xb397ff][i],x:(i-1.5)*2.3,y:1.2,z:0,dx:.3,dy:0,dz:1,speed:8})):[];
 if(view==='magic'){pulse-=dt;if(pulse<=0){pulse=2.8;projectiles.forEach(p=>fx.rune({x:p.x,y:.05,z:0},.65,p.color,2.7,{expand:false}));}}
 fx.update(dt,{projectiles,player:{x:0,z:8,y:1.5},enemies:[]});post.render(dt);$('#status').textContent=`Live game assets · ${settings.quality} quality · ${renderer.info.render.calls} draw calls · ${renderer.info.memory.geometries} geometries · ${errors.length} runtime errors`;
}
requestAnimationFrame(frame);
