// Arja v0.2 – provisional hand-designed normalized terrain, native Azgaar heights (sea level 20).
// This is an original deterministic geographical sketch, not a reconstruction from pixel values.
type Point = [number, number];
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = (a: number, b: number, v: number) => {const t=clamp((v-a)/(b-a));return t*t*(3-2*t);};
const mix = (a:number,b:number,t:number)=>a+(b-a)*t;
const hash = (x:number,y:number) => {const n=Math.sin(x*127.1+y*311.7+42.37)*43758.5453;return n-Math.floor(n);};
function noise(x:number,y:number){const i=Math.floor(x),j=Math.floor(y),u=smooth(0,1,x-i),v=smooth(0,1,y-j);return mix(mix(hash(i,j),hash(i+1,j),u),mix(hash(i,j+1),hash(i+1,j+1),u),v)*2-1;}
function fbm(x:number,y:number){return (noise(x,y)+.5*noise(x*2.03+12,y*2.03)+.25*noise(x*4.07,y*4.07+19)+.125*noise(x*8.15+8,y*8.15))/1.875;}
function gauss(x:number,y:number,cx:number,cy:number,rx:number,ry:number){return Math.exp(-(((x-cx)/rx)**2+((y-cy)/ry)**2)/2);}
function ellipse(x:number,y:number,cx:number,cy:number,rx:number,ry:number){return Math.hypot((x-cx)/rx,(y-cy)/ry);}
// Four visible marine lobes are two wrapped basins, divided by the equatorial land bridge.
const lakes:number[][] = [
 [.18,.27,.030,.026],[.22,.39,.022,.031],[.14,.47,.020,.023],[.21,.69,.031,.032],
 [.28,.77,.024,.021],[.31,.30,.029,.018],[.46,.24,.028,.021],[.62,.28,.027,.018],
 [.71,.35,.024,.022],[.63,.40,.018,.024],[.35,.47,.019,.027],
 [.78,.27,.025,.024],[.83,.41,.026,.032],[.87,.49,.022,.026],
 [.77,.71,.025,.035],[.82,.76,.023,.025],[.66,.77,.024,.020],[.40,.76,.022,.019],
 [.32,.58,.019,.017]
];
// A low graded alluvial corridor bypasses the Mesa on the south.
// x increases from the forest through the marsh city to the SE sea.
export const riverWaypoints:Point[]=[[.175,.47],[.23,.50],[.29,.56],[.34,.62],[.41,.655],[.51,.665],[.60,.64],[.69,.59],[.77,.55],[.83,.53],[.875,.58],[.94,.665],[.985,.69]];
function channel(x:number,y:number):{dist:number,t:number} {
 let dist=2,t=0;
 for(let i=1;i<riverWaypoints.length;i++){
  const [a,b]=[riverWaypoints[i-1],riverWaypoints[i]];
  const dx=b[0]-a[0],dy=b[1]-a[1];
  const q=clamp(((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy));
  const d=Math.hypot(x-a[0]-q*dx,y-a[1]-q*dy);
  if(d<dist){dist=d;t=(a[0]+q*dx-.175)/(.985-.175);}
 }
 return {dist,t};
}
export function arjaHeight(x:number,y:number):number{
 const detail=fbm(x*18+15,y*18+9), ridged=1-Math.abs(fbm(x*31,y*31));
 const polarGate=smooth(.045,.16,y)*(1-smooth(.84,.955,y));
 const equatorialGate=smooth(.055,.15,Math.abs(y-.5));
 const seaWidth=polarGate*equatorialGate*(.122+.036*Math.cos((y-.25)*Math.PI*4)+.022*fbm(y*16,5));
 const dEdge=Math.min(x,1-x);
 const coastNoise=.010*fbm(x*23,y*19)*smooth(.025,.08,dEdge)*polarGate*equatorialGate;
 const edge=dEdge-seaWidth+coastNoise;
 if(seaWidth>.006 && edge<0) return Math.round(clamp(19+edge*115,2,19));
 const coastal=seaWidth>.006?smooth(0,.045,edge):1;
 let h=32+9*fbm(x*8,y*8)+4*detail;
 // Polar ranges reach the map boundary; no north or south ocean.
 const northLine=.063+.018*Math.sin(x*16)+.014*Math.cos(x*31);
 const north=Math.max(gauss(x,y,.5,northLine,.52,.095),1-smooth(.012,.10,y));
 const lower=gauss(x,y,.49,.23+.023*Math.sin(x*19),.25,.04);
 h+=north*(48+17*ridged+11*detail)+lower*(23+12*ridged+9*detail);
 h-=7*gauss(x,y,.51,.19,.23,.041);
 h+=10*gauss(x,y,.20,.50,.14,.23);
 const east=smooth(.68,.81,x)*smooth(.16,.33,y)*(1-smooth(.72,.86,y));
 h=mix(h,27+3*detail+2*fbm(x*8+9,y*8),east*.90);
 const southLine=.935+.022*Math.sin(x*21)+.014*Math.cos(x*37);
 const south=Math.max(gauss(x,y,.51,southLine,.52,.095),smooth(.90,.988,y));
 h+=south*(43+19*ridged+15*detail);
 const d=ellipse(x+.005*detail,y+.006*detail,.50,.46,.153,.142);
 const bench=1-smooth(.78,1.21,d), summit=1-smooth(.70,.89,d);
 h=mix(h,45+4*detail,bench*.7); h=mix(h,67+1.6*detail,summit);
 // The equatorial bridge forms a low divide away from the seam, not an ocean.
 if(Math.abs(y-.5)<.055 && dEdge<.13) h=Math.max(h,32+5*detail);
 for(const [cx,cy,rx,ry] of lakes){
  const q=ellipse(x,y,cx,cy,rx,ry)+.15*fbm(x*60,y*60);
  if(q<1.38){const basin=1-smooth(.70,1.38,q);h=mix(h,10+5*clamp(q),basin);}
 }
 const ch=channel(x,y);
 if(x>.16 && x<.99 && ch.dist<.067){
   const floor=38-18*ch.t;
   const valley=1-smooth(.012,.067,ch.dist);
   // Lower the channel; keep a positive dry-land height right up to the marine mouth.
   if(h>=20||ch.dist<.017) h=mix(Math.max(h,floor+5),floor+120*ch.dist,valley);
 }
 return Math.round(clamp(mix(20,h,coastal),2,98));
}
export function arjaBiome(x:number,y:number,h:number,original:number):number {
 if(h<20)return 0;
 if(h>=80)return original;
 const fuzz=.085*fbm(x*9,y*9)+.025*Math.sin(y*17);
 if(x<.34+fuzz+.024*Math.cos(y*16) && y>.21 && y<.85 && h<57)return 7; // tropical forest
 if(x>.72+fuzz+.025*Math.cos(y*13) && y>.17 && y<.85 && h<37)return 12; // wetland
 if(y<.32 && x>.23&&x<.76&&h<49)return h<35?4:5; // valleys
 if(ellipse(x,y,.50,.47,.157,.143)<.83)return 4; // open plateau
 if(y>.68&&x>.24&&x<.76&&h<60)return 4;
 return original;
}
export const arjaLabels = [
 {x:.49,y:.185,text:"Kundora",size:185,note:"Cordillera y valles del norte."},
 {x:.195,y:.43,text:"Tolias Sol",size:185,note:"Gran bosque tropical. Ciudades móviles sobre tarascas; no se fijan ubicaciones permanentes."},
 {x:.50,y:.46,text:"Mesa del Pacto",size:185,note:"Meseta central donde los cuatro Dioses Jugadores escribieron las reglas del mundo."},
 {x:.80,y:.37,text:"Xhaniry",size:185,note:"Humedales orientales."},
 {x:.83,y:.51,text:"Ylkynnys",size:135,note:"Ciudad del Crepúsculo; ubicación provisional."},
 {x:.50,y:.735,text:"Kafu",size:140,note:"Isla flotante de los Venerables Dragones. Proyección horizontal, no elevación terrestre."},
 {x:.50,y:.87,text:"Yg Gwol Tsung",size:175,note:"Cordillera sin cumbre al sur; los picos flotantes requieren representación adicional."},
 {x:.49,y:.695,text:"Río navegable",size:125,note:"Eje fluvial de Tolias Sol a Ylkynnys y al mar meridional. Nombre y navegabilidad física por definir."},
 {x:.045,y:.31,text:"Mar norte",size:110,note:"Misma cuenca que el mar norte del extremo este; continuidad por el antimeridiano."},
 {x:.955,y:.31,text:"Mar norte",size:110,note:"Continuidad con el extremo oeste."},
 {x:.045,y:.72,text:"Mar sur",size:110,note:"Misma cuenca que el mar sur del extremo este; separada por el corredor ecuatorial."},
 {x:.955,y:.72,text:"Mar sur",size:110,note:"Continuidad con el extremo oeste."},
 {x:.50,y:.955,text:"Cordillera sin Cumbre",size:135,note:"Polo sur terrestre."}
] as const;
