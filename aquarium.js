// Isometric pixel tank. Local coordinates are half-size world units.
export const tankU=320,tankV=600
export const tankX=tankU+tankV
const sprite=document.createElement('canvas')
sprite.width=164;sprite.height=206
const g=sprite.getContext('2d')
g.translate(82,136)
function fill(color,...points){
 g.fillStyle=color
 g.beginPath()
 for(let i=0;i<points.length;i+=2)g.lineTo(points[i],points[i+1])
 g.closePath()
 g.fill()
}
function dot(color,x,y,w=1,h=w){
 g.fillStyle=color
 g.fillRect(Math.round(x),Math.round(y),w,h)
}
function line(color,x,y,a,b){
 const count=Math.max(Math.abs(x-a),Math.abs(y-b))
 for(let i=0;i<=count;i++)dot(color,x+(a-x)*i/count,y+(b-y)*i/count)
}
function plane(color,y){
 fill(color,-75,y+19,37,y-38,75,y-19,-37,y+38)
}
function tank(){
 // Open rim, water and the two rear panes.
 fill('#082c49cc',-75,19,-75,-71,37,-128,75,-109,75,-19,37,-38)
 fill('#09607c',-75,19,-75,-58,37,-115,37,-38)
 fill('#104767',37,-115,75,-96,75,-19,37,-38)
 for(let i=0;i<6;i++){
  const x=-74+i*17,y=-57-i*8.6
  fill('#92fcff13',x,y,x+8,y-4,x+28,y+60,x+7,y+71)
 }
 fill('#e03c22',-75,19,-37,38,-37,60,-75,41)
 fill('#86132d',-37,38,75,-19,75,3,-37,60)
 line('#ff9873',-75,20,-37,39)
 line('#d93646',-37,39,75,-18)
 plane('#998354',0)
 let seed=918
 const random=()=> (seed=seed*16807%2147483647)/2147483647
 const gravel=['#ffe2a2','#f1a86d','#eb8179','#7b6265','#779884','#504366','#d1b372']
 for(let i=0;i<320;i++){
  const u=random()*106-53,v=random()*34-17
  dot(gravel[Math.floor(random()*gravel.length)],u+v,(v-u)*.51,2,1+Math.floor(random()*2))
 }
 for(const u of [-48,-31,8,38,48]){
  const x=u-12,y=(-12-u)*.51
  for(let j=-2;j<=2;j++){
   const height=7+random()*16
   for(let i=0;i<height;i++){
    dot(j%2?'#33bc98':'#75df83',x+i*j*.22+Math.sin(i*.4+j),y-i,2,1)
   }
  }
  dot('#495675',x-5,y-2,9,4)
  dot('#a6a6ab',x-3,y-3,5,2)
 }
}
tank()
const background=document.createElement('canvas')
background.width=sprite.width;background.height=sprite.height
background.getContext('2d').drawImage(sprite,0,0)

