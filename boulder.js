import * as T from './vendor/three.module.js'

export function boulder(){
 const rock=new T.Group()
 const stone=new T.MeshStandardMaterial({color:0x888888,roughness:.97,flatShading:true})
 const ink=new T.MeshBasicMaterial({color:0x19191c})
 const body=new T.IcosahedronGeometry(26,2)
 const p=body.attributes.position
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  const r=1+.023*Math.sin(.17*x+.08*y)*Math.cos(.18*z)
  p.setXYZ(i,x*r*1.045,Math.max(-23,y*r),z*r)
 }
 body.computeVertexNormals()
 rock.add(new T.Mesh(body,stone))

 // Set the face just above the facets, following the curve of the rock.
 for(const side of [-1,1]){
  const eye=new T.Mesh(new T.IcosahedronGeometry(1.65,1),ink)
  eye.position.set(side*10,3,24.6)
  rock.add(eye)
 }
 const smile=new T.CatmullRomCurve3([-14,-12,-7,0,7,12,14].map(x=>{
  const y=-4+3*(x/14)**2
  return new T.Vector3(x,y,Math.sqrt(26.5**2-x*x-y*y))
 }))
 rock.add(new T.Mesh(new T.TubeGeometry(smile,16,.85,5,false),ink))
 const loop=new T.Mesh(new T.TorusGeometry(3,1,5,10),
  new T.MeshStandardMaterial({color:0xf6b738,flatShading:true}))
 loop.position.y=27
 rock.add(loop)
 return rock
}
