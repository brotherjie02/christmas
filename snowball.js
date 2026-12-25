import {avoidRack} from './rack.js?v=9'
import {Quaternion,Vector3} from './vendor/three.module.js'
import {start,slope,constrain,collectSnow} from './forest.js?v=13'

import {limit,aroundSnowman,deliver,assembled,assemble,drawSnowman} from './snowman.js?v=10'

const spawn=start+158
export const ball={x:spawn,y:-spawn*slope,r:30}
const roll=new Quaternion(),delta=new Quaternion(),axis=new Vector3()
let vx=0,vy=0,dirty=true

// Work in the ground plane before foreshortening the vertical axis.
export function pushBall(dt,x,y,walkX=0,walkY=0){
 const {x:ox,y:oy,r}=ball
 if(!dt)return
 if(assembled())return assemble(dt)
 let mx=vx*dt,my=vy*dt
 if(x!==undefined){
  const dx=ox-x,dy=(oy-y)/slope
  const dist=Math.hypot(dx,dy)
  if(dist>0&&dist<r+49){
   const nx=dx/dist,ny=dy/dist
   const push=Math.max(0,r+49-dist-mx*nx-my*ny)
   mx+=push*nx;my+=push*ny
   // A broad paw contact guides a nearly head-on push along the cat's
   // heading. Leave glancing collisions free to deflect around the cat.
   const speed=Math.hypot(walkX,walkY/slope)
   if(speed>0){
    const ux=walkX/speed,uy=walkY/(speed*slope)
    const forward=nx*ux+ny*uy
    if(forward>.84){
     const lateral=mx*uy-my*ux
     const grip=Math.min(1,(forward-.84)/.12)
     mx-=lateral*uy*grip
     my+=lateral*ux*grip
    }
   }
   // In the trail's shallow groove a forward push stays on course.
   // Side pushes and steering in the clearing remain unrestricted.
   const along=(mx-my)/2,across=(ox+oy/slope)/2
   if(ox< -560&&along>0&&Math.abs(across)<68&&walkX>0&&
      Math.abs(walkX+walkY/slope)<walkX*.55&&nx-ny>1){
    const correction=across*(1-Math.exp(-dt*6))
    mx=along-correction
    my=-along-correction
   }
  }
 }
 if(!mx&&!my)return
 let [bx,by]=constrain(ox+mx,oy+my*slope,r)
 // Glance off the tree clearing instead of getting pinned on the centerline.
 const d=Math.hypot(bx,by/slope),edge=185+r
 if(d<edge){
  const turn=Math.sign(ox*my-oy/slope*mx||1)*(edge-d)/edge
  const angle=Math.atan2(by/slope,bx)+turn
  bx=edge*Math.cos(angle);by=edge*Math.sin(angle)*slope
 }
 ;[bx,by]=aroundSnowman(bx,by,r)
 ;[bx,by]=avoidRack(bx,by,r)
 mx=bx-ox;my=(by-oy)/slope
 const travel=Math.hypot(mx,my)
 if(travel<.01){vx=vy=0;return}
 const drag=Math.exp(-dt*5)*Math.min(1,310*dt/travel)
 vx=mx/dt*drag;vy=my/dt*drag
 ball.x=bx;ball.y=by
 ball.r=Math.min(limit,r+collectSnow(ox,oy,bx,by,r)*.035)
 axis.set(my/travel,0,-mx/travel)
 roll.premultiply(delta.setFromAxisAngle(axis,travel/r)).normalize()
 dirty=true
 deliver(ball)
}

// Sample a fixed pattern on the sphere beneath a stationary light.
// Reuse the sprite between pushes, even while the camera moves.
const sprite=document.createElement('canvas'),ctx=sprite.getContext('2d')
sprite.width=sprite.height=320
const inverse=new Quaternion(),point=new Vector3()
const pitch=new Quaternion().setFromAxisAngle(new Vector3(1,0,0),-.44)
function paint(ctx,r){
 ctx.clearRect(0,0,320,320)
 const n=Math.round(r/6),cell=150/n
 ctx.textAlign='center';ctx.textBaseline='middle'
 ctx.font='bold '+cell*1.42+'px monospace'
 inverse.copy(roll).invert().multiply(pitch)
 for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++){
  const x=i/n,y=j/n,depth=1-x*x-y*y
  if(depth<-.12)continue
  const z=Math.sqrt(Math.max(0,depth))
  point.set(x,-y,z).applyQuaternion(inverse)
  const grain=Math.sin(11*point.x+6*point.z)*Math.cos(9*point.y-3*point.x)
  if(depth<.05&&grain<-.24)continue
  const shade=.67*z-.37*x-.62*y+.16*grain
  ctx.fillStyle=shade>.7?'#fffefa':shade>.38?'#dcf8ff':shade>.08?'#c3eaff':shade>-.32?'#92c8ec':'#71aad3'
  const glyph=grain>.55?'*':grain>.1?'o':grain>-.38?'+':'#'
  const gx=160+(i+grain*.13)*cell,gy=160+(j+.12*point.x)*cell
  ctx.strokeStyle='#0c243a'
  ctx.lineWidth=cell*.15
  ctx.strokeText(glyph,gx,gy)
  ctx.fillText(glyph,gx,gy)
 }
}

export function drawBall(c,view,z){
 if(assembled())return
 const x=view.x+ball.x*z,y=view.y+ball.y*z,r=ball.r*z
 if(x< -r||x>innerWidth+r||y< -r||y>innerHeight+2*r)return
 if(dirty){paint(ctx,ball.r);dirty=false}
 c.save()
 c.drawImage(sprite,x-r,y-1.91*r,r*2,r*2)
 c.restore()
 return [x-r-2,y-2*r-2,2*r+4,2.5*r+4]
}

export function drawBuilder(c,view,z){
 if(assembled()&&dirty){paint(ctx,ball.r);dirty=false}
 return drawSnowman(c,view,z,sprite)
}
