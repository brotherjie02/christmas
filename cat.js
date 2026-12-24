import {Group,Vector3} from './vendor/three.module.js'

// The cat faces local +X. Project its articulated surfaces onto a character grid.
const view=new Group(),body=new Group(),head=new Group()
view.rotation.x=.44
view.add(body)
body.add(head)
head.position.set(5.15,9.55,0)
const surfaces=[],legs=[],tail=[]
function shape(parent,x,y,z,rx,ry,rz,coat="fur"){
 const samples=[]
 for(let row=0;row<=16;row++){
  const v=row/8-1,r=coat==='ear'?(1-v)/2:Math.sqrt(1-v*v)
  for(let i=0;i<28;i++){
   const a=i*Math.PI/14
   samples.push(new Vector3(x+rx*r*Math.cos(a),y+ry*v,z+rz*r*Math.sin(a)))
  }
 }
 surfaces.push({parent,samples,coat})
}
shape(body,0,7.25,0,7.15,4.4,4.25)
shape(body,4,7,0,3.3,4,3.7,"chest")
shape(head,0,0,0,3.6,3.8,4.2,"face")
shape(head,2.86,-1.4,0,1.24,1.55,2.58,"cream")
for(const side of [-1,1]){
 shape(head,-.1,4.03,side*2.8,1.48,2.28,1.55,"ear")
 for(const end of [-1,1]){
  const hip=new Group(),shin=new Group()
  hip.position.set(end*3.9,6,side*2.48)
  shin.position.y=-2.85
  body.add(hip);hip.add(shin)
  shape(hip,0,-1.25,0,1.68,2.5,1.42,"leg")
  // Local +X is forward, so the cat's left is -Z.
  if(end===1 && side===-1){
   shape(shin,0,-1.15,0,1.32,2.2,1.26,"stocking")
   shape(shin,0,.12,0,1.64,.71,1.59,"toes")
   shape(shin,.58,-2.65,0,1.75,.97,1.3,"stocking")
   shape(shin,1.94,-2.65,0,.74,.88,1.08,"toes")
  }else{
   shape(shin,0,-1.2,0,1.07,1.98,1.02,"leg")
   shape(shin,.45,-2.75,0,1.39,.81,1.12,"toes")
  }
  legs.push({hip,shin,phase:side*end})
 }
}
for(let i=0;i<11;i++){
 const part=new Group()
 body.add(part);tail.push(part)
 shape(part,0,0,0,.91,.93,.91,i%4<2?"dark":"gray")
}
// Each coat swatch pairs a shadow with the corresponding illuminated glyph.
const palette={
 stocking:['#ae081c','#ff2838','#ff5959'],
 dark:['#292629','#786f6b','#a59b94'],
 gray:['#423d3d','#9b918b','#c7bfba'],
 brown:['#58483f','#b49984','#dac2ab'],
 cream:['#907c6c','#efdac6','#fff0db'],
 toes:['#aaa39d','#fffbf3','#ffffff'],
 ear:['#694e49','#ce9d92','#e7c1ae']
}
function tabby(coat,{x,y,z}){
 const side=Math.abs(z)
 switch(coat){
  case 'fur':
   if(y<4.4)return 'brown'
   if(y>9.6)return 'dark'
   return Math.cos(x*2.08+.13*(y-8)**2)>.22?'dark':'gray'
  case 'leg':return Math.cos(y*4+.5*x)>.14?'dark':'brown'
  case 'chest':return y<6.8&&x>5.3?'cream':Math.sin(y*3+side*.6)>0?'dark':'brown'
  case 'ear':return x>.4?'ear':'gray'
  case 'face':
   if(y< -1.48&&x>1)return 'cream'
   if(y>.65)return Math.cos(z*4+y*.7)>.05?'dark':'gray'
   if(side>2.45&&Math.sin(y*5+x)>0)return 'dark'
   return 'brown'
  default:return coat
 }
}
// Coat markings stay attached to the local surface through every pose.
for(const {samples,coat} of surfaces){
 for(const sample of samples)sample.fur=palette[tabby(coat,sample)]
}
const density=1.6
const p=new Vector3(),grid=new Float32Array(64*64),fur=new Array(grid.length)
const cell=()=>32+Math.round(p.x*density)+64*(32-Math.round(p.y*density))
const glyphs='o0+u@o#'
export function renderCat(c,unit,yaw,phase,moving,t,spinning=false){
 body.rotation.y=-yaw
 body.position.y=moving?.32*Math.abs(Math.sin(phase)):.09*Math.sin(t*.003)
 head.rotation.z=.31+(moving?.07*Math.sin(phase):.04*Math.sin(t*.002))
 head.rotation.y=moving||spinning?0:-.54*Math.cos(yaw)
 for(const {hip,shin,phase:sign} of legs){
  const lift=moving?Math.max(0,sign*Math.cos(phase)):0
  hip.rotation.z=moving?sign*.49*Math.sin(phase)+lift*.32:0
  hip.position.y=6+lift*.65-body.position.y
  shin.rotation.z=-lift*.76
 }
 tail.forEach((part,i)=>{
  const a=i*.31
  part.position.set(-5.3-3.25*Math.sin(a),6.8+1.22*(1-Math.cos(a)),Math.sin(t*.003+a)*i*.17)
 })
 view.updateMatrixWorld()
 grid.fill(-100)
 for(const {parent,samples} of surfaces){
  for(const sample of samples){
   p.copy(sample).applyMatrix4(parent.matrixWorld)
   const index=cell()
   if(p.z<=grid[index])continue
   grid[index]=p.z
   fur[index]=sample.fur
  }
 }
 c.save();c.scale(unit,unit)
 c.fillStyle='#000b';c.beginPath();c.ellipse(0,0,7,2.3,0,0,Math.PI*2);c.fill()
 c.textAlign='center';c.textBaseline='middle';c.scale(1/density,1/density);c.font='bold 1.5px monospace'
 for(let i=0;i<grid.length;i++){
  if(grid[i]===-100)continue
  const x=i%64-32,y=Math.floor(i/64)-32
  c.fillStyle=fur[i][0];c.fillRect(x-.59,y-.59,1.18,1.18)
 }
 for(let i=0;i<grid.length;i++){
  if(grid[i]===-100)continue
  const x=i%64-32,y=Math.floor(i/64)-32
  const rim=grid[i+1]===-100||grid[i-1]===-100||grid[i+64]===-100||grid[i-64]===-100
  c.fillStyle=fur[i][rim?2:1]
  c.fillText(rim?'o':glyphs[i%7],x,y)
 }
 c.scale(density,density)
 const forward=Math.sin(yaw-head.rotation.y)
 for(const side of [-1,1]){
  // Hide the far eye when the head turns into profile.
  if(.78*forward+.59*side*Math.cos(yaw-head.rotation.y)<.15)continue
  p.set(3.22,.46,side*1.87).applyMatrix4(head.matrixWorld)
  c.save();c.translate(p.x,-p.y)
  c.scale(.7+.3*Math.max(0,forward),1)
  c.fillStyle='#cfbfa5';c.beginPath();c.ellipse(0,.08,1.17,1.06,0,0,Math.PI*2);c.fill()
  c.fillStyle='#111217';c.beginPath();c.ellipse(0,0,1,.9,0,0,Math.PI*2);c.fill()
  c.fillStyle='#d9dfdf';c.fillRect(-.49,-.53,.29,.29)
  c.restore()
 }
 if(forward>-.05){
  p.set(4.19,-.87,0).applyMatrix4(head.matrixWorld)
  c.font='bold 2.2px monospace';c.fillStyle='#462d2a';c.fillText('▼',p.x,-p.y)
  c.font='bold 1.4px monospace';c.fillStyle='#f4e6d6'
  for(const side of [-1,1]){
   p.set(3.66,-1.32,side*1.85).applyMatrix4(head.matrixWorld)
   if(p.z>=grid[cell()]-.6)c.fillText('=',p.x,-p.y)
  }
 }
 c.restore()
}
