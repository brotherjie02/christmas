import * as T from './vendor/three.module.js'

const tilt=-.31
export const guitarTie={tieX:-45*Math.sin(tilt),tie:45*Math.cos(tilt)}

export function fenderGuitar(){
 const root=new T.Group(), guitar=new T.Group()
 root.add(guitar)
 guitar.rotation.z=tilt
 const finish=color=>new T.MeshStandardMaterial({color,flatShading:true,roughness:.48})
 const blue=finish(0x1262dd),ivory=finish(0xfff4cd),maple=finish(0xf7b65c)
 const dark=finish(0x30202a),chrome=finish(0xbecbda)
 function add(geometry,material,x=0,y=0,z=0){
  const mesh=new T.Mesh(geometry,material)
  mesh.position.set(x,y,z)
  guitar.add(mesh)
  return mesh
 }
 function carve(shape,material,z,depth,edge){
  shape.closePath()
  add(new T.ExtrudeGeometry(shape,{depth,curveSegments:5,bevelSegments:1,
   bevelSize:edge,bevelThickness:edge}),material,0,0,z)
 }
 // Offset horns and a scooped waist around the neck joint.
 const body=new T.Shape()
 body.moveTo(-3,-10)
 body.bezierCurveTo(-11,-14,-7,2,-13,1)
 body.bezierCurveTo(-19,-1,-10,-13,-14,-21)
 body.bezierCurveTo(-24,-37,-14,-45,0,-45)
 body.bezierCurveTo(17,-45,22,-36,14,-23)
 body.bezierCurveTo(9,-15,20,-8,13,-6)
 body.bezierCurveTo(10,-5,10,-17,3,-12)
 body.lineTo(3,-10)
 carve(body,blue,-3,6,1)
 const guard=new T.Shape()
 guard.moveTo(-3,-12)
 guard.bezierCurveTo(-11,-15,-10,-4,-13,-3)
 guard.bezierCurveTo(-9,-17,-12,-26,-6,-33)
 guard.lineTo(9,-37)
 guard.bezierCurveTo(15,-32,7,-21,13,-10)
 guard.bezierCurveTo(9,-17,5,-16,3,-13)
 carve(guard,ivory,4,.45,.12)
 const head=new T.Shape()
 head.moveTo(-3,30)
 head.lineTo(-6,41)
 head.bezierCurveTo(-7,47,5,46,4,41)
 head.bezierCurveTo(0,36,5,36,3,30)
 carve(head,maple,-1,4,.45)
 add(new T.BoxGeometry(6,44,4),maple,0,9,1)
 add(new T.BoxGeometry(5.6,43,1.8),dark,0,8.5,3.8)
 add(new T.BoxGeometry(10,4,1.5),chrome,0,-30,5.3)
 for(const y of [-16,-21,-26])add(new T.BoxGeometry(10,2,1),dark,0,y,5).rotation.z=y===-26?.2:0
 // Batch the repeated hardware by material.
 function batch(geometry,material,positions){
  const mesh=new T.InstancedMesh(geometry,material,positions.length)
  positions.forEach((p,i)=>mesh.setMatrixAt(i,new T.Matrix4().makeTranslation(...p)))
  guitar.add(mesh)
 }
 const six=Array.from({length:6},(_,i)=>i)
 batch(new T.SphereGeometry(1.25,7,5),chrome,six.map(i=>[-3.7-i*.48,32+i*2.15,1]))
 batch(new T.BoxGeometry(.16,61,.16),chrome,six.map(i=>[(i-2.5)*.78,0,6]))
 batch(new T.BoxGeometry(5.6,.38,.25),chrome,Array.from({length:16},(_,i)=>[0,30-68*(1-2**(-i/12)),4.8]))
 batch(new T.SphereGeometry(1.55,8,5),chrome,[[8,-24,5],[10,-28,5],[11,-32,5]])
 add(new T.TorusGeometry(2,.72,5,12),finish(0xffc94a),0,45,1)
 return root
}
