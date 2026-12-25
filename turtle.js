import * as T from './vendor/three.module.js'

export function seaTurtle(){
 const charm=new T.Group(),body=new T.Group()
 charm.add(body)
 body.rotation.set(-.27,-.18,-.48)
 const matte=color=>new T.MeshStandardMaterial({color,flatShading:true,roughness:.62})
 const skin=matte(0x46d6af),cream=matte(0xffe7a0),rim=matte(0x96d962)
 const scales=[0x138d79,0x22a379,0x2fb676].map(matte)
 const eye=matte(0x071a26),shine=new T.MeshBasicMaterial({color:0xffffff})
 const round=new T.IcosahedronGeometry(1,1)
 function oval(m,x,y,z,a,b,c){
  const mesh=new T.Mesh(round,m)
  mesh.position.set(x,y,z)
  mesh.scale.set(a,b,c)
  body.add(mesh)
  return mesh
 }
 // Warm plastron and a ring of faceted scutes on the domed shell.
 oval(cream,0,0,-3,19,22,8)
 oval(rim,0,0,0,20,23,10)
 oval(scales[0],0,0,9,9,11,3)
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4
  const tile=oval(scales[1+i%2],13*Math.sin(a),15*Math.cos(a),6,5.4,6.5,2.8)
  tile.rotation.set(-.49*Math.cos(a),.54*Math.sin(a),-a)
 }
 oval(skin,0,21,-1,6,10,5)
 oval(cream,0,28,0,10,9,7)
 oval(skin,0,29,2,10.2,9.5,8)
 oval(skin,0,-22,-2,3,6,2)
 const fin=new T.Shape()
 fin.moveTo(13,13)
 fin.bezierCurveTo(28,21,39,7,39,-7)
 fin.bezierCurveTo(31,0,21,-2,13,7)
 const paddle=new T.ExtrudeGeometry(fin,{depth:3,bevelSize:1.1,bevelThickness:1.5,bevelSegments:1,curveSegments:5})
 for(const side of [-1,1]){
  const flipper=new T.Mesh(paddle,skin)
  flipper.position.z=-4
  flipper.scale.x=side
  body.add(flipper)
  oval(skin,side*16,-19,-2,5,10,3).rotation.z=side*.72
  oval(eye,side*5.8,30,8,2.4,2.8,2.1)
  oval(shine,side*5.8-.6,31,9.9,.85,.85,.65)
  for(let i=0;i<3;i++)oval(scales[0],side*(23+4*i),11-i*2,1,2-i*.3,2-i*.3,.65)
 }
 const loop=new T.Mesh(new T.TorusGeometry(3.3,1.1,5,12),matte(0xffc439))
 loop.position.y=22
 charm.add(loop)
 return charm
}
