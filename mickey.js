import * as T from './vendor/three.module.js'

// Raised enamel ornament based on the Ferris wheel in IMG_7811.
export function mickeyHead(){
 const root=new T.Group(),face=new T.Group()
 root.add(face)
 face.rotation.x=-.32
 face.position.y=-5
 const ink=0x191928,gold=0xffce61
 function part(geometry,color,x,y,z){
  const mesh=new T.Mesh(geometry,new T.MeshStandardMaterial({color,flatShading:true}))
  mesh.position.set(x,y,z)
  face.add(mesh)
  return mesh
 }
 function disk(x,y,z,r,depth){
  part(new T.CylinderGeometry(r,r,depth,32),ink,x,y,z).rotation.x=Math.PI/2
  part(new T.TorusGeometry(r,1.15,6,32),gold,x,y,z)
 }
 for(const side of [-1,1])disk(side*21,22,-1,13,6)
 disk(0,0,0,24,9)
 const loop=new T.Mesh(new T.TorusGeometry(4,1.3,6,16),new T.MeshStandardMaterial({color:gold}))
 loop.position.y=21
 root.add(loop)
 function enamel(shape,color,z){
  part(new T.ExtrudeGeometry(shape,{depth:.6,bevelEnabled:false,curveSegments:8}),color,0,0,z)
 }
 const mask=new T.Shape()
 mask.moveTo(0,15)
 mask.bezierCurveTo(-8,29,-20,14,-15,2)
 mask.bezierCurveTo(-30,6,-16,-21,0,-23)
 mask.bezierCurveTo(16,-21,30,6,15,2)
 mask.bezierCurveTo(20,14,8,29,0,15)
 enamel(mask,0xffebc7,4.5)
 for(const side of [-1,1]){
  const eye=new T.Shape()
  eye.absellipse(side*5,6,2.9,5.6,Math.PI+.32,3*Math.PI-.32)
  eye.lineTo(side*5,6)
  eye.closePath()
  enamel(eye,ink,5.1)
 }
 part(new T.SphereGeometry(5.5,16,10),ink,0,-3,6).scale.set(1,.61,.65)
 const smile=new T.Shape()
 smile.moveTo(-18,-3)
 smile.quadraticCurveTo(0,-21,18,-3)
 smile.bezierCurveTo(7,-25,-7,-25,-18,-3)
 enamel(smile,ink,5.1)
 const tongue=new T.Shape()
 tongue.moveTo(-6,-16)
 tongue.quadraticCurveTo(0,-12,6,-16)
 tongue.quadraticCurveTo(0,-21,-6,-16)
 enamel(tongue,0xf14b51,5.7)
 return root
}
