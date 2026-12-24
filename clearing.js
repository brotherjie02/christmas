import {ball,pushBall,drawBall} from './snowball.js?v=7'
import {stepTracks} from './tracks.js'
import {start,slope,constrain,forest,hasSnowTrail} from './forest.js?v=7'
import {snowCat,snowView} from './snow.js'
import {renderCat} from './cat.js'
const layer=document.createElement('canvas'), ink=layer.getContext('2d')
const keys=new Set()
let x=start,y=-start*slope,camX=x,camY=y,w,h,s,z,target,frame,last,face=.58,step=0,enter,active=false
export const view={x:0,y:0,scale:1}
let baseScale,focus=0,transition,side=-1
const catX=()=>view.x+x*z
const catY=()=>view.y+y*z
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let redraw,hold=null,lastPrint=-Infinity,lastFade=0
function camera(){
 // Interpolate only the ground-plane translation and orthographic scale.
 const offset=Math.min(1,Math.hypot(camX,camY)/640)
 const closeScale=Math.min(w/715,h/1150)
 s=baseScale+(closeScale-baseScale)*focus
 z=s/.58
 view.scale=s
 const walkingX=w*(.5-.088*offset)-camX*baseScale/.58
 const walkingY=h*(.6+.055*offset)-camY*baseScale/.58
 view.x=walkingX+(w*.5-side*closeScale*19-walkingX)*focus
 view.y=walkingY+(h*.755-walkingY)*focus
 snowView(view.x,view.y,z)
}
// Vocal excerpt from https://github.com/ahmetuman/oiia-cat
const voice=new Audio('./oiia.mp3')
voice.preload='auto'
let spinStart=null
const unit=()=>Math.max(3.5,Math.min(10,z*6.5))
let treeMask=new Path2D()
export function setTreeMask(rows,gifts,starX){
 const mask=new Path2D()
 const top=view.y-360*s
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
function onCat(e){
 if(y<0 && ink.isPointInPath(treeMask,e.clientX*layer.width/w,e.clientY*layer.height/h))return false
 const scale=unit()
 const dx=e.clientX-catX(),dy=e.clientY-catY()+scale*6
 return Math.hypot(dx/(scale*10+6),dy/(scale*8+6))<=1
}
addEventListener('pointermove',e=>{
 if(active)layer.parentNode.firstChild.style.cursor=onCat(e)?'pointer':''
})
function spin(){
 if(spinStart!==null)return
 target=null;hold=null
 spinStart=performance.now()
 voice.currentTime=0
 voice.play().catch(()=>{}) // Keep animating if the browser blocks sound.
}
let dirty,ballRect
function cat(t,moving,turn=0){
 Object.assign(snowCat,{active,x,y,unit:unit()/z,spin:turn>0,
  vx:moving?Math.cos(face)*260:0,vy:moving?Math.sin(face)*260:0})
 if(dirty)ink.clearRect(...dirty)
 if(ballRect)ink.clearRect(...ballRect)
 ballRect=null
 const behind=ball.y<0&&Math.abs(ball.x)<260
 if(!behind&&ball.y<=y)ballRect=drawBall(ink,view,z)
 const r=unit()*12
 dirty=[catX()-r,catY()-r*1.75,2*r,2.25*r]
 if(target)dirty=[0,0,w,h]
 ink.save()
 if(target){
 ink.strokeStyle='#ffe676';ink.beginPath()
 ink.ellipse(view.x+target[0]*z,view.y+target[1]*z,11,5,0,0,7);ink.stroke()
 }
 ink.translate(catX(),catY())
 renderCat(ink,unit(),face+turn,step,moving,t,spinStart!==null)
 ink.restore()
 if(y<0&&Math.abs(x)<300){
  ink.save()
  ink.globalCompositeOperation='destination-out'
  ink.fillStyle='#000'
  ink.fill(treeMask)
  ink.restore()
 }
 if(!behind&&ball.y>y)ballRect=drawBall(ink,view,z)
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
  cat(t,travel>.01)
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
  cat(t,false)
  frame=requestAnimationFrame(tick)
  return
 }
 if(spinStart!==null){
  const elapsed=(t-spinStart)/1000
  const clock=voice.paused?elapsed:voice.currentTime
  const progress=Math.max(0,Math.min(1,(clock-.215)/1.55))
  if(progress<1 && elapsed<2.5){
   cat(t,false,progress*12*Math.PI)
   frame=requestAnimationFrame(tick)
   return
  }
  voice.pause()
  spinStart=null
 }
 const axis=(a,b)=>Number(keys.has(a)||keys.has(b))
 let dx=axis('arrowright','d')-axis('arrowleft','a'),dy=axis('arrowdown','s')-axis('arrowup','w')
 if(hold && t-hold.start>240)aim(hold.x,hold.y)
 if(target){dx=target[0]-x;dy=target[1]-y}
 else if(dx)dy*=slope
 const dist=Math.hypot(dx,dy)
 const oldX=x,oldY=y
 if(dist){
  const amount=target?Math.min(dt*260,dist):dt*260
  ;[x,y]=constrain(x+dx/dist*amount,y+dy/dist*amount)
  if(target&&dt>0&&(amount===dist||Math.hypot(x-oldX,y-oldY)<.01))target=null
  if(Math.hypot(x,y)<150){
   side=x>0?1:-1
   enter()
   frame=requestAnimationFrame(tick)
   return
  }
 }
 pushBall(dt,x,y)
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
 cat(t,travel>.01)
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
export function destination(e){
 if(onCat(e))return spin()
 hold={x:e.clientX,y:e.clientY,start:performance.now()}
 e.currentTarget.setPointerCapture(e.pointerId)
 aim(hold.x,hold.y)
}
addEventListener('pointermove',e=>{
 if(hold){hold.x=e.clientX;hold.y=e.clientY}
})
for(const event of ['pointerup','pointercancel','blur'])addEventListener(event,()=>hold=null)
function aim(px,py){
 const dx=px-view.x,dy=py-view.y
 const tree=Math.abs(dx)<260*s&&dy>-790*s&&dy<20*s
 target=tree?[0,0]:constrain(dx/z,dy/z)
}
addEventListener('keydown',e=>{
 if(active&&e.code==='Space'&&!e.repeat){e.preventDefault();spin();return}
 const key=e.key.toLowerCase()
 if(active&&['arrowup','arrowdown','arrowleft','arrowright','w','a','s','d'].includes(key)){
  e.preventDefault();keys.add(key);target=null
 }
})
addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()))
addEventListener('blur',()=>keys.clear())
