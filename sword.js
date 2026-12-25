import {altarX,altarY,slope} from './forest.js?v=13'
import {wornHat} from './cat.js?v=7'

export {altarY}
let taken=false
const message=document.createElement('div')
message.id='sword-message'
message.setAttribute('role','status')
message.hidden=true
document.body.append(message)
let hide
export function nearSword(x,y){
 return !taken&&Math.hypot(x-altarX,(y-altarY)/slope)<143
}
export function hitSword(x,y,pad){
 const dx=Math.abs(x-altarX),dy=altarY-y
 return !taken&&((dx<Math.max(26,pad)&&dy>0&&dy<193+pad)||
  (dx<48&&dy>104&&dy<148)||Math.hypot(dx,dy/slope)<80)
}
export function approachSword(x,y){
 // Enter through the mouth of the trail before aiming at the pedestal.
 const u=(x-y/slope)/2
 const entrance=530
 const stop=u<entrance-1?[entrance+100,(100-entrance)*slope]:[altarX,altarY]
 stop.sword=true
 return stop
}
export function interact(){
 if(taken)return
 taken=wornHat()===2
 message.textContent=taken?'You found the Master Sword!':'You are not yet worthy, hero!'
 message.hidden=false
 clearTimeout(hide)
 hide=setTimeout(()=>message.hidden=true,2600)
}
export const hasSword=()=>taken

// Both pieces share a seven-unit character grid with a dark keyline.
const stone=[
 '        .-===-.        ',
 '     .-==+***+==-.     ',
 '  .-==+::.....::+==-.  ',
 '/==+::..._____...::+==\\',
 '|\\==+::..-----..::+==/|',
 '/#\\===+:::.*.:::+===/#\\',
 '\\%##\\===+:::::+===/##%/',
 ' \\%%##\\===+*+===/##%%/ ',
 '   \\%%##\\=====/##%%/   ',
 '     \\%%##\\=/##%%/     ',
 '       \\%%#V#%%/       ',
 '         \\###/         ',
 '           V           '
]
const sword=[
 '      ^      ',
 '     /#\\     ',
 '     ===     ',
 '     |X|     ',
 '     |X|     ',
 '     |X|     ',
 '     |X|     ',
 '<    ===    >',
 ' \\\\_/#@#\\_// ',
 '  ==\\#V#/==  ',
 '     <+>     ',
 '     |:|     ',
 '    /|*|\\    ',
 '     |:|     ',
 '     |:|     ',
 '     |:|     ',
 '     |:|     ',
 '     |:|     ',
 '     |:|     ',
 '     |:|     '
]
function glyphs(c,rows,top,blade){
 for(const outline of [true,false])rows.forEach((row,i)=>{
  for(let j=0;j<row.length;j++){
   const ch=row[j],x=(j-(row.length-1)/2)*7,y=top+i*9
   if(ch===' ')continue
   if(outline){
    c.strokeStyle=blade?'#071533':'#102d35'
    c.strokeText(ch,x,y)
    continue
   }
   if(blade){
    c.fillStyle=i>=11?(x===0?'#71e1ff':'#f3ffff'):
     ch==='@'||ch==='V'?'#ffdb55':ch==='X'?'#57deba':i===9?'#778aff':'#59adff'
   }else{
    c.fillStyle=ch==='*'?'#affff3':i>=5?(x<0?'#659793':'#457374'):
     '.:'.includes(ch)?'#64ab9c':'#a1e5ca'
   }
   c.fillText(ch,x,y)
  }
 })
}
export function drawAltar(c,view,z,t){
 const x=view.x+altarX*z,y=view.y+altarY*z
 c.save()
 c.translate(x,y);c.scale(z,z)
 const glow=c.createRadialGradient(0,-69,0,0,-69,135)
 glow.addColorStop(0,taken?'#49b29924':'#54ffee63')
 glow.addColorStop(1,'#3fffc900')
 c.fillStyle=glow;c.fillRect(-135,-204,270,270)
 c.textAlign='center';c.textBaseline='middle';c.font='bold 13px monospace'
 c.lineJoin='round';c.lineWidth=4
 glyphs(c,stone,-55,false)
 if(!taken){
  glyphs(c,sword,-193,true)
  c.shadowColor='#91fffa';c.shadowBlur=6;c.fillStyle='#e2fffa'
  for(let i=0;i<10;i++){
   const phase=(t*.00029+i*.37)%1
   c.globalAlpha=Math.sin(phase*Math.PI)
   c.fillText(i%3?'.':'+',Math.sin(i*4.2)*54,-12-phase*153)
  }
 }
 c.restore()
 return [x-140*z-10,y-210*z-10,280*z+20,284*z+20]
}
