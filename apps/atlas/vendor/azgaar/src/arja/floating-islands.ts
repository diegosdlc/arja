// Arja Azgaar 1.159.0 renderer extension, only for tagged island markers.
// This adds independent geometry; none of the underlying geographic data is edited.
import * as THREE from "three";
import type {Marker} from "@/model/story/markers-generator";

const groupName="arja-floating-islands";
import { isFloatingIsland } from "./floating-marker";
export function clearFloatingIslands(scene:THREE.Scene){
 const old=scene.getObjectByName(groupName);
 if(!old)return;
 old.traverse(obj=>{
  if(obj instanceof THREE.Mesh){obj.geometry.dispose();const ms=Array.isArray(obj.material)?obj.material:[obj.material];for(const m of ms)m.dispose();}
 });
 old.removeFromParent();
}
function createIsland(jungle:boolean,index:number){
 const group=new THREE.Group(),pos:number[]=[],col:number[]=[];
 let rndState=923+index*61;
 const rnd=()=>{rndState=(rndState*1664525+1013904223)>>>0;return rndState/4294967296;};
 const rock=["#a29982","#8a7a65","#746b5d","#b0aa96","#65594e"];
 const top=jungle?["#2b7449","#447e43","#629451","#508947"]:["#86936b","#8d9476","#a49d83"];
 const n=11;
 const ring=(r:number,y:number,offset:number)=>Array.from({length:n},(_,i)=>{
  const a=i/n*Math.PI*2+offset, k=r*(.85+rnd()*.23);
  return new THREE.Vector3(Math.cos(a)*k,y+(rnd()-.5)*.11,Math.sin(a)*k*.78);
 });
 const A=ring(1,0,0),B=ring(.69,-.27,.1),C=ring(.29,-.65,.23),tip=new THREE.Vector3(.08,-.85,-.06);
 const tri=(a:THREE.Vector3,b:THREE.Vector3,c:THREE.Vector3,color:string)=>{
  for(const p of [a,b,c]){pos.push(p.x,p.y,p.z);const v=new THREE.Color(color);col.push(v.r,v.g,v.b);}
 };
 for(let i=0;i<n;i++){
  const j=(i+1)%n;const r=()=>rock[Math.floor(rnd()*rock.length)];
  tri(A[i],A[j],B[i],r());tri(B[i],A[j],B[j],r());
  tri(B[i],B[j],C[i],r());tri(C[i],B[j],C[j],r());
  tri(C[i],C[j],tip,r());
  tri(A[j],A[i],new THREE.Vector3(0,.035,0),top[i%top.length]);
 }
 const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));g.setAttribute("color",new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();
 const rockMesh=new THREE.Mesh(g,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}));rockMesh.castShadow=false;rockMesh.receiveShadow=false;group.add(rockMesh);
 const add=(geo:THREE.BufferGeometry,color:string,x:number,y:number,z:number)=>{
  const mesh=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({color,flatShading:true}));mesh.position.set(x,y,z);mesh.castShadow=false;group.add(mesh);return mesh;
 };
 if(jungle){
  for(let i=0;i<34;i++){
   const a=rnd()*Math.PI*2, r=Math.sqrt(rnd())*.79,x=Math.cos(a)*r,z=Math.sin(a)*r*.76;
   const sz=.095+rnd()*.065;
   add(new THREE.CylinderGeometry(.025,.038,.16,5),"#66513b",x,.075,z);
   const tree=add(new THREE.IcosahedronGeometry(sz,0),["#164d38","#2b7043","#4c934e","#5fa05a"][i%4],x,.17+sz*.4,z);
   tree.scale.set(1,1.3,1);
  }
  // Narrow waterfall: it stops in the air; purely an artistic indicator.
  const path=new THREE.CatmullRomCurve3([new THREE.Vector3(.3,.02,.66),new THREE.Vector3(.42,-.22,.67),new THREE.Vector3(.36,-.58,.63),new THREE.Vector3(.34,-1.03,.61)]);
  add(new THREE.TubeGeometry(path,15,.025,5,false),"#8cdae1",0,0,0);
 }else{
  for(const [x,z,r,h] of [[-.27,-.11,.48,.69],[.35,.04,.32,.49]]){
   add(new THREE.ConeGeometry(r,h,6),"#8d8a80",x,h/2,z);
   add(new THREE.ConeGeometry(r*.39,h*.39,6),"#f3efe2",x,h*.805,z);
  }
 }
 return group;
}
export function addFloatingIslands(scene:THREE.Scene, globe:boolean, markers:Marker[], w:number,h:number,groundHeight:(m:Marker)=>number){
 clearFloatingIslands(scene);
 const root=new THREE.Group();root.name=groupName;scene.add(root);
 for(const [index,m] of markers.filter(isFloatingIsland).entries()){
  const jungle=m.name==="Kafu", island=createIsland(jungle,index);
  island.name=m.name; island.userData.markerId=m.i;
  const r=globe?(m.size??60)*.00085:(m.size??60)*.37;
  island.scale.setScalar(r);
  if(globe){
   const phi=m.x/w*Math.PI*2,theta=m.y/h*Math.PI;
   const normal=new THREE.Vector3(-Math.cos(phi)*Math.sin(theta),Math.cos(theta),Math.sin(phi)*Math.sin(theta)).normalize();
   island.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),normal);
   island.position.copy(normal.multiplyScalar(1+.045+r*.93)); // clearance above atmosphere/surface, deliberately exaggerated
  }else{
   const clearance=jungle?43:27+(index%3)*12;
   island.position.set(m.x-w/2,(Number.isFinite(groundHeight(m))?groundHeight(m):0)+clearance+r*.93,m.y-h/2);
  }
  root.add(island);
 }
}

// Labels use the actual rendered island, not the heightfield below it.
// A unique name links an existing cartographic annotation to its island marker.
export function floatingIslandLabelAnchor(scene: THREE.Scene, text: string, labelHeight: number) {
  const name = text.trim().normalize("NFC").toLowerCase();
  if (!name) return undefined;
  const islands = scene.getObjectByName(groupName)?.children.filter(
    island => island.name.trim().normalize("NFC").toLowerCase() === name
  );
  if (!islands || islands.length !== 1) return undefined;
  const island = islands[0];
  const anchor = island.getWorldPosition(new THREE.Vector3());
  const bounds = new THREE.Box3().setFromObject(island);
  if (bounds.isEmpty()) return undefined;
  // Place the bottom edge of the billboard just above the highest canopy/peak.
  anchor.y = bounds.max.y + labelHeight / 2 + 5;
  return anchor;
}
