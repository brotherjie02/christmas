// Both pendulums move in the same vertical plane, which turns with the branch.
// The stiff upper ends of the stems bias them apart like a pair of cherries.
function pendulum(length, height, mass, rest, drag, windArea){
 return {length,height,mass,rest,drag,windArea,angle:rest,speed:0,
  inverseInertia:1/(mass*length*length)}
}
// Cache the case and strap offsets relative to the two string ends.
// Both models keep their local orientations while the whole pair turns.
export function newKeepsakes(model){
 const [watch,consoleBody]=model.children
 const left=pendulum(48,40,1,-.69,2.4,1)
 const right=pendulum(79,16,1.65,.33,2,1.3)
 const offset=(mesh,y)=>mesh.position.clone().set(0,y,0).applyQuaternion(mesh.quaternion)
 const origin=offset(consoleBody,-right.height)
 const axis=offset(consoleBody,1)
 const c=axis.y/Math.hypot(axis.x,axis.y),s=-axis.x/Math.hypot(axis.x,axis.y)
 const circles=[[0,23],[-29,10],[29,10]].map(([y,r])=>{
  const point=offset(watch,y-left.height).sub(origin)
  return {x:c*point.x+s*point.y,y:c*point.y-s*point.x,r}
 })
 const pair={left,right,pivotSpeed:0,shape:{c,s,circles,halfX:31.5,halfY:8,radius:8}}
 collide(pair)
 return pair
}
export function newPair(model){
 const [tami,rock]=model.children
 const left=pendulum(52,24,1,-.46,2.35,1.2)
 const right=pendulum(63,27,1.8,.35,1.95,.86)
 // Project Tami's crown, muzzle, feet and curled tongue into the swing
 // plane once. A rounded rectangle with zero core size is a circle.
 const origin=rock.position.clone().set(0,-right.height,0).applyQuaternion(rock.quaternion)
 const circles=[[0,7,10,16],[0,5,17,12],[0,-10,11,12],
  [7,-18,11,5.6],[0,-6,19,7],[0,10,-6,12],[0,-6,-25,10]]
  .map(([x,y,z,r])=>{
   const point=tami.position.clone().set(x,y-left.height,z).applyQuaternion(tami.quaternion).sub(origin)
   return {x:point.x,y:point.y,r}
  })
 const pair={left,right,pivotSpeed:0,shape:{c:1,s:0,circles,halfX:0,halfY:0,radius:26.5}}
 collide(pair)
 return pair
}

function integrate(p,dt,wind){
 const acceleration=3050/p.length*(wind*p.windArea/p.mass*Math.cos(p.angle)
   -Math.sin(p.angle-p.rest))-p.drag*p.speed
 p.speed+=acceleration*dt
 p.angle+=p.speed*dt
 if(Math.abs(p.angle)>1.26){
  p.angle=Math.sign(p.angle)*1.26
  p.speed*=-.22
 }
}

// Rounded contact volumes in the hanging plane. Project the contact normal
// onto each cord's tangent so the collision never stretches either cord.
function collide({left:a,right:b,shape}){
 for(let n=0;n<4;n++){
  const ax=a.length*Math.sin(a.angle),ay=-a.length*Math.cos(a.angle)
  const bx=b.length*Math.sin(b.angle),by=-b.length*Math.cos(b.angle)
  let dx=bx-ax,dy=by-ay,overlap
  // Find the deepest contact without allocating or testing mesh triangles.
  const {c,s,circles,halfX,halfY,radius}=shape
  const x=c*dx+s*dy,y=c*dy-s*dx
  overlap=0
  for(const circle of circles){
   const u=x-circle.x,v=y-circle.y
   const nx=u-Math.max(-halfX,Math.min(halfX,u))
   const ny=v-Math.max(-halfY,Math.min(halfY,v))
   const reach=circle.r+radius
   const squared=nx*nx+ny*ny
   if(squared>=(reach-overlap)**2||squared<1e-16)continue
   const distance=Math.sqrt(squared)
   overlap=reach-distance
   dx=(c*nx-s*ny)/distance
   dy=(s*nx+c*ny)/distance
  }
  if(overlap<=.0001)break
  const ja=-ay*dx+ax*dy
  const jb=-by*dx+bx*dy
  const wa=ja*a.inverseInertia,wb=jb*b.inverseInertia
  const effective=ja*wa+jb*wb
  if(effective<1e-7)break
  a.angle-=overlap*wa/effective
  b.angle+=overlap*wb/effective
  const closing=ja*a.speed-jb*b.speed
  if(closing>0){
   const bounce=closing>5?.56:0
   const impulse=(1+bounce)*closing/effective
   a.speed-=impulse*wa
   b.speed+=impulse*wb
  }
 }
}

export function advancePair(pair,dt,wind,pivotSpeed){
 const {left,right}=pair
 const kick=(pair.pivotSpeed-pivotSpeed)*.32
 pair.pivotSpeed=pivotSpeed
 for(const p of [left,right]){
  p.speed+=kick*Math.cos(p.angle)/p.length
  p.speed=Math.max(-6,Math.min(6,p.speed))
 }
 while(dt>0){
  const h=Math.min(1/180,dt)
  integrate(left,h,wind)
  integrate(right,h,wind)
  collide(pair)
  dt-=h
 }
}
