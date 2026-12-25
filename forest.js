import {tankU,tankV} from './aquarium.js?v=2'
import {shed,spinAt} from './branchSnow.js'
import {drawTracks} from './tracks.js'
import {wind,time} from './wind.js'

// Axes run along the trail and across it. Signed distances are negative inside.
export const slope=.64
// The climbing face follows the west border, parallel to the v axis.
export const wallU=-539,wallV=-271,wallHalf=75
export const wallX=wallU+wallV,wallY=(wallV-wallU)*slope
export const start=-1260
const halfWidth=137,halfU=575,halfV=655
const walkU=halfU-30,walkV=halfV-30
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
function box(u,v,a,b,r){
 const x=Math.abs(u)-a+r,y=Math.abs(v)-b+r
 return Math.hypot(Math.max(0,x),Math.max(0,y))+Math.min(0,Math.max(x,y))-r
}
// Extend the far side of the clearing into a short trail and a round glade.
const gladeU=840,trailV=100
export const altarX=gladeU+trailV,altarY=(trailV-gladeU)*slope
function distance(u,v){
 if(u>350){
  return Math.min(box(u,v,halfU,halfV,115),box(u-675,v-trailV,185,110,70),
   Math.hypot(u-gladeU,v-trailV)-166)
 }
 return Math.min(box(u,v,halfU,halfV,115),box(u+840,v,556,halfWidth,119))
}
export function constrain(x,y,radius=0){
 let u=(x-y/slope)/2,v=(x+y/slope)/2
 if(u< -walkU && (Math.abs(v)<halfWidth+34 || -walkU-u>Math.abs(v)-halfWidth)){
  u=Math.max(start-95,u)
  v=clamp(v,-halfWidth+31,halfWidth-31)
 }else if(u>walkU&&Math.abs(v-trailV)<110+Math.min(65,u-walkU)){
  u=Math.min(gladeU+140,u)
  v=clamp(v,trailV-140,trailV+140)
 }else{
  u=clamp(u,-walkU,walkU)
  v=clamp(v,-walkV,walkV)
 }
 // Project onto the rounded corners.
 const d=distance(u,v)+26
 if(d>0){
  const a=distance(u+1,v)-distance(u-1,v),b=distance(u,v+1)-distance(u,v-1)
  const len=Math.hypot(a,b)||1
  u-=d*a/len;v-=d*b/len
 }
 // Keep feet and the rolling snowball clear of the stone plinth.
 const du=u-gladeU,dv=v-trailV
 const reach=(80+radius)/Math.SQRT2
 const length=Math.hypot(du,dv)
 if(length<reach){
  u=gladeU+(length?du/length:-1)*reach
  v=trailV+(length?dv/length:0)*reach
 }
 // Resolve the nearest edge of the aquarium footprint in trail coordinates.
 const clearance=(radius||34)/Math.SQRT2
 const tu=u-tankU,tv=v-tankV
 const overlapU=112+clearance-Math.abs(tu),overlapV=38+clearance-Math.abs(tv)
 if(overlapU>0&&overlapV>0){
  if(overlapU<overlapV)u+=Math.sign(tu||1)*overlapU
  else v=tankV-38-clearance // The outer pane backs onto the forest.
 }
 // The wall backs onto the trees. Slide along the face or past either end.
 const inset=wallU+17+clearance-u
 const end=wallHalf+clearance-Math.abs(v-wallV)
 if(inset>0&&end>0){
  if(end<inset)v+=Math.sign(v-wallV||1)*end
  else u+=inset
 }
 return [u+v,(v-u)*slope]
}

