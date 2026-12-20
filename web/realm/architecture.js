import * as T from '../vendor/three.module.js';

const sides = [-1, 1], turn = Math.PI * 2;
const wood = 0x543b2b, oak = 0x987046, stone = 0x8b9085, chalk = 0xe1d2a5;
const shadow = 0x30303b, trim = 0x746455, brass = 0xe6b75f, snow = 0xe6ecef;
const heraldry = {eldermere: 0xa62e38, mossbrook: 0x3e7040, ironhold: 0x214c6c, frostwatch: 0x395096};
const silks = new T.PlaneGeometry(1,1,8,1);
// One reusable curved panel. The hoist stays anchored to its mast.
for (let i=0; i<silks.attributes.position.count; i++) {
  const u = silks.attributes.position.getX(i) + .5;
  silks.attributes.position.setZ(i,.13 * Math.sin(u*8) * u);
  silks.attributes.position.setY(i,silks.attributes.position.getY(i) - .17 * u * u);
}
silks.computeVertexNormals();

export function architecture({placed, piece, box, cylinder, beam, sphere, coneG, octaG, road,
                              localObstacle, glow, windTime}) {
  // The same heraldic colors appear over the road, the keep and the throne.
  const cloth = new Map();
  function flag(g, town, y) {
    const color = heraldry[town.id];
    if (!cloth.has(color)) {
      const fabric = new T.MeshStandardMaterial({color, roughness: 1, side: T.DoubleSide});
      fabric.onBeforeCompile = shader => {
        shader.uniforms.windTime = windTime;
        shader.vertexShader = shader.vertexShader
          .replace('#include <common>','#include <common>\nuniform float windTime;')
          .replace('#include <begin_vertex>',`#include <begin_vertex>
            transformed.z += sin(windTime*3.-position.x*8.) * .12 * (position.x+.5);
            transformed.y += cos(windTime*2.-position.x*6.) * .06 * (position.x+.5);`);
      };
      cloth.set(color, fabric);
    }
    cylinder(g, shadow, 0, y + 1.1, 0, .058, 3.2);
    piece(g, octaG, brass, 0, y + 2.82, 0, .16,.3,.16);
    piece(g, silks, cloth.get(color), 1.42, y + 1.85, 0, 2.84,1.23,1.6);
  }

  function banner(g, town, x,y,z, w=1.2) {
    const color = heraldry[town.id];
    box(g, brass,x,y,z,1.3*w,.095,.09);
    box(g, color,x,y-1.06*w,z,w,2.1*w,.065);
    box(g, color,x,y-2.06*w,z,.707*w,.707*w,.058).rotation.z = Math.PI/4;
    for (const side of sides) {
      box(g, brass,x+side*w*.425,y-1.04*w,z+.038,.038*w,1.99*w,.02);
    }
    for (const [r,m,d] of [[.40,brass,.05],[.25,color,.07]]) {
      box(g,m,x,y-w,z+d,w*r,w*r,.025).rotation.z = Math.PI/4;
    }
    box(g, brass,x,y-w,z+.09,.077*w,1.33*w,.025);
  }

  function lantern(g,x,y,z) {
    box(g,glow,x,y,z,.28,.43,.28);
    for (const side of sides) {
      box(g,shadow,x,y+side*.23,z,.37,.065,.37);
      box(g,shadow,x+side*.112,y,z+.14,.026,.47,.026);
    }
    piece(g,coneG,shadow,x,y+.35,z,.265,.19,.265);
  }

  function battlement(g, x,y,z,width) {
    box(g,trim,x,y-.25,z,width,.24,1.72);
    box(g,stone,x,y,z,width,.38,1.85);
    const count = Math.ceil(width/1.62);
    for (let i=0; i<count; i++) {
      box(g,stone,x-width/2+(i+.5)*width/count,y+.57,z,.81,.96,1.48);
    }
  }

  // Capped drum towers at Crownkeep, open gun platforms at the Iron Crown.
  function tower(t,x,z,height,r,spire) {
    const g = placed(t.x+x,t.z+z);
    cylinder(g,stone,0,height/2-.25,0,r,height+.5).rotation.y = Math.PI/8;
    for (const y of [.37, height*.53, height-.68, height-.32]) {
      const m = cylinder(g, y===.37 || y===height-.32 ? stone : trim,0,y,0,r+(y===.37?.24:y===height-.32?.34:.14),y===.37?1:.26);
      m.rotation.y = Math.PI/8;
    }
    for (let i=0;i<8;i++) {
      const a = i*turn/8;
      const face = new T.Group(); face.rotation.y = a; g.add(face);
      box(face,stone,0,height+.1,r*.9,.88,1,.84);
      for (const y of [height*.34, height*.76]) {
        if (i===0 && y>height*.5) continue; // standard covers this face
        box(face,shadow,0,y,r*.923,.38,1.46,.18);
        box(face,glow,0,y,r*.93+.09,.14,1.23,.045);
        box(face,stone,0,y-.75,r*.93+.07,.63,.17,.36);
      }
    }
    if (spire) {
      const h = r * 2.68;
      piece(g,coneG,t.color,0,height+.25+h/2,0,r+.65,h,r+.65);
      piece(g,coneG,t.color,0,height+h*.77,0,r*.68,h*.85,r*.68);
      cylinder(g,brass,0,height+h*.50,0,r*.475,.16);
      flag(g,t,height+h*1.18);
    } else {
      flag(g,t,height+.18);
    }
    banner(g,t,0,height-.91,.94*r+.04,1.32);
    // Approximate the eight-sided foundation with two overlapping rectangles.
    for (const side of sides) {
      localObstacle(g,0,0,(side<0?1.46:1.90)*r,(side>0?1.46:1.90)*r);
    }
  }

  function curtain(t,x,z,width,height,yaw=0,timber=false) {
    const g=placed(t.x+x,t.z+z,yaw);
    box(g,timber?wood:stone,0,height/2-.18,0,width,height+.36,1.35);
    localObstacle(g,0,0,width,1.35);
    if (!timber) {
      battlement(g,0,height,0,width);
      box(g,trim,0,.68,0,width,.21,1.55);
      for (let i=-width/2+2; i<width/2; i+=3.4) {
        box(g,stone,i,height*.45,.66,.64,height*.94,.66);
      }
    } else {
      for (let i=-width/2+.24; i<width/2; i+=.52) {
        cylinder(g,oak,i,height/2,.56,.257,height+.22);
        piece(g,coneG,oak,i,height+.39,.56,.255,.55,.255);
      }
      for (const y of [.6,height-.34]) box(g,wood,0,y,.89,width,.19,.16);
    }
  }

  function arch(g, y, radius, z, depth, color) {
    const n=15, step=Math.PI/n;
    for (let i=0;i<n;i++) {
      const a=(i+.5)*step;
      box(g, color, Math.cos(a)*radius, y+Math.sin(a)*radius, z,
          i===7?.71:.56, (radius+.27)*step, depth).rotation.z = a;
    }
  }

  function gate(t,z,iron) {
    const g=placed(t.x,t.z+z);
    for (const s of sides) {
      tower(t,s*6.1,z,iron?13:10.9,2.68,!iron);
      curtain(t,s*11.8,z,11.4,iron?7.7:5.85);
      box(g,stone,s*3.77,3.2,0,1.06,6.6,2);
      localObstacle(g,s*3.77,0,1.06,2);
      box(g,trim,s*3.63,2.84,0,1.45,.32,2.4);
      lantern(g,s*3.5,2.13,1.18);
    }
    // The raised grille hangs above the open passage.
    box(g,stone,0,7.2,0,8.5,2.62,2);
    battlement(g,0,8.52,0,8.6);
    arch(g,2.86,3.38,0,2.26,stone);
    for (let i=-5; i<=5; i++) {
      box(g,shadow,i*.55,5.71,0,.095,1.63,.095);
      piece(g,coneG,shadow,i*.55,4.76,0,.11,.33,.11).rotation.z=Math.PI;
    }
    for(const y of [5.3,5.82]) box(g,shadow,0,y,0,6.3,.09,.12);
    banner(g,t,0,8.51,1.06,.94);
  }

  function courtyard(t) {
    const iron=t.id==='ironhold', z=iron?-25:-23;
    const path=(pts,w=3)=>road(pts.map(([x,z])=>[x+t.x,z+t.z]),w);
    if (iron || t.id==='eldermere') {
      gate(t,z,iron);
      for (const s of sides) {
        const d=43+z;
        curtain(t,s*17,z-d/2,d,iron?7.7:5.85,s*Math.PI/2);
        tower(t,s*17,z,iron?12:9.6,2.45,!iron);
        tower(t,s*17,-43,iron?17.4:14.5,2.84,true);
      }
      if (iron) {
        // The northern road continues through a second gate into the pass.
        curtain(t,-11,-43,12,6.8);
        curtain(t,9,-43,16,6.8);
        const g=placed(t.x-2,t.z-43);
        box(g,stone,0,6,0,6,1.6,1.35);
        arch(g,2.62,3,0,1.57,stone);
        battlement(g,0,6.8,0,6);
        path([[0,-29],[10,-29],[10,-32]]);
      } else {
        curtain(t,0,-43,34,6);
        path([[0,-5],[0,-35]],5.6);
      }
      path([[-12,z-5],[12,z-5]],4);
      const court=placed(t.x+(iron?-10:6),t.z+z-5);
      if (iron) {
        // Outdoor coals and a rack of steel before the garrison.
        box(court,stone,0,.45,0,3.6,.94,2.45);
        box(court,glow,0,.98,0,2.72,.11,1.7);
        for(let k=0;k<22;k++) {
          const x=Math.sin(k*14)*1.26,z=Math.cos(k*38)*.75;
          piece(court,octaG, k%3?shadow:glow,x,1.05,z,.29,.18,.29);
        }
        localObstacle(court,0,0,3.6,2.45);
      } else {
        cylinder(court,stone,0,.49,0,.73,1);
        cylinder(court,brass,0,.98,0,.79,.11);
        piece(court,octaG,0x876fc7,0,1.72,0,.46,.76,.46);
        localObstacle(court,0,0,1.38,1.38);
      }
    } else if (t.id==='mossbrook') {
      // A fenced granary, with both forks to the northern pass left open.
      curtain(t,20,-28.5,17,2.5,Math.PI/2,true);
      curtain(t,13,-37,14,2.5,Math.PI,true);
      tower(t,20,-37,8.3,2.2,true);
      path([[0,-20],[12,-20.5],[12,-23]]);
    } else {
      // A staggered timber palisade follows the ridge west of the Wyrm road.
      curtain(t,-16,-28.5,17,3.55,-Math.PI/2,true);
      curtain(t,-3,-37,26,3.55,Math.PI,true);
      tower(t,-16,-37,10.4,2.5,true);
      tower(t,10,-37,10.4,2.5,true);
      path([[0,-10],[0,-21],[-6,-21],[-6,-24]]);
    }
  }

  function hall(t,g,half) {
    const iron = t.id==='ironhold', royal=t.id==='eldermere';
    const height=royal?13:iron?15:7.3, wall=iron||royal?stone:chalk;
    const cloth=heraldry[t.id];
    // Leave the first storey hollow. The house hinge and room bounds are
    // shared with ordinary dwellings, including saves made inside the hall.
    const walls=[[0,-4.6,half*2,.38], ...sides.flatMap(s=>[
      [half*s,0,.38,9.2], [(half+.96)/2*s,4.6,half-.96,.38]
    ])];
    for (const [x,z,w,d] of walls) {
      box(g,wall,x,height/2-.14,z,w,height+.28,d);
      localObstacle(g,x,z,w,d);
    }
    box(g,wall,0,(height+2.72)/2,4.6,1.92,height-2.72,.38);
    box(g,oak,0,.06,0,half*2,.14,9.2);
    box(g,cloth,0,.142,0,2.57,.038,8.78);
    for (const s of sides) {
      box(g,brass,s*1.15,.168,0,.067,.015,8.77);
      box(g,wood,s*1.12,1.37,4.77,.29,2.8,.22);
      for (const z of [-4.25,-1.5,1.5,4.25]) {
        box(g,wood,s*(half-.33),3.19,z,.44,6.4,.44);
        beam(g,oak,[s*(half-.33),4.34,z],[s*(half-2.45),6.4,z],.16);
        if(s===1) box(g,oak,0,6.21,z,half*2,.4,.27);
      }
      for (const z of [-3.15,0,3.15]) {
        const sconces=new T.Group();
        sconces.position.set(s*(half-.39),0,z);
        sconces.rotation.y=-s*Math.PI/2;
        g.add(sconces);
        lantern(sconces,0,2.76,.18);
        banner(sconces,t,0,5.9,0,.87);
      }
      for(const x of [2.75,4.4]) {
        box(g,trim,s*x,3.22,4.83,.95,3,.28);
        box(g,glow,s*x,3.22,5,.69,2.58,.1);
        box(g,shadow,s*x,3.22,5.1,.085,2.75,.12);
        box(g,shadow,s*x,3.51,5.1,.87,.08,.12);
      }
      box(g,trim,0,5.8,s*4.85,half*2+.46,.26,.22);
      box(g,trim,s*(half+1.22)/2,.62,4.85,half-1.22,.26,.22);
      lantern(g,s*1.47,2.42,4.99);
      box(g,stone,s*1.55,1.04,4.8,.38,2.2,.43);
      banner(g,t,s*2.53,6.25,-4.31,1.33);
      box(g,oak,s*3.6,.93,.4,1.12,.16,4);
      for(const dz of [-1.1,1.9]) box(g,wood,s*3.6,.46,dz,.85,.86,.18);
      localObstacle(g,s*3.6,.4,1.12,4);
      for(let j=0;j<4;j++) {
        cylinder(g,brass,s*3.6,1.06,j-.94,.26,.07);
        cylinder(g,shadow,s*3.9,1.18,j-1,.097,.35);
        if (j%2) sphere(g,0xb47738,s*3.6,1.18,j-.94,.17,.083,.16);
        else {
          sphere(g,0x9c3030,s*3.6,1.2,j-.94,.115);
          cylinder(g,wood,s*3.6,1.32,j-.94,.014,.11);
        }
      }
      const tapestry=new T.Group();
      tapestry.position.set(s*(half-1.36),0,-4.21);
      g.add(tapestry);
      // The agricultural halls store the harvest. Castle walls display arms.
      if (iron||royal) {
        for (const d of sides) {
          const blade=new T.Group(); blade.position.set(0,1.93,.03*d); blade.rotation.z=d*.56;
          tapestry.add(blade);
          box(blade,0xc7c5bb,0,.27,0,.165,1.98,.06);
          box(blade,brass,0,-.66,0,.68,.095,.15);
          box(blade,wood,0,-.92,0,.102,.47,.1);
        }
        cylinder(tapestry,brass,0,1.93,.23,.54,.17).rotation.x=Math.PI/2;
        cylinder(tapestry,cloth,0,1.93,.31,.46,.09).rotation.x=Math.PI/2;
        box(tapestry,brass,0,1.93,.38,.29,.29,.09).rotation.z=Math.PI/4;
      } else {
        for(const [x,y] of [[-.42,.52],[.46,.52],[0,1.36]]) {
          cylinder(tapestry,oak,x,y,.39,.41,.84);
          for(const dy of [-.28,.28]) cylinder(tapestry,shadow,x,y+dy,.39,.424,.07);
        }
        localObstacle(g,s*(half-1.36),-3.82,1.7,.82);
      }
    }
    // Heavy trusses, a central ring chandelier and the seat of office.
    box(g,wood,0,2.87,4.77,2.58,.34,.22);
    box(g,wood,0,6.55,0,half*2,.2,9.2);
    box(g,wood,0,1.64,-3.89,1.73,3.25,.35);
    box(g,cloth,0,1.78,-3.66,1.45,2.66,.18);
    box(g,wood,0,.42,-3.35,1.64,.86,.95);
    localObstacle(g,0,-3.43,1.7,1);
    for (const s of sides) {
      cylinder(g,brass,s*.84,1.76,-3.86,.087,3.4);
      piece(g,octaG,brass,s*.84,3.6,-3.86,.19,.31,.19);
    }
    cylinder(g,shadow,0,5.29,0,.047,2.42);
    cylinder(g,brass,0,4.1,0,1.15,.13);
    for(let i=0;i<8;i++) {
      const a=turn*i/8;
      lantern(g,Math.cos(a),4.4,Math.sin(a));
    }
    banner(g,t,0,5.98,4.99,1.11);
    if (iron || royal) {
      battlement(g,0,height,4.6,half*2+.7);
      box(g,stone,0,height-.32,0,half*2,.4,9.2);
      for (const s of sides) {
        const side=new T.Group(); g.add(side); side.rotation.y=s*Math.PI/2;
        battlement(side,0,height,half,9.2);
        for(const x of [2,4]) {
          box(g,shadow,x*s,height-3.52,4.81,.83,3,.22);
          box(g,glow,x*s,height-3.52,4.94,.52,2.58,.08);
        }
        banner(g,t,1.01*s,height-.44,4.99,1.1);
      }
      cylinder(g,stone,0,height+2,0,3.9,4.2);
      piece(g,coneG,t.color,0,height+7.12,0,4.65,7,4.65);
      flag(g,t,height+10.4);
    } else {
      for(const s of sides) {
        const y=height+2.24;
        box(g,t.id==='frostwatch'?snow:t.color,s*3,y,0,8,.45,10.65).rotation.z=-s*.65;
        box(g,wood,s*3,y,5.31,8,.4,.33).rotation.z=-s*.65;
        for (const x of [1.45,3.2,5.2]) {
          box(g,wood,s*x,height/2,4.91,.23,height,.22);
        }
      }
      for(const s of sides) for(let i=0;i<12;i++) {
        box(g,wood,0,height+i*.38,s*4.56,12-i,.42,.28);
      }
      flag(g,t,height+4.6);
    }
  }

  // Crossbeams frame the gables. The inn gains a tiled porch, traders
  // display their colors and village houses have planted window boxes.
  function facade(t,g,kind) {
    const ink=heraldry[t.id];
    for (const s of sides) {
      beam(g,wood,[s*4.48,4.55,4.09],[0,7.06,4.09],.12);
      beam(g,wood,[s*1.55,4.54,4.1],[0,5.8,4.1],.093);
      box(g,wood,1.12*s,2.21,3.72,.19,4.45,.24);
      box(g,wood,4.125*s,.52,0,.17,.22,7.34);
      for(const dir of sides) {
        beam(g,wood,[4.13*s,3.54,dir*2.56],[4.13*s,4.34,dir*3.48],.083);
        beam(g,wood,[4.13*s,.55,dir*2.56],[4.13*s,1.71,dir*3.48],.083);
        box(g,wood,4.21*s,1.68,1.8*dir,.32,.13,1.57);
        box(g,wood,4.21*s,3.23,1.8*dir,.32,.11,1.57);
      }
      if(t.id==='ironhold') {
        box(g,stone,4.08*s,.71,0,.32,1.42,7.39);
        box(g,stone,2.54*s,.71,3.62,2.9,1.42,.32);
      }
      if(t.id==='frostwatch'){
        beam(g,wood,[s*3.5,5.21,4.2],[-s*.64,7.48,4.2],.16);
        for(let i=0;i<9;i++) {
          const icicle=piece(g,coneG,snow,s*4.24,4.6,i*.84-3.36,.109,.41+.37*Math.sin(i*25.8)**2,.109);
          icicle.rotation.z=Math.PI;
        }
      }
      if(kind==='home') {
        const x=s*2.58;
        box(g,wood,x,1.66,3.9,1.56,.35,.48);
        for(let j=0;j<6;j++) {
          const dx=x+(j-2.5)*.251;
          piece(g,octaG,0x416248,dx,1.94,3.91,.24,.26,.17);
          piece(g,octaG,j%2?0xcf6371:brass,dx,2.08+j%3*.064,4,.11,.12,.1);
        }
      } else {
        box(g,ink,s*3.56,2.54,3.75,.48,1.57,.18);
      }
      if(kind==='inn'){
        box(g,wood,s*1.54,1.66,5.55,.21,3.32,.21);
        localObstacle(g,s*1.54,5.55,.24,.24);
        beam(g,oak,[s*1.54,2.5,5.55],[s*1.54,3.3,4.5]);
      }
    }
    box(g,wood,0,4.52,4.1,9.21,.23,.22);
    box(g,wood,0,5.75,4.1,.22,2.45,.22);
    box(g,wood,0,2.98,3.74,2.25,.21,.24);
    if(kind==='inn') {
      box(g,t.color,0,3.65,4.85,3.8,.24,2.73).rotation.x=.23;
      // A lit dormer marks the inn above the market roofs.
      box(g,chalk,0,6.64,3.04,2.48,2.15,2.18);
      box(g,wood,0,7.77,3.04,2.97,.21,2.52);
      box(g,glow,0,6.79,4.18,1.43,1.24,.1);
      for(let i=-1;i<=1;i++) box(g,wood,i*.72,6.79,4.24,.088,1.34,.087);
      for(let i=-1;i<=1;i++) box(g,wood,0,6.79+i*.64,4.24,1.52,.081,.091);
    }
    if(kind==='shop') banner(g,t,0,5.79,4.23,.98);
    lantern(g,-1.21,2.48,3.99);
  }

  function garden(t,side,dx,dz,length) {
    const g=placed(t.x+dx*side,t.z+dz);
    box(g,stone,0,.165,0,1.16,.41,length);
    box(g,trim,0,.37,0,1.28,.084,length+.14);
    box(g,wood,0,.419,0,1,.042,length-.17);
    localObstacle(g,0,0,1.16,length);
    for(let i=0;i<length*4;i++) {
      const z=(i+.5)*.25-length/2,x=.27*Math.cos(i*3.33);
      const y=.67+Math.sin(i*2.57)*.142;
      if(t.id==='frostwatch') {
        piece(g,octaG,snow,x,.48,z,.34,y-.3,.39);
      } else {
        piece(g,octaG,0x507033,x,y-.18,z,.35,.39,.41).rotation.z=.39*side;
        piece(g,octaG,0x799c42,x-.19*side,y-.13,z,.19,.28,.23).rotation.z=.58*side;
        for(const d of sides) {
          const color=i%3===0?0xd25a52:i%3===1?0xffbc3f:0xf3ecd7;
          piece(g,octaG,color,x+.11*d,y+.169,z+.08*d,.11,.139,.112);
        }
      }
    }
  }

  function streets(t,rooms) {
    for (const h of rooms) {
      if (h.kind==='keep') continue;
      // Follow the direction of the door out to the nearest lane.
      const {x,z}=h.entry, dx=x-t.x,dz=z-t.z;
      const targetX=Math.abs(dx)>13 ? Math.sign(dx)*11 : dx*.68;
      const targetZ= Math.abs(dz)>12 ? Math.sign(dz)*11 : dz*.47;
      road([[h.x,h.z],[x,z],[t.x+targetX,t.z+targetZ]],2.4);
    }
    for (const side of sides) {
      if (t.id==='eldermere') {
        garden(t,side,4.34,17.4,4);
        garden(t,side,4.5,-15,6);
      }
      if (t.id==='ironhold') garden(t,side,4.5,-15,6);
      if (t.id==='mossbrook') garden(t,side,9.46,4.5,4);
      road([[t.x+side*11,t.z-9],[t.x+side*11,t.z+11],[t.x,t.z+11]],2.1);
      const g=placed(t.x+side*6.35,t.z+15.6);
      box(g,stone,0,.53,0,.76,1.2,.76);
      box(g,wood,0,3.62,0,.25,6.36,.25);
      box(g,brass,0,6.79,0,.42,.21,.42);
      box(g,wood,side*.13,6.16,0,2.58,.16,.17);
      piece(g,octaG,brass,0,7.18,0,.22,.5,.22);
      banner(g,t,side*.21,6.03,.19,1.49);
      box(g,wood,0,2.91,.46,.12,.12,1.01);
      lantern(g,0,2.44,.76);
      localObstacle(g,0,0,.76,.76);
    }
  }

  function furnish(t,g,kind,trade) {
    for(const s of sides) {
      box(g,oak,0,4.18,s*1.68,7.88,.22,.17);
      box(g,wood,s*3.79,2.1,-3.25,.22,4.2,.23);
      beam(g,oak,[s*3.79,2.86,-3.25],[s*2.15,4.15,-3.25],.11);
    }
    box(g,wood,0,4.39,0,8,.14,7);
    lantern(g,.15,2.77,-3.24);
    box(g,stone,2.8,3,-3,.85,2.78,.67);
    localObstacle(g,2.8,-2.8,1.45,1);
    if (kind==='inn') {
      // Bounty notices and a row of casks behind the innkeeper.
      box(g,wood,-1,2.34,-3.27,2.46,1.42,.13);
      for (let i=0;i<4;i++) {
        const x=-1.8+i*.55;
        box(g,0xedd5a6,x,2.35,-3.19,.46,.82,.034).rotation.z=(i%2-.5)*.19;
        cylinder(g,brass,x,2.65,-3.16,.036,.034).rotation.x=Math.PI/2;
        for (let k=0;k<4;k++) box(g,trim,x,2.46-.09*k,-3.16,.27,.018,.011);
      }
      for(const x of [.48,1.37]){
        cylinder(g,oak,x,.96,-2.73,.39,1.04).rotation.x=Math.PI/2;
        for(const z of [-3.11,-2.31]) cylinder(g,shadow,x,.96,z,.408,.06).rotation.x=Math.PI/2;
        box(g,wood,x,.4,-2.72,.84,.44,.96);
        cylinder(g,brass,x,.85,-2.14,.069,.24).rotation.x=Math.PI/2;
      }
      localObstacle(g,.91,-2.72,1.7,1.06);
      return;
    }
    if (kind!=='shop') return;
    const colors=[0xad5356,0x576da1,0x61845e,0xd6a94f,0xa9a3c4];
    for (const x of [-3.52,-.44]) box(g,wood,x,1.75,-3,.14,3.43,.62);
    for (let i=0;i<4;i++) {
      const y=.61+i*.78;
      box(g,oak,-2,y,-3,3.12,.118,.64);
      for (let j=0;j<5;j++) {
        const x=-3.13+j*.56, color=colors[(j+i)%5];
        if (trade==='weaver'||trade==='trapper') {
          cylinder(g,trade==='trapper'?0x977052:color,x,y+.3,-2.91,.235,.6).rotation.x=Math.PI/2;
          cylinder(g,0xf5dea9,x,y+.3,-2.6,.074,.045).rotation.x=Math.PI/2;
        } else if (trade==='smith') {
          for (let k=0;k<2;k++) box(g,k?0x86929c:shadow,x,y+.17+k*.18,-2.93,.44,.17,.55);
        } else {
          sphere(g,color,x,y+.26,-2.93,.17,.2,.17);
          cylinder(g,color,x,y+.44,-2.93,.075,.18);
          cylinder(g,brass,x,y+.56,-2.93,.08,.085);
        }
      }
    }
    localObstacle(g,-2,-3,3.12,.77);
    box(g,wood,1.79,.54,.46,2.48,1,.7);
    box(g,oak,1.79,1.07,.46,2.64,.17,.83);
    localObstacle(g,1.79,.46,2.64,.83);
    for(let i=0;i<4;i++) cylinder(g,brass,.99,1.18+i*.03,.42,.13,.029);
    box(g,0xe8d5b3,2.37,1.179,.42,.51,.049,.49).rotation.y=.18;
    // The ledger is open to today's receipts.
    box(g,0x763739,2.37,1.208,.42,.043,.017,.49).rotation.y=.18;
  }

  return {hall, courtyard, facade, streets, furnish};
}
