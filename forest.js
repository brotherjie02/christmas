import {shed,spinAt} from './branchSnow.js'
import {drawTracks} from './tracks.js'
import {wind,time} from './wind.js'

// Axes run along the trail and across it. Signed distances are negative inside.
export const slope=.64
export const start=-1260
const halfWidth=137
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
function box(u,v,a,b,r){
 const x=Math.abs(u)-a+r,y=Math.abs(v)-b+r
 return Math.hypot(Math.max(0,x),Math.max(0,y))+Math.min(0,Math.max(x,y))-r
}
function distance(u,v){
 return Math.min(box(u,v,440,510,115),box(u+840,v,556,halfWidth,119))
}
export function constrain(x,y){
 let u=(x-y/slope)/2,v=(x+y/slope)/2
 if(u< -410 && (Math.abs(v)<halfWidth+34 || -410-u>Math.abs(v)-halfWidth)){
  u=Math.max(start-95,u)
  v=clamp(v,-halfWidth+31,halfWidth-31)
 }else{
  u=clamp(u,-410,410)
  v=clamp(v,-480,480)
 }
 // Project onto the rounded corners.
 const d=distance(u,v)+26
 if(d>0){
  const a=distance(u+1,v)-distance(u-1,v),b=distance(u,v+1)-distance(u,v-1)
  const len=Math.hypot(a,b)||1
  u-=d*a/len;v-=d*b/len
 }
 return [u+v,(v-u)*slope]
}

let seed=471
const random=()=> (seed=seed*16807%2147483647)/2147483647
const floor=document.createElement('canvas')
floor.width=2820;floor.height=1940
const ground=floor.getContext('2d')
ground.translate(1720,720)
ground.textAlign='center'
ground.font='bold 10px monospace'
const grasses=[],lamps=[],pines=[]
function glow(c,x,y,r,color){
 const g=c.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,color);g.addColorStop(1,'transparent')
 c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
}
for(let u=-1400;u<=450;u+=5){
 for(let v=-515;v<=515;v+=5){
  const d=distance(u,v)
  if(d>8)continue
  const x=u+v,y=(v-u)*slope
  const r=Math.hypot(x,y*1.9)
  ground.globalAlpha=.24+random()*.72
  ground.fillStyle=r<173?'#d29d25':d>-6?'#dcc550':u< -300?'#a39439':'#777b23'
  const glyph=r<173?'o+°'[Math.floor(random()*3)]:d>-6?'+':random()<.86?'·':'+'
  // A light dusting joins the deeper banks, thinning on the worn route.
  const lane=Math.abs(v)+12*Math.sin(u*.024)
  const snowDepth=.26+.16*Math.sin(x*.017+y*.029)+.13*Math.cos(y*.049-x*.012)
    +.18*Math.max(0,1+d/85)-(u< -310&&lane<36?.34:0)
  const grain=Math.sin(x*14.31+y*57.83)*43758.545
  if(r>151&&grain-Math.floor(grain)<snowDepth){
   ground.fillStyle=snowDepth>.48?'#9db8c9':'#68899e'
   ground.fillText('·',x,y)
  }else ground.fillText(glyph,x,y)
  if(random()<.003&&r>206&&(u> -350||Math.abs(v)>64))grasses.push([x,y])
 }
}
ground.globalAlpha=1
glow(ground,0,0,300,'#bd880933')
for(let u=-1210;u< -390;u+=255){
 for(const side of [-1,1]){
  const v=110*side,x=u+v,y=(v-u)*slope
  glow(ground,x,y,120,'#ffad1742')
  lamps.push([x,y])
 }
}
for(let u=-1120;u< -330;u+=230){
 ground.save();ground.translate(u,-u*slope);ground.rotate(-Math.atan(slope))
 ground.fillStyle='#ffdd76';ground.font='bold 16px monospace';ground.fillText('>>',0,0)
 ground.restore()
}

