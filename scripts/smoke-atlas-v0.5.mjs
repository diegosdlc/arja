import { chromium } from '../apps/atlas/vendor/azgaar/node_modules/playwright/index.mjs';
import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
const url=process.env.ARJA_URL || 'http://127.0.0.1:8766/atlas/';
const origin=new URL(url).origin+'/';
const b=await chromium.launch({executablePath:process.env.CHROMIUM || undefined,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader']});
const page=await b.newPage({viewport:{width:1536,height:1024},deviceScaleFactor:1});
let errors=[];page.on('pageerror', e=>{errors.push(e.message);console.log('PAGEERROR',e.message)});
page.on('console',m=>{if(m.type()==='error'||m.type()==='warning') console.log('CONSOLE',m.type(),m.text().slice(0,250));});
await page.route('**/*',r=>{if(r.request().url().startsWith('http')&&!r.request().url().startsWith(origin))return r.abort();return r.continue();});
try{
 await page.goto(new URL('?arja-reset=1',url).href,{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.FMG_AGENT?.isReady()&&window.FMG?.options?.map?.lore?.name==='Arja',null,{timeout:90000});
 const info=await page.evaluate(()=>({name:FMG.options.map.lore.name,count:FMG.pack.markers.filter(m=>m.type==='islas-flotantes').length,rendered:FMG.pack.markers.filter(m=>m.type==='islas-flotantes'&&document.getElementById('marker'+m.i)).length,icon:FMG.options.map.customIcons[0].content.slice(0,200),seed:FMG.options.map.seed,biomes:[...new Set(FMG.pack.cells.biome)]}));console.log('MAP',info);assert.equal(info.count,8);assert.ok(info.rendered>0);assert.ok(info.icon.includes('545f59'));
 const img=await page.evaluate(async()=>{const url=await FMG.Services.ExportMap.getMapURL('png',{fullMap:true,noVignette:true,noViewbox:true});const img=new Image();img.src=url;await img.decode();const c=document.createElement('canvas');c.width=FMG.options.map.graph.width;c.height=FMG.options.map.graph.height;c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(url);return c.toDataURL('image/png').split(',')[1]});
 await writeFile('arja-v05-preview.png',Buffer.from(img,'base64'));
 for(const mode of ['globe','relief']){
  const result=await page.evaluate(async mode=>await FMG_AGENT.open3d({mode,arjaStyle:true,labels:false,textureResolution:2048,rotation:mode==='globe'?{x:68,y:-18}:{x:0,y:50},distance:mode==='globe'?2.9:1000,scale:95}),mode);
  await page.waitForFunction(()=>document.querySelector('#canvas3d')?.dataset.arjaFloatingIslands==='8'&&Number(document.querySelector('#canvas3d')?.dataset.arjaBiomeDecorations)>0,null,{timeout:90000});
  const data=await page.evaluate(()=>({count:document.querySelector('#canvas3d').dataset.arjaFloatingIslands,vegetation:document.querySelector('#canvas3d').dataset.arjaBiomeDecorations,style:document.querySelector('#canvas3d').dataset.arjaTerrainStyle,pic:FMG_AGENT.capture3d('jpeg',91).data}));
  await writeFile('arja-v05-'+mode+'.jpg',Buffer.from(data.pic,'base64'));
  console.log('3D',mode,data.count,data.vegetation,data.style,result.finished,data.pic.length);assert.equal(data.style,'arja');assert.ok(data.pic.length>25000);
  await page.evaluate(()=>FMG_AGENT.close3d()); await page.waitForTimeout(500);
 }
 const native=await page.evaluate(()=>FMG_AGENT.open3d({mode:'relief',arjaStyle:false,satellite:false,textureResolution:1024}));
 assert.ok(native.finished);const final=await page.evaluate(()=>({...document.querySelector('#canvas3d').dataset}));console.log('NATIVE',final);assert.equal(final.arjaBiomeDecorations,'0');assert.equal(final.arjaTerrainStyle,'map');await page.evaluate(()=>FMG_AGENT.close3d());
 assert.deepEqual(errors,[]);console.log('SMOKE PASS');
}finally{await b.close()}
