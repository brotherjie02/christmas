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

const cube = new T.BoxGeometry()
const loop = new T.TorusGeometry(8,1.95,5,10)
const gold = new T.MeshStandardMaterial({color:0xffb620,flatShading:true,metalness:.28,roughness:.3})
const palette = [0xe61026,0x05b6ad,0xff8008,0xe91753,0x1878ed,0x983de2,0xef3121,0x07b879]
const tree = new T.Group()
scene.add(tree)
const knot=new T.SphereGeometry(4,6,4)
const cordGeometry=new T.CylinderGeometry(1.65,1.65,1,10)
function wrappedGift(color){
 const box=new T.Group()
 const ribbon=gold.clone()
 const paper = new T.MeshStandardMaterial({color:color,roughness:.4})
 function block(w,h,d,height,material) {
  const mesh = new T.Mesh(cube,material)
  mesh.scale.set(w,h,d)
  mesh.position.y = height
  box.add(mesh)
 }
 block(40,29,40,-8,paper)
 block(43,9,43,11,paper)
 for(const [size,h,y] of [[40.6,29,-8],[43.6,9.6,11]]){
  block(size,h,8,y,ribbon)
  block(8,h,size,y,ribbon)
 }
 for(const side of [-1,1]){
  const bow = new T.Mesh(loop,ribbon)
  bow.position.set(side*9,21,0)
  bow.scale.set(1.16,.61,1.55)
  bow.rotation.z = side*.44
  box.add(bow)
 }
 block(8,7,8,19,ribbon)
 return box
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
 {create:cherryPair,physics:newPair,portrait:[.07,0,0]},
 {create:keepsakes,physics:newKeepsakes,portrait:[.19,0,0],frame:78}
]
const boxes=palette.map((color,i)=>{
 const anchor=new T.Group()
 tree.add(anchor)
 const ornament=ornaments[i]
 const drop=ornament?72:62+(i%3)*5
 const stringMaterial=new T.MeshBasicMaterial({color:0xffeea1})
 const outlineMaterial=new T.MeshBasicMaterial({color:0x5e360d,side:T.BackSide})
 const box=ornament?ornament.create():wrappedGift(color)
 box.position.y=-drop
 anchor.add(new T.Mesh(knot,stringMaterial),box)
 const pair=ornament?.physics?.(box)??null
 const ties=pair?[pair.left.height,pair.right.height]:[ornament?.tie??17]
 const cords=ties.map(height=>{
  const cord=new T.Mesh(cordGeometry,stringMaterial)
  const outline=new T.Mesh(cordGeometry,outlineMaterial)
  anchor.add(outline,cord)
  const tip=new T.Vector3(0,height,0)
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
export function drawPresents(angle,hooks,buttons,w,h,s,cx,cy,offscreen=false){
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
   box.rotation.y=angle+Math.atan2(hook.point.x,hook.point.z)+(ornaments[i]?.yaw??(i%2?-.13:.1))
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
  }else button.style.width=70*s+'px' 
 })
 renderer.render(scene,camera)
}

// Use the same lights and mesh for a close-up, including stories opened from the book.
export function portrait(i){
 const model=boxes[i].box.clone()
 if(boxes[i].pair){
  // Keep the book portrait centered regardless of the instant it was opened.
  model.children[0].position.set(i===2?-45:-32,5,0)
  model.children[1].position.set(33,-8,0)
 }
 const opaque=new Map()
 model.traverse(child=>{
  if(!child.isMesh)return
  const original=child.material
  if(!opaque.has(original)){
   const copy=original.clone()
   copy.opacity=1;copy.transparent=false
   opaque.set(original,copy)
  }
  child.material=opaque.get(original)
 })
 model.position.set(0,0,0)
 model.scale.setScalar(1)
 model.rotation.set(...(ornaments[i]?.portrait??[.4,-.56,0]))
 const frame=ornaments[i]?.frame??(boxes[i].pair?67:38)
 const lens = new T.OrthographicCamera(-frame,frame,frame,-frame,1,300)
 lens.position.z = 150
 const preview = document.createElement('canvas')
 if(boxes[i].pair){
  preview.style.width=i===2?'188px':'150px'
  preview.style.margin='-24px 0'
 }
 preview.width = preview.height = 192
 const size = 192/renderer.getPixelRatio()
 tree.visible = false
 scene.add(model)
 renderer.setViewport(0,0,size,size)
 renderer.render(scene,lens)
 preview.getContext('2d').drawImage(renderer.domElement,0,renderer.domElement.height-192,192,192,0,0,192,192)
 scene.remove(model)
 for(const material of opaque.values())material.dispose()
 tree.visible = true
 renderer.setViewport(0,0,innerWidth,innerHeight)
 renderer.render(scene,camera)
 return preview
}
