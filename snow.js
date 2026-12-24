import {wind, time, onWeather} from './wind.js'
const canvas = document.querySelector('#snow')
const ctx = canvas.getContext('2d')

export const snowCat={active:false}
const powder=[]
const camera={x:0,y:0,scale:1}
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
export function snowView(x,y,scale){
  camera.x=x
  camera.y=y
  camera.scale=scale
  if(reduced.matches)draw(0)
}
function wake(dt){
  const {x,y,unit,vx,vy,spin}=snowCat
  if(!snowCat.active||!dt){powder.length=0;return}
  const speed=Math.hypot(vx,vy)
  const scale=unit/6
  if(speed>1){
    for(let i=0;i<3;i++){
      powder.push({x:x+(Math.random()-.5)*unit*9,y:y-2,
        vx:-vx*.24+(Math.random()-.5)*145*scale,vy:-vy*.12-Math.random()*85*scale,
        age:0,life:.28+Math.random()*.45})
    }
  }
  ctx.font='bold 13px monospace'
  for(let i=powder.length-1;i>=0;i--){
    const p=powder[i]
    p.age+=dt
    if(p.age>=p.life){powder.splice(i,1);continue}
    p.vy+=dt*153*scale
    p.vx+=(wind(p.x,p.y)*36-p.vx)*dt*2
    p.x+=p.vx*dt;p.y+=p.vy*dt
    ctx.globalAlpha=.94*(1-p.age/p.life)
    ctx.fillText(i%4?'.':'*',p.x,p.y)
  }
  if(spin){
    // Two helical streams widen as the snow rises, then shed loose flakes.
    const strength=Math.min(1,(time-spinBegan)*5)
    for(let i=0;i<156;i++){
      const height=(i/156+time*1.23)%1
      const theta=i%2*Math.PI+height*9-time*15
      const radius=unit*(7+height*12+Math.sin(i*44)*1.1)*strength
      const px=x+Math.cos(theta)*radius
      const py=y-height*unit*23+Math.sin(theta)*radius*.32
      ctx.globalAlpha=strength*(Math.sin(theta)>0?.94:.44)
      ctx.fillText(i%6===0?'*':i%3?'.':'+',px,py)
      if(height>.9&&Math.random()<.16)powder.push({x:px,y:py,vx:Math.sin(theta)*125,vy:-45,age:0,life:.6})
    }
  }
}
let spinBegan=0
const layers = [
  { glyph: '.', size: 11, speed: 19, opacity: .52 },
  { glyph: '+', size: 9, speed: 33, opacity: .68 },
  { glyph: '*', size: 14, speed: 51, opacity: .9 }
]
// World coordinates use the forest's projected ground plane. Height is
// independent of ground position, so a falling flake stays over its own patch.
const spanX=4096,spanY=3072,ceiling=820
const wrap=(d,span)=>d-span*Math.floor(d/span+.5)
for(const layer of layers){
  layer.flakes=Array.from({length:Math.ceil(spanX*spanY/15600)},()=>({
    x:(Math.random()-.5)*spanX,y:(Math.random()-.5)*spanY,
    height:Math.random()*ceiling,phase:Math.random()*Math.PI*2,
    speed:layer.speed*(.75+Math.random()*.5),vx:0,fall:layer.speed
  }))
}

function draw(dt){
  if(!snowCat.active||!snowCat.spin)spinBegan=time
  const {x:ox,y:oy,scale}=camera
  const w=innerWidth,h=innerHeight
  const cx=(w/2-ox)/scale,cy=(h/2-oy)/scale
  const speed=Math.hypot(snowCat.vx||0,snowCat.vy||0)
  ctx.setTransform(1,0,0,1,0,0)
  ctx.clearRect(0,0,canvas.width,canvas.height)
  const d=canvas.width/w
  ctx.setTransform(d*scale,0,0,d*scale,d*ox,d*oy)
  for(const layer of layers){
    ctx.font='bold '+layer.size+'px monospace'
    ctx.globalAlpha=layer.opacity
    for(const flake of layer.flakes){
      // Repeat the field in world space, never respawn at a viewport edge.
      const x=cx+wrap(flake.x-cx,spanX)
      const y=cy+wrap(flake.y-flake.height-cy,spanY)
      const visible=Math.abs(x-cx)<=w/(2*scale)+16&&Math.abs(y-cy)<=h/(2*scale)+16
      // Outside the camera, advance ballistically. Resume full drag before entry.
      if(dt && (visible || (Math.abs(x-cx)<w/(2*scale)+160&&Math.abs(y-cy)<h/(2*scale)+160))){
        const force=wind(flake.x,flake.y-flake.height)
        const swirl=Math.sin(time*2.2+flake.phase+flake.height*.017)
        const drag=1-Math.exp(-dt*130/flake.speed)
        flake.vx+=(force*68+swirl*12-flake.vx)*drag
        flake.fall+=(flake.speed-force*swirl*22-flake.fall)*drag
        if(snowCat.active && (snowCat.spin||speed)){
          const dx=x-snowCat.x,dy=y-snowCat.y+snowCat.unit*7
          const radius=snowCat.unit*26
          if(dx*dx+dy*dy<radius*radius){
            const r=Math.max(1,Math.sqrt(dx*dx+dy*dy))
            const influence=dt*(1-r/radius)
            if(snowCat.spin){
              flake.vx+=influence*(-dy*18-dx*4)
              flake.fall+=influence*(dx*18-440)
            }else{
              flake.vx+=dx/r*influence*speed*7
              flake.fall+=dy/r*influence*speed*7
            }
          }
        }
      }else if(!visible){
        flake.fall=flake.speed
      }
      if(dt){
        flake.x+=flake.vx*dt
        flake.height-=flake.fall*dt
        if(flake.height<0){
          flake.height=ceiling
          flake.x=(Math.random()-.5)*spanX
          flake.y=(Math.random()-.5)*spanY
        }
      }
      if(!visible)continue
      const fade=Math.min(1,flake.height/26,(ceiling-flake.height)/26)
      if(fade<1)ctx.globalAlpha=layer.opacity*Math.max(0,fade)
      ctx.fillText(layer.glyph,x,y)
      if(fade<1)ctx.globalAlpha=layer.opacity
    }
  }
  wake(dt)
}

function resize(){
  const dpr=Math.min(devicePixelRatio,1.5)
  canvas.width=innerWidth*dpr
  canvas.height=innerHeight*dpr
  ctx.fillStyle='#fff'
  draw(0)
}
addEventListener('resize',resize)
onWeather(draw)
resize()
