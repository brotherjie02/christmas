import * as T from './vendor/three.module.js'

// A miniature illustration for the recessed dial, drawn once at startup.
function dial(){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=256
 const c=canvas.getContext('2d')
 const ink='#031624', ocean='#07759e', foam='#33c7db', lava='#ff762d'
 function fill(color,path){
  c.fillStyle=color
  c.fill(new Path2D(path))
 }
 c.fillStyle=ocean
 c.fillRect(0,0,256,256)
 fill('#034569','M0 0H256V75L166 108 100 84 0 105Z')
 fill(foam,'M0 47Q61 93 97 37Q144 3 188 54Q157 38 141 53Q203 50 164 86Q137 112 105 78Q126 95 145 74Q129 85 107 61Q60 113 0 67Z')
 fill(ink,'M0 91L36 72 92 98H0ZM97 123L128 102 160 92 222 44 256 53V101L183 133Z')
 fill(lava,'M127 104L177 94 188 138 163 138 161 109Z')
 fill('#ffcf55','M164 104L175 98 178 129Z')
 for(let i=0;i<55;i++){
  c.fillStyle=i%4?foam:ink
  c.fillRect(i*67%253,103+i*19%76,6+i%19,2)
 }
 for(let i=0;i<21;i++){
  c.fillStyle=lava
  c.fillRect(i<9?108+i*17%42:191+i*23%60,i<9?122+i*5:60+i*13%67,11,3)
 }
 const shore='M0 179L75 167 139 185 181 148 256 98V256H0Z'
 fill(ink,shore)
 c.strokeStyle='#c8f4ff';c.lineWidth=3;c.stroke(new Path2D(shore))
 fill(lava,'M20 218L94 221 165 205 241 153 192 218 122 241Z')
 fill('#ffbb4a','M96 223L173 208 212 184 179 219 128 235Z')
 for(const [x,y] of [[43,171],[62,168]]){
  c.fillStyle=ink;c.beginPath();c.arc(x,y-39,5,0,7);c.fill()
  c.strokeStyle=ink;c.lineWidth=5
  c.stroke(new Path2D('M'+x+' '+y+'l3 -17 -2 -16m2 16 5 17m-6 -27 16 -10'))
  c.fillStyle='#154061';c.fillRect(x-3,y-34,11,17)
 }
 c.fillStyle=lava;c.beginPath();c.arc(112,194,11,0,7);c.fill()
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 return new T.MeshBasicMaterial({map})
}

export function keepsakes(){
 const pair=new T.Group(), watch=new T.Group(), consoleBody=new T.Group()
 pair.add(watch,consoleBody)
 const metal=color=>new T.MeshStandardMaterial({color,roughness:.45,metalness:.22,flatShading:true})
 const black=metal(0x20232b), graphite=metal(0x545961), leather=metal(0x181619)
 const block=new T.BoxGeometry()
 function add(parent,geometry,material,x,y,z){
  const mesh=new T.Mesh(geometry,material)
  mesh.position.set(x,y,z)
  parent.add(mesh)
  return mesh
 }
 function box(parent,m,x,y,z,w,h,d){
  add(parent,block,m,x,y,z).scale.set(w,h,d)
 }
 function disc(parent,m,x,y,z,r,d){
  const mesh=add(parent,new T.CylinderGeometry(r,r,d,24),m,x,y,z)
  mesh.rotation.x=Math.PI/2
 }
 for(const side of [-1,1]){
  box(watch,leather,0,side*29,0,20,22,5)
  for(const x of [-11,11])box(watch,black,x,side*21,0,2.5,10,6)
 }
 disc(watch,graphite,0,0,0,23,7)
 disc(watch,black,0,0,3,22.5,4)
 add(watch,new T.CircleGeometry(20,32),dial(),0,0,5.1)
 box(watch,black,-23,0,0,4,7,5)
 watch.rotation.set(-.29,.19,-.09)
 box(consoleBody,black,0,0,0,55,32,6)
 const glass=new T.MeshStandardMaterial({color:0x080e19,roughness:.15})
 box(consoleBody,glass,0,0,3,51,28,.65)
 const shape=new T.Shape()
 shape.moveTo(28,-15.5);shape.lineTo(31,-15.5)
 shape.quadraticCurveTo(39,-15.5,39,-6);shape.lineTo(39,6)
 shape.quadraticCurveTo(39,15.5,31,15.5);shape.lineTo(28,15.5)
 const grip=new T.ExtrudeGeometry(shape,{depth:5,curveSegments:4,bevelThickness:.55,bevelSize:.5,bevelSegments:1})
 for(const side of [-1,1]){
  add(consoleBody,grip,graphite,0,0,-2.5).scale.x=side
  const x=side*33,y=side===1?-1:7
  disc(consoleBody,new T.MeshBasicMaterial({color:side===1?0xff6235:0x5ddfff}),x,y,3.4,3.15,.8)
  disc(consoleBody,black,x,y,4.3,2.55,1.6)
  for(const [dx,dy] of [[0,2.6],[0,-2.6],[-2.6,0],[2.6,0]])
   disc(consoleBody,black,x+dx,6-y+dy,3.5,1.24,1)
  box(consoleBody,black,side*30,12,3.4,2.6,.9,1)
  if(side===1)box(consoleBody,black,30,12,3.4,.9,2.6,1)
  disc(consoleBody,black,side*31,-10,3.3,1.2,1)
 }
 consoleBody.rotation.set(-.27,-.08,.1)
 return pair
}
