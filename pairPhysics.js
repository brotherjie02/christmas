// Both pendulums move in the same vertical plane, which turns with the branch.
// The stiff upper ends of the stems bias them apart like a pair of cherries.
function pendulum(length, height, mass, rest, drag, windArea){
 return {length,height,mass,rest,drag,windArea,angle:rest,speed:0,
  inverseInertia:1/(mass*length*length)}
}
export function newPair(){
 return {left:pendulum(52,24,1,-.59,2.35,1.2),
         right:pendulum(63,27,1.8,.45,1.95,.86),pivotSpeed:0}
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
function collide(a,b){
 for(let n=0;n<4;n++){
  const ax=a.length*Math.sin(a.angle),ay=-a.length*Math.cos(a.angle)
  const bx=b.length*Math.sin(b.angle),by=-b.length*Math.cos(b.angle)
  const dx=bx-ax,dy=by-b.height-ay+a.height
  const distance=Math.hypot(dx,dy)
  const overlap=52-distance
  if(overlap<=.0001)break
  const ja=(-ay*dx+ax*dy)/distance
  const jb=(-by*dx+bx*dy)/distance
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
  collide(left,right)
  dt-=h
 }
}
