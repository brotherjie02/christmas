import {mickeyHead} from './mickey.js'
import {fryingPan,panTie} from './pan.js'
import {fenderGuitar,guitarTie} from './guitar.js'
import {seaTurtle} from './turtle.js'
import {keepsakes} from './keepsakes.js'
import {newPair,newKeepsakes,advancePair} from './pairPhysics.js?v=4'
import {boulder} from './boulder.js'
import {tami} from './tami.js'
import {redApple} from './apple.js'
import {treeCamera,frameTree,moveHook} from './projection.js'
import {wind,time} from './wind.js'
import * as T from './vendor/three.module.js'

const scene = new T.Scene()
const camera=treeCamera()
const renderer = new T.WebGLRenderer({alpha:true, antialias:true})
renderer.domElement.style.pointerEvents = 'none'
renderer.domElement.style.filter = 'drop-shadow(0 3px 4px #0009)'
document.querySelector('main').append(renderer.domElement)

scene.add(new T.HemisphereLight(0xfffaff,0xb4aadf,1.65))
function light(x,y,z,color,power) {
 const key = new T.DirectionalLight(color,power)
 key.position.set(x,y,z)
 scene.add(key)
}
light(-4,7,3,0xffefd2,3.2)
light(3,4,-4,0xffe79c,3)

const tree = new T.Group()
scene.add(tree)
const knot=new T.SphereGeometry(4,6,4)
const cordGeometry=new T.CylinderGeometry(1.65,1.65,1,10)
function redHeart(){
 const heart=new T.Group()
 const outline=new T.Shape()
 outline.moveTo(0,10)
 outline.bezierCurveTo(-10,28,-28,20,-28,7)
 outline.bezierCurveTo(-28,-5,-14,-15,0,-27)
 outline.bezierCurveTo(14,-15,28,-5,28,7)
 outline.bezierCurveTo(28,20,10,28,0,10)
 const jewel=new T.ExtrudeGeometry(outline,{
  depth:6,curveSegments:7,bevelThickness:8,bevelSize:5,bevelSegments:4
 })
 jewel.translate(0,0,-3)
 const ruby=new T.MeshStandardMaterial({
  color:0xff1939,emissive:0x58000b,roughness:.27,flatShading:true
 })
 const body=new T.Mesh(jewel,ruby)
 body.rotation.x=-.28
 const gold=new T.MeshStandardMaterial({color:0xffc445,metalness:.28,roughness:.3})
 const loop=new T.Mesh(new T.TorusGeometry(5,1.5,6,16),gold)
 loop.position.y=22
 heart.add(body,loop)
 return heart
}

function cherryPair(){
 const pair=new T.Group()
 const left=tami(),right=boulder()
 left.position.set(-32,5,0)
 left.rotation.y=.68
 right.position.set(33,-8,0)
 right.rotation.set(-.17,-.16,0)
 pair.add(left,right)
 return pair
}

const ornaments=[
 {create:redApple,tie:34},
 {create:cherryPair,physics:newPair},
 {create:keepsakes,physics:newKeepsakes},
 {create:seaTurtle,tie:23,yaw:-.32},
 {create:fenderGuitar,...guitarTie,yaw:.68,height:100},
 {create:fryingPan,...panTie,yaw:0,height:100},
 {create:mickeyHead,tie:22,yaw:0,yawLimit:.54,height:72},
 {create:redHeart,tie:26,yaw:0,yawLimit:.65,height:70}
]
const boxes=ornaments.map(ornament=>{
 const anchor=new T.Group()
 tree.add(anchor)
 const drop=72
 const stringMaterial=new T.MeshBasicMaterial({color:0xffeea1})
 const outlineMaterial=new T.MeshBasicMaterial({color:0x5e360d,side:T.BackSide})
 const box=ornament.create()
 box.position.y=-drop
 anchor.add(new T.Mesh(knot,stringMaterial),box)
 const pair=ornament?.physics?.(box)??null
 const ties=pair?[pair.left.height,pair.right.height]:[ornament?.tie??17]
 const cords=ties.map(height=>{
  const cord=new T.Mesh(cordGeometry,stringMaterial)
  const outline=new T.Mesh(cordGeometry,outlineMaterial)
  anchor.add(outline,cord)
  const tip=new T.Vector3(ornament?.tieX??0,height,0)
  return {tip,cord,outline}
 })
 const materials=new Set()
 anchor.traverse(child=>{if(child.isMesh)materials.add(child.material)})
 return {anchor,box,cords,materials,drop,pair,tilt:new T.Vector2(),velocity:new T.Vector2(),pivotSpeed:new T.Vector2()}
})

export function resizePresents(w,h,d){
 renderer.setPixelRatio(d)
 renderer.setSize(w,h,false)
}