let seed=471
const random=()=> (seed=seed*16807%2147483647)/2147483647
const floor=document.createElement('canvas')
floor.width=3100;floor.height=2110
const ground=floor.getContext('2d')
ground.translate(1720,890)
ground.textAlign='center'
ground.font='bold 10px monospace'
const grasses=[],lamps=[],pines=[]
function glow(c,x,y,r,color){
 const g=c.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,color);g.addColorStop(1,'transparent')
 c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
}
for(let u=-1400;u<=gladeU+180;u+=5){
 for(let v=-halfV-5;v<=halfV+5;v+=5){
  const d=distance(u,v)
  if(d>8)continue
  const x=u+v,y=(v-u)*slope
  const r=Math.hypot(x,y*1.9)
  ground.globalAlpha=.24+random()*.72
  ground.fillStyle=r<173?'#d29d25':d>-6?'#dcc550':u< -300?'#a39439':'#777b23'
  const glyph=r<173?'o+°'[Math.floor(random()*3)]:d>-6?'+':random()<.86?'·':'+'
  ground.globalAlpha*=r<173?.78:.43
  ground.fillText(glyph,x,y)
  if(random()<.003&&r>206&&(u> -350||Math.abs(v)>64))grasses.push([x,y])
 }
}
ground.globalAlpha=1
glow(ground,0,0,300,'#bd880933')
for(let u=-1210;u< -halfU;u+=255){
 for(const side of [-1,1]){
  const v=110*side,x=u+v,y=(v-u)*slope
  glow(ground,x,y,120,'#ffad1742')
  lamps.push([x,y])
 }
}
for(const u of [552,688]){
 for(const v of [trailV-88,trailV+88]){
  const x=u+v,y=(v-u)*slope
  glow(ground,x,y,104,'#63ffda45')
  lamps.push([x,y])
 }
}
glow(ground,tankU+tankV,(tankV-tankU)*slope,225,'#19caff48')
glow(ground,altarX,altarY,220,'#38eaba55')
// A world-space grid of loose snow. Each cell holds one small glyph and
// refills independently after the ball passes. Keep this separate from the arrows and lantern light.
const snow=document.createElement('canvas')
const cols=400,rows=405,cw=7,ch=5
snow.width=cols*cw;snow.height=rows*ch
const powder=snow.getContext('2d')
const packed=new Uint8Array(cols*rows)
const stagger=j=>(j%2)*3
powder.font='bold 8px monospace'
powder.textAlign='center'
function paintFlake(i,j,opacity){
 const x=i*cw+stagger(j)-1500,y=j*ch-855
 const u=(x-y/slope)/2,v=(x+y/slope)/2
 const edge=distance(u,v)
 if(edge>8)return false
 const drift=.5+.22*Math.sin(x*.018+y*.028)+.17*Math.cos(y*.049-x*.012)+.1*Math.cos(u*.076)
 const hash=Math.sin(i*14.31+j*57.83)*43758.545
 const grain=hash-Math.floor(hash)
 const light=drift*.62+grain*.38
 powder.globalAlpha=opacity*(.45+light*.48)*clamp((12-edge)/39,.28,1)
 powder.fillStyle=Math.hypot(x,y*1.9)<174?'#ffe3a0':light>.68?'#b0cfdf':light>.43?'#80a6bf':'#54768b'
 const mark=grain<.54?'·':grain<.8?':':grain<.96?'+':'*'
 powder.fillText(mark,i*cw+stagger(j)+3.5,j*ch+5)
 return true
}
const layers=5
for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
 if(paintFlake(i,j,1))packed[j*cols+i]=layers
}

// Stagger the first flakes, then brighten each glyph as more snow settles.
// Only revisit disturbed cells, and only repaint when their depth changes.
const cleared=new Map()
export const hasSnowTrail=()=>cleared.size>0
let nextRefill=0
function refillSnow(now){
 if(!cleared.size||now<nextRefill)return
 nextRefill=now+125
 for(const [index,firstFlake] of cleared){
  if(now<firstFlake)continue
  const depth=Math.min(layers,1+Math.floor((now-firstFlake)/1000))
  if(depth===packed[index])continue
  const i=index%cols,j=Math.floor(index/cols)
  powder.clearRect(i*cw+stagger(j),j*ch,cw,ch)
  paintFlake(i,j,depth/layers)
  packed[index]=depth
  if(depth===layers)cleared.delete(index)
 }
}

// Sweep the contact patch between frames. Measure new snow in ground
// units, so a second pass collects only what has settled since the first.
export function collectSnow(x,y,bx,by,r){
 const dx=bx-x,dy=(by-y)/slope,len2=dx*dx+dy*dy
 if(!len2)return 0
 const width=r*.65,now=performance.now()
 const left=Math.max(0,Math.floor((1497+Math.min(x,bx)-width)/cw))
 const right=Math.min(cols-1,Math.ceil((1500+Math.max(x,bx)+width)/cw))
 const top=Math.max(0,Math.floor((855+Math.min(y,by)-width*slope)/ch))
 const bottom=Math.min(rows-1,Math.ceil((855+Math.max(y,by)+width*slope)/ch))
 let lifted=0
 for(let j=top;j<=bottom;j++)for(let i=left;i<=right;i++){
  const index=j*cols+i
  if(!packed[index]&&!cleared.has(index))continue
  const px=i*cw+stagger(j)-1500-x,py=(j*ch-855-y)/slope
  const t=clamp((px*dx+py*dy)/len2,0,1)
  const reach=width*(.89+.11*Math.sin(i*71+j*33))
  if((px-t*dx)**2+(py-t*dy)**2>reach*reach)continue
  // Restart even on bare cells so the trail ages from the latest pass.
  cleared.set(index,now+900+Math.random()*7100)
  if(!packed[index])continue
  lifted+=packed[index]/layers
  packed[index]=0
  powder.clearRect(i*cw+stagger(j),j*ch,cw,ch)
 }
 return lifted*cw*ch/(slope*width*1.78)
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
 c.drawImage(floor,-1720,-890)
 const now=performance.now()
 refillSnow(now)
 c.drawImage(snow,-1503.5,-857.5)
 drawTracks(c,now)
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
