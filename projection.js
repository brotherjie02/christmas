import {PerspectiveCamera,Vector3} from './vendor/three.module.js'

// One lens for the ASCII points and WebGL meshes. The camera looks down on
// the canopy; the forest camera pans and scales this same view as a unit.
const distance=1450, pitch=.41
export function treeCamera(){
 const lens=new PerspectiveCamera(2*Math.atan(500/distance)*180/Math.PI,1,10,3000)
 lens.position.set(0,distance*Math.sin(pitch),distance*Math.cos(pitch))
 lens.lookAt(0,0,0)
 lens.updateMatrixWorld()
 return lens
}
const lens=treeCamera()
export function projectTree(matrix,angle){
 matrix.makeRotationY(angle).premultiply(lens.matrixWorldInverse).premultiply(lens.projectionMatrix)
}
export function projectPoint(v,p,matrix){
 v.copy(p).applyMatrix4(matrix)
 // Preserve camera depth for sorting and shading.
 const depth=2*lens.near*lens.far/(lens.far+lens.near-v.z*(lens.far-lens.near))
 v.set(v.x*500,v.y*500,distance-depth)
}
export function frameTree(camera,w,h,s,cx,cy){
 const size=1000*s
 camera.setViewOffset(size,size,size/2-cx,size/2-cy,w,h)
}
const up=new Vector3(0,Math.cos(pitch),-Math.sin(pitch))
// The atlas moves small sprays in projected units. Lift that displacement
// onto the camera plane at the depth of the exact attachment needle.
export function moveHook(hook,angle){
 const {point,position,dx,dy}=hook
 position.set(point.x*Math.cos(angle)+point.z*Math.sin(angle),point.y,
              point.z*Math.cos(angle)-point.x*Math.sin(angle))
 const units=1-(position.y*Math.sin(pitch)+position.z*Math.cos(pitch))/distance
 position.x+=dx*units
 position.addScaledVector(up,-dy*units)
}
