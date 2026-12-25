import {climbing,nearWall,hitWall,approachWall,drawWall,openWall,hasMedal} from './climb.js?v=2'
import {tankX,tankU,tankV,hitTank,feedTank,drawTank} from './aquarium.js?v=2'
import {altarY,drawAltar,nearSword,hitSword,approachSword,interact,hasSword} from './sword.js?v=4'
import * as discovery from './discovery.js?v=8'
import {drawRack,rackY,nearRack,cycleHat,avoidRack,onHatRequest,approachRack,choose} from './rack.js?v=9'
import {ball,pushBall,drawBall,drawBuilder} from './snowball.js?v=19'
import {snowmanY,assembled,landing,aroundSnowman} from './snowman.js?v=10'
import {stepTracks} from './tracks.js'
import {wallX,wallY,start,slope,constrain,forest,hasSnowTrail} from './forest.js?v=13'
import {snowCat,snowView} from './snow.js'
import {renderCat} from './cat.js?v=7'
const tankY=(tankV-tankU)*slope
const layer=document.createElement('canvas'), ink=layer.getContext('2d')
const keys=new Set()
let x=start,y=-start*slope,camX=x,camY=y,w,h,s,z,target,frame,last,face=.58,step=0,enter,active=false
export const view={x:0,y:0,scale:1}
let scene=null
let baseScale,focus=0,transition,side=-1
const catX=()=>view.x+x*z
const catY=()=>view.y+y*z
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let redraw,hold=null,lastPrint=-Infinity,lastFade=0
function camera(){
 // Interpolate only the ground-plane translation and orthographic scale.
 const offset=Math.min(1,Math.hypot(camX,camY)/640)
 const closeScale=Math.min(w/715,h/1150)
 // Ease back as the trail opens. Keep the tree in frame longer without
 // pinning the cat to the edge on narrow screens.
 // Zoom only along the entrance trail, never while circling the clearing.
 const trail=(camY/slope-camX)/2
 const blend=Math.max(0,Math.min(1,(1020-trail)/475))
 const open=blend*blend*(3-2*blend)
 const walkingScale=baseScale*(1-.18*open)
 s=walkingScale+(closeScale-walkingScale)*focus
 z=s/.58
 view.scale=s
 const follow=walkingScale/.58
 // Let the camera catch up as the cat leaves the clearing for the altar.
 const trailProgress=Math.max(0,Math.min(1,((camX-camY/slope)/2-410)/300))
 const lookX=(1-trailProgress*trailProgress*(3-2*trailProgress))*Math.max(-w*.18,Math.min(w*.18,camX*follow*.4))
 const tankDistance=Math.hypot(camX-tankX,(camY-tankY)/slope)
 const nearTank=Math.max(0,Math.min(1,(410-tankDistance)/220))
 const pan=nearTank*nearTank*(3-2*nearTank)
 // Frame the cat and the full pane together on narrow screens.
 const framing=Math.max(-w*.24,Math.min(w*.24,(camX-tankX)*follow*.46))
 const wallDistance=Math.hypot(camX-wallX,(camY-wallY)/slope)
 const nearCliff=Math.max(0,Math.min(1,(440-wallDistance)/240))
 const cliffPan=nearCliff*nearCliff*(3-2*nearCliff)
 const cliffFrame=Math.max(-w*.24,Math.min(w*.24,(camX-wallX)*follow*.46))
 const walkingX=w*.5-camX*follow+framing*pan+cliffFrame*cliffPan+lookX*open*(1-pan-cliffPan)-w*.088*offset*(1-open)
 const walkingY=h*(.6+.055*offset+.075*open)-camY*follow
 view.x=walkingX+(w*.5-side*closeScale*19-walkingX)*focus
 view.y=walkingY+(h*.755-walkingY)*focus
 if(scene){
  scene=discovery.shot(x,y,w,h)
  view.x+=(scene.left-view.x)*scene.amount
  view.y+=(scene.top-view.y)*scene.amount
  z+=(scene.zoom-z)*scene.amount
  view.scale=s=z*.58
 }
 // Enlarge only the lobby tree, easing into the existing album framing.
 view.treeScale=view.scale*(1+.12*(1-focus))
 snowView(view.x,view.y,z)
}
// Vocal excerpt from https://github.com/ahmetuman/oiia-cat
const voice=new Audio('./oiia.mp3')
voice.preload='auto'
let spinStart=null
const unit=()=>Math.max(3.5,Math.min(scene?26:10,z*6.5))
let treeMask=new Path2D()
export function setTreeMask(rows,gifts,starX){
 const mask=new Path2D()
 const s=view.treeScale,top=view.y-360*s
 for(const [row,[left,right]] of rows){
  mask.rect(view.x+left*s,top+(row*10-10)*s,(right-left)*s,21*s)
 }
 mask.rect(view.x-18*s,view.y-60*s,43*s,75*s)
 mask.rect(view.x+(starX-42)*s,top-423*s,84*s,83*s)
 for(const gift of gifts){
  if(gift.hidden)continue
  const cx=parseFloat(gift.style.left),cy=parseFloat(gift.style.top)
  mask.rect(cx-30*s,cy-34*s,60*s,66*s)
 }
 treeMask=mask
}
// Measure how closely the moving branch silhouette overlaps the cat.
export function treeOpacity(rows,starX){
 if(y>=0||scene)return 1
 const scale=view.treeScale
 const dx=x*z/scale,dy=(y*z-unit()*7)/scale+360
 const radius=unit()*8/scale
 let distance=Math.min(Math.hypot(dx-starX,dy+380)-42,
  Math.hypot(Math.max(0,Math.abs(dx)-18),Math.max(0,250-dy)))
 for(const [row,[lo,hi]] of rows){
  distance=Math.min(distance,Math.hypot(Math.max(0,lo-dx,dx-hi),row*10-dy))
 }
 const overlap=Math.max(0,Math.min(1,1-distance/radius))
 return 1-.43*overlap*Math.min(1,-y/24)
}
function overTree(e){
 return ink.isPointInPath(treeMask,e.clientX*layer.width/w,e.clientY*layer.height/h)
}
function onCat(e){
 if(y<0&&overTree(e))return false
 const scale=unit()
 const dx=e.clientX-catX(),dy=e.clientY-catY()+scale*6
 return Math.hypot(dx/(scale*10+6),dy/(scale*8+6))<=1
}
function onWall(e){
 return hitWall((e.clientX-view.x)/z,(e.clientY-view.y)/z)
}
function beginClimb(){
 target=hold=null
 keys.clear()
 openWall()
}
function onTank(e){
 return hitTank((e.clientX-view.x)/z-tankX,(e.clientY-view.y)/z-tankY)
}
function onSword(e){
 return hitSword((e.clientX-view.x)/z,(e.clientY-view.y)/z,20/z)
}
addEventListener('pointermove',e=>{
 if(active)layer.parentNode.firstChild.style.cursor=onCat(e)||onSword(e)||onTank(e)||onWall(e)||overTree(e)?'pointer':''
})
function spin(){
 if(spinStart!==null)return
 target=null;hold=null
 spinStart=performance.now()
 voice.currentTime=0
 voice.play().catch(()=>{}) // Keep animating if the browser blocks sound.
}
let dirty,wallRect,ballRect,builderRect,rackRect,altarRect,tankRect
let poseTime=0,walking=false,spinAngle=0
function updatePose(t,moving,turn=0){
 poseTime=t
 walking=moving
 spinAngle=turn
 Object.assign(snowCat,{active,x,y,unit:unit()/z,spin:turn>0,
  vx:moving?Math.cos(face)*260:0,vy:moving?Math.sin(face)*260:0})
 // With weather disabled the walking loop also drives the static scene.
 if(reduced.matches)drawActors()
}
// Present all world objects on the forest's render clock. The input loop
// may advance multiple times between these frames on high-refresh screens.
export function drawActors(){
 for(const rect of [dirty,wallRect,ballRect,builderRect,rackRect,altarRect,tankRect])if(rect)ink.clearRect(...rect)
 ballRect=null
 if(scene){
  ink.clearRect(0,0,w,h)
  dirty=[0,0,w,h]
  ink.save()
  ink.globalAlpha=scene.rackAlpha
  rackRect=drawRack(ink,view,z,false,false,scene.lift>0)
  ink.restore()
  discovery.light(ink,scene,view,z,catX(),catY(),unit(),w,h)
  drawCat()
  discovery.item(ink,scene,view,z,catX(),catY(),unit(),w,h)
  dirty=[0,0,w,h]
  return
 }
 const layers=[
  [wallY,()=>wallRect=drawWall(ink,view,z,hitWall(x,y-36))],
  [tankY,()=>tankRect=drawTank(ink,view,z,poseTime/1000,slope,reduced.matches)],
  [altarY,()=>altarRect=drawAltar(ink,view,z,reduced.matches?0:poseTime)],
  [snowmanY,()=>builderRect=drawBuilder(ink,view,z)],
  [rackY,()=>rackRect=drawRack(ink,view,z,active,nearRack(x,y))],
  [y,drawCat]
 ]
 if(!assembled()&&!(ball.y<0&&Math.abs(ball.x)<260)){
  layers.push([ball.y,()=>ballRect=drawBall(ink,view,z)])
 }
 layers.sort((a,b)=>a[0]-b[0])
 for(const [,draw] of layers)draw()
}
function drawCat(){
 const r=unit()*13
 dirty=[catX()-r,catY()-2*r,2*r,2.5*r]
 if(target&&!target.hat&&!target.sword)dirty=[0,0,w,h]
 ink.save()
 if(target&&!target.hat&&!target.sword){
 ink.strokeStyle='#ffe676';ink.beginPath()
 ink.ellipse(view.x+target[0]*z,view.y+target[1]*z,11,5,0,0,7);ink.stroke()
 }
 ink.translate(catX(),catY())
 let yaw=face+spinAngle
 if(scene)yaw+=Math.atan2(Math.sin(scene.yaw-yaw),Math.cos(scene.yaw-yaw))*scene.amount
 renderCat(ink,unit(),yaw,step,walking,poseTime,spinStart!==null,scene?.holding,hasSword(),hasMedal())
 ink.restore()
 if(y<0&&Math.abs(x)<300){
  ink.save()
  ink.globalCompositeOperation='destination-out'
  ink.globalAlpha=.18
  ink.fillStyle='#000'
  ink.fill(treeMask)
  ink.restore()
 }

}
export function drawFoliage(c,dt){
 forest(c,w,h,view.x,view.y,z,dt)
 if(ball.y<0&&Math.abs(ball.x)<260)drawBall(c,view,z)
}
export function landscape(width,height,scale,d,draw){
 w=width;h=height;baseScale=scale;redraw=draw
 camera()
 layer.width=w*d;layer.height=h*d;ink.setTransform(d,0,0,d,0,0)
 if(!layer.parentNode){
  document.querySelector('main').append(layer)
  layer.style.pointerEvents='none'
 }
}
function tick(t){
 const dt=Math.max(0,Math.min(.075,(t-last)/1000));last=t
 if(climbing()){
  frame=requestAnimationFrame(tick)
  return
 }
 if(scene){
  if(!discovery.advance()){
   scene=null
   active=true
  }
  camera()
  updatePose(t,false)
  if(reduced.matches)redraw()
  frame=requestAnimationFrame(tick)
  return
 }
 // Weather is paused in reduced motion, but tracks still fill in.
 if(reduced.matches&&t-lastFade>200&&(hasSnowTrail()||lastFade<lastPrint+12000)){
  redraw()
  lastFade=t
 }
 if(!active||spinStart!==null)pushBall(dt)
 if(transition){
  const shot=transition
  const progress=reduced.matches?1:Math.min(1,Math.max(0,(t-shot.begin)/shot.duration))
  const ease=progress*progress*(3-2*progress)
  focus=shot.inward?ease:1-ease
  let travel=0
  if(shot.inward){
   // A short final step keeps the cat beside the trunk, even from behind.
   const oldX=x,oldY=y
   const walk=Math.min(1,progress*1.3)
   x=shot.x+(side*139-shot.x)*walk
   y=shot.y+(81-shot.y)*walk
   travel=Math.hypot(x-oldX,y-oldY)
   if(travel>.01&&!reduced.matches){
    face=Math.atan2(y-oldY,x-oldX)
    step+=travel*.067
    stepTracks(x,y,face,step,t)
    lastPrint=t
   }else face=Math.atan2(-y,-x)
  }
  camera()
  updatePose(t,travel>.01)
  if(progress===1){
   transition=null
   active=!shot.inward
   shot.done()
  }
  if(reduced.matches)redraw()
  frame=requestAnimationFrame(tick)
  return
 }
 if(!active){
  updatePose(t,false)
  frame=requestAnimationFrame(tick)
  return
 }
 if(spinStart!==null){
  const elapsed=(t-spinStart)/1000
  const clock=voice.paused?elapsed:voice.currentTime
  const progress=Math.max(0,Math.min(1,(clock-.215)/1.55))
  if(progress<1 && elapsed<2.5){
   updatePose(t,false,progress*12*Math.PI)
   frame=requestAnimationFrame(tick)
   return
  }
  voice.pause()
  spinStart=null
 }
 // Briefly hold the finishing push so the camera stays for the face reveal.
 const axis=(a,b)=>Number(!landing()&&(keys.has(a)||keys.has(b)))
 let dx=axis('arrowright','d')-axis('arrowleft','a'),dy=axis('arrowdown','s')-axis('arrowup','w')
 if(hold&&t-hold.start>240){
  hold.tree=false
  aim(hold.x,hold.y)
 }
 if(target){dx=target[0]-x;dy=target[1]-y}
 else if(dx)dy*=slope
 const dist=Math.hypot(dx,dy)
 const oldX=x,oldY=y
 if(dist){
  const amount=target?Math.min(dt*260,dist):dt*260
  ;[x,y]=constrain(x+dx/dist*amount,y+dy/dist*amount)
  ;[x,y]=aroundSnowman(x,y)
  ;[x,y]=avoidRack(x,y,38)
  if(target?.wall&&nearWall(x,y))beginClimb()
  if(target?.sword){
   if(nearSword(x,y)){
    interact()
    target=null
   }else if(amount===dist){
    target=approachSword(x,y)
   }
  }
  if(target?.hat&&nearRack(x,y)){
   choose(target.hat)
   target=null
  }
  if(target?.tree&&Math.hypot(x,y)<150){
   side=x>0?1:-1
   enter()
   frame=requestAnimationFrame(tick)
   return
  }
  if(target&&dt>0&&((amount===dist&&!target.sword)||Math.hypot(x-oldX,y-oldY)<.01))target=null
 }
 const building=assembled()
 pushBall(dt,x,y,x-oldX,y-oldY)
 if(!building&&assembled()){
  // Stop the current push before it carries the camera into the tree.
  target=hold=null
 }
 const travel=Math.hypot(x-oldX,y-oldY)
 if(travel>.01){
  face=Math.atan2(y-oldY,x-oldX)
  step+=travel*.067
  stepTracks(x,y,face,step,t)
  lastPrint=t
 }
 const easing=1-Math.exp(-dt*8)
 const lag=Math.hypot(camX-x,camY-y)
 if(lag>.01){
  camX+=(x-camX)*easing;camY+=(y-camY)*easing
  camera()
 }

 if(reduced.matches&&lag>.01)redraw()
 updatePose(t,travel>.01)
 frame=requestAnimationFrame(tick)
}
export function walk(callback){
 active=true
 enter=callback
 last=performance.now()
 tick(last)
}
export function focusTree(inward,done){
 active=false
 keys.clear();target=null;hold=null
 layer.parentNode.firstChild.style.cursor=''
 if(!inward){camX=x;camY=y}
 transition={inward,done,x,y,begin:performance.now(),duration:inward?1080:820}
}
// Store the selection on the walk target itself. A new destination,
// manual movement, spinning or entering tree view cancels the selection.
onHatRequest(id=>{
 if(!active||spinStart!==null)return
 hold=null
 target=null
 if(nearRack(x,y))choose(id)
 else target=approachRack(x,y,id)
},()=>{
 active=false
 keys.clear()
 target=hold=null
 discovery.begin()
 scene=discovery.shot(x,y,w,h)
})
export function destination(e){
 if(scene)return
 if(active&&spinStart===null&&onWall(e)){
  hold=null
  if(nearWall(x,y))beginClimb()
  else target=approachWall()
  return
 }
 if(active&&spinStart===null&&onTank(e)){
  hold=target=null
  const du=(x-y/slope)/2-tankU,dv=(x+y/slope)/2-tankV
  if(Math.hypot(Math.max(0,Math.abs(du)-112),Math.max(0,Math.abs(dv)-38))<95){
   feedTank(performance.now()/1000)
  }else{
   // Stop at the exposed left corner so the glass won't hide the cat.
   const u=tankU-148,v=tankV-65
   target=[u+v,(v-u)*slope]
  }
  return
 }
 if(active&&spinStart===null&&onSword(e)){
  hold=target=null
  if(nearSword(x,y))interact()
  else target=approachSword(x,y)
  return
 }
 if(onCat(e))return spin()
 // Wait for release before committing a tree tap. Holding or dragging
 // through the branches always steers toward the ground behind them.
 hold={x:e.clientX,y:e.clientY,id:e.pointerId,start:performance.now(),tree:overTree(e)}
 e.currentTarget.setPointerCapture(e.pointerId)
 if(hold.tree)target=null
 else aim(hold.x,hold.y)
}
addEventListener('pointermove',e=>{
 if(hold?.id!==e.pointerId)return
 if(hold.tree&&Math.hypot(e.clientX-hold.x,e.clientY-hold.y)<7)return
 if(hold.tree){
  hold.tree=false
  aim(e.clientX,e.clientY)
 }
 hold.x=e.clientX;hold.y=e.clientY
})
addEventListener('pointerup',e=>{
 if(hold?.id!==e.pointerId)return
 if(hold.tree){
  if(performance.now()-hold.start<=240&&overTree(e))approachTree()
  else aim(e.clientX,e.clientY)
 }
 hold=null
})
for(const event of ['pointercancel','blur'])addEventListener(event,()=>hold=null)
function approachTree(){
 if(Math.hypot(x,y)<150){
  side=x>0?1:-1
  enter()
 }else target=Object.assign([0,0],{tree:true})
}
function aim(px,py){
 const dx=px-view.x,dy=py-view.y
 // A tap on the top of the ball aims at its contact point on the snow.
 if(!assembled()&&Math.hypot(dx/z-ball.x,dy/z-ball.y+ball.r*.91)<ball.r+10){
  target=[ball.x,ball.y]
  return
 }
 target=constrain(dx/z,dy/z)
}
addEventListener('keydown',e=>{
 if(scene||climbing())return
 if(active&&spinStart===null&&e.code==='KeyE'&&!e.repeat&&Math.hypot(x,y)<185){
  hold=null
  approachTree()
  return
 }
 if(active&&spinStart===null&&e.code==='KeyE'&&!e.repeat&&nearWall(x,y)){
  beginClimb()
  return
 }
 if(active&&e.code==='KeyE'&&!e.repeat&&nearSword(x,y)){
  target=hold=null
  interact()
  return
 }
 if(active&&e.code==='KeyE'&&!e.repeat&&nearRack(x,y)){
  target=hold=null
  cycleHat()
  return
 }
 if(active&&e.code==='Space'&&e.target.closest?.('.hat'))return
 if(active&&e.code==='Space'&&!e.repeat){e.preventDefault();spin();return}
 const key=e.key.toLowerCase()
 if(active&&['arrowup','arrowdown','arrowleft','arrowright','w','a','s','d'].includes(key)){
  e.preventDefault();keys.add(key);hold=target=null
 }
})
addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()))
addEventListener('blur',()=>keys.clear())
