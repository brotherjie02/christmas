import * as T from './vendor/three.module.js'

export function tami(){
 const model=new T.Group()
 const material=color=>new T.MeshStandardMaterial({color,flatShading:true,roughness:.54})
 const pink=material(0xf45d79),ivory=material(0xffe6c4),white=material(0xfffaf2)
 // Keep the whites readable against the warm, shaded ivory face.
 white.emissive.setHex(0x98989c)
 const pupil=material(0x531b25),ink=material(0x1a1018)
 const round=new T.IcosahedronGeometry(1,1)
 function oval(mat,x,y,z,rx,ry,rz){
  const mesh=new T.Mesh(round,mat)
  mesh.position.set(x,y,z)
  mesh.scale.set(rx,ry,rz)
  model.add(mesh)
  return mesh
 }

 // Cross sections following the tongue from its coral tip into the pink crown.
 const rings=[
  [-37,-8,1,1],[-34,-8,8,6],[-27,-7,12,9],[-20,-3,13,10],
  [-13,5,14,11],[-6,10,16,12],[2,9,18,14],[10,6,19,16],
  [17,5,16,14],[22,5,10,9],[24,5,1,1]
 ]
 const vertices=[],indices=[],colors=[]
 const coral=new T.Color(0xff9664),rose=new T.Color(0xff91b4)
 rings.forEach(([z,y,rx,ry],j)=>{
  for(let k=0;k<12;k++){
   const a=k*Math.PI/6
   vertices.push(rx*Math.cos(a),y+ry*Math.sin(a),z)
   const blend=T.MathUtils.clamp((z+32)/41+.32*Math.sin(a),0,1)
   colors.push(...coral.clone().lerp(rose,blend).toArray())
   if(j){
    const i=(j-1)*12+k,next=(j-1)*12+(k+1)%12
    indices.push(i,next,i+12,next,next+12,i+12)
   }
  }
 })
 for(let k=1;k<11;k++)indices.push(0,k+1,k,120,120+k,121+k)
 const shape=new T.BufferGeometry()
 shape.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 shape.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 shape.setIndex(indices)
 shape.computeVertexNormals()
 pink.vertexColors=true
 pink.emissive.setHex(0x50232a)
 model.add(new T.Mesh(shape,pink))

 oval(ivory,0,-10,11,14,11,12)
 oval(ivory,0,-6,19,9,7,6)
 // Both eyes sit on the forward (+Z) face, straddling the color change.
 oval(white,-7.5,4,22.7,6.2,6.2,2.4).rotation.y=-.38
 oval(pupil,-8.2,4,24.45,4,4,1.3).rotation.y=-.38
 oval(white,-9.1,5.5,25.5,.66,.66,.66)
 // Her left eye sits lower, with the pupil toward the outer edge.
 oval(white,1.4,-5.2,24.3,5.15,5.3,2.35).rotation.y=-.14
 oval(ink,1.55,-5.2,26.2,2.65,3.45,1.1).rotation.y=-.14
 for(const side of [-1,1])oval(ivory,side*7,-18,11,5.8,5.4,7)
 const loop=new T.Mesh(new T.TorusGeometry(3,1,5,10),material(0xf6b738))
 loop.position.y=24
 model.add(loop)
 return model
}
