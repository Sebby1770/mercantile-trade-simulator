import * as T from '../vendor/three.module.js';

// Two bow waves and a turbulent central streak share one dynamic mesh.
// Sample the stern's passage in world space, so old foam follows the
// manoeuvre instead of revolving around the mast when the boat tacks.
export function createWake(scene,water){
  const history=24,bow=9,rows=history+bow+1;
  const positions=new T.BufferAttribute(new Float32Array(3*rows*2*3),3).setUsage(T.DynamicDrawUsage);
  const info=new T.BufferAttribute(new Float32Array(3*rows*2*3),3).setUsage(T.DynamicDrawUsage);
  const index=[];
  for(let band=0;band<3;band++)for(let i=0;i<rows-1;i++){
    const a=(band*rows+i)*2;
    index.push(a,a+1,a+3,a,a+3,a+2);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',positions);geo.setAttribute('foam',info);geo.setIndex(index);
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,
    uniforms:{phase:{value:0},tide:{value:0}},
    vertexShader:`
      attribute vec3 foam;
      uniform float tide;
      varying vec3 vFoam;
      #include <common>
      void main(){
        vFoam=foam;
        vec3 p=position;
        // Follow the wave phase and amplitude used by the Jade Coast ocean.
        p.y+=sin(p.z*.8+tide*1.7)*.065+sin(p.x*.6+p.z*.4-tide)*.048;
        vec4 mvPosition=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*mvPosition;
      }`,
    fragmentShader:`
      varying vec3 vFoam;
      uniform float phase;
      #include <common>
      // Continuous noise in metres of wake breaks the bow curl into
      // patches of froth that linger where the hull displaced the water.
      float hash(vec2 p){
        vec3 n=fract(p.xyx*vec3(.1031,.1030,.0973));
        n+=dot(n,n.yzx+33.33);
        return fract((n.x+n.y)*n.z);
      }
      float noise2(vec2 p){
        vec2 a=floor(p),b=fract(p);
        b=b*b*(3.-2.*b);
        return mix(mix(hash(a),hash(a+vec2(1.,0.)),b.x),
                   mix(hash(a+vec2(0.,1.)),hash(a+vec2(1.)),b.x),b.y);
      }
      void main(){
        vec2 at=vec2(2.2*vFoam.x,vFoam.y);
        float low=noise2(at*1.67+phase*.18);
        float mid=noise2(at*4.9+vec2(phase*.43,0.));
        float high=noise2(at*17.3);
        float dist=abs(vFoam.x+.41*(low-.5));
        float froth=low*.47+mid*.33+high*.20;
        float frosted=smoothstep(.39,.62,froth+.24-.46*dist);
        float fade=1.-smoothstep(.19,1.,dist);
        vec3 color=mix(vec3(.04,.56,.62),vec3(.94,1.,1.),frosted);
        gl_FragColor=vec4(color,vFoam.z*fade*(.3+.68*frosted));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  material.forceSinglePass=true;
  const foam=new T.Mesh(geo,material);foam.name='trader-wake';foam.frustumCulled=false;
  foam.renderOrder=2;foam.visible=false;scene.add(foam);
  const path=Array.from({length:history},()=>({x:0,z:0,c:0,s:0,t:0}));
  let count=0,reverse=false,travel=0;
  function clear(){foam.visible=false;count=0;}
  function update(x,z,yaw,drive,time,reducedMotion,backing){
    if(drive<.024){clear();return;}
    foam.visible=true;
    if(backing!==reverse){count=0;reverse=backing;}
    const direction=reverse?-1:1;
    const c=direction*Math.cos(yaw),s=direction*Math.sin(yaw);
    const stern=2.163,ax=x+s*stern,az=z+c*stern;
    const length=count?Math.hypot(path[0].x-ax,path[0].z-az):0;
    if(length>3.45||time<path[0].t)count=0;
    if(!count)travel=0;
    if(length>.374&&count)travel+=length;
    const travelled=travel+(count&&length<=.374?length:0);
    if(!count||length>.374){
      for(let i=Math.min(count,history-1);i>0;i--)Object.assign(path[i],path[i-1]);
      const head=path[0];
      head.x=ax;head.z=az;head.s=s;head.c=c;head.t=time;
      count=Math.min(count+1,history);
    }
    const intensity=drive**.63*(reducedMotion?.55:1);
    const phase=time*(reducedMotion?.12:.84);
    material.uniforms.phase.value=phase;
    material.uniforms.tide.value=reducedMotion?time*.28:time;
    let distanceAft=0;
    for(let i=0;i<rows;i++){
      const f=i/bow,aft=i>bow;
      const p=path[Math.min(count-1,Math.max(0,i-bow-1))];
      const fore=-2.357+f*(stern+2.357);
      if(aft){
        const prev=i-bow-2;
        const last=prev<0?null:path[Math.min(count-1,prev)];
        distanceAft+=Math.hypot(p.x-(last?last.x:ax),p.z-(last?last.z:az));
      }
      const tail=distanceAft/.43,age=aft?time-p.t:0;
      const cx=aft?p.x:x+s*fore,cz=aft?p.z:z+c*fore;
      const right=aft?p.c:c,back=aft?p.s:s;
      const spread=tail*.119+1.051+drive*.303;
      const distance=aft?spread:.457+(spread-.457)*(1-(1-f)**2.14);
      const fade=aft?Math.max(0,1-tail/history)*Math.max(0,1-age/1.87):Math.min(1,f*4);
      for(let k=0;k<3;k++){
        const mid=k===2,side=mid?0:k===0?-1:1;
        const radius=mid?.957+tail*.047:.197+Math.min(1,f)*.313+tail*.052;
        const opacity=intensity*fade*(mid?(aft?.612:Math.max(0,f-.75)*2.448):1);
        for(let j=0;j<2;j++){
          const w=2*j-1,n=(k*rows+i)*2+j;
          const u=side*distance+w*radius;
          positions.setXYZ(n,cx+u*right,water+.026+(mid?.002:0),cz-u*back);
          info.setXYZ(n,w,(aft?stern+distanceAft:fore)+k*8-travelled,opacity);
        }
      }
    }
    positions.needsUpdate=info.needsUpdate=true;
  }
  return {update,clear,dispose(){foam.removeFromParent();geo.dispose();material.dispose();}};
}
