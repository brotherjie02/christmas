import {hatPreview,wearHat,wornHat} from './cat.js?v=7'
import {slope} from './forest.js?v=13'

export const rackX=-85
const x=rackX
export const rackY=528
const names=['Christmas hat','Green adventurer cap','Viking helmet']
let requestHat,discover
export function onHatRequest(callback,reveal){requestHat=callback;discover=reveal}
const hats=names.map((name,i)=>{
 const button=document.createElement('button')
 button.className='hat'
 button.hidden=true
 button.setAttribute('aria-label',name)
 button.setAttribute('aria-pressed','false')
 button.title=name
 button.onclick=event=>{
  requestHat?.(i+1)
  if(event.detail)button.blur()
 }
 document.body.append(button)
 return {button,icon:hatPreview(i+1),offset:(i-1)*86}
})
export function choose(id){
 wearHat(id)
 if(wornHat()===2)discover()
 hats.forEach(({button},i)=>button.setAttribute('aria-pressed',String(wornHat()===i+1)))
}
export function nearRack(cx,cy){
 // Measure reach from the rail, including either end.
 return Math.hypot(Math.max(0,Math.abs(cx-x)-115),(cy-rackY)/slope)<=110
}
export function approachRack(cx,cy,id){
 const stop=[x+hats[id-1].offset,rackY+(cy<=rackY?-1:1)*90*slope]
 stop.hat=id
 return stop
}
export function cycleHat(){
 if(document.activeElement?.matches('.hat'))document.activeElement.blur()
 choose(wornHat()===3?3:wornHat()+1)
}
export function avoidRack(px,py,radius){
 const dx=px-x,dy=(py-rackY)/slope
 const offset=dx-Math.max(-135,Math.min(135,dx))
 const d=Math.hypot(offset,dy),edge=radius+10
 if(d>=edge)return [px,py]
 if(!d)return [px,rackY-edge*slope]
 return [px+offset*(edge/d-1),py+dy*slope*(edge/d-1)]
}

// Cache the wooden rail, its brass hooks and the dusting of snow.
const wood=document.createElement('canvas')
wood.width=680;wood.height=480
const pen=wood.getContext('2d')
pen.scale(2,2);pen.translate(170,208)
pen.textAlign='center';pen.textBaseline='middle'
function mark(ch,px,py,color,size=15){
 pen.font='bold '+size+'px monospace'
 pen.lineWidth=3;pen.strokeStyle='#30170d';pen.strokeText(ch,px,py)
 pen.fillStyle=color;pen.fillText(ch,px,py)
}
pen.fillStyle='#000a';pen.beginPath();pen.ellipse(0,0,151,15,0,0,7);pen.fill()
for(const side of [-1,1]){
 const post=side*137
 for(let i=0;i<18;i++)mark('||',post,-7-i*10,i%3?'#ca8750':'#eab36a')
 for(let j=-3;j<=3;j++)mark('/',post+j*4,-j*4,'#bb7545')
 mark('O',post,-185,'#ffd575',20)
 mark('*',post,-193,'#edfaff')
}
for(let i=-15;i<=15;i++){
 mark('=',i*10,-161,'#bc713e',18)
 mark('=',i*10,-172,'#f6bf79',18)
 if(Math.sin(i*1.2)>.05)mark(i%2?'*':'+',i*10,-180,'#ddf6ff',12)
}
for(const {offset} of hats){
 mark('o',offset,-163,'#fff29d')
 mark('|',offset,-150,'#ffda79')
 mark('J',offset,-140,'#ffda79')
}
export function drawRack(c,view,z,active,near,lift=false){
 const px=view.x+x*z,py=view.y+rackY*z
 if(px< -180*z||px>innerWidth+180*z||py< -32*z||py>innerHeight+210*z){
  for(const {button} of hats)button.hidden=true
  return
 }
 c.save()
 c.translate(px,py);c.scale(z,z)
 c.drawImage(wood,-170,-208,340,240)
 hats.forEach(({button,icon,offset},i)=>{
  const center=px+offset*z,top=py-121*z
  button.hidden=!active||center<0||center>innerWidth||top<0||top>innerHeight
  if(!button.hidden){
   const width=Math.max(44,86*z)
   button.style.left=px+(i-1)*width+'px'
   button.style.top=top+'px'
   button.style.width=button.style.height=width+'px'
  }
  c.save()
  c.translate(offset,-121)
  if(lift&&i===1){c.restore();return}
  if(button.matches(':hover,:focus-visible'))c.scale(1.14,1.14)
  c.drawImage(icon,-42,-34,84,68)
  c.restore()
 })
 if(active&&near){
  c.font='bold 16px monospace';c.fillStyle='#ffe8ad';c.textAlign='center'
  c.shadowColor='#000';c.shadowBlur=5
  c.fillText(matchMedia('(pointer:coarse)').matches?'Tap a hat':'[E]  Hats',0,-34)
 }
 c.restore()
 return [px-180*z,py-215*z,360*z,250*z]
}
