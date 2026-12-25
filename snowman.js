import {Group,Vector3} from './vendor/three.module.js'
import {slope} from './forest.js?v=13'
import {playCompletion} from './ambience.js?v=5'

// World dimensions scale together, including the handoff from rolling to flying.
const headRadius=70
export const limit=60
const scale=limit/headRadius
const x=-660,y=-262
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let elapsed=-1,body,head,fromX,fromY
export const assembled=()=>elapsed>=0
export const landing=()=>assembled()&&elapsed<2.3
const clamp=t=>Math.max(0,Math.min(1,t))
const ease=t=>t*t*(3-2*t)

export function deliver(ball){
 if(ball.r<limit||Math.hypot(ball.x-x,(ball.y-y)/slope)>baseRadius*scale+limit-4)return
 fromX=(ball.x-x)/scale
 fromY=(ball.y-y-limit*.91)/scale
 elapsed=0
}
export function assemble(dt){
 if(elapsed<0||elapsed>=2.9)return
 const previous=elapsed
 elapsed=reduced.matches?3:elapsed+dt
 if(previous<2.09&&elapsed>=2.09)playCompletion()
}

function glyph(c,ch,x,y,size,color,outline='#10253a'){
 c.font='bold '+size+'px monospace'
 c.lineWidth=size*.19
 c.strokeStyle=outline
 c.strokeText(ch,x,y)
 c.fillStyle=color
 c.fillText(ch,x,y)
}
function stone(c,x,y,r){
 glyph(c,'@',x,y,r,'#182438','#c7e6f7')
 glyph(c,'•',x,y,r*.86,'#172032','#172032')
 c.fillStyle='#aecad9'
 c.fillRect(x-r*.16,y-r*.23,r*.14,r*.12)
}
// Project local 3D surfaces through the same pitched view as the cat.
// Cache the static glyphs after resolving visibility in each character cell.
const pitch=.44,up=Math.cos(pitch),front=Math.sin(pitch)
const model=new Group()
model.rotation.x=pitch
model.updateMatrixWorld()
const baseRadius=100,baseHeight=77,headHeight=228
const headY=-headHeight*up
function snowSurface(radius,height){
 const canvas=document.createElement('canvas')
 canvas.width=720;canvas.height=660
 const c=canvas.getContext('2d')
 c.scale(2,2);c.translate(180,208)
 c.textAlign='center';c.textBaseline='middle'
 const cells=new Map(),point=new Vector3()
 function sample(x,y,z,ch,color,size=11,edge='#153449'){
  if(y<0)return
  point.set(x,y-height,z).applyMatrix4(model.matrixWorld)
  const i=Math.round(point.x/6),j=Math.round(-point.y/7),key=i+100*j
  if((cells.get(key)?.depth??-Infinity)>point.z)return
  cells.set(key,{depth:point.z,x:i*6,y:j*7,ch,color,size,edge})
 }
 for(let j=-radius;j<=radius;j+=2){
  const ring=Math.sqrt(radius*radius-j*j)
  for(let a=0;a<Math.PI*2;a+=2/Math.max(1,ring)){
   const x=ring*Math.sin(a),z=ring*Math.cos(a)
   const grain=Math.sin(x*.21+z*.08)*Math.cos(j*.23)
   const light=(.72*j-.47*x+.48*z)/radius+.095*grain
   const color=light>.78?'#fffefa':light>.5?'#dbf6ff':light>.19?'#acdafa':light>-.22?'#71a9d4':'#47749c'
   sample(x,j+height,z,grain>.54?'*':grain>.02?'o':grain>-.48?'+':'#',color)
  }
 }
 if(height===baseHeight){
  for(const sign of [-1,1]){
   for(let i=0;i<=72;i+=2)
    sample(sign*(83+i),105+i*.8,8+i*.28,sign>0?'/':'\\','#edac65',17,'#502819')
   for(let i=0;i<28;i+=2){
    sample(sign*131,144+i,20,'|','#ffd48a',13,'#502819')
    sample(sign*(139+i),149,24,'-','#dc904a',14,'#502819')
   }
  }
  // Wrap the scarf around the neck, then drape one end over the chest.
  for(let h=137;h<=159;h+=2){
   const r=Math.sqrt(radius**2-(h-height)**2)+10
   for(let a=0;a<Math.PI*2;a+=.035)
    sample(r*Math.cos(a),h,r*Math.sin(a),'#',h>153?'#ff6960':h<143?'#c01534':'#f02b40',14,'#74172a')
  }
  for(let h=67;h<=150;h+=2)for(let i=0;i<=21;i+=2){
   const x=-53+i+(h-67)*.14,z=Math.sqrt(radius**2-x*x-(h-height)**2)+13
   sample(x,h,z,h<74?'|':'#',h%28<6?'#ffda83':'#ec3642',14,'#791029')
  }
 }
 const sorted=[...cells.values()].sort((a,b)=>a.depth-b.depth)
 // Back each occupied glyph individually so the cat can't show through.
 for(const cell of sorted){
  c.fillStyle=cell.edge
  c.fillRect(cell.x-3,cell.y-3.5,6,7)
 }
 for(const p of sorted)glyph(c,p.ch,p.x,p.y,p.size,p.color,p.edge)
 if(height===baseHeight)for(const h of [110,79,48]){
  const z=Math.sqrt(radius**2-(h-height)**2)
  stone(c,0,(height-h)*up+z*front,21)
 }
 return canvas
}
function footprint(c){
 c.save()
 c.scale(1,slope)
 const shadow=c.createRadialGradient(0,0,32,0,0,126)
 shadow.addColorStop(0,'#010810d9')
 shadow.addColorStop(.58,'#02091282')
 shadow.addColorStop(1,'#07142400')
 c.fillStyle=shadow
 c.fillRect(-146,-146,292,292)
 c.restore()
}
const pieces=[
 [-107,6,-27,-235,21],[108,4,17,-235,21],
 [-82,15,-31,-201,13],[-64,21,-20,-194,13],[73,20,-7,-191,13],
 [89,23,6,-194,13],[114,16,17,-201,13],[-125,26,-6,-218,0]
]
function carrot(c){
 for(let i=0;i<6;i++)glyph(c,'<',-i*7,i*.98,24-i*3.3,i%2?'#ffae31':'#ff741e','#9a3c13')
}
export function drawSnowman(c,view,z,sprite){
 const px=view.x+x*z,py=view.y+y*z
 z*=scale
 if(px< -230*z||px>innerWidth+230*z||py< -95*z||py>innerHeight+365*z)return
 body??=snowSurface(baseRadius,baseHeight)
 c.save()
 c.translate(px,py);c.scale(z,z)
 c.textAlign='center';c.textBaseline='middle'
 footprint(c)
 c.drawImage(body,-180,-208-baseHeight*up,360,330)
 for(let i=-14;i<=14;i++){
  const t=i/15
  glyph(c,i%3?'·':'+',i*6,29*Math.sqrt(1-t*t)+2*Math.cos(i*3),12,i%2?'#8cb8cf':'#ccedff')
 }
 if(assembled()){
  const t=clamp(elapsed/.85),bounce=Math.sin(clamp((elapsed-.85)/.23)*Math.PI)
  const hx=fromX*(1-ease(t)),hy=headY+(fromY-headY)*(1-ease(t))-82*Math.sin(t*Math.PI)
  if(t<1)c.drawImage(sprite,hx-headRadius,hy-headRadius,headRadius*2,headRadius*2)
  else{
   head??=snowSurface(headRadius,headHeight)
   c.save()
   c.translate(0,headY+5*bounce)
   c.scale(1+.06*bounce,1-.07*bounce)
   c.drawImage(head,-180,-208,360,330)
   c.restore()
  }
 }
 pieces.forEach(([ox,oy,tx,ty,size],i)=>{
  const t=clamp((elapsed-.96-i*.09)/.5),k=ease(t)
  c.save()
  c.translate(ox+(tx-ox)*k+Math.sign(ox)*55*Math.sin(t*Math.PI),oy+(ty+headY+221-oy)*k-48*Math.sin(t*Math.PI))
  if(size)stone(c,0,0,size)
  else{c.rotate(-.42*(1-k)+Math.sin(t*Math.PI));carrot(c)}
  c.restore()
 })
 const burst=(elapsed-2.09)/.8
 if(burst>0&&burst<1){
  c.globalAlpha=1-burst*burst
  for(let i=0;i<15;i++){
   const a=i*2.4,r=70+burst*(43+i*2)
   glyph(c,i%2?'*':'+',Math.cos(a)*r,headY+Math.sin(a)*r,22,'#ffdc68')
  }
 }
 c.restore()
 return [px-245*z-3,py-380*z-3,490*z+6,475*z+6]
}
export const snowmanY=y
export function aroundSnowman(px,py,radius=40){
 const edge=baseRadius*scale+radius-6
 const dx=px-x,dy=(py-y)/slope
 const distance=Math.hypot(dx,dy)
 if(!distance)return [x,y+edge*slope]
 if(distance>=edge)return [px,py]
 return [x+edge*dx/distance,y+edge*slope*dy/distance]
}
