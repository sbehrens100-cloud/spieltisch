'use strict';
// Browser-Regressionscheck für die lokale Auslieferung. Kein Live-Deployment.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {spawn}=require('node:child_process');
const base='http://127.0.0.1:8765/';
const server=spawn('python3',['-m','http.server','8765','--bind','127.0.0.1'],{stdio:'ignore'});
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const output='test-results';fs.mkdirSync(output,{recursive:true});
let browser;
const errors=[],checks=[];
function attach(page,label){
 page.on('pageerror',e=>errors.push(label+': '+e.message));
 page.on('console',m=>{const t=m.text();if(/THREE\.WebGLProgram: Shader Error|WebGL: INVALID_|THREE\.WebGLRenderer: Error creating WebGL context|3D aus|GLB konnte nicht geladen|Vorschau.*Error/i.test(t))errors.push(label+': '+t)});
 page.on('response',r=>{if(r.url().startsWith(base+'assets/')&&r.status()>=400)errors.push(label+': asset '+r.status()+' '+r.url())});
 page.on('requestfailed',r=>{if(r.url().startsWith(base+'assets/')&&!/ERR_ABORTED/.test(r.failure()?.errorText||''))errors.push(label+': '+r.url()+' '+r.failure()?.errorText)});
}
async function go(page,hash='lobby'){await page.goto(base+'#'+hash,{waitUntil:'domcontentloaded'});}
async function openGame(page,id){await go(page);await page.locator('.tile[data-g="'+id+'"]').click();await page.locator('#sd button[data-v="easy"]').click();await page.locator('#sg').click();await page.locator('#game').waitFor({state:'attached'});assert.ok(await page.locator('#game').evaluate(e=>e.childElementCount>0));}
async function domClick(page,selector){await page.locator(selector).first().evaluate(e=>e.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,view:window})))}
async function shot(page,name){await page.screenshot({path:output+'/'+name+'.png',timeout:120000});}
async function board(id){
 const page=await browser.newPage({viewport:{width:1200,height:800}});attach(page,id);
 try{await openGame(page,id);
  const actions={
   wuerfel:async()=>{await domClick(page,'#roll');await page.locator('#pv .pv:not(.blank)').first().waitFor({state:'attached',timeout:30000});assert.equal(await page.locator('#pv .pv:not(.blank)').count(),5);},
   ludo:async()=>{await domClick(page,'#lroll');await wait(2500);assert.ok(await page.locator('#llog').count());},
   maumau:async()=>{assert.ok(await page.locator('#mh .card').count()>0);await domClick(page,'#mdraw');await wait(1500);},
   schach:async()=>{await domClick(page,'#cb .sq[data-i="52"]');await domClick(page,'#cb .sq[data-i="36"]');await page.waitForFunction(()=>document.querySelector('#clog')?.textContent.includes('e4'));},
   muehle:async()=>{await domClick(page,'.mpt[data-i="0"]');await page.waitForFunction(()=>!!document.querySelector('#msv .stone[fill="url(#sw)"]'));await page.waitForFunction(()=>document.querySelector('#mlog')?.textContent.includes('setzt'));},
   vier:async()=>{await domClick(page,'.c4col[data-c="3"]');await page.locator('#c4 .c4d').first().waitFor({state:'attached'});},
   memory:async()=>{await domClick(page,'.mpc[data-i="0"]');await domClick(page,'.mpc[data-i="1"]');await wait(1000);},
   ttt:async()=>{await domClick(page,'.tc[data-i="4"]');assert.equal(await page.locator('.tc[data-i="4"]').textContent(),'✕');},
   schiffe:async()=>{await page.waitForFunction(()=>window.__flotte?.assetModels===5,{},{timeout:90000});await domClick(page,'#fgo');assert.equal(await page.evaluate(()=>window.__flotte.phase),'play');
    // Echte GPU-Shader-Ausgabe isoliert prüfen (ohne HUD, Schiffe, Partikel).
    const water=await page.evaluate(()=>{const T=THREE,f=window.__flotte,o=f.ocean,r=f.renderer,sc=new T.Scene(),c=new T.PerspectiveCamera(42,1,.1,100),rt=new T.WebGLRenderTarget(128,128),save=r.getRenderTarget(),old=o.uniforms.uTime.value;
     c.position.set(0,21,0);c.up.set(0,0,-1);c.lookAt(0,0,0);sc.add(o.mesh.clone());
     const frames=[];try{for(const t of [old,old+1.4]){o.uniforms.uTime.value=t;r.setRenderTarget(rt);r.render(sc,c);const data=new Uint8Array(128*128*4);r.readRenderTargetPixels(rt,0,0,128,128,data);frames.push(data)}}finally{o.uniforms.uTime.value=old;r.setRenderTarget(save);rt.dispose()}
     let min=255,max=0,changed=0,sum=0;for(let i=0;i<frames[0].length;i+=4){const x=frames[0][i+1];min=Math.min(min,x);max=Math.max(max,x);sum+=x;if(Math.abs(x-frames[1][i+1])>2)changed++}
     return {min,max,mean:sum/(128*128),changed,vertices:o.mesh.geometry.attributes.position.count,shader:o.mesh.material.name};
    });assert.equal(water.shader,'FleetOcean');assert.ok(water.max-water.min>8,'Wasserstruktur fehlt');assert.ok(water.mean>15,'Wasser zu dunkel / Shader leer');assert.ok(water.changed>100,'Wellenanimation fehlt');fs.writeFileSync(output+'/fleet-water.json',JSON.stringify(water,null,2));await shot(page,'fleet-water');
    await page.evaluate(()=>{const f=window.__flotte;f.setTarget(0);f.fire();f.step(4)});await page.waitForFunction(()=>window.__flotte.foe.shot[0]===1,{},{timeout:20000});
    const result=await page.evaluate(()=>{const f=window.__flotte,details=[];
     const marker=(side,cell)=>f.marks.children.find(m=>m.userData.side===side&&m.userData.cell===cell);
     for(const side of ['own','enemy']){const bd=side==='own'?f.mine:f.foe,s=bd.ships.find(s=>!s.sunk&&s.hits===0&&s.len>1),si=bd.ships.indexOf(s),cells=bd.occ.map((v,i)=>v===si?i:-1).filter(i=>i>=0),miss=bd.occ.findIndex((v,i)=>v<0&&!bd.shot[i]);
      f.resolve(bd,side,cells[0],side==='enemy');f.resolve(bd,side,miss,side==='enemy');f.render();
      const ripple=f.ocean.uniforms.uImpacts.value.some(e=>e.w>0&&Math.abs(e.x-((side==='own'?-6.6:6.6)+miss%10-4.5))<.001&&Math.abs(e.y-(Math.floor(miss/10)-4.5))<.001);const hit=marker(side,cells[0])?.userData.kind,water=marker(side,miss)?.userData.kind,hidden=marker(side,cells[1])===undefined,unrevealed=side!=='enemy'||!f.shipObjs[side][si].visible;
      for(const i of cells.slice(1))f.resolve(bd,side,i,side==='enemy');f.render();f.step(20);f.render();
      details.push({side,hit,water,ripple,hidden,unrevealed,sunk:s.sunk,afterSink:f.shipObjs[side][si].userData.sink,markers:cells.map(i=>marker(side,i)?.userData.kind),overlays:cells.every(i=>marker(side,i)?.children.every(m=>m.material.depthTest===false&&m.material.transparent===true)),unshot:bd.shot.every((v,i)=>!!v===!!marker(side,i))});
     }return details});
    for(const d of result){assert.equal(d.hit,'hit');assert.equal(d.water,'miss');assert.equal(d.ripple,true);assert.equal(d.hidden,true);assert.equal(d.unrevealed,true);assert.equal(d.sunk,true);assert.equal(d.afterSink,1);assert.ok(d.markers.every(m=>m==='sunk'));assert.equal(d.overlays,true);assert.equal(d.unshot,true)}
    fs.writeFileSync(output+'/fleet-markers.json',JSON.stringify(result,null,2));await shot(page,'fleet-after-sink');}
  };
  await actions[id]();await shot(page,id);checks.push(id+': gestartet und Spielaktion ausgeführt');
 }finally{await page.close()}
}
async function allKarts(){
 const page=await browser.newPage({viewport:{width:950,height:700}});attach(page,'alle-karts');
 try{
  await go(page,'rallye');await page.waitForFunction(()=>window.__garage?.model?.userData?.glb===true,{},{timeout:90000});
  const ids=await page.evaluate(()=>window.__garage.chars.map(c=>c.id)),results=[];assert.equal(ids.length,10);
  for(const id of ids){
   const before=await page.evaluate(()=>({id:window.__garage.sel,uuid:window.__garage.model.uuid}));
   if(before.id!==id){await page.locator('.rk[data-c="'+id+'"]').click();await page.waitForFunction(({id,uuid})=>window.__garage.sel===id&&window.__garage.model?.uuid!==uuid&&window.__garage.model?.userData?.glb===true,{id,uuid:before.uuid},{timeout:90000})}
   const info=await page.evaluate(()=>{const m=window.__garage.model,u=m.userData;let triangles=0,finite=true;m.traverse(o=>{if(o.isMesh){const p=o.geometry.attributes.position;triangles+=(o.geometry.index?o.geometry.index.count:p.count)/3;finite=finite&&p.array.every(Number.isFinite)}});return {wheels:u.wheels.length,flames:u.flames.length,sockets:Object.keys(u.sockets).length,seat:!!u.seat,triangles,finite}});
   assert.equal(info.wheels,4,id+' Räder');assert.ok(info.triangles>0&&info.finite&&info.seat,id+' Geometrie/Sitz');results.push({id,...info});
  }
  fs.writeFileSync(output+'/kart-models.json',JSON.stringify(results,null,2));checks.push('Garage: alle 10 GLB-Fahrzeuge geladen und Radpivots/Geometrie geprüft');
 }finally{await page.close()}
}
async function race(world,mobile=false){
 const page=await browser.newPage(mobile?{viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:1}:{viewport:{width:1100,height:720}});
 const label=world+(mobile?'-mobile':'');attach(page,label);
 try{
  await page.addInitScript(()=>{const raf=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=cb=>raf(t=>{if(!window.__qaFreeze)cb(t)});localStorage.setItem('spieltisch.r_quality',JSON.stringify('mittel'));localStorage.setItem('spieltisch.r_fps',JSON.stringify('30'));});
  await go(page,'rallye');await page.locator('[data-w="'+world+'"]').click();
  await page.waitForFunction(()=>window.__garage?.model?.userData?.glb===true,{},{timeout:90000});
  await page.locator('#rvspin').click();assert.equal(await page.locator('#rvspin').getAttribute('aria-pressed'),'false');await page.locator('#rvreset').click();assert.equal(await page.locator('#rvspin').getAttribute('aria-pressed'),'true');
  await page.locator('#rgo').click();await page.waitForFunction(()=>window.__rennen?.karts?.length===5&&window.__rennen.karts.every(k=>k.m.userData.glb===true),{},{timeout:120000});
  const result=await page.evaluate(()=>{const r=window.__rennen;r.applyQ('mittel');r.step(4);const start=r.player.prog;r.keys.w=true;r.step(2);r.keys.w=false;return {state:r.state,world:r.WORLD.name,karts:r.karts.length,v:r.player.v,prog:r.player.prog,start,failed:r.glbFailed,finite:r.karts.every(k=>[k.x,k.y,k.z,k.v].every(Number.isFinite))}});
  assert.equal(result.karts,5);assert.equal(result.failed,false);assert.equal(result.finite,true);assert.ok(result.v>0,'Kart beschleunigt nicht');assert.ok(result.prog!==result.start,'Keine Streckenbewegung');
  if(mobile){assert.equal(await page.locator('.rtouch').isVisible(),true);await page.locator('[data-rkey="w"]').tap();assert.equal(await page.evaluate(()=>!!window.__rennen.keys.w),false,'Touch-Gas bleibt hängen')}
  await page.evaluate(()=>{window.__qaFreeze=true});
  await shot(page,label+'-race');
  await page.evaluate(()=>{const r=window.__rennen;const p=r.MS[434].p;window.__camLock={pos:[p.x+8,9,p.z+14],look:[p.x,1,p.z]};r.step(.1);});
  await shot(page,label+'-track');checks.push(label+': Garage, fünf GLB-Karts, Simulation, Beschleunigung, Screenshot');
 }finally{await page.close()}
}
(async()=>{
 try{
  for(let i=0;i<50;i++){try{if((await fetch(base)).ok)break}catch{}await wait(100)}
  browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
  // Einzeln in eigenen Seiten: keine überlebenden Szenen oder WebGL-Kontexte.
  const fleetOnly=process.argv.includes('--fleet-only');
  for(const id of (fleetOnly?['schiffe']:['wuerfel','ludo','maumau','schach','muehle','schiffe','vier','memory','ttt'])){try{await board(id)}catch(e){errors.push(id+': '+e.stack)}}
  if(!fleetOnly)try{await allKarts()}catch(e){errors.push('alle-karts: '+e.stack)}
  for(const [world,mobile] of (fleetOnly?[]:[['wald',false],['lagune',false],['stadion',false],['stadion',true]])){try{await race(world,mobile)}catch(e){errors.push(world+': '+e.stack)}}
 }finally{
  if(browser)await browser.close();server.kill();fs.writeFileSync(output+'/report.json',JSON.stringify({checks,errors},null,2));console.log(JSON.stringify({checks,errors},null,2));
 }
 if(errors.length||checks.length!==(process.argv.includes('--fleet-only')?1:14))process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1});
