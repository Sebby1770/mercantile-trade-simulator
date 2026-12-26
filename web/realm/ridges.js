import * as T from '../vendor/three.module.js';

// A continuous skirt around the square playable boundary. Peaks grow outwards
// from its edge, never through the encounters near the valley's corners.
export function ridges(limit,random) {
  const positions=[],colors=[],indices=[],segments=440,rows=12;
  const shade=new T.Color(),snow=new T.Color(0xf3eee6);
  for(let j=0;j<segments;j++){
    const a=j*Math.PI*2/segments,x=Math.cos(a),z=Math.sin(a);
    const edge=(limit+3)/Math.max(Math.abs(x),Math.abs(z));
    const peak=42+26*Math.cos(a*9)+14*Math.sin(a*27)+13*Math.cos(a*39)+random()*14;
    for(let i=0;i<=rows;i++){
      const t=i/rows, crag=Math.sin(a*65+t*6)*5+random()*8;
      const h=i===0?-1:12+Math.pow(t,1.32)*(peak+16)+crag*1.5;
      const bay=T.MathUtils.smoothstep(-x*edge,160,218)*T.MathUtils.smoothstep(-z*edge,132,194);
      const r=edge+bay*91+i*6+t*(crag*.8+Math.sin(a*16)*10);
      positions.push(x*r,h*(1-bay*.52),z*r);
      shade.set(z<-.38?0x6a7789:0x607265).multiplyScalar(.78+random()*.34);
      shade.lerp(snow,T.MathUtils.smoothstep(h+crag,z<-.38?37:69,z<-.38?64:102));
      colors.push(shade.r,shade.g,shade.b);
      if(i<rows){
        const one=j*(rows+1)+i,two=((j+1)%segments)*(rows+1)+i;
        indices.push(one,two,one+1,two,two+1,one+1);
      }
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  g.setIndex(indices);g.computeVertexNormals();
  const mountains=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:1,side:T.DoubleSide}));
  mountains.name='Valley rim';
  return mountains;
}