// Coordinates relative to the tank in world units. Match the sloping rim and base.
export function hitTank(x,y){
 const a=x/2,b=y/2
 return Math.abs(a)<=75&&b>=-128+Math.abs(a-37)*.51&&b<=60-Math.abs(a+37)*.51
}
let fedAt=-Infinity
export function feedTank(now){
 if(now-fedAt>=3.8)fedAt=now
}
function smooth(p){
 p=Math.max(0,Math.min(1,p))
 return p*p*(3-2*p)
}
function cowfish(t,phase,level,size,side,elapsed){
 // Each fish meets its own falling flakes just below the waterline.
 const bite=side<0?1.55:1.91
 const weight=smooth((elapsed-.15)/(bite-.15))*(1-smooth((elapsed-bite-.46)/1.36))
 const mouthX=side*9,mouthY=-63-mouthX*.51
 if(elapsed<3){
  for(let i=0;i<3;i++){
   const age=elapsed-.14*i-(side>0?.16:0)
   const remaining=bite+.16*i-elapsed
   if(age<0)continue
   if(remaining>0){
    const dx=(i-1)*6*Math.min(1,remaining*2)
    const px=mouthX+dx
    const py=age<.46?-77-44*(1-(age/.46)**2):-63-14*remaining/(age+remaining-.46)
    dot('#af3724',px-2,py-px*.51-1,5,4)
    dot('#ff9141',px-2,py-px*.51-1,4,3)
    dot('#fff6aa',px-2,py-px*.51-1,2,1)
   }else if(remaining>-.52){
    dot('#d4ffff',mouthX+(i-1)*3,mouthY+remaining*34,2)
   }
  }
 }

 const u=34*Math.cos(phase),v=8*Math.sin(phase)
 const turn=(Math.sin(phase)-.24*Math.cos(phase))*(1-weight)+side*weight
 const profile=Math.abs(turn)/Math.hypot(turn,.29)
 const beat=Math.sin(t*6+phase)
 g.save()
 const nibble=weight?1.4*Math.sin((elapsed-bite)*39):0
 const x=(u+v)*(1-weight)+(mouthX+side*12*size)*weight
 const y=((v-u)*.51-level+3*Math.sin(phase*3))*(1-weight)+(mouthY-2*size+nibble)*weight
 g.translate(Math.round(x),Math.round(y))
 g.scale(turn<0?-size:size,size)
 const nose=-6-6*profile,tail=6+8*profile
 // The tail folds behind the boxy body as the fish turns toward the glass.
 fill('#ffef90',tail-6,1,tail+4*profile,-4+beat*2,tail+3*profile,5+beat*2)
 fill('#ffe56d',1,-4,4,-11+beat,6,-4)
 fill('#ebb323',nose,3,nose+2,-5,-4,-9,3,-7,tail,1,5,6,-4,8,nose+2,7)
 fill('#ffdc20',nose,3,nose+2,-5,-4,-9,3,-7,tail,1,1,4,nose+3,5)
 fill('#fff5a3',nose+1,4,tail,1,5,6,-4,8,nose+2,7)
 fill('#ffed62',nose+3,-4,nose-1,-12,nose+6,-7)
 fill('#fff07a',-4,-7,-4+6*(1-profile),-14,0,-6)
 for(const [x,y] of [[0,-4],[4,-2],[0,1],[6,2],[-4,2]])dot('#fffcb3',x*profile,y,2)
 fill('#fff8a1',0,1,6,beat*3+1,3,4)
 dot('#a77d20',nose+3,-6,4)
 dot('#16213b',nose+3,-6,3)
 dot('#fff',nose+3,-6)
 dot('#ffe882',nose-2,1,4,4)
 dot('#8b571b',nose-2,2,3,1)
 g.restore()
}
export function drawTank(c,view,z,now,slope,reduced){
 const t=reduced?0:now,elapsed=now-fedAt
 const x=view.x+tankX*z,y=view.y+(tankV-tankU)*slope*z
 const bounds=[x-186*z,y-284*z,372*z,448*z]
 if(bounds[0]>innerWidth||bounds[1]>innerHeight||x+186*z<0||y+164*z<0)return
 g.clearRect(-82,-136,164,206)
 g.drawImage(background,-82,-136)
 for(let i=0;i<14;i++){
  const p=(i*.37+t*.28)%1,bx=i%2?-54:53
  dot('#a3effa',bx+Math.sin(t*2+i)*2,-bx*.51-p*70,i%3?1:2)
 }
 cowfish(t,t*.57,54,1,-1,elapsed)
 cowfish(t,t*.43+2.6,23,.85,1,elapsed)
 plane('#72dcff68',-77)
 fill('#83edff18',-75,-58,-37,-39,75,-96,75,-19,-37,38,-75,19)
 for(const [a,b] of [[-75,19],[-37,38],[75,-19],[37,-38]]){
  line('#73cfec',a,b-90,a,b)
 }
 for(const [h,color] of [[-90,'#d2fbff'],[-77,'#75dbfa'],[0,'#518492']]){
  line(color,-75,h+19,-37,h+38)
  line(color,-37,h+38,75,h-19)
  if(h===-90){
   line(color,-75,h+19,37,h-38)
   line(color,37,h-38,75,h-19)
  }
 }
 c.save();c.translate(x,y);c.scale(z*2,z*2)
 c.fillStyle='#0009';c.beginPath();c.ellipse(0,26,85,29,-.39,0,7);c.fill()
 c.imageSmoothingEnabled=false
 c.drawImage(sprite,-82,-136)
 c.restore()
 return bounds
}
