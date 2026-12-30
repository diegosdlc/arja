import { chromium } from '../apps/atlas/vendor/azgaar/node_modules/playwright/index.mjs';
import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
const url=process.env.ARJA_URL || 'http://127.0.0.1:8767/atlas/';
const origin=new URL(url).origin+'/';
const b=await chromium.launch({executablePath:process.env.CHROMIUM || undefined,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader']});
const page=await b.newPage({viewport:{width:1536,height:1024},deviceScaleFactor:1});
let errors=[];page.on('pageerror', e=>{errors.push(e.message);console.log('PAGEERROR',e.message)});
page.on('console',m=>{if(m.type()==='error'||m.type()==='warning') console.log('CONSOLE',m.type(),m.text().slice(0,250));});
await page.route('**/*',r=>{if(r.request().url().startsWith('http')&&!r.request().url().startsWith(origin))return r.abort();return r.continue();});
try{
 await page.goto(new URL('?arja-reset=1',url).href,{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.FMG_AGENT?.isReady()&&window.FMG?.options?.map?.lore?.name==='Arja',null,{timeout:90000});
 const info=await page.evaluate(()=>({wetlandCells:FMG.pack.cells.biome.filter(b=>b===12).length,labels:FMG.pack.addedLabels.map(x=>x.label.text),defaultLabels:FMG.options.app.threeD.arjaLabels}));console.log('MAP',info);assert.equal(info.labels.length,13);assert.equal(info.defaultLabels,true);
 for(const mode of ['relief','globe']){
  const result=await page.evaluate(async mode=>await FMG_AGENT.open3d({mode,arjaStyle:true,textureResolution:2048,rotation:mode==='globe'?{x:68,y:-18}:{x:0,y:50},distance:mode==='globe'?2.9:1000,scale:95}),mode);
  await page.waitForFunction(()=>document.querySelector('#canvas3d')?.dataset.arjaFloatingIslands==='8'&&Number(document.querySelector('#canvas3d')?.dataset.arjaWetlandTrees)>100,null,{timeout:90000});
  if(mode==='relief') await page.waitForFunction(()=>Number(document.querySelector('#canvas3d')?.dataset.arjaSceneLabels)===13,null,{timeout:90000});
  const data=await page.evaluate(()=>({count:document.querySelector('#canvas3d').dataset.arjaFloatingIslands,vegetation:document.querySelector('#canvas3d').dataset.arjaBiomeDecorations,wetland:document.querySelector('#canvas3d').dataset.arjaWetlandTrees,labels:document.querySelector('#canvas3d').dataset.arjaSceneLabels,style:document.querySelector('#canvas3d').dataset.arjaTerrainStyle,pic:FMG_AGENT.capture3d('jpeg',91).data}));
  await writeFile('arja-v051-'+mode+'.jpg',Buffer.from(data.pic,'base64'));
  console.log('3D',mode,data.count,data.vegetation,data.wetland,data.labels,data.style,result.finished,data.pic.length);assert.equal(data.style,'arja');assert.ok(data.pic.length>25000);
  await page.evaluate(()=>FMG_AGENT.close3d()); await page.waitForTimeout(500);
 }
 const off=await page.evaluate(()=>FMG_AGENT.open3d({mode:'relief',arjaStyle:true,labels:false,textureResolution:1024,scale:95}));assert.ok(off.finished);const final=await page.evaluate(()=>({...document.querySelector('#canvas3d').dataset}));console.log('LABELS OFF',final);assert.equal(final.arjaSceneLabels,'0');await page.evaluate(()=>FMG_AGENT.close3d());
 assert.deepEqual(errors,[]);console.log('SMOKE PASS');
}finally{await b.close()}
