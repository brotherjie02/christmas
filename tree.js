import {terminalNote} from './terminalNote.js?v=2'
import {shed,spinAt,drawLoose} from './branchSnow.js'
import {wind,bend,time,onWeather,cameraMoving} from './wind.js'
import {view,landscape,walk,focusTree,destination,setTreeMask,drawFoliage} from './clearing.js?v=7'
let exploring=true,traveling=false
import {portrait,drawPresents,resizePresents} from './presents.js?v=5'
import {projectTree,projectPoint} from './projection.js'
import {Vector3,Matrix4} from './vendor/three.module.js'
const stories=[
 {file:'apple.txt',title:'apple.txt',lang:'zh-Hans', dates:['2026-03-08','2026-04-20'],
  photos:['Backstage selfie under warm stage lights','Outdoor band performance by the fountains','Band performing on stage in front of a crowd'],
  message:'苹果那必须是椎名林檎啦 明年还要一起排更多东京事变的歌'},
 {file:'tami.txt',title:'Pocket Snow',message:'Nell put a snowball in the freezer for her brother, who would be home in June. On the hottest day of the year he found it, split it carefully in two, and started a war.'},
 {file:'switch.txt',title:'The Spare Chair',message:'Dad always set a place for a stranger. This year the stranger was a woman with a suitcase and his same crooked smile. “You still burn the potatoes,” his sister said, reaching for a second helping.'},
 {file:'light.txt',title:'A Small Light',message:'Every night the lighthouse keeper lit a match in the kitchen window. The great beam was for the ships. The little flame was for a moth who had been coming to supper since October.'},
 {file:'scarf.txt',title:'The Blue Scarf',message:'By Christmas Eve the scarf was twelve feet long. Grandma said she’d lost count. Then she tucked one end around me, wrapped the other around herself, and we walked slowly to the bakery.'},
 {file:'night_shift.txt',title:'Night Shift',message:'At midnight the hospital lift opened on every floor. Nobody got out. Inside stood a tiny fir in a bucket, shedding needles and carrying a fresh paper wish from each ward.'},
 {file:'postman.txt',title:'The Postman',message:'The letter was addressed to “Whoever lives here now.” Inside was a map of the garden, with a cross beneath the apple tree. In spring, exactly there, a hundred yellow tulips opened.'},
 {file:'encore.txt',title:'Encore',message:'When the choir finished, a single voice kept singing from the back pew. The conductor waited, turned a page, and raised her hands. This time the whole town knew the words.'}
]
const main=document.querySelector('main'),canvas=main.firstChild,c=canvas.getContext('2d'),modal=document.querySelector('dialog'),article=document.querySelector('article'),book=document.querySelector('#book')
let read=new Set()
try{read=new Set(JSON.parse(localStorage.treeTales))}catch{}
function count(){book.lastChild.textContent=read.size+' / 8'}
count()
document.querySelector('#close').onclick=()=>modal.close()
let activeNote
function resetNote(){
 activeNote?.dispose()
 activeNote=null
}
modal.addEventListener('close',resetNote)
modal.onclick=e=>{if(e.target===modal&&activeNote)modal.close()}
book.onclick=()=>{
 resetNote()
 brake()
 article.innerHTML='<h1>Tree Tales</h1>'
 stories.forEach(({title},i)=>{
 const b=document.createElement('button')
 b.textContent=(read.has(i)?'✓ ':'✧ ')+title
 b.onclick=()=>openStory(i)
 article.append(b)
 })
 modal.showModal()
}
function openStory(i,anchor){
 brake()
 read.add(i);count()
 try{localStorage.treeTales=JSON.stringify([...read])}catch{}
 activeNote=terminalNote(modal,article,anchor,()=>portrait(i),stories[i],book.onclick)
}
const gifts=stories.map(({title},i)=>{
 const b=document.createElement('button')
 b.className='gift';b.ariaLabel=(['Red apple — ','Tami and the boulder — ','Watch and Nintendo Switch — '][i]??'')+title
 b.onpointerenter=b.onpointerleave=()=>{if(!start&&!traveling&&!speed)drawPresents(angle,hooks,gifts,w,h,s,view.x,view.y-360*s)}
 b.onclick=()=>{if(!moved)openStory(i,b)}
 main.append(b);return b
})
let w,h,s,angle=0,start,moved=false
let speed=0
const reduced=matchMedia('(prefers-reduced-motion: reduce)')

