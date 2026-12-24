import * as T from './vendor/three.module.js'

export function redApple(){
 const fruit=new T.Group()
 function part(geometry,options){
  const mesh=new T.Mesh(geometry,new T.MeshStandardMaterial({flatShading:true,...options}))
  fruit.add(mesh)
  return mesh
 }

 // Turn the core-to-stem profile, then add five subtle lobes to the skin.
 const profile=new T.SplineCurve([
  [0,-20],[8,-24],[15,-23],[22,-17],[28,-4],[29,7],
  [26,16],[19,22],[11,23],[5,20],[0,16]
 ].map(([x,y])=>new T.Vector2(x,y)))
 const skin=new T.LatheGeometry(profile.getPoints(9),12)
 const p=skin.attributes.position
 const colors=[]
 const cherry=new T.Color(0xb40017),scarlet=new T.Color(0xff2916)
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  const a=Math.atan2(x,z)
  const lobe=Math.cos(5*a)
  const r=1+lobe*(.014+.022*Math.abs(y/24))
  p.setXYZ(i,x*r,y+lobe*(y/24)**3*Math.min(1,Math.hypot(x,z)/12),z*r)
  const blush=.48+.32*y/24+.12*Math.sin(3*a)+.055*Math.sin(23*a+y*.07)
  colors.push(...cherry.clone().lerp(scarlet,blush).toArray())
 }
 skin.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 skin.computeVertexNormals()
 part(skin,{vertexColors:true,roughness:.45})

 const stem=new T.QuadraticBezierCurve3(new T.Vector3(0,15,0),
  new T.Vector3(-5,25,0),new T.Vector3(0,34,0))
 part(new T.TubeGeometry(stem,4,1.7,6,false),{color:0x663810})
 part(new T.TorusGeometry(2.6,.9,5,10),{color:0xffbd43,metalness:.35}).position.y=34

 // Fold the blade along a raised midrib so the leaf holds its shape in profile.
 const blade=new T.BufferGeometry(),vertices=[],faces=[],vein=[]
 for(let j=0;j<=5;j++){
  const t=j/5,bow=Math.sin(t*Math.PI)
  const center=new T.Vector3(-2+26*t,27+6*t+4*bow,1+4*t)
  vein.push(center)
  for(let k=-1;k<=1;k++){
   vertices.push(center.x,center.y-bow*(Math.abs(k)*2.4+4*k),center.z+bow*k*6)
  }
  if(j<5)for(let k=0;k<2;k++){
   const a=j*3+k
   faces.push(a,a+1,a+3,a+1,a+4,a+3)
  }
 }
 blade.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 blade.setIndex(faces)
 blade.computeVertexNormals()
 part(blade,{color:0x66ab18,side:T.DoubleSide})
 part(new T.TubeGeometry(new T.CatmullRomCurve3(vein),5,.45,4,false),{color:0xc8e55d})
 return fruit
}
