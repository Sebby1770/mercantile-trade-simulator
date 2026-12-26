import {MathUtils} from '../vendor/three.module.js';
import {blocksAt,surfaceAt} from './world.js';

const {clamp}=MathUtils;
const icon=path=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.65" aria-hidden="true">${path}</svg>`;
const shutter=icon('<path d="M3 6h4l2-3h6l2 3h4a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1Z"/><circle cx="12" cy="12.6" r="4.2"/>');
const thirds=icon('<rect x="2" y="3" width="20" height="18" rx="1"/><path d="M8.7 3v18M15.3 3v18M2 9h20M2 15h20"/>');
const reset=icon('<path d="M3 5v6h6M3 11a9 9 0 1 1 2 7"/>');
const exit=icon('<path d="m6 6 12 12M18 6 6 18"/>');

export function createPostcard({camera,renderer,render,world,close}) {
  const panel=document.createElement('section');
  panel.id='postcard';panel.hidden=true;panel.setAttribute('aria-label','Photo mode');
  panel.innerHTML=`
    <div class="pc-view" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
    <header><img src="assets/crest.svg" alt=""><div><span>ELDERWOOD</span><strong>Photo mode</strong></div></header>
    <button class="pc-exit" title="Back to game (Esc or P)" aria-label="Back to game">${exit}<span>Back to game</span></button>
    <div class="pc-tools">
      <div class="pc-hint"></div>
      <div class="pc-row">
        <button class="pc-grid" aria-label="Composition grid" aria-pressed="false" title="Composition grid (G)">${thirds}</button>
        <button class="pc-reset" aria-label="Reset view" title="Reset view (R)">${reset}</button>
        <label class="pc-distance">Distance <output></output><input type="range" aria-label="Camera distance" min="2" max="12" step=".1"></label>
        <label class="pc-fov">Field of view <output></output><input type="range" aria-label="Field of view" min="22" max="92" step="1"></label>
        <button class="pc-save" title="Save PNG (S)">${shutter} Save PNG</button>
      </div>
      <div class="pc-result" role="status"></div>
    </div>`;
  document.body.append(panel);
  const el=selector=>panel.querySelector(selector);
  const view=el('.pc-view'),grid=el('.pc-grid'),save=el('.pc-save'),result=el('.pc-result');
  const distance=el('.pc-distance input'),fov=el('.pc-fov input');
  const pointers=new Map();
  let saved=null,riding=false,yaw=0,pitch=0,queued=0,previousFocus;
  function draw(){
    queued=0;
    if(!saved)return;
    camera.fov=Number(fov.value);
    if(riding){
      const {x,y,z}=saved.center;
      const dx=Math.sin(yaw),dz=Math.cos(yaw);
      const requested=Number(distance.value);
      const wanted=Math.cos(pitch)*requested;
      let horizontal=wanted;
      // Shorten the sight line at walls. Raise the camera in narrow alleys
      // to avoid backing into the rider when the wall is very close.
      for(let d=.25;d<horizontal+.11;d+=.11){
        if(!saved.sailing&&blocksAt(x+dx*d,z+dz*d,world.colliders,.19)){
          horizontal=Math.max(.16,d-.16);
          break;
        }
      }
      const cx=x+dx*horizontal,cz=z+dz*horizontal;
      const lift=horizontal<wanted&&horizontal<2?Math.sqrt(4-horizontal*horizontal)+.28*(2-horizontal):-1.25;
      const cy=Math.max(saved.sailing?.18:surfaceAt(cx,cz)+.35,y+requested*Math.sin(pitch),y+lift);
      camera.position.set(cx,cy,cz);
      camera.rotation.set(-Math.atan2(cy-y,horizontal),yaw,0,'YXZ');
      el('.pc-distance output').textContent=Math.hypot(horizontal,cy-y).toFixed(1)+' m';
    }else{
      camera.position.copy(saved.eye);
      camera.rotation.set(pitch,yaw,0,'YXZ');
    }
    el('.pc-fov output').textContent=fov.value+'°';
    camera.updateProjectionMatrix();
    render();
  }
  function redraw(){
    if(saved&&!queued)queued=requestAnimationFrame(draw);
  }
  function resetView(){
    yaw=saved.yaw;
    pitch=riding?.145:saved.pitch;
    distance.value=saved.sailing?10.6:view.clientWidth<680?8.1:6.8;
    fov.value=riding?49:saved.fov;
    redraw();
  }
  function pan(dx,dy){
    const factor=Number(fov.value)*Math.PI/(180*Math.max(200,view.clientHeight));
    yaw-=dx*factor*(riding?2.25:1.16);
    pitch=riding?clamp(pitch+dy*factor*1.67,-.34,1.38):clamp(pitch-dy*factor,-1.5,1.5);
    redraw();
  }
  function zoom(factor){
    const control=riding?distance:fov;
    control.value=Number(control.value)*factor;
    redraw();
  }
  function spread(){
    const [a,b]=pointers.values();
    return Math.max(1,Math.hypot(a.x-b.x,a.y-b.y));
  }
  view.onpointerdown=e=>{
    if(e.button!==0||pointers.size>=2)return;
    view.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  };
  view.onpointermove=e=>{
    const p=pointers.get(e.pointerId);
    if(!p)return;
    const previous=pointers.size===2?spread():0;
    const dx=e.clientX-p.x,dy=e.clientY-p.y;
    p.x=e.clientX;p.y=e.clientY;
    if(previous)zoom(previous/spread());
    else pan(dx,dy);
  };
  view.onpointerup=view.onpointercancel=view.onlostpointercapture=e=>pointers.delete(e.pointerId);
  view.addEventListener('wheel',e=>{
    e.preventDefault();
    zoom(Math.exp(clamp(e.deltaY*(e.deltaMode?18:1)*.0017,-.32,.32)));
  },{passive:false});
  distance.oninput=fov.oninput=redraw;
  grid.onclick=()=>grid.setAttribute('aria-pressed',String(view.classList.toggle('ruled')));
  el('.pc-reset').onclick=resetView;
  el('.pc-exit').onclick=close;
  save.onclick=()=>{
    if(!saved||save.disabled)return;
    const session=saved;
    const canvas=renderer.domElement;
    const size=canvas.width+' × '+canvas.height;
    save.disabled=true;
    result.textContent='Preparing PNG…';
    function finish(message){
      if(session===saved){result.textContent=message;save.disabled=false;}
    }
    const failed='Could not save this photo. Try again.';
    try{
      // WebGL discards its drawing buffer after compositing. Redraw and
      // start the read in this same event, without the DOM guides or HUD.
      cancelAnimationFrame(queued);
      draw();
      canvas.toBlob(blob=>{
        if(!blob){finish(failed);return;}
        const url=URL.createObjectURL(blob);
        const link=document.createElement('a');
        link.download='Elderwood-Day-'+session.day+'-'+Date.now()+'.png';
        link.href=url;
        document.body.append(link);link.click();link.remove();
        setTimeout(()=>URL.revokeObjectURL(url),30000);
        finish('PNG ready · '+size);
      },'image/png');
    }catch{finish(failed);}
  };
  function key(e){
    if(!saved||e.ctrlKey||e.metaKey||e.altKey)return;
    e.stopImmediatePropagation();
    if(e.code==='Escape'||e.code==='KeyP'){
      e.preventDefault();
      if(!e.repeat)close();
      return;
    }
    if(e.target.type==='range'&&e.code.startsWith('Arrow'))return;
    if(e.code==='Tab'){
      const controls=[...panel.querySelectorAll('button:enabled,input')].filter(c=>c.offsetWidth);
      const first=controls[0],last=controls.at(-1);
      if(e.shiftKey&&(e.target===panel||e.target===first)){e.preventDefault();last.focus();}
      else if(!e.shiftKey&&e.target===last){e.preventDefault();first.focus();}
      return;
    }
    const step=e.shiftKey?55:17;
    switch(e.code){
      case 'ArrowLeft':pan(-step,0);break;
      case 'ArrowRight':pan(step,0);break;
      case 'ArrowUp':pan(0,-step);break;
      case 'ArrowDown':pan(0,step);break;
      case 'Equal':case 'NumpadAdd':zoom(.9);break;
      case 'Minus':case 'NumpadSubtract':zoom(1.1);break;
      case 'KeyS':if(!e.repeat)save.click();break;
      case 'KeyG':if(!e.repeat)grid.click();break;
      case 'KeyR':resetView();break;
      default:return;
    }
    e.preventDefault();
  }
  function open(state,mounted){
    if(saved)return;
    riding=mounted;
    const {x,z}=state.position;
    previousFocus=document.activeElement;
    saved={
      eye:camera.position.clone(),rotation:camera.quaternion.clone(),fov:camera.fov,
      yaw:camera.rotation.y,pitch:camera.rotation.x,day:state.day,
      sailing:state.coast.sailing,center:{x,y:state.coast.sailing?1.72:surfaceAt(x,z)+1.55,z},
      visibility:camera.children.map(child=>[child,child.visible])
    };
    for(const [child] of saved.visibility)child.visible=false;
    panel.hidden=false;
    el('.pc-distance').hidden=!riding;
    el('.pc-hint').textContent=(riding?'Drag to orbit':'Drag to look around')+'   ·   Scroll or pinch to zoom';
    result.textContent='';save.disabled=false;
    resetView();
    cancelAnimationFrame(queued);draw();
    window.addEventListener('keydown',key,true);
    window.addEventListener('resize',redraw);
    panel.tabIndex=-1;
    panel.focus({preventScroll:true});
  }
  function hide(){
    if(!saved)return;
    window.removeEventListener('keydown',key,true);
    window.removeEventListener('resize',redraw);
    cancelAnimationFrame(queued);queued=0;
    pointers.clear();panel.hidden=true;
    view.classList.remove('ruled');grid.setAttribute('aria-pressed','false');
    camera.position.copy(saved.eye);
    camera.quaternion.copy(saved.rotation);
    camera.fov=saved.fov;
    camera.updateProjectionMatrix();
    for(const [child,visible] of saved.visibility)child.visible=visible;
    saved=null;
    previousFocus?.focus({preventScroll:true});
  }
  return {open,hide,get active(){return !!saved;}};
}
