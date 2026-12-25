import {wallX,wallY,wallHalf,slope} from './forest.js?v=13'

const panel=document.createElement('dialog')
panel.id='climb'
panel.setAttribute('aria-label','Bouldering wall')
panel.innerHTML=`
 <div class="climbBar"><strong>BOULDERING</strong><span></span><button aria-label="Leave wall">×</button></div>
 <canvas width="640" height="912"></canvas>
 <div class="climbFoot"><output></output><button></button></div>`
document.body.append(panel)
const [exit,action]=panel.querySelectorAll('button')
const count=panel.querySelector('span'),status=panel.querySelector('output')
const screen=panel.querySelector('canvas'),ctx=screen.getContext('2d')
ctx.scale(2,2)
export const climbing=()=>panel.open
const wallHeight=200,depth=17
export function nearWall(x,y){
 const dx=x-wallX,dy=(y-wallY)/slope
 return Math.hypot((dx-dy)/2,Math.max(0,Math.abs((dx+dy)/2)-wallHalf))<105
}
export function hitWall(x,y){
 const dx=x-wallX,dy=y-wallY
 const front=Math.min(dx,wallHalf)
 return dx>=-wallHalf-5&&dx<=wallHalf+depth+5&&
  dy>=Math.max(-wallHalf,dx-depth)*slope-depth*slope-wallHeight-5&&
  dy<=(2*front-dx)*slope+8
}
export const approachWall=()=>Object.assign([wallX+166,wallY+24*slope],{wall:true})
let awarded=false
export const hasMedal=()=>awarded
const colors=['#ff5078','#20ceae','#42466b','#557dff','#ff602e','#fff4cf']
function poly(c,color,...points){
 c.fillStyle=color;c.beginPath()
 for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
 c.closePath();c.fill()
}
function circle(c,color,x,y,r){
 c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
}
function hold(c,x,y,color,angle,size){
 c.save();c.translate(x,y);c.rotate(angle);c.scale(size,size)
 poly(c,'#2c183e66',-12,0,-4,-6,12,-1,10,7,-4,11,-11,8)
 poly(c,color,-12,-2,-5,-8,7,-7,12,-1,9,5,-6,8,-12,4)
 poly(c,'#160f374d',-12,0,-4,3,12,-1,9,5,-6,8,-12,4)
 poly(c,'#ffffff85',-11,-2,-5,-8,7,-7,-4,-5)
 circle(c,'#241939',0,-1,1.6)
 c.restore()
}
const board=document.createElement('canvas')
board.width=640;board.height=912
function buildWall(c){
 c.scale(2,2)
 c.fillStyle='#d99632';c.fillRect(0,0,320,456)
 poly(c,'#ecaf45',0,0,180,0,102,254,0,314)
 poly(c,'#ffd491',180,0,320,0,320,204,102,254)
 poly(c,'#f2bf75',102,254,320,204,320,456,182,456)
 poly(c,'#e7a131',0,314,102,254,182,456,0,456)
 for(let y=15;y<456;y+=22)for(let x=14;x<320;x+=22){
  circle(c,'#fff6be80',x,y+1,1.6);circle(c,'#582e245e',x,y,1.5)
 }
 for(const [x,y,a] of [[-10,85,-.4],[330,250,2.87],[0,325,.34]]){
  c.save();c.translate(x,y);c.rotate(a)
  poly(c,'#77423755',0,-33,80,9,0,70)
  poly(c,'#fff5db',0,-42,80,0,21,5)
  poly(c,'#c7c7be',0,58,80,0,21,5)
  poly(c,'#92929c',0,-42,21,5,0,58)
  hold(c,40,-7,colors[2],.18,1.1)
  c.restore()
 }
 for(let i=0;i<10;i++){
  for(let j=0;j<4;j++){
   const x=26+j*88+17*Math.sin(i*4+j*7),y=25+i*43+10*Math.cos(i+j)
   hold(c,x,y,colors[(i*3+j*2)%5],i+j*4,.67+.52*Math.cos(i*7+j)**2)
  }
 }
 c.fillStyle='#1c2838';c.fillRect(0,439,320,17)
 c.fillStyle='#477882';c.fillRect(0,439,320,5)
 c.fillStyle='#fff9e7';c.fillRect(0,0,320,6)
}
buildWall(board.getContext('2d'))
// Cache at double resolution. Step columns along the slope so each
// individual character stays upright like the forest and altar glyphs.
const lobby=document.createElement('canvas')
const left=wallHalf+10,top=wallHeight+wallHalf*slope+depth*slope+10
const width=left*2+depth,height=Math.ceil(top+wallHalf*slope+12)
lobby.width=width*2;lobby.height=height*2
{
 const c=lobby.getContext('2d')
 c.scale(2,2);c.translate(left,top)
 c.textAlign='center';c.textBaseline='middle'
 c.font='bold 12px monospace';c.lineJoin='round'
 function glyph(x,y,text,color,shadow='#302127',line=3){
  c.lineWidth=line;c.strokeStyle=shadow;c.fillStyle=color
  c.strokeText(text,x,y);c.fillText(text,x,y)
 }
 const step=wallHalf/10
 for(let col=-10;col<=10;col++){
  const x=col*step
  for(let d=depth;d>0;d-=6){
   glyph(x+d,(x-d)*slope-wallHeight,'=',d>10?'#7ca9ac':'#acd3ca','#243439')
   if(col===10)for(let j=1;j<=20;j++){
    glyph(x+d,(x-d)*slope-wallHeight+j*10,j%5?'#':'+','#637f80','#142c32')
   }
  }
  for(let row=0;row<=20;row++){
   const y=x*slope-wallHeight+row*10
   if(row===0)glyph(x,y,'*','#f6ffeb','#446068')
   else if(row===20)glyph(x,y,'=','#a0c9bb','#20383d')
   else if(Math.abs(col)===10)glyph(x,y,row%5?'|':'+','#e0bb7b')
   else{
    const lit=col>3-row*.43
    const bolt=col%3===0&&row%3===1
    glyph(x,y,bolt?'o':(row+col)%2?':':'.',lit?'#edbc73':'#cd8b43',lit?'#714928':'#563621',5)
   }
  }
 }
 const grips=['#ff6869','#6affce','#8dafff','#ff86dd','#fff4bf']
 const route=[
  [-7,3,0],[0,2,4],[6,3,1],[-4,5,2],[3,5,4],[8,7,0],
  [-7,8,1],[-1,8,4],[4,9,3],[-5,11,4],[7,12,2],[0,11,0],
  [-8,14,3],[1,14,4],[5,15,1],[-4,16,2],[-2,18,4],[7,18,0]
 ]
 c.font='bold 14px monospace'
 for(const [col,row,i] of route){
  const x=col*step,y=x*slope-wallHeight+row*10
  glyph(x,y,i===4?'^':'@',grips[i],'#291b27',4)
  glyph(x+7,y+2,i%2?'>':')',grips[i])
 }
}
export function drawWall(c,view,z,faded){
 const x=view.x+(wallX-left)*z,y=view.y+(wallY-top)*z
 c.save()
 if(faded)c.globalAlpha=.44
 c.drawImage(lobby,x,y,width*z,height*z)
 c.restore()
 return [x-2,y-2,width*z+4,height*z+4]
}