const matrix=new Matrix4(),v=new Vector3()
let seed=34
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
const points=[],branches=[]
// Tier, radial branch, and needle along its central spine.
const attachments=[[0,17,13],[1,15,15],[2,4,16],[4,15,14],[5,6,16],[0,8,16],[2,18,15],[4,3,16]]
const hooks=[]
for(let j=0;j<8;j++){
 const R=85+j*23
 for(let k=0;k<19;k++){
 const a=k*2*Math.PI/19+j*2
 const branch={refill:0,tiles:new Set()}
 branches.push(branch)
 for(let n=0;n<17;n++)for(let l=-4;l<=4;l++){
 const t=n/16,r=R*(.19+.81*t),b=a+l*.044*(1-t*.72)+.025*rand()
 const y= -343+j*77+90*t+45*t*t+Math.abs(l)*5+rand()*8+17*Math.sin(a*4+j)
 const point=new Vector3(r*Math.sin(b),49-y*.84,r*Math.cos(b))
 const id=l===0?attachments.findIndex(([tier,arm,index])=>tier===j&&arm===k&&index===n):-1
 const hook=id<0?null:hooks[id]={point,position:new Vector3(),dx:0,dy:0}
 const sample=rand(),u=hook?Math.max(.48,sample):sample
 if(u<.24)continue
 // Keep immutable lighting terms and glyphs on their needles across frames.
 points.push({point,branch,hook,t,ch:'/+*^;#1:+'[Math.floor(u*9)],
  base:.72+t*2.4-Math.abs(l)*.78+u*1.05,side:1.85/(r*Math.cos(.41)),
  elevated:point.y*Math.sin(.41),frost:snowColor(point,l,t,u),
  x:0,y:0,depth:0,green:'',snow:false})
 }
 }
}
// Store projected sprays in a single texture atlas when the angle is stable.
// Each tile has padding so the glyphs at its edges remain whole as it moves.
const atlas=document.createElement('canvas')
const tileW=44,tileH=40,columns=20
let cacheAngle,ratio,sprays=[],cachedMask=false
// Use local branch coordinates so snow follows the same needles through rotation.
function snowColor(p,l,t,u){
 const snow=Math.cos(p.x*.061+p.z*.045)+Math.sin(p.y*.083)+.85*t+.4*u
 if(Math.abs(l)<=2&&snow>1.22)return Math.abs(l)<2?'#f1fbff':'#aacde4'

}
function paintTile(tile){
 const g=atlas.getContext('2d')
 g.clearRect(tile.u,tile.v,tileW,tileH)
 for(const {x,y,green,ch,snow,branch} of tile.letters){
  g.fillStyle=snow&&branch.refill<=time?snow:green
  g.fillText(ch,tile.u+2+x-tile.left,tile.v+12+y-tile.top)
 }
}
function cacheSprays(colors){
 for(const branch of branches){
  branch.tiles.clear()
  branch.cap=null
 }

 const tiles=new Map()
 projectTree(matrix,angle)
 for(const needle of points){
  const {point:p,t,branch,hook}=needle
  projectPoint(v,p,matrix)
  const x=v.x,y=-v.y
  const left=Math.floor(x/32)*32,top=Math.floor(y/24)*24
  const id=top*1024+left
  let tile=tiles.get(id)
  if(!tile){
   tile={left,top,hooks:[],flex:0,letters:[],tip:false,edges:new Map()}
   tiles.set(id,tile)
  }
  if(hook)tile.hooks.push(hook)
  const light=needle.base+(v.z-needle.elevated)*needle.side-x*.003+Math.sin(p.y*.072+x*.018)*.48
  const snow=light>1.8&&needle.frost
  if(snow){
   branch.tiles.add(tile)
   branch.cap=needle
  }
  needle.x=x;needle.y=y;needle.depth=v.z;needle.snow=snow
  needle.green=colors[Math.max(0,Math.min(5,Math.floor(light)))]
  tile.letters.push(needle)
  tile.flex+=t*t
  if(t===1)tile.tip=true
  if(!exploring)continue
  const row=Math.floor(y/8)
   const span=tile.edges.get(row)??[x,x+7]
   span[0]=Math.min(span[0],x)
   span[1]=Math.max(span[1],x+7)
   tile.edges.set(row,span)
 }
 sprays=[...tiles.values()]
 const width=columns*tileW*ratio,height=Math.ceil(sprays.length/columns)*tileH*ratio
 if(atlas.width!==width)atlas.width=width
 if(atlas.height<height)atlas.height=height+tileH*ratio*2
 const g=atlas.getContext('2d')
 g.setTransform(ratio,0,0,ratio,0,0)
 g.font='bold 12px monospace'
 sprays.forEach((tile,i)=>{
  tile.u=i%columns*tileW;tile.v=Math.floor(i/columns)*tileH
  tile.letters.sort((a,b)=>a.depth-b.depth)
  tile.flex/=tile.letters.length
  paintTile(tile)
 })
 cachedMask=exploring
 cacheAngle=angle
}
function drawSprays(colors,rows,cx,origin,dt){
 if(cacheAngle!==angle||(exploring&&!cachedMask))cacheSprays(colors)
 const spin=spinAt(0,0)
 for(const branch of branches){
  if(!branch.cap)continue
  const {x,y}=branch.cap
  const force=wind(x*.58,(y-360)*.58,.26)
  const expired=branch.refill>0&&branch.refill<=time
  if(expired)branch.refill=0
  if(expired||shed(branch,x*.58,(y-360)*.58,0,force,spin,dt,1.35)){
   for(const tile of branch.tiles)paintTile(tile)
  }
 }
 for(const tile of sprays){
  const x=tile.left+16,y=tile.top+12
  const force=wind(x*.58,(y-360)*.58,.26)
  const flutter=Math.sin(time*5.3+x*.033-y*.042)
  const flex=tile.flex*force
  const dx=bend(-y,force)+flex*(10+flutter*4)
  const dy=flex*(flutter*4-x*.022)
  for(const hook of tile.hooks){hook.dx=dx+3;hook.dy=dy-4}
  c.drawImage(atlas,tile.u*ratio,tile.v*ratio,tileW*ratio,tileH*ratio,
   tile.left-2+dx,tile.top-12+dy,tileW,tileH)
  if(rows)for(const [r,edge] of tile.edges){
   const row=Math.floor((r*8+dy)/10)
   const span=rows.get(row)??[0,0]
   span[0]=Math.min(span[0],edge[0]+dx)
   span[1]=Math.max(span[1],edge[1]+dx)
   rows.set(row,span)
  }
  if(dt&&tile.tip&&force>.55&&needles.length<14&&Math.random()<dt*.05*force){
   needles.push({x:(x+dx)*.58,y:(y+dy)*.58,vx:force*90,vy:-55,
    age:0,life:1.8+Math.random(),phase:x*.07})
  }
 }
}
const needles=[]
function drawNeedles(dt,cx,origin){
 if(!dt&&matchMedia('(prefers-reduced-motion: reduce)').matches)needles.length=0
 c.save()
 c.font='bold 12px monospace'
 for(let i=needles.length-1;i>=0;i--){
  const n=needles[i]
  n.age+=dt
  if(n.age>n.life){
   needles.splice(i,1)
   continue
  }
  const gust=wind(n.x,n.y-360*.58)
  const flutter=Math.sin(n.age*8+n.phase)
  n.vx+=(gust*105+flutter*23-n.vx)*(1-Math.exp(-dt*3))
  n.vy+=(40+flutter*22-n.vy)*(1-Math.exp(-dt*2))
  n.x+=dt*n.vx
  n.y+=dt*n.vy
  c.globalAlpha=Math.min(1,n.age*6,(n.life-n.age)*1.5)
  c.fillStyle='#ffdc4c'
  c.fillText(flutter>.4?'/':flutter<-.4?'\\':'-',n.x*s/.58+cx,n.y*s/.58+origin)
 }
 c.restore()
}
function resize(){
 cacheAngle=undefined
 w=innerWidth;h=innerHeight
 const baseScale=Math.min(.65,w/890,h/1400)
 const d=Math.min(devicePixelRatio,2)
 ratio=Math.min(2,Math.ceil(Math.min(w/715,h/1150)*d))
 resizePresents(w,h,d)
 canvas.width=w*d;canvas.height=h*d
 c.setTransform(d,0,0,d,0,0)
 landscape(w,h,baseScale,d,draw)
 draw()
}
function draw(dt=0){
 s=view.scale
 const cx=view.x
 const origin=view.y-360*s
 drawFoliage(c,dt)
  if(cx< -320*s||cx>w+320*s||view.y<0||origin-450*s>h){
   drawPresents(angle,hooks,gifts,w,h,s,cx,origin,true)
   drawLoose(c,dt,cx,view.y,s/.58)
   setTreeMask([],[],0)
   needles.length=0
   return
  }
 const starX=bend(380,wind(0,-740*.58,.26))
 c.save();c.translate(cx,origin);c.scale(s,s)
 seed=42
 c.font='bold 12px monospace'
 c.fillStyle='#587747'
 for(let i=0;i<240;i++)c.fillText('|',rand()*29-15,241+rand()*127)
 const colors=['#122507','#2c450b','#5d770b','#a5b820','#ffda42','#fff69e']
 // Keep the projected branch edges so gaps between letters don't reveal the cat.
 const rows=exploring?new Map():null
 drawSprays(colors,rows,cx,origin,dt)
 c.translate(starX,-380)
 const star=i=>[Math.sin(i*Math.PI/5)*(i%2?19:45),-Math.cos(i*Math.PI/5)*(i%2?19:45)]
 c.shadowColor='#ffc635';c.shadowBlur=22
 for(let i=0;i<10;i++){
 c.beginPath();c.moveTo(0,0);c.lineTo(...star(i));c.lineTo(...star(i+1));c.fillStyle=['#fff799','#ffc438','#ffdf51','#bc7011'][i%4];c.fill()
 }
 c.restore()
 drawLoose(c,dt,cx,origin+360*s,s/.58)
 if(dt||needles.length)drawNeedles(dt,cx,origin)
 drawPresents(angle,hooks,gifts,w,h,s,cx,origin)
 if(rows)setTreeMask(rows,gifts,starX)
}
// Track recent drag speed, then integrate angular drag independently of refresh rate.
function brake(){
 speed=0
 if(!traveling)cameraMoving(false)
}
main.onpointerdown=e=>{
 if(traveling||!e.isPrimary||e.button!==0)return
 if(exploring)return destination(e)
 brake()
 start={id:e.pointerId,x:e.clientX,y:e.clientY,angle,lastX:e.clientX,lastTime:e.timeStamp}
 moved=false
 e.target.setPointerCapture(e.pointerId)
}
main.onpointermove=e=>{
 if(!start||start.id!==e.pointerId)return
 const dx=e.clientX-start.x
 if(!moved&&Math.hypot(dx,e.clientY-start.y)<=5)return
 moved=true
 const radius=230*s
 const dt=Math.max(.001,(e.timeStamp-start.lastTime)/1000)
 const sample=(e.clientX-start.lastX)/(radius*dt)
 speed+=(Math.max(-6,Math.min(6,sample))-speed)*(1-Math.exp(-dt*27))
 start.lastX=e.clientX
 start.lastTime=e.timeStamp
 angle=start.angle+dx/radius
 cameraMoving(true)
 if(reduced.matches)draw()
}
function release(e){
 if(!start||e.pointerId!==start.id)return
 const pause=Math.max(0,e.timeStamp-start.lastTime-28)
 speed*=Math.exp(-pause/42)
 if(!moved||reduced.matches||e.type==='pointercancel'||Math.abs(speed)<.08)brake()
 start=null
}
main.onpointerup=main.onpointercancel=release
window.addEventListener('blur',()=>{start=null;brake()})
reduced.addEventListener('change',brake)
window.onkeydown=e=>{
 if(exploring||traveling||e.repeat||modal.open)return
 if(e.key==='Escape')return switchView(true)
 moved=false
 if(['ArrowLeft','ArrowRight'].includes(e.key)){
  brake()
  angle+=e.key==='ArrowLeft'?-.25:.25
  draw()
 }
}
function advanceRotation(dt){
 if(start||!speed||exploring)return
 const drag=3.45,decay=Math.exp(-drag*dt)
 angle+=speed*(1-decay)/drag
 speed*=decay
 if(Math.abs(speed)<.055)brake()
}
const footer=document.querySelector('footer'),hint=footer.innerHTML
function controls(outside){
 exploring=outside
 document.body.classList.toggle('outside',outside)
 footer.innerHTML=outside?'<span class="desktop">WASD / Arrows · </span>Follow the trail · Tap cat to spin':hint
}
function switchView(outside){
 if(traveling)return
 brake()
 traveling=true
 cameraMoving(true)
 start=null;moved=false
 controls(true)
 footer.hidden=true
 focusTree(!outside,()=>{
  traveling=false
  cameraMoving(false)
  controls(outside)
  footer.hidden=false
  draw()
 })
}
document.querySelector('#back').onclick=()=>switchView(true)
window.onresize=resize
controls(true)
resize()
walk(()=>switchView(false))
onWeather(dt=>{
 advanceRotation(dt)
 draw(dt)
 activeNote?.follow()
})
