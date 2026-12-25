import {Group,Vector3} from './vendor/three.module.js'

// The cat faces local +X. Project its articulated surfaces onto a character grid.
const view=new Group(),body=new Group(),head=new Group()
view.rotation.x=.44
view.add(body)
body.add(head)
head.position.set(5.15,9.55,0)
let hat=0
export const wornHat=()=>hat
export function wearHat(id){hat=hat===id?0:id}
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
 red:['#99102a','#fa3340','#ff7764'],
 green:['#126438','#57c747','#b5f96a'],
 brass:['#925324','#ffc253','#fff2ae'],
 steel:['#417792','#baf6ff','#edffff'],
 indigo:['#201c63','#4b51d8','#9baaff'],
 iron:['#394763','#91a6bd','#e0f2ff'],
 ivory:['#ad7744','#ffe4ad','#fffbe0'],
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
// Cross sections in head-local coordinates. The same surfaces are used
// for the rack previews and the cat, including when its head turns.
const hats=[[],[],[],[]]
function sweep(id,coat,sections){
 const samples=[]
 for(let i=1;i<sections.length;i++){
  const a=sections[i-1],b=sections[i]
  const steps=Math.ceil(Math.max(...a.map((v,j)=>Math.abs(v-b[j])))*4)
  for(let k=0;k<=steps;k++){
   const [x,y,z,rx,rz]=a.map((v,j)=>v+(b[j]-v)*k/steps)
   for(let n=0;n<48;n++){
    const angle=n*Math.PI/24
    samples.push(new Vector3(x+rx*Math.cos(angle),y,z+rz*Math.sin(angle)))
   }
  }
 }
 hats[id].push({parent:head,samples,coat})
}
sweep(1,'red',[[0,3,0,3.7,4.4],[-.4,5,0,3.1,3.5],[-1.6,7,0,2,2.1],[-3,7.6,0,1,1.3],[-5.3,5.7,.6,.3,.3]])
sweep(1,'toes',[[0,2.3,0,3.6,4],[0,2.8,0,4.1,4.8],[0,3.7,0,4,4.7],[0,4,0,3.3,4]])
sweep(1,'toes',[[-5.7,3.4,.6,.3,.3],[-5.7,4.4,.6,1.45,1.45],[-5.7,5.3,.6,1.4,1.4],[-5.7,6.2,.6,.2,.2]])
sweep(2,'green',[[0,2.6,0,3.9,4.5],[-.9,4.8,0,3.6,4.2],[-2.3,6.1,0,2.8,3.2],[-4,6.6,0,1.6,2],[-6,5.8,0,1.45,1.5],[-8.2,3.7,0,.95,1],[-9.5,1.4,0,.15,.15]])
sweep(2,'brass',[[0,2.5,0,4,4.6],[-.2,3.1,0,4,4.7]])
sweep(3,'iron',[[0,2.8,0,4,4.6],[0,4.7,0,3.7,4.2],[0,6,0,2.6,3],[0,6.7,0,.2,.2]])
sweep(3,'brass',[[0,2.4,0,4,4.7],[0,3.5,0,4.2,4.9]])
for(const k of [-1,1]){
 sweep(3,'ivory',[[0,3.7,4*k,1.5,1.4],[0,4.7,5.6*k,1.4,1.5],[0,6.3,6.6*k,.9,.94],[0,8.5,6*k,.1,.1]])
}
// Strap the sword diagonally across the back using the same depth grid as the fur.
const sword=[]
function swordPart(coat,from,to,width){
 const samples=[]
 for(let a=from;a<=to;a+=.22){
  for(let b=-width;b<=width;b+=.22){
   samples.push(new Vector3(-2-a*.76,12.4+a*.42-b*.48,-a*.69-b*.48))
  }
 }
 sword.push({parent:body,samples,coat})
}
swordPart('steel',-9,3,1)
swordPart('indigo',3,4.4,3.4)
swordPart('green',4,8,.76)
swordPart('indigo',8,9,1)
swordPart('brass',3,4,.75)
// A woven belt and a gold mountain badge sit just outside the tabby coat.
const belt=[],gold=[],peak=[]
for(let i=0;i<96;i++){
 const a=i*Math.PI/48
 for(let j=-2;j<=2;j++)belt.push(new Vector3(-1.4+j*.28,7.25+4.57*Math.cos(a),4.48*Math.sin(a)))
}
for(let i=-8;i<=8;i++)for(let j=-8;j<=8;j++){
 if(i*i+j*j>64)continue
 const mountain=j>=-4&&j<=4-Math.abs(i)*1.45
 const point=new Vector3(-1.4+i*.25,6.8+j*.25,4.8)
 ;(mountain?peak:gold).push(point)
}
const medal=[{parent:body,samples:belt,coat:'green'},{parent:body,samples:gold,coat:'brass'},{parent:body,samples:peak,coat:'dark'}]
// Coat markings stay attached to the local surface through every pose.
for(const {samples,coat} of [...surfaces,...hats.flat(),...sword,...medal]){
 for(const sample of samples)sample.fur=palette[tabby(coat,sample)]
}
const density=1.6
const p=new Vector3(),grid=new Float32Array(64*80),fur=new Array(grid.length)
const cell=()=>32+Math.round(p.x*density)+64*(44-Math.round(p.y*density))
const glyphs='o0+u@o#'
// Both eyes share one blink on the pose clock, independent of frame rate.
let nextBlink
function eyelid(t){
 if(nextBlink===undefined||t>=nextBlink+240)nextBlink=t+3000+Math.random()*4000
 const elapsed=t-nextBlink
 if(elapsed<0)return 0
 return Math.min(1,elapsed/65,(240-elapsed)/120)
}

