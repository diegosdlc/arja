// Priority-flood drainage on Azgaar's packed Voronoi graph.
// Marine components are sinks; lakes are collapsed to a single hydraulic node.
// The designed navigation axis is a fixed graded path, not an overlay.
import {riverWaypoints,westernWaypoints} from "./arja-heightfield";
type Edge={to:number,fromCell:number,toCell:number};
type Q=[number,number];
class Heap{
 a:Q[]=[];
 push(q:Q){let i=this.a.length;this.a.push(q);while(i){const p=(i-1)>>1;if(this.a[p][0]<=q[0])break;this.a[i]=this.a[p];i=p;}this.a[i]=q;}
 pop(){const a=this.a,root=a[0],last=a.pop()!;if(a.length){let i=0;while(i*2+1<a.length){let c=i*2+1;if(c+1<a.length&&a[c+1][0]<a[c][0])c++;if(a[c][0]>=last[0])break;a[i]=a[c];i=c;}a[i]=last;}return root;}
}
const distanceToAxis=(x:number,y:number,waypoints:number[][])=>{
 let d=1;
 for(let i=1;i<waypoints.length;i++){
  const a=waypoints[i-1],b=waypoints[i],dx=b[0]-a[0],dy=b[1]-a[1];
  const t=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy)));
  d=Math.min(d,Math.hypot(x-a[0]-t*dx,y-a[1]-t*dy));
 }return d;
};
export function buildArjaDrainage(){
 const c=pack.cells,fs=pack.features,N=c.i.length,W=options.map.graph.width,H=options.map.graph.height;
 const node=(i:number)=>c.h[i]>=20?i:N+c.f[i];
 const total=N+fs.length, adj:Map<number,Edge>[] = Array.from({length:total},()=>new Map());
 const base=Array(total).fill(Infinity);
 for(const i of c.i){
  const n=node(i);
  if(i===n)base[n]=c.h[i];
  else if(fs[c.f[i]].type==="ocean")base[n]=19;
  else base[n]=Math.max(20,fs[c.f[i]].height||20);
  for(const j of c.c[i]){
   const m=node(j);if(m===n)continue;
   const old=adj[n].get(m);
   if(!old||c.h[i]+c.h[j]<c.h[old.fromCell]+c.h[old.toCell])adj[n].set(m,{to:m,fromCell:i,toCell:j});
  }
 }
 const xy=(i:number)=>[c.p[i][0]/W,c.p[i][1]/H];
 const nearest=(x:number,y:number,ok:(i:number)=>boolean)=>{
  let best=-1,d=Infinity;for(const i of c.i){if(!ok(i))continue;const [px,py]=xy(i),e=Math.hypot(x-px,y-py);if(e<d){best=i;d=e;}}return best;
 };
 function route(waypoints:number[][],mouthX:number,mouthY:number,blocked:Set<number>){
  const [sx,sy]=waypoints[0];
  const start=nearest(sx,sy,i=>c.h[i]>=20&&!blocked.has(i));
  const coast=nearest(mouthX,mouthY,i=>c.h[i]>=20&&!blocked.has(i)&&c.c[i].some(j=>c.h[j]<20&&fs[c.f[j]].type==="ocean"));
  const q=new Heap(),cost=Array(N).fill(Infinity),prev=Array(N).fill(-1);
  cost[start]=0;q.push([0,start]);
  while(q.a.length){const [v,i]=q.pop();if(v!==cost[i])continue;if(i===coast)break;
   for(const j of c.c[i]){if(c.h[j]<20||blocked.has(j))continue;const [x,y]=xy(j),d=distanceToAxis(x,y,waypoints);
    const v2=v+1+2500*d*d+Math.max(0,c.h[j]-42)*.1;
    if(v2<cost[j]){cost[j]=v2;prev[j]=i;q.push([v2,j]);}
   }
  }
  if(!Number.isFinite(cost[coast]))throw Error("Arja: cannot route navigation axis");
  const channel:number[]=[];for(let i=coast;i>=0;i=prev[i])channel.unshift(i);
  const seaCell=c.c[coast].find(j=>c.h[j]<20&&fs[c.f[j]].type==="ocean")!;
  return {start,channel,seaCell,sea:node(seaCell)};
 }
 const east=route(riverWaypoints,.88,.65,new Set());
 const west=route(westernWaypoints,.09,.51,new Set(east.channel));
 const axes=[east,west];
 const level=Array(total).fill(Infinity),down=Array(total).fill(-1),spill:Array<Edge|undefined>=Array(total),fixed=new Set<number>(),order:number[]=[];
 const heap=new Heap();
 for(const f of fs){if(f?.type!=="ocean")continue;const n=N+f.i;level[n]=19;fixed.add(n);heap.push([19,n]);}
 for(const {channel,seaCell,sea,start} of axes)for(let k=0;k<channel.length;k++){
  const n=channel[k],next=channel[k+1]??sea,lev=(start===west.start?28:38)-(start===west.start?7:17)*k/Math.max(1,channel.length-1);
  level[n]=lev;down[n]=next;spill[n]={to:next,fromCell:n,toCell:channel[k+1]??seaCell};fixed.add(n);heap.push([lev,n]);
 }
 // Flood outwards from ocean and the designed channel. Every inland cell and lake
 // receives an acyclic downstream edge with a non-increasing hydraulic level.
 while(heap.a.length){const [v,n]=heap.pop();if(v!==level[n])continue;order.push(n);
  for(const edge of adj[n].values()){
   const m=edge.to;if(fixed.has(m))continue;
   const next=Math.max(base[m],v+.018);
   if(next>=level[m])continue;
   level[m]=next;down[m]=n;spill[m]={to:n,fromCell:edge.toCell,toCell:edge.fromCell};heap.push([next,m]);
  }
 }
 // Accumulation in a genuine reverse topological order (channel is fixed).
 const upstream:number[][]=Array.from({length:total},()=>[]);
 for(let n=0;n<total;n++)if(down[n]>=0)upstream[down[n]].push(n);
 const flux=Array(total).fill(0);
 for(const i of c.i){if(c.h[i]<20)continue;const [x,y]=xy(i);
  const local=Math.max(1,grid.cells.prec[c.g[i]]||0);
  // Humid forest and wetland have a spring/baseflow contribution independent of the random climate.
  flux[i]=Math.max(local,x<.35&&y>.26&&y<.75?12:x>.72&&y>.27&&y<.76?9:4);
 }
 // A lake's own precipitation and groundwater keep the outlet perennial.
 for(const f of fs){if(f?.type==="lake")flux[N+f.i]=Math.max(30,f.cells*3);}
 // Calibrated provisional forest headwater: minimum navigable discharge at its starting point.
 for(const {start} of axes)flux[start]=Math.max(flux[start],140);
 const sorted=order.slice().sort((a,b)=>level[b]-level[a]);
 for(const n of sorted)if(down[n]>=0)flux[down[n]]+=flux[n];
 // Lake spill elevations and drainage grade are represented in packed land heights.
 // Height units are integer; fractional hydraulic gradients live in the drainage tree.
 for(const i of c.i)if(c.h[i]>=20&&Number.isFinite(level[i]))c.h[i]=Math.max(20,Math.min(98,Math.floor(level[i])));
 const segments:{nodes:number[],cells:number[],parentNode:number}[]=[];
 const assigned=Array(total).fill(0);
 const channelSet=new Set(axes.flatMap(axis=>axis.channel));
 function addSegment(nodes:number[],end:number){
  const path:number[]=[];
  const first=nodes[0];
  if(first>=N){const e=spill[first];if(e)path.push(e.fromCell);}
  for(const n of nodes)if(n<N)path.push(n);
  const last=nodes.at(-1)!;const e=spill[last];
  if(e&&path.at(-1)!==e.toCell)path.push(e.toCell);
  if(path.length<2)return;
  segments.push({nodes,cells:path,parentNode:end});
  for(const n of nodes)assigned[n]=segments.length;
 }
 for(const {channel,sea} of axes)addSegment(channel,sea);
 // Process streams from the receiver upstream; each lake has a separate outlet river.
 // Keep major branches plus all outlet paths, with no dangling false edge mouths.
 const need=new Set<number>();
 for(const f of fs)if(f?.type==="lake"){
  let n=N+f.i;while(n>=0&&down[n]>=0&&!need.has(n)){need.add(n);n=down[n];}
 }
 const active=(n:number)=>n>=0&&down[n]>=0&&(need.has(n)||flux[n]>=75||channelSet.has(n));
 for(const n of sorted.slice().reverse()){
  if(assigned[n]||!active(n))continue;
  const nodes=[n];let k=n;
  // Do not cross a lake node going upstream: its inflowing and outflowing segments are distinct.
  while(k<N){
   const candidates=upstream[k].filter(j=>active(j)&&!assigned[j]);
   if(!candidates.length)break;
   const best=candidates.sort((a,b)=>flux[b]-flux[a])[0];nodes.unshift(best);k=best;
   if(k>=N)break;
  }
  addSegment(nodes,down[n]);
 }
 return {segments,flux,assigned,level,down,spill,node,N,axes};
}
