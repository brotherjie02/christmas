import {playTreasure,finishTreasure} from './ambience.js?v=5'
import {drawPrize,hatPreview} from './cat.js?v=7'
import {rackX,rackY} from './rack.js?v=9'

const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const panel=document.createElement('div')
panel.id='found'
panel.setAttribute('role','status')
panel.innerHTML='<span>You found the <strong>LINK HAT</strong>!</span>'
panel.prepend(hatPreview(2))
panel.hidden=true
document.body.append(panel)
const clamp=n=>Math.min(1,Math.max(0,n))
const smooth=n=>{const t=clamp(n);return t*t*(3-2*t)}
const mix=(a,b,t)=>a+(b-a)*t
let clock,time=0
export function begin(){
 clock=playTreasure()
 time=0
 document.body.classList.add('discovery')
}
export function advance(){
 time=clock()
 if(time>=13.53){
  panel.hidden=true
  document.body.classList.remove('discovery')
  finishTreasure()
  return false
 }
 panel.hidden=time<9.8||time>12.26
 return true
}

// Close on the hook, swing past the cat, then cut to a frontal hero shot.
export function shot(x,y,w,h){
 const t=time,still=reduced.matches
 const enter=still?1:smooth(t/1.85)
 const exit=still?0:smooth((t-12.55)/.98)
 const amount=enter*(1-exit)
 const arc=still?1:smooth((t-2)/6.9)
 const reveal=t>=9.53
 const framing=Math.min(h/800,w/500)
 const turn=still||reveal?0:Math.sin(Math.PI*arc)
 const zoom=framing*(reveal?2.88:mix(3.8,2.04,smooth((t-1.75)/5)))
 const center=reveal?1:smooth((t-1.58)/4)
 const px=w*(.5+.18*turn)
 const py=h*(reveal?.835:mix(.57,.76,center))
 const cx=mix(rackX,x,center),cy=mix(rackY-121,y,center)
 const lift=still?Number(reveal):smooth((t-8.84)/.95)
 const land=still?0:smooth((t-12.25)/.42)
 return {amount,zoom,left:px-cx*zoom,top:py-cy*zoom,
  yaw:reveal?Math.PI/2:Math.PI*(1+arc*.5),lift,land,still,
  rackAlpha:1-.96*amount*lift,holding:land<1}
}
export function light(c,shot,view,z,cx,cy,unit,w,h){
 const {amount,lift,land,still}=shot
 const t=still?5:time
 const rx=view.x+rackX*z,ry=view.y+(rackY-121)*z
 const power=smooth((t-1.85)/2.4)*(1-land)
 c.save()
 c.fillStyle='rgba(1,4,14,'+.54*amount+')'
 c.fillRect(0,0,w,h)
 c.translate(mix(rx,cx,lift),mix(ry,cy-unit*21,lift))
 c.globalCompositeOperation='lighter'
 const r=Math.min(w*.59,h*.43)
 const halo=c.createRadialGradient(0,0,0,0,0,r)
 halo.addColorStop(0,'#fff8ab');halo.addColorStop(.3,'#e1c23683');halo.addColorStop(1,'#654f0600')
 c.globalAlpha=power*.77
 c.fillStyle=halo
 c.fillRect(-r,-r,2*r,2*r)
 const beam=c.createLinearGradient(0,0,0,-h*.53)
 beam.addColorStop(0,'#fffba3');beam.addColorStop(1,'#cfeb5400')
 c.fillStyle=beam
 for(let i=0;i<59;i++){
  const dx=Math.sin(i*431)*r*.48
  c.globalAlpha=power*(.24+.18*Math.cos(t*4+i*61))*(1-.75*lift)
  c.fillRect(dx,0,2+i%7,-h*(.37+.17*Math.sin(i*25+t*3)))
 }
 c.font='bold '+Math.max(12,r*.066)+'px monospace'
 c.fillStyle='#ffed80'
 for(let i=0;i<38;i++){
  const k=(i*.618+t*.4)%1
  c.globalAlpha=power*Math.sin(k*Math.PI)
  c.fillText(i%3?'+':'*',Math.cos(i*27+t)*r*.7,r*(.28-k))
 }
 c.restore()
}
export function item(c,shot,view,z,cx,cy,unit,w,h){
 const {lift,land,still}=shot
 if(!lift||land===1)return
 const t=still?0:time-9.8
 const top=h*.28+Math.sin(t*4)*6
 const px=mix(view.x+rackX*z,cx,lift)
 const py=mix(mix(view.y+(rackY-121)*z,top,lift),cy-unit*11,land)
 c.save()
 c.translate(px,py)
 const size=mix(z*5.5,Math.min(w/28,h/44),lift)
 drawPrize(c,mix(size,unit,land),still?-.4:mix(-.48,Math.PI*2-.4,smooth(t/2.4)))
 c.restore()
}
