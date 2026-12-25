import {slope} from './forest.js?v=13'
import {terminalNote} from './terminalNote.js?v=6'
import {shed,spinAt,drawLoose} from './branchSnow.js'
import {wind,bend,time,onWeather,cameraMoving} from './wind.js'
import {view,landscape,walk,focusTree,destination,treeOpacity,setTreeMask,drawFoliage,drawActors} from './clearing.js?v=22'
let exploring=true,traveling=false
import {drawPresents,resizePresents} from './presents.js?v=12'
import {projectTree,projectPoint} from './projection.js'
import {Vector3,Matrix4} from './vendor/three.module.js'
const stories=[
 {file:'apple.txt',title:'apple.txt',lang:'zh-Hans', dates:['2026-03-08','2026-04-20'],
  photos:['Backstage selfie under warm stage lights','Outdoor band performance by the fountains','Band performing on stage in front of a crowd'],
  message:'苹果那必须是椎名林檎啦 明年还要一起排更多东京事变的歌'},
 {file:'tami.txt',title:'tami.txt',lang:'zh-Hans',dates:['2026-05-12'],
  photos:['Two directors showing the fronts of their crew shirts','Backs of the crew shirts with Tami and the boulder'],
  message:'The first couple director! 阿嘎铺虽然很折磨哦 但是能和bb一起度过真的好棒'},
 {file:'switch.txt',title:'2nd Anniversary',showTitle:true,lang:'zh-Hans',dates:['2026-04-22'],
  message:'还想和鲍勃过一年又一年的Anniversary！幸福～',
  thumbnails:true,focusY:[37,31,27,42,15,44,22,39],
  photos:['Holding up a Nintendo Switch 2 box','Posing with a gold balloon and a plush toy',
   'Raising the balloon overhead','A candlelit anniversary dessert','Dinner with a view',
   'Together with the balloon and plush toy','Sharing a meal','Anniversary counter showing 730 days']},
 {file:'hawaii.txt',title:'Hawaii trip',lang:'zh-Hans',dates:['2026-03-17','2026-03-22'],dateRange:true,
  message:'Nene crossing！虽然没看到火山喷发有点遗憾，但留点遗憾下次再来咯～',
  thumbnails:true,focusY:[54,83,56,44,47,40,55,44],
  photos:['Orange cat on a railing in the mist','Selfie at a misty overlook','Bird crossing a parking lot',
   'Snorkelers near a rocky shore','Small gecko on green leaves','Airplane selfie with headphones',
   'A kiss on the cheek','Riding a white horse in the mist']},
 {file:'live.txt',title:'Live!',showTitle:true,lang:'zh-Hans',
  message:'厚脸皮人又和豹总看上好多演出啦，live is always better with bb',
  thumbnails:true,focusY:[44,46,65,50,53,60,46,52,45,49,53,46,37,67,52,45],
  photos:['Crowd under bright stage lights','Spotlight over the arena runway','Performers taking a bow together',
   'Friends pointing at a show poster','Band on a concert hall stage','Guitarist under red lights',
   'Blue-lit selfie with friends','Floodlit baseball stadium','Selfie in the audience',
   'Band under pink spotlights','Blue stage with illustrated banners','Together in the theater seats',
   'Peace signs in the stands','Musicians in front of a blue curtain','Guitar solo under a spotlight',
   'Selfie in the red theater seats']},
 {file:'cook.txt',title:'Let Her Cook!',showTitle:true,lang:'zh-Hans',
  message:'什么？你说在家里也可以吃到五星皖人大厨的佳肴？哪有这种好事\n真给我遇上了😭',
  thumbnails:true,focusY:[56,52,45,47,50,20,23,60,53,22,18,28,48,50,50],
  photos:['Dumpling soup topped with egg ribbons','Green bean noodles, sliced beef and vegetable pancakes',
   'Chicken rice with a boiled egg','Seared salmon with citrus zest and sesame','Crispy golden patty with herbs',
   'Smiling over eggs and greens with chopsticks in hand','Dinner for two with a shared plate of tofu',
   'Pepper stir-fry and grilled zucchini','Meat and shiitake mushrooms on the tabletop grill',
   'Spoon in hand with rice and steamed egg','Smiling over noodles and lamb chops','Two bowls with tomatoes and eggs',
   'Steamed egg with crab sticks beside a handwritten menu','Golden tofu with scallions','Eggplant with minced meat']},
 {file:'disney.txt',title:'Disney',showTitle:true,lang:'zh-Hans',
  message:'公主回归！通通闪开！（还想跟你去Disney玩！）',
  thumbnails:true,focusY:[60,12,82,38,10,40,36,45,44,25,49],
  photos:['Instant print of us wearing souvenir hats','Grinning with a pirate hook',
   'Selfie at the 70th anniversary display','Mickey Ferris wheel and roller coaster across the water',
   'Wearing an upside-down Jack Skellington plush','Pretending to steer the ride together',
   'Matching expressions with an Anger plush','Selfie under red and green lights',
   'Ready for the log ride','Radiator Springs Racers ride photo','Nighttime selfie by the blue and gold lights']},
 {file:'heart.txt',title:'❤️',showTitle:true,lang:'zh-Hans',
  message:'一些很可爱的事物和瞬间！',
  photoIds:[1,2,3,4,5,7,8,9,10,11,12,13,14,15,16,17],
  thumbnails:true,focusY:[51,38,26,57,52,35,53,50,46,55,37,40,46,46,43,24],
  photos:['Balancing a yellow plush on her head','Snuggled up with the yellow plush',
   'Flexing an arm','Two tiny character rings side by side','Folded paper cat',
   'Yellow fish swimming near the surface','Smiling together with fishing rods',
   'Two game avatars through a fisheye lens','A Lensbaby camera lens','Sketch of a mirror selfie',
   'A curious look through a circular frame','Holding up two plush fish','A fisheye close-up of two faces',
   'Fisheye portrait with a sailor collar','A fluffy grey dog getting a cuddle','Smiling with a Combee plush']}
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
 article.innerHTML='<h1>All stories</h1>'
 stories.forEach(({title},i)=>{
 const b=document.createElement('button')
 b.textContent=(read.has(i)?'✓ ':'✧ ')+title
 b.onclick=()=>openStory(i)
 article.append(b)
 })
 modal.showModal()
}
function openStory(i){
 brake()
 read.add(i);count()
 try{localStorage.treeTales=JSON.stringify([...read])}catch{}
 const anchor=gifts[i]
 // A book selection may be on the far side. Bring the actual hook forward.
 if(anchor.hidden){
  const {x,z}=hooks[i].point
  angle=-Math.atan2(x,z)
  draw()
 }
 activeNote=terminalNote(modal,article,anchor,stories[i],book.onclick)
}
const gifts=stories.map(({title},i)=>{
 const b=document.createElement('button')
 b.className='gift';b.ariaLabel=(['Red apple — ','Tami and the boulder — ','Watch and Nintendo Switch — ','Sea turtle — ','Fender guitar — ','Frying pan — ','Mickey Mouse head — ','Red heart — '][i]??'')+title
 b.onpointerenter=b.onpointerleave=()=>{if(!start&&!traveling&&!speed)drawPresents(angle,hooks,gifts,w,h,s,view.x,view.y-360*s)}
 b.onclick=()=>{if(!moved)openStory(i)}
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
function drawSprays(c,colors,rows,dt){
 if(cacheAngle!==angle||(exploring&&!cachedMask))cacheSprays(colors)
 const spin=spinAt(0,0)
 const worldScale=.58*s/view.scale
 for(const branch of branches){
  if(!branch.cap)continue
  const {x,y}=branch.cap
  const force=wind(x*.58,(y-360)*.58,.26)
  const expired=branch.refill>0&&branch.refill<=time
  if(expired)branch.refill=0
  if(expired||shed(branch,x*worldScale,(y-360)*worldScale,0,force,spin,dt,1.35)){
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
  for(const [r,edge] of tile.edges){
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
// Keep the letters upright while projecting each box on the forest axes.
const parcels=document.createElement('canvas')
parcels.width=840;parcels.height=380
{
 const g=parcels.getContext('2d')
 g.setTransform(2,0,0,2,420,230)
 g.textAlign='center';g.textBaseline='middle';g.lineJoin='round'
 const red=['#ff6561','#b42e45','#ffafa2','#571829','#ffdb76']
 const ivory=['#ffdfaa','#bb8252','#fff5cc','#693f31','#ff3745']
 const pine=['#50d5a0','#187562','#94f1b8','#103c38','#ffd168']
 function glyph(text,x,y,color,ink,size=11){
  g.font='bold '+size+'px monospace'
  g.lineWidth=3.5;g.strokeStyle=ink;g.strokeText(text,x,y)
  g.fillStyle=color;g.fillText(text,x,y)
 }
 function wrap(x,y,cols,rows,paper){
  const [face,shade,lid,ink,ribbon]=paper
  const trim=paper===ivory?'#99142b':'#a46619'
  const step=6.5,mid=(cols-1)/2,drop=step*slope
  const front=y+(cols-1)*drop,top=front-rows*9
  // Both vertical bands meet the cross on the lid at the same column.
  for(const side of [-1,1]){
   for(let i=0;i<cols;i++){
    const px=x+side*i*step,py=front-i*drop
    glyph('=',px,py+3,'#26332e','#061412')
    for(let j=0;j<rows;j++){
     const edge=i===0||i===cols-1
     const ch=edge?'|':j===rows-1?'=':(i+j)%2?'+':'o'
     glyph(i===mid?'#':ch,px,py-j*9,i===mid?ribbon:side<0?face:shade,i===mid?trim:ink)
    }
   }
  }
  for(let a=cols-1;a>=0;a--)for(let b=cols-1;b>=0;b--){
   const band=a===mid||b===mid
   glyph(band?'#':'+',x+(a-b)*step,top-(a+b)*drop,band?ribbon:lid,band?trim:ink)
  }
  const knot=y-rows*9
  glyph('>o<',x,knot-10,ribbon,ink,19)
  glyph('*',x,knot-9,'#fffad0',trim,11)
 }
 wrap(-108,-7,7,6,red)
 wrap(-42,11,5,4,pine)
 wrap(-163,20,5,5,ivory)
 wrap(-96,40,5,3,red)
 wrap(107,-6,7,5,ivory)
 wrap(49,15,5,6,red)
 wrap(162,17,5,4,pine)
 wrap(110,41,5,3,ivory)
}
const canopy=document.createElement('canvas')

const branchRows=new Map()
let starX=0
function draw(dt=0){
 s=view.treeScale
 const cx=view.x
 const origin=view.y-360*s
 drawFoliage(c,dt)
  if(cx< -320*s||cx>w+320*s||view.y< -69*s||origin-450*s>h){
   drawPresents(angle,hooks,gifts,w,h,s,cx,origin,true)
   drawLoose(c,dt,cx,view.y,view.scale/.58)
   setTreeMask([],[],0)
   drawActors()
   needles.length=0
   return
  }
 starX=bend(380,wind(0,-740*.58,.26))
 // Composite the overlapping needle tiles once so dense branches fade evenly.
 const opacity=exploring?treeOpacity(branchRows,starX):1
 c.save();c.translate(cx,origin);c.scale(s,s)
 if(opacity<1){
  if(canopy.width!==800*ratio){
   canopy.width=800*ratio;canopy.height=920*ratio
  }
  const g=canopy.getContext('2d')
  g.setTransform(1,0,0,1,0,0)
  g.clearRect(0,0,canopy.width,canopy.height)
  g.setTransform(ratio,0,0,ratio,400*ratio,480*ratio)
  paintTree(g,dt)
  c.globalAlpha=opacity
  c.drawImage(canopy,-400,-480,800,920)
 }else paintTree(c,dt)
 c.restore()
 drawLoose(c,dt,cx,view.y,view.scale/.58)
 if(dt||needles.length)drawNeedles(dt,cx,origin)
 drawPresents(angle,hooks,gifts,w,h,s,cx,origin,false,opacity)
 if(exploring)setTreeMask(branchRows,gifts,starX)
 drawActors()
}
function paintTree(c,dt){
 c.save()
 if(exploring){
  const halo=c.createRadialGradient(0,-70,35,0,-70,395)
  halo.addColorStop(0,'#ffcf3c24')
  halo.addColorStop(1,'#ffcf3c00')
  c.fillStyle=halo
  c.fillRect(-395,-465,790,790)
 }
 seed=42
 c.font='bold 12px monospace'
 c.fillStyle='#587747'
 for(let i=0;i<240;i++)c.fillText('|',rand()*29-15,241+rand()*127)
 const colors=['#122507','#2c450b','#5d770b','#a5b820','#ffda42','#fff69e']
 // Keep the projected branch edges so gaps between letters don't reveal the cat.
 branchRows.clear()
 drawSprays(c,colors,branchRows,dt)
 c.drawImage(parcels,-210,245,420,190)
 c.translate(starX,-380)
 const star=i=>[Math.sin(i*Math.PI/5)*(i%2?19:45),-Math.cos(i*Math.PI/5)*(i%2?19:45)]
 c.shadowColor='#ffc635';c.shadowBlur=22
 for(let i=0;i<10;i++){
 c.beginPath();c.moveTo(0,0);c.lineTo(...star(i));c.lineTo(...star(i+1));c.fillStyle=['#fff799','#ffc438','#ffdf51','#bc7011'][i%4];c.fill()
 }
 c.restore()
}
// Track recent drag speed, then integrate angular drag independently of refresh rate.
function brake(){
 speed=0
 if(!traveling)cameraMoving(false)
}
// Test the same projected branch spans used to hide the cat behind the tree.
function onTree(px,py){
 const x=(px-view.x)/s,y=(py-view.y)/s+360
 if(Math.hypot(x-starX,y+380)<=50)return true
 if(Math.abs(x)<=24&&y>=235&&y<=375)return true
 const row=Math.floor(y/10)
 for(let i=row-1;i<=row+1;i++){
  const span=branchRows.get(i)
  if(span&&x>=span[0]-8&&x<=span[1]+8)return true
 }
 return false
}
main.onpointerdown=e=>{
 if(traveling||!e.isPrimary||e.button!==0)return
 if(exploring)return destination(e)
 brake()
 start={outside:!e.target.closest(".gift")&&!onTree(e.clientX,e.clientY),id:e.pointerId,x:e.clientX,y:e.clientY,angle,lastX:e.clientX,lastTime:e.timeStamp}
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
 if(e.type==='pointerup'&&!moved&&start.outside&&!onTree(e.clientX,e.clientY)){
  return switchView(true)
 }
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
function controls(outside){
 exploring=outside
 document.body.classList.toggle('outside',outside)
}
function switchView(outside){
 if(traveling)return
 brake()
 traveling=true
 cameraMoving(true)
 start=null;moved=false
 controls(true)
 focusTree(!outside,()=>{
  traveling=false
  cameraMoving(false)
  controls(outside)
  draw()
 })
}
window.onresize=resize
controls(true)
resize()
walk(()=>switchView(false))
onWeather(dt=>{
 advanceRotation(dt)
 draw(dt)
 activeNote?.follow()
})
