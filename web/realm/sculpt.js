import * as T from '../vendor/three.module.js';
const sphere=new T.SphereGeometry(1,12,8),box=new T.BoxGeometry(1,1,1),cylinder=new T.CylinderGeometry(1,1,1,12),cone=new T.ConeGeometry(1,1,12),rock=new T.DodecahedronGeometry(1,0),octa=new T.OctahedronGeometry(1,0);
for(const shape of [sphere,box,cylinder,cone,rock,octa])shape.userData.shared=true;
export {cone,cylinder};
const cache=new Map();
export function mat(color,metal=0,glow=0){const key=color+':'+metal+':'+glow;if(!cache.has(key))cache.set(key,new T.MeshStandardMaterial({color,roughness:metal?.3:.82,metalness:metal,emissive:glow?color:0,emissiveIntensity:glow}));return cache.get(key);}
export function mesh(parent,geometry,material,x=0,y=0,z=0,sx=1,sy=sx,sz=sx){const m=new T.Mesh(geometry,typeof material==='number'?mat(material):material);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
export const cube=(p,c,x,y,z,w,h,d)=>mesh(p,box,c,x,y,z,w,h,d);
export const orb=(p,c,x,y,z,r,h=r,d=r)=>mesh(p,sphere,c,x,y,z,r,h,d);
export const rod=(p,c,x,y,z,r,h)=>mesh(p,cylinder,c,x,y,z,r,h,r);
export const gem=(p,c,x,y,z,sx,sy=sx,sz=sx)=>mesh(p,octa,c,x,y,z,sx,sy,sz),stone=(p,c,x,y,z,sx,sy=sx,sz=sx)=>mesh(p,rock,c,x,y,z,sx,sy,sz);
export function beam(p,c,a,b,r=.02){const d=new T.Vector3(...b).sub(new T.Vector3(...a));const m=mesh(p,cylinder,c,...new T.Vector3(...a).addScaledVector(d,.5).toArray(),r,d.length(),r);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return m;}

export const sides = [-1, 1];
export function joint(parent, name, x=0, y=0, z=0) {
  const g = new T.Group();
  g.name = name;
  g.position.set(x,y,z);
  parent.add(g);
  return g;
}

// A stack of elliptical cross sections from hem to neckline. Sway the centres
// to curve a horn or crook a hat. Pleats follow the cut of the garment.
export function loft(parent, material, rows, n=12, pleat=0) {
  const positions=[], indices=[];
  for (const [j, [y,rx,rz,x=0,z=0]] of rows.entries()) {
    for(let i=0; i<n; i++) {
      const a=i*2*Math.PI/n, fold=i%2?1-pleat:1;
      positions.push(x+Math.sin(a)*rx*fold,y,z+Math.cos(a)*rz*fold);
      if (!j) continue;
      const a0=(j-1)*n+i,b0=(j-1)*n+(i+1)%n;
      indices.push(a0,b0,a0+n, b0,b0+n,a0+n);
    }
  }
  const k=(rows.length-1)*n;
  for(let i=1;i<n-1;i++)indices.push(0,i+1,i,k,k+i,k+i+1);
  const geo=new T.BufferGeometry();
  geo.setIndex(indices);
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.computeVertexNormals();
  return mesh(parent,geo,material);
}

// A small bevel gives metal, leather and inset heraldry their own rim light.
export function relief(parent,c,outline,x,y,z,depth=.025,bevel=.005) {
  const shape = new T.Shape(outline.map(([u,v])=>new T.Vector2(u,v)));
  const geo=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelThickness:bevel,bevelSize:bevel,bevelSegments:1});
  return mesh(parent,geo,c,x,y,z);
}
export function hoop(g,c,x,y,z,r,t=.012) {
  return mesh(g,new T.TorusGeometry(r,t,6,32),c,x,y,z);
}
export function spike(g,c,a,b,r) {
  const d=new T.Vector3(...b).sub(new T.Vector3(...a));
  const tip=mesh(g,cone,c,...new T.Vector3(...a).addScaledVector(d,.5).toArray(),r,d.length(),r);
  tip.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());
  return tip;
}

// Bake the rigid pieces of each joint into a vertex-coloured mesh per finish.
// No per-frame updates or extra draw calls for buttons, teeth or ornament.
const finishes = new Map();
export function batchRig(root, moving=new Set()) {
  const batches=new Map();
  for (const piece of [...root.children]) {
    if (piece.isGroup) { batchRig(piece,moving); continue; }
    if (!piece.isMesh || moving.has(piece) || piece.material.vertexColors || piece.material.transparent || piece.material.map) continue;
    const {emissiveIntensity:glow,metalness:metal,roughness}=piece.material;
    const finish=[metal,roughness,glow,piece.material.emissive.getHex()].join();
    if(!batches.has(finish))batches.set(finish,[]);
    batches.get(finish).push(piece);
  }
  const normal=new T.Matrix3(), v=new T.Vector3();
  for (const [finish,parts] of batches) {
    if (parts.length<2) continue;
    const pos=[],norm=[],colors=[],ix=[];
    if(!finishes.has(finish)){
      const material=parts[0].material.clone();
      material.vertexColors=true;
      material.color.set(0xffffff);
      finishes.set(finish,material);
    }
    for (const p of parts) {
      p.updateMatrix();
      normal.getNormalMatrix(p.matrix);
      const {attributes,index}=p.geometry, offset=pos.length/3;
      const {r,g,b}=p.material.color;
      for(let j=0;j<attributes.position.count;j++) {
        v.fromBufferAttribute(attributes.position,j).applyMatrix4(p.matrix);
        pos.push(v.x,v.y,v.z);
        v.fromBufferAttribute(attributes.normal,j).applyNormalMatrix(normal);
        norm.push(v.x,v.y,v.z);
        colors.push(r,g,b);
      }
      for(let j=0;j<(index?.count??attributes.position.count);j++)ix.push(offset+(index?index.getX(j):j));
      p.removeFromParent();
    }
    const geo=new T.BufferGeometry();
    for(const [name,data] of [['position',pos],['normal',norm],['color',colors]])geo.setAttribute(name,new T.Float32BufferAttribute(data,3));
    geo.setIndex(ix);
    mesh(root,geo,finishes.get(finish));
  }
  return root;
}