// The striped tail and paws move independently as the cat changes grips.
function climber(c,x,y,stride,t){
 c.save();c.translate(Math.round(x),Math.round(y))
 for(let i=0;i<10;i++){
  const tx=Math.round(Math.sin(i*.26+t*.003)*i*1.7)
  c.fillStyle=i%4<2?'#43353b':'#93847e';c.fillRect(tx-3,8+i*2,7,6)
 }
 for(const side of [-1,1]){
  for(const front of [-1,1]){
   const reach=side*front*stride*7
   c.fillStyle='#483942';c.fillRect(side*11-4,front<0?-18+reach:1,9,18+(front<0?-reach:reach))
   c.fillStyle=front<0&&side<0?'#ea3445':'#ad9482'
   c.fillRect(side*11-3,front<0?-17+reach:2,7,16+(front<0?-reach:reach))
   c.fillStyle='#fff5da';c.fillRect(side*11-4,front<0?-21+reach:14+reach,9,6)
  }
 }
 const rows=[
  'd       d','dbd   dbd','dbbdddbbd','dggdgdggd',
  'dgggggggd','ddgggggdd',' ddddddd ','  bgggb  ','  ddgdd  ',
  '  bgggb  ','  ddgdd  ','  bgggb  ','   ddd   '
 ]
 const fur={d:'#40333a',g:'#998883',b:'#c6a793'}
 rows.forEach((row,i)=>[...row].forEach((ch,j)=>{
  if(ch===' ')return
  c.fillStyle=fur[ch];c.fillRect(j*3-13,i*3-24,3,3)
 }))
 c.restore()
}
const arrows={up:'↑',left:'←',right:'→'}
const moves=8
let route,index,phase,since,frame,gesture
const windowLength=()=>1650-80*index
function change(next){
 phase=next;since=performance.now();gesture=null
 count.textContent=index+' / '+moves
 action.hidden=!['ready','miss','won'].includes(next)
 if(action.hidden&&panel.open)panel.focus()
 if(next==='ready'||next==='miss'){
  status.textContent=next==='ready'?'Match each arrow with a swipe or arrow key.':'You fell! Start again from the mat.'
  action.textContent=next==='ready'?'Climb':'Retry'
 }else if(next==='won'){
  awarded=true
  status.textContent='Summit reached! Bouldering medallion equipped.'
  action.textContent='Return'
 }else if(next==='prompt'){
  status.textContent='Swipe or press '+route[index+1].dir+' '+arrows[route[index+1].dir]
 }else status.textContent=next==='fall'?'Lost your grip!':next==='step'?'Nice!':'Get ready…'
}
function start(){
 index=0
 route=[{x:160,y:408}]
 for(let i=1;i<=moves;i++){
  const last=route[i-1]
  const choices=[0,-1,1].filter(d=>Math.abs(last.x+d*52-160)<=104&&!(d===0&&last.dir==='up'))
  const dx=choices[Math.floor(Math.random()*choices.length)]
  route.push({x:last.x+dx*52,y:408-i*47,dir:dx===0?'up':dx<0?'left':'right'})
 }
 change('countdown')
}
export function openWall(){
 index=0;route=[{x:160,y:408}]
 change('ready')
 panel.showModal()
 action.focus()
 draw()
}
exit.onclick=()=>panel.close()
panel.onclose=()=>{cancelAnimationFrame(frame);gesture=null}
action.onclick=()=>phase==='won'?panel.close():start()
function input(dir){
 if(phase!=='prompt')return
 if(performance.now()-since>=windowLength()||dir!==route[index+1].dir)return change('fall')
 index++
 change('step')
}
panel.onkeydown=e=>{
 if(e.key==='Escape'||e.key==='Tab')return
 const dir={w:'up',a:'left',s:'down',d:'right'}[e.key.toLowerCase()]||
  (e.key.startsWith('Arrow')&&e.key.slice(5).toLowerCase())
 if(dir){
  e.preventDefault()
  if(!e.repeat)input(dir)
 }else if((e.key==='Enter'||e.key===' ')&&e.target!==exit){
  e.preventDefault()
  if(!action.hidden&&!e.repeat)action.click()
 }
}
panel.onpointerdown=e=>{
 if(phase!=='prompt'||!e.isPrimary||e.target.closest('button'))return
 panel.setPointerCapture(e.pointerId)
 gesture={id:e.pointerId,x:e.clientX,y:e.clientY}
}
panel.onpointermove=panel.onpointerup=e=>{
 if(gesture?.id!==e.pointerId)return
 const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y
 if(Math.max(Math.abs(dx),Math.abs(dy))>=22){
  gesture=null
  input(Math.abs(dx)>Math.abs(dy)?dx<0?'left':'right':dy<0?'up':'down')
 }else if(e.type==='pointerup')gesture=null
}
panel.onpointercancel=()=>gesture=null
function draw(){
 if(!panel.open)return
 const t=performance.now()
 let age=t-since
 if(phase==='countdown'&&age>=850)change('prompt')
 else if(phase==='prompt'&&age>=windowLength())change('fall')
 else if(phase==='step'&&age>=290)change(index===moves?'won':'prompt')
 else if(phase==='fall'&&age>=720){index=0;change('miss')}
 age=Math.max(0,t-since)
 ctx.drawImage(board,0,0,320,456)
 for(const [i,node] of route.entries()){
  hold(ctx,node.x,node.y+18,i<=index?'#63ffcb':'#fff5d6',.15*(i%3-1),1.2)
 }
 const node=route[index]
 let {x,y}=node,stride=0
 if(phase==='step'){
  const from=route[index-1],p=age/290
  x+=(from.x-x)*(1-p)**2;y+=(from.y-y)*(1-p)**2
  stride=Math.sin(p*Math.PI)*(index%2?1:-1)
 }else if(phase==='fall'){
  const p=Math.min(1,age/590)
  y+=(411-y)*p*p-30*Math.sin(p*Math.PI)
  stride=Math.sin(12*p)
 }
 climber(ctx,x,y,stride,t)
 if(phase==='prompt'){
  const next=route[index+1]
  ctx.save();ctx.translate(next.x,next.y)
  circle(ctx,'#10202f',0,0,25)
  ctx.lineWidth=4;ctx.strokeStyle=age>windowLength()*.7?'#ff5260':'#60ffcc'
  ctx.beginPath();ctx.arc(0,0,23,-Math.PI/2,Math.PI*(1.5-2*age/windowLength()));ctx.stroke()
  ctx.font='bold 32px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle'
  ctx.fillStyle='#fff';ctx.fillText(arrows[next.dir],0,-1)
  ctx.restore()
 }
 if(phase==='won'){
  ctx.fillStyle='#0a192991';ctx.fillRect(0,0,320,456)
  poly(ctx,'#199c91',102,146,142,146,185,220,147,220)
  poly(ctx,'#66f4c6',218,146,178,146,135,220,173,220)
  circle(ctx,'#9a501b',160,232,45);circle(ctx,'#ffe395',160,228,44)
  circle(ctx,'#e99a27',160,228,36)
  poly(ctx,'#603623',130,244,151,208,161,223,172,203,192,244)
  poly(ctx,'#fff4ce',161,223,172,203,182,224,173,219,169,225)
 }
 frame=requestAnimationFrame(draw)
}
