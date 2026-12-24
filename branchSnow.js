import {snowCat} from './snow.js'
import {time,wind} from './wind.js'

// Positions are in the forest ground plane. A clump can only be dislodged
// once until it has collected a fresh layer of snow.
const loose=[]
let nextGust=0
export function spinAt(x,y){
 if(!snowCat.active||!snowCat.spin)return 0
 return Math.max(0,1-Math.hypot(x-snowCat.x,y-snowCat.y)/270)
}
export function shed(branch,x,y,base,force,spin,dt,rate){
 if(!dt || branch.refill>time || loose.length>=240)return false
 const blast=spin>0 && Math.random()<dt*spin*rate
 if(!blast && (time<nextGust || Math.abs(force)<.73 || Math.random()>dt*.12*Math.abs(force)))return false
 branch.refill=time+9+Math.random()*12
 if(!blast)nextGust=time+.6+Math.random()*.9
 const kick=blast?Math.sign(x-snowCat.x)*(50+spin*130):force*50
 const count=blast?14:9
 for(let i=0;i<count;i++){
  loose.push({x:x+Math.random()*10-5,y:y+Math.random()*6-3,
   vx:kick+(Math.random()-.5)*61,vy:Math.random()*30-(blast?65:12),
   floor:base+Math.random()*9,age:0,life:1+Math.random()*.9,
   glyph:i===0?'#':i%3===0?'*':i%2?'+':'.'})
 }
 return true
}

export function drawLoose(c,dt,ox,oy,scale){
 if(!loose.length)return
 c.save()
 c.translate(ox,oy);c.scale(scale,scale)
 c.fillStyle='#f1faff'
 c.font='bold 14px monospace'
 for(let i=loose.length-1;i>=0;i--){
  const p=loose[i]
  p.age+=dt
  p.vx+=(wind(p.x,p.y)*72-p.vx)*dt*1.65
  p.vy+=dt*(275-p.vy*1.35)
  p.x+=p.vx*dt;p.y+=p.vy*dt
  if(p.y>=p.floor||p.age>=p.life){
   loose.splice(i,1)
   continue
  }
  c.globalAlpha=Math.min(1,(p.life-p.age)*3,(p.floor-p.y)/14)
  c.fillText(p.glyph,p.x,p.y)
 }
 c.restore()
}
export function clearLoose(){loose.length=0}