export function renderCat(c,unit,yaw,phase,moving,t,spinning=false,holding=false,armed=false,decorated=false){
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
 project(surfaces,holding)
 if(decorated){
  // Clip the badge to the visible hip as the cat turns.
  const side=Math.cos(yaw)<0?-1:1
  for(const part of [gold,peak])for(const v of part)v.z=4.8*side
  project(medal)
 }
 if(armed)project(sword)
 if(!holding)project(hats[hat])
 c.save();c.scale(unit,unit)
 c.fillStyle='#000b';c.beginPath();c.ellipse(0,0,7,2.3,0,0,Math.PI*2);c.fill()
 drawGrid(c)
 c.scale(density,density)
 const forward=Math.sin(yaw-head.rotation.y)
 const blink=eyelid(t)
 for(const side of [-1,1]){
  // Compress the far eye as it turns away, then hide it in profile.
  const facing=.78*forward+.59*side*Math.cos(yaw-head.rotation.y)
  if(facing<.15)continue
  p.set(3.22,.46,side*1.87).applyMatrix4(head.matrixWorld)
  c.save();c.translate(p.x,-p.y)
  c.scale(Math.min(1,.46+.8*facing)/density,1/density)
  drawEye(c,blink)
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

// Use the coat's character spacing for the pupils and a tiny star catchlight.
const eyeRows=['/o\\','*#o','\\u/']
function drawEye(c,blink){
 if(blink>.8){
  c.fillStyle='#131218'
  c.font='bold 1.9px monospace'
  c.fillText('---',0,.14)
  return
 }
 c.scale(1,1-blink)
 c.font='bold 1.5px monospace'
 for(let row=0;row<3;row++){
  for(let col=0;col<3;col++){
   const corner=row!==1&&col!==1
   c.fillStyle=corner?'#58483f':'#131218'
   c.fillRect(col-1.51,row-1.51,1.02,1.02)
  }
 }
 for(let row=0;row<3;row++){
  for(let col=0;col<3;col++){
   const ch=eyeRows[row][col]
   c.fillStyle=ch==='*'?'#fff9dc':row!==1&&col!==1?'#d7bd9b':'#38353b'
   c.fillText(ch,col-1,row-1)
  }
 }
}

function project(parts,holding=false){
 for(const {parent,samples,coat} of parts){
  if(hat&&!holding&&coat==='ear')continue
  for(const sample of samples){
   p.copy(sample).applyMatrix4(parent.matrixWorld)
   const index=cell()
   if(p.z<=grid[index])continue
   grid[index]=p.z
   fur[index]=sample.fur
  }
 }
}
function drawGrid(c){
 c.textAlign='center';c.textBaseline='middle';c.scale(1/density,1/density);c.font='bold 1.5px monospace'
 for(let i=0;i<grid.length;i++){
  if(grid[i]===-100)continue
  const x=i%64-32,y=Math.floor(i/64)-44
  c.fillStyle=fur[i][0];c.fillRect(x-.59,y-.59,1.18,1.18)
 }
 for(let i=0;i<grid.length;i++){
  if(grid[i]===-100)continue
  const x=i%64-32,y=Math.floor(i/64)-44
  const rim=grid[i+1]===-100||grid[i-1]===-100||grid[i+64]===-100||grid[i-64]===-100
  c.fillStyle=fur[i][rim?2:1]
  c.fillText(rim?'o':glyphs[i%7],x,y)
 }
}
export function hatPreview(id){
 const canvas=document.createElement('canvas')
 canvas.width=168;canvas.height=136
 const c=canvas.getContext('2d')
 c.translate(84,122)
 c.scale(10,10)
 // Turn the horned helmet forward and show the soft hats in profile.
 const display=new Group()
 display.rotation.set(.19,id===3?-1.48:-.47,0)
 display.updateMatrixWorld()
 grid.fill(-100)
 project(hats[id].map(part=>({...part,parent:display})))
 drawGrid(c)
 return canvas
}

// Project the actual cap surfaces again for each viewing angle.
const prize=new Group()
const cap=hats[2].map(part=>({...part,parent:prize}))
export function drawPrize(c,size,yaw){
 prize.rotation.set(.14,yaw,-.08)
 prize.updateMatrixWorld()
 grid.fill(-100)
 project(cap)
 c.save()
 c.scale(size,size)
 c.translate(2*Math.cos(yaw),4.5)
 drawGrid(c)
 c.restore()
}
