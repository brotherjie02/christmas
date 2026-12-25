import * as T from './vendor/three.module.js'

const tilt=.35
export const panTie={tieX:-45*Math.sin(tilt),tie:45*Math.cos(tilt)}

export function fryingPan(){
 const root=new T.Group(),pan=new T.Group()
 root.add(pan)
 pan.rotation.z=tilt
 function part(geometry,color,x,y,z){
  const mesh=new T.Mesh(geometry,new T.MeshStandardMaterial({color,flatShading:true}))
  mesh.position.set(x,y,z)
  pan.add(mesh)
  return mesh
 }
 const profile=[[0,-6],[19,-6],[23,-4],[27,4],[25,4],[21,-2],[18,-3],[0,-3]]
 part(new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),24),0x374352,0,-17,0).rotation.x=Math.PI/2
 part(new T.TorusGeometry(26,1.1,6,24),0xcedae5,0,-17,4)
 part(new T.BoxGeometry(6,11,5),0xa3adbd,0,12,0)
 part(new T.CylinderGeometry(4.7,3.8,27,8),0xe04331,0,29,0)
 part(new T.CylinderGeometry(4.2,4.2,2,8),0xffbf54,0,17,0)
 part(new T.TorusGeometry(3.5,1.2,6,12),0xffbf54,0,45,0)

 // Give the egg white a gently uneven edge.
 const white=new T.Shape()
 for(let i=0;i<32;i++){
  const a=i*Math.PI/16,r=16+1.6*Math.cos(3*a)+.9*Math.sin(5*a)
  const x=r*Math.cos(a),y=.93*r*Math.sin(a)
  if(i)white.lineTo(x,y)
  else white.moveTo(x,y)
 }
 white.closePath()
 part(new T.ExtrudeGeometry(white,{depth:1.5,bevelThickness:.6,bevelSize:.6,bevelSegments:1}),0xfff8e5,0,-17,-2.5)
 part(new T.SphereGeometry(7.8,14,8),0xffa308,1,-16,-.5).scale.z=.68
 part(new T.SphereGeometry(1.35,8,5),0xffefaf,-2,-13,4)
 return root
}