// Cache ASCII pine rows once, then bend the strips independently in the wind.
function pineSprite(i){
 const sprite=document.createElement('canvas')
 sprite.width=180;sprite.height=242
 const c=sprite.getContext('2d')
 const bare=document.createElement('canvas')
 bare.width=sprite.width;bare.height=sprite.height
 const b=bare.getContext('2d')
 const caps=Array.from({length:8},()=>[])
 b.textAlign='center';b.font='bold 15px monospace'
 b.fillStyle='#827842';b.fillText('||',90,238)
 c.textAlign='center';c.font='bold 15px monospace'
 c.fillStyle='#827842';c.fillText('||',90,238)
 const lean=(random()-.5)*13
 for(let j=0;j<15;j++){
  const tier=j%5
  const span=Math.max(0,Math.floor(j*.45+tier*.57)-1)
  const left=span+(random()>.6?1:0),right=span+(random()>.6?1:0)
  for(let k=-left;k<=right;k++){
   const tip=k===-left||k===right
   if(k!==0&&!tip&&random()<.28)continue
   const x=90+k*10+lean*(1-j/15)+(random()-.5)*5
   const y=13+j*14+Math.abs(k)*1.8+(random()-.5)*7
   c.fillStyle=j<3?'#dedb46':tip||tier===4?(i%2?'#b8c441':'#93b957'):random()<.5?'#53690b':'#879810'
   const letter='+^#o'[Math.floor(random()*4)]
   const snow=j===0||((tier===1||tier===3||tip)&&Math.sin(k*.86+i*3+j*.51)>-.24)
   b.fillStyle=c.fillStyle;b.fillText(letter,x,y)
   if(snow)caps[Math.min(7,Math.floor((y-6)/28))].push([x,y])
   if(snow)c.fillStyle=tip||j===0?'#f4fbff':'#a8cde1'
   c.fillText(snow&&tip?'*':letter,x,y)
  }
 }
 return {sprite,bare,caps}
}
const sprites=Array.from({length:7},(_,i)=>pineSprite(i))
for(let j=-24;j<39;j++)for(let i=-34;i<22;i++){
 const x=i*94+(j%2)*47+random()*50,y=j*65+random()*40
 const d=distance((x-y/slope)/2,(x+y/slope)/2)
 if(d<18||random()<.21)continue
 const size=110+random()*129
 pines.push({x,y,d,size,...sprites[Math.floor(random()*sprites.length)],bands:[]})
}