// The suspension point moves in X and Z. Subtract its change in velocity
// from the hanging mass so a fast start, reversal or stop gives a real kick.
const pivot=new T.Vector2(),impulse=new T.Vector2()
let lastTime=0,previousAngle=0,omega=0
function swing(item,force,dt,i){
 const {anchor,tilt,velocity,pivotSpeed,drop}=item
 const {x,z}=anchor.position
 pivot.set(z*omega,-x*omega)
 impulse.subVectors(pivotSpeed,pivot).multiplyScalar(.38/drop)
 velocity.add(impulse).clampLength(0,5)
 pivotSpeed.copy(pivot)
 const gravity=3050/drop
 while(dt>0){
  const h=Math.min(dt,1/120)
  const breeze=force*(.16+.035*Math.sin(time*4+i))
  velocity.x+=h*(gravity*(breeze-Math.sin(tilt.x))-3.6*velocity.x)
  velocity.y+=h*(-gravity*Math.sin(tilt.y)-3.6*velocity.y)
  tilt.addScaledVector(velocity,h)
  if(tilt.lengthSq()>.78*.78){
   tilt.setLength(.78)
   const outward=velocity.dot(tilt)/tilt.lengthSq()
   if(outward>0)velocity.addScaledVector(tilt,-outward)
  }
  dt-=h
 }
 anchor.rotation.set(-tilt.y,0,tilt.x,'ZXY')
}

const center=new T.Vector3(),up=new T.Vector3(0,1,0),end=new T.Vector3()
function animatePair(item,force,dt){
 const {anchor,box,pair}=item
 const {x,z}=anchor.position
 const yaw=.47*Math.atan2(x,z)
 box.rotation.y=yaw
 const speed=omega*(z*Math.cos(yaw)+x*Math.sin(yaw))
 if(dt>0)advancePair(pair,dt,.28*force*Math.cos(yaw),speed)
 for(let i=0;i<2;i++){
  const p=i?pair.right:pair.left
  const child=box.children[i]
  const tip=item.cords[i].tip
  // Position the actual hanging loop at the end of the fixed-length stem.
  tip.set(p.length*Math.sin(p.angle),-p.length*Math.cos(p.angle),0)
  child.position.set(0,-p.height,0).applyQuaternion(child.quaternion).add(tip)
 }
}
function alignCords({box,cords}){
 for(const {tip,cord,outline} of cords){
  // Each stem runs from the same pivot to its own loop in local space.
  end.copy(tip).multiply(box.scale).applyQuaternion(box.quaternion).add(box.position)
  cord.position.copy(end).multiplyScalar(.5)
  cord.scale.y=end.length()
  cord.quaternion.setFromUnitVectors(up,end.normalize())
  outline.position.copy(cord.position)
  outline.quaternion.copy(cord.quaternion)
  outline.scale.set(1.9,cord.scale.y,1.9)
 }
}
export function drawPresents(angle,hooks,buttons,w,h,s,cx,cy,offscreen=false,opacity=1){
 const elapsed=time-lastTime
 const dt=Math.min(.09,elapsed)
 if(elapsed>0){
  const rate=elapsed>.18?0:T.MathUtils.clamp((angle-previousAngle)/elapsed,-8,8)
  omega+=(rate-omega)*(1-Math.exp(-dt*25))
  previousAngle=angle
  lastTime=time
 }
 renderer.domElement.hidden=offscreen
 if(offscreen)return
 renderer.domElement.style.opacity=String(opacity)
 frameTree(camera,w,h,s,cx,cy)

 boxes.forEach((item,i)=>{
  const {anchor,box}=item,hook=hooks[i]
  moveHook(hook,angle)
  anchor.position.copy(hook.position)
  const force=wind(hook.position.x*.58,(-hook.position.y-360)*.58,.2)
  const button=buttons[i]
  const scale=button.matches(':hover,:focus-visible')?1.12:1
  box.scale.setScalar(scale)
  if(item.pair){
   animatePair(item,force,dt)
   center.addVectors(box.children[0].position,box.children[1].position).multiplyScalar(.5)
   // Enlarge around the pair's midpoint so the hover target stays put.
   box.position.copy(center).applyQuaternion(box.quaternion).multiplyScalar(1-scale)
   box.localToWorld(center)
  }else{
   if(dt>0)swing(item,force,dt,i)
   const ornament=ornaments[i]
   const yaw=angle+Math.atan2(hook.point.x,hook.point.z)+(ornament?.yaw??(i%2?-.13:.1))
   // A flat charm swivels on its loop so the face stays readable at the sides.
   box.rotation.y=ornament?.yawLimit ? ornament.yawLimit*Math.sin(yaw) : yaw
   box.getWorldPosition(center)
  }
  alignCords(item)
  // Fade the entire hanging assembly through the silhouette together.
  // The nearer the branch, the more its outward normal faces the lens.
  const outward=anchor.position
  const radius=Math.hypot(outward.x,outward.z)
  const facing=(camera.position.z*outward.z-radius*radius)/(camera.position.z*radius)
  const visibility=T.MathUtils.smoothstep(facing,-.22,.08)
  anchor.visible=visibility>0
  button.hidden=visibility<.5
  for(const material of item.materials){
   material.transparent=visibility<1
   material.opacity=visibility
  }
  center.project(camera)
  button.style.left=(1+center.x)*w/2+'px'
  button.style.top=(1-center.y)*h/2+'px'
  if(item.pair){
   const a=item.box.children[0].getWorldPosition(end).project(camera)
   const dx=Math.abs(a.x-center.x)*w,dy=Math.abs(a.y-center.y)*h
   button.style.width=dx+Math.max(44,(i===2?88:67)*s*scale)+'px'
   button.style.height=dy+Math.max(44,(i===2?85:62)*s*scale)+'px'
  }else{
   button.style.width=70*s+'px'
   if(ornaments[i]?.height)button.style.height=Math.max(44,ornaments[i].height*s*scale)+'px'
  }
 })
 renderer.render(scene,camera)
}
