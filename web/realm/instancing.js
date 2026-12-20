import * as T from '../vendor/three.module.js';

// A plain material can carry all clothing, masonry or wood tints of the same
// finish in one draw. Textures, custom shaders and emissive effects stay split.
export function batchWorld(scene, root, fireflies) {
  const batches = new Map(), finishes = new Map(), dynamic = [], forest = [];
  root.updateMatrixWorld(true);
  root.traverse(o => {
    if (!o.isMesh) return;
    let owner = o;
    while (owner !== root && !owner.userData.dynamic) owner = owner.parent;
    const moving = owner !== root;
    let mat = o.material;
    const tint = mat.userData.tintable;
    if (tint) {
      const key = mat.roughness + ':' + mat.metalness;
      if (!finishes.has(key)) {
        const base = mat.clone();
        base.color.set(0xffffff);
        finishes.set(key, base);
      }
      mat = finishes.get(key);
    }
    const key = [o.geometry.id, mat.id, moving, o.castShadow].join(':');
    if (!batches.has(key)) {
      batches.set(key, {geo:o.geometry, mat, items:[], moving, tint, shadow:o.castShadow});
    }
    batches.get(key).items.push({o, owner, night:fireflies.includes(o)});
  });
  for (const b of batches.values()) {
    const mesh = new T.InstancedMesh(b.geo, b.mat, b.items.length);
    mesh.castShadow = b.shadow;
    mesh.receiveShadow = true;
    if (b.mat.userData.depthMaterial) mesh.customDepthMaterial = b.mat.userData.depthMaterial;
    scene.add(mesh);
    if (b.moving) {
      mesh.frustumCulled = false;
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
      b.mesh = mesh;
      for (const {o} of b.items) o.visible = false;
      dynamic.push(b);
    } else {
      b.items.forEach(({o}, i) => {
        mesh.setMatrixAt(i, o.matrixWorld);
        if (b.tint) mesh.setColorAt(i, o.material.color);
        o.removeFromParent();
      });
      mesh.computeBoundingSphere();
      // Forest batches span the entire world. Only submit trees in sight,
      // refreshing when the player crosses a 12 m cell. Compacting whole
      // trees keeps trunks, shadows and animated foliage together.
      if (b.mat.userData.depthMaterial && b.items.length > 10) {
        forest.push({mesh, items:b.items.map(({o})=>o.matrixWorld)});
        mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
      }
    }
  }

  // Pack visible rigs only, instead of submitting every distant villager and
  // animal as a zero-scale instance. Keep the interaction transforms alive.
  let cellX,cellZ;
  return function updateDynamic(daylight, player) {
    if (player && (Math.floor(player.x/12)!==cellX || Math.floor(player.z/12)!==cellZ)) {
      cellX=Math.floor(player.x/12);
      cellZ=Math.floor(player.z/12);
      const x=12*cellX+6,z=12*cellZ+6;
      for (const {mesh, items} of forest) {
        let count=0;
        for (const matrix of items) {
          const m=matrix.elements;
          if ((m[12]-x)**2+(m[14]-z)**2 < 206**2) mesh.setMatrixAt(count++,matrix);
        }
        mesh.count=count;
        mesh.instanceMatrix.needsUpdate=true;
      }
    }
    root.updateMatrixWorld(true);
    for (const {mesh, items, tint} of dynamic) {
      let count = 0;
      for (const {o, owner, night} of items) {
        if (night && daylight >= .5) continue;
        if (owner !== o && !owner.visible) continue;
        const m = owner.matrixWorld.elements;
        if (player && (m[12]-player.x)**2 + (m[14]-player.z)**2 > 100**2) continue;
        mesh.setMatrixAt(count, o.matrixWorld);
        if (tint) mesh.setColorAt(count, o.material.color);
        count++;
      }
      mesh.count = count;
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
  };
}