// Lay down overlapping, wind-shaped lobes only where snow has shelter.
// Draw once into the world texture, below tracks, grass and lanterns.
function bank(x,y,width,depth,angle){
 const ca=Math.cos(angle),sa=Math.sin(angle)
 const lobes=[[0,0,.53,.82]]
 for(let k=0;k<6;k++){
  lobes.push([random()*1.7-.85,random()-.5,.14+random()*.33,.22+random()*.62])
 }
 ground.save()
 ground.font='bold 9px monospace'
 for(let j=-depth*1.55;j<depth*1.55;j+=5){
  for(let i=-width*1.35;i<width*1.35;i+=5){
   const px=x+i*ca-j*sa+random()*3,py=y+i*sa+j*ca+random()*3
   let edge=2
   for(const [a,b,rx,ry] of lobes)edge=Math.min(edge,((i/width-a)/rx)**2+((j/depth-b)/ry)**2)
   edge+=.17*Math.sin(px*.11+py*.057)+.13*Math.cos(py*.18)+random()*.37
   if(edge>1.24||random()<.17)continue
   ground.globalAlpha=(.48+random()*.32)*Math.min(1,1.3-edge)
   ground.fillStyle=j>depth*.28?'#506d84':edge<.65?'#adc8da':'#7599b1'
   const ch=edge>.84?'.':random()<.25?'°':'·'
   ground.fillText(ch,px,py)
  }
 }
 ground.restore()
}
for(const [x,y] of lamps)bank(x-8,y+4,60,32,-.39)
for(const {x,y,d,size} of pines){
 if(d<135&&random()<.55)bank(x-9,y,size*(.24+random()*.18),size*.18,random()*.6-.4)
}
for(const [u,v,r] of [[-1350,-22,63],[-1105,-113,94],[-839,115,81],[-575,-119,102],
 [-413,182,97],[-398,-271,119],[233,-430,80],[31,397,102],[360,191,90],
 [-107,192,56],[109,-170,63],[-230,-155,48]]){
 bank(u+v,(v-u)*slope,r*1.16,r*.48,-.52)
}
for(const side of [-1,1]){
 for(let u=-1280;u< -390;u+=130+random()*75){
  const v=side*(76+random()*32)
  bank(u+v,(v-u)*slope,66+random()*56,25+random()*20,-.57)
 }
}
for(let i=0;i<12;i++){
 const a=i*Math.PI/6,r=245+random()*184
 bank(r*Math.cos(a),r*slope*Math.sin(a),55+random()*70,28+random()*30,.35*Math.sin(a))
}
// Shade the ground behind the canopies once, leaving the airy pine sprites intact.
for(const {x,y,d,size} of pines){
 if(d>285)continue
 ground.save()
 ground.translate(x,y-size*.39)
 ground.scale(.44,.68)
 glow(ground,0,0,size,'#030806e0')
 ground.restore()
}
export function forest(c,w,h,ox,oy,z,dt){
 c.fillStyle='#030806';c.fillRect(0,0,w,h)
 c.save();c.translate(ox,oy);c.scale(z,z)
 c.drawImage(floor,-1720,-720)
 drawTracks(c,performance.now())
 c.textAlign='center'
 c.font='bold 14px monospace'
 for(const [x,y] of grasses){
  if(x*z+ox< -20||x*z+ox>w+20||y*z+oy<0||y*z+oy>h+20)continue
  c.save();c.translate(x,y);c.transform(1,0,-wind(x,y)*.42,1,0,0)
  c.fillStyle='#a69e33';c.fillText('\\|/',0,0);c.restore()
 }
 for(const {x,y,d,size,sprite,bare,caps,bands} of pines){
  const px=ox+x*z,py=oy+y*z
  if(px< -size*z*.5||px>w+size*z*.5||py<0||py>h+size*z)continue
  const force=wind(x,y,.22)
  const scale=size/242
  // Fade the far ranks into darkness and leave the walking lane readable.
  c.globalAlpha=(.12+.74*Math.exp(-d/240))
  if(d>215){
   // Far trees sway as one layer. Nearby sprays still flex independently.
   c.save()
   c.translate(x,y);c.transform(1,0,-force*.064,1,0,0)
   c.drawImage(sprite,-90*scale,-size,180*scale,size)
   c.restore()
   continue
  }
  const spin=spinAt(x,y)
  for(let j=0;j<16;j+=2){
   const top=j*14,flex=1-j/16
   const shift=force*size*(.078*flex*flex+.009*Math.sin(time*4+flex*8))
   const band=j===14?46:28
   const index=j/2
   const cap=caps[index]
   if(cap.length && (spin||Math.abs(force)>.73)){
    const state=bands[index]??={}
    const [sx,sy]=cap[Math.floor(cap.length/2)]
    shed(state,x+(sx-90)*scale+shift,y-size+sy*scale,y,force,spin,dt,2.6)
   }
   const image=bands[index]?.refill>time?bare:sprite
   c.drawImage(image,0,top,180,band,x-90*scale+shift,y-size+top*scale,180*scale,band*scale)
  }
 }
 c.globalAlpha=1
 for(const [x,y] of lamps){
  if(x*z+ox< -66||x*z+ox>w+66||y*z+oy< -40||y*z+oy>h+95)continue
  c.fillStyle='#a58142';c.fillText('||',x,y);c.fillText('||',x,y-11)
  glow(c,x,y-29,49,'#ffb50877')
  c.shadowBlur=11;c.shadowColor='#ffc12f';c.fillStyle='#fff2a6'
  c.fillText('[*]',x,y-22);c.fillText('^',x,y-33);c.shadowBlur=0
 }
 c.restore()
}
