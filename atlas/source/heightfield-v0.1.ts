// Arja v0.1 – provisional hand-designed normalized terrain, native Azgaar heights (sea level 20).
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
const lakes:number[][] = [
 [.13,.20,.030,.037],[.20,.34,.028,.040],[.12,.53,.024,.041],[.24,.60,.030,.043],
 [.31,.45,.023,.032],[.32,.68,.028,.022],[.19,.76,.027,.035],[.15,.85,.025,.018],
 [.35,.26,.033,.019],[.47,.24,.029,.018],[.62,.24,.029,.019],[.70,.20,.021,.029],
 [.67,.43,.018,.032],[.68,.56,.022,.035],[.61,.64,.029,.029],[.39,.65,.025,.022],
 [.79,.23,.034,.027],[.88,.27,.030,.042],[.83,.40,.044,.027],[.92,.47,.018,.055],
 [.76,.50,.021,.038],[.88,.57,.031,.034],[.80,.69,.038,.033],[.90,.75,.023,.043],
 [.74,.80,.022,.038],[.32,.86,.021,.018],[.69,.88,.030,.020]
];
export function arjaHeight(x:number,y:number):number{
 const wx=x+.016*fbm(x*9,y*9), wy=y+.021*fbm(x*10+4,y*10);
 const edge = 1 - (Math.abs((wx-.5)/.474)**3.6+Math.abs((wy-.5)/.463)**3.6)**(1/3.6) + .038*fbm(x*22,y*22);
 const coastal = smooth(-.045,.055,edge);
 if(edge<0) return Math.round(clamp(19+edge*165,2,19));
 const detail=fbm(x*18+15,y*18+9), ridged=1-Math.abs(fbm(x*31,y*31));
 let h=30+9*fbm(x*8,y*8)+5*detail;
 // Kundora: multiple rugged northern chains enclosing productive valleys.
 const northLine=.125+.024*Math.sin(x*16)+.014*Math.cos(x*31);
 const north=gauss(x,y,.49,northLine,.29,.055)*smooth(.12,.22,x)*(1-smooth(.79,.89,x));
 const lower=gauss(x,y,.49,.294+.023*Math.sin(x*19),.25,.04)*smooth(.22,.32,x)*(1-smooth(.65,.75,x));
 h+=north*(48+18*ridged+13*detail)+lower*(25+15*ridged+11*detail);
 h-=7*gauss(x,y,.51,.223,.23,.044);
 // Great forest to the west: undulating but generally low.
 h+=9*gauss(x,y,.19,.50,.15,.25)+5*detail;
 // Eastern wetland: low and nearly level, cut by clustered lakes.
 const east=smooth(.68,.81,x)*smooth(.12,.28,y)*(1-smooth(.80,.94,y));
 h=mix(h,23.5+3.0*detail+2*fbm(x*8+9,y*8),east*.94);
 // Southern terrestrial range. The floating peaks are not terrestrial elevations.
 const southLine=.83+.03*Math.sin(x*21)+.018*Math.cos(x*37);
 const south=gauss(x,y,.51,southLine,.23,.084)*smooth(.21,.32,x)*(1-smooth(.70,.82,x));
 h+=south*(31+20*ridged+19*detail);
 // Mesa del Pacto: broad, flat summit enclosed by a pronounced escarpment.
 const d=ellipse(x+.005*detail,y+.006*detail,.50,.47,.157,.143);
 const bench=1-smooth(.78,1.21,d);
 const summit=1-smooth(.70,.89,d);
 h=mix(h,43+4*detail,bench*.7); h=mix(h,67+1.6*detail,summit);
 // Freshwater lakes: irregular basins concentrated in the western and eastern lowlands.
 for(const [cx,cy,rx,ry] of lakes){
  const q=ellipse(x,y,cx,cy,rx,ry)+.15*fbm(x*60,y*60);
  if(q<1.38){const basin=1-smooth(.70,1.38,q);h=mix(h,10+5*clamp(q),basin);}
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
 {x:.49,y:.225,text:"Kundora",size:185,note:"Cordillera y valles del norte."},
 {x:.195,y:.47,text:"Tolias Sol",size:185,note:"Gran bosque tropical. Ciudades móviles sobre tarascas; no se fijan ubicaciones permanentes."},
 {x:.50,y:.47,text:"Mesa del Pacto",size:185,note:"Meseta central donde los cuatro Dioses Jugadores escribieron las reglas del mundo."},
 {x:.83,y:.37,text:"Xhaniry",size:185,note:"Humedales orientales."},
 {x:.83,y:.53,text:"Ylkynnys",size:135,note:"Ciudad del Crepúsculo; ubicación provisional."},
 {x:.50,y:.735,text:"Kafu",size:140,note:"Isla flotante de los Venerables Dragones. Proyección horizontal, no elevación terrestre."},
 {x:.50,y:.88,text:"Yg Gwol Tsung",size:175,note:"Cordillera sin cumbre al sur; los picos flotantes requieren representación adicional."}
] as const;
