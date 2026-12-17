
/* ===== Rallye: Asset- und Rendering-Schicht (GLB-Manager, Charaktere, PBR, Instancing/LOD) =====
   Schnittstellen für neue Assets stehen in ASSET-SPEC.md. Diese Datei kennt keine Spiellogik. */

/* ---------- RAssets: einheitliches GLB-/Textur-Management ---------- */
const RAssets=(()=>{
 const T=()=>THREE;
 const BASES=['assets/','https://sbehrens100-cloud.github.io/spieltisch/assets/']; // zweite Quelle, wenn eine Auslieferung keine .glb/.hdr mitführt
 const cache={},texCache={};let manifest=null,manifestP=null;
 const log=(...a)=>console.info('[RAssets]',...a);
 // Manifest (assets/manifest.json) – optional; beschreibt Typ, Skalierung, LOD-Stufen je Asset
 function loadManifest(){if(manifestP)return manifestP;manifestP=fetch(BASES[0]+'manifest.json').then(r=>r.ok?r.json():{}).catch(()=>({})).then(m=>{manifest=m||{};return manifest});return manifestP}
 function entry(name){return (manifest&&manifest[name])||{}}
 // GLB laden (mit Cache und Ersatzquelle). Rückgabe: {scene, animations, entry}
 // Null-Normalen reparieren: normalize(vec3(0)) ergibt im Shader NaN; mit HDR-Bloom wird daraus ein schwarzes Quadrat
 // (Ursache der „schwarzen Rechtecke“ im Rallye-Spiel, gefunden 17.12.2026: findling.glb hatte 64, grat.glb 308, sandstein.glb 53, klippe/bergkamm je 2 Null-Normalen).
 function fixNormals(root,path){let fixed=0;root.traverse(o=>{if(!o.isMesh||!o.geometry)return;const g=o.geometry;const n=g.attributes.normal;if(!n)return;const P=g.attributes.position;if(!g.boundingBox)g.computeBoundingBox();const c=g.boundingBox.getCenter(new (T().Vector3)());
   for(let i=0;i<n.count;i++){const x=n.getX(i),y=n.getY(i),z=n.getZ(i);const l=x*x+y*y+z*z;if(l>1e-6&&isFinite(l))continue;let dx=P.getX(i)-c.x,dy=P.getY(i)-c.y,dz=P.getZ(i)-c.z;let dl=Math.hypot(dx,dy,dz);if(!(dl>1e-6)){dx=0;dy=1;dz=0;dl=1}n.setXYZ(i,dx/dl,dy/dl,dz/dl);fixed++}
   if(fixed)n.needsUpdate=true});if(fixed)log('Normalen repariert:',path,fixed)}
 function gltf(path){if(cache[path])return cache[path];
  cache[path]=new Promise((res,rej)=>{if(!window.GLTFLoader)return rej(new Error('GLTFLoader fehlt'));const L=new GLTFLoader();const done=g=>{fixNormals(g.scene,path);prepareMaterials(g.scene);res({scene:g.scene,animations:g.animations||[],path})};
   // Letzte Quelle: Base64-Text (assets/<pfad>.b64.txt) – für Auslieferungen, die keine .glb-Dateien und keinen Zugriff auf die Live-Seite haben (Claude-Artifact)
   const tryB64=()=>fetch(BASES[0]+path+'.b64.txt').then(r=>{if(!r.ok)throw 0;return r.text()}).then(t=>{const b=atob(t.replace(/\s+/g,''));const u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);L.parse(u.buffer,'',done,e=>rej(e||new Error('GLB (b64) defekt: '+path)))}).catch(()=>rej(new Error('GLB nicht gefunden: '+path)));
   const tryAt=i=>{if(i>=BASES.length)return tryB64();L.load(BASES[i]+path,done,undefined,()=>tryAt(i+1))};tryAt(0)});return cache[path]}
 // Texturen (JPG/PNG/WebP): Farbraum, Anisotropie, Wiederholung
 function texture(path,o={}){const key=path+JSON.stringify(o);if(texCache[key])return texCache[key];const t=new (T().TextureLoader)().load(BASES[0]+path);t.colorSpace=o.linear?T().LinearSRGBColorSpace:T().SRGBColorSpace;t.wrapS=t.wrapT=T().RepeatWrapping;t.anisotropy=o.aniso||8;if(o.repeat)t.repeat.set(o.repeat[0],o.repeat[1]);texCache[key]=t;return t}
 // Texturset auf ein Material legen (map, normalMap, roughnessMap, metalnessMap, aoMap, emissiveMap)
 function applyTextures(mat,set,repeat){const lin={normalMap:1,roughnessMap:1,metalnessMap:1,aoMap:1};Object.entries(set).forEach(([k,p])=>{if(!p)return;mat[k]=texture(p,{linear:!!lin[k],repeat});if(k==='aoMap')mat.aoMapIntensity=1});if(set.normalMap&&!mat.normalScale)mat.normalScale=new (T().Vector2)(1,1);mat.needsUpdate=true;return mat}
 // HDRI (.hdr) als Umgebungslicht + optional Hintergrund. Rückgabe Promise<Texture|null>
 function hdri(renderer,path){return new Promise(res=>{if(!window.RGBELoader)return res(null);const L=new RGBELoader();const tryAt=i=>{if(i>=BASES.length)return res(null);L.load(BASES[i]+path,tex=>{const pm=new (T().PMREMGenerator)(renderer);const env=pm.fromEquirectangular(tex).texture;pm.dispose();tex.mapping=T().EquirectangularReflectionMapping;res({env,sky:tex})},undefined,()=>tryAt(i+1))};tryAt(0)})}
 // Materialien aus GLB auf das Rendering einstellen: Schatten, Anisotropie, Farbräume, Reflexstärke
 function prepareMaterials(root,o={}){const aniso=o.aniso||8;root.traverse(m=>{if(!m.isMesh)return;m.castShadow=o.castShadow!==false;m.receiveShadow=o.receiveShadow!==false;const mats=Array.isArray(m.material)?m.material:[m.material];mats.forEach(mat=>{if(!mat)return;['map','normalMap','roughnessMap','metalnessMap','aoMap','emissiveMap'].forEach(k=>{if(mat[k]){mat[k].anisotropy=aniso}});if(mat.isMeshStandardMaterial){if(mat.envMapIntensity==null)mat.envMapIntensity=1}})});return root}
 // Meshes gleichen Materials verschmelzen (Draw-Calls sparen). skip(obj) = Teilbaum nicht anfassen.
 function mergeByMaterial(root,skip){const Tj=T();const groups=new Map();const toRemove=[];root.updateMatrixWorld(true);const inv=new Tj.Matrix4().copy(root.matrixWorld).invert();
  root.traverse(o=>{if(!o.isMesh)return;let p=o;while(p&&p!==root){if(skip&&skip(p))return;p=p.parent}if(Array.isArray(o.material))return;const key=o.material.uuid;if(!groups.has(key))groups.set(key,{mat:o.material,geos:[]});
   const g=o.geometry.clone();g.applyMatrix4(new Tj.Matrix4().multiplyMatrices(inv,o.matrixWorld));groups.get(key).geos.push(g);toRemove.push(o)});
  toRemove.forEach(o=>o.parent&&o.parent.remove(o));
  groups.forEach(({mat,geos})=>{const hasUV=geos.every(g=>g.attributes.uv);const pos=[],nor=[],uv=[],idx=[];let off=0;geos.forEach(g=>{const P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv;for(let i=0;i<P.count;i++){pos.push(P.getX(i),P.getY(i),P.getZ(i));nor.push(N?N.getX(i):0,N?N.getY(i):1,N?N.getZ(i):0);if(hasUV)uv.push(U.getX(i),U.getY(i))}if(g.index){for(let i=0;i<g.index.count;i++)idx.push(g.index.getX(i)+off)}else{for(let i=0;i<P.count;i++)idx.push(i+off)}off+=P.count});
   const geo=new Tj.BufferGeometry();geo.setAttribute('position',new Tj.Float32BufferAttribute(pos,3));geo.setAttribute('normal',new Tj.Float32BufferAttribute(nor,3));if(hasUV)geo.setAttribute('uv',new Tj.Float32BufferAttribute(uv,2));geo.setIndex(idx);const m=new Tj.Mesh(geo,mat);m.castShadow=true;m.receiveShadow=true;root.add(m)});return root}
 // Material umfärben (Name passt auf Muster): für Bot-Varianten und Fahrer-Anzüge
 function recolor(root,color,pattern){const re=pattern||/lacquer|suit/;const done=new Map();root.traverse(o=>{if(!o.isMesh||!o.material)return;const ms=Array.isArray(o.material)?o.material:[o.material];const out=ms.map(m=>{if(!re.test(m.name||''))return m;if(done.has(m))return done.get(m);const c=m.clone();c.color.set(color);if(/suit/.test(m.name))c.color.multiplyScalar(.75);done.set(m,c);return c});o.material=Array.isArray(o.material)?out:out[0]});return root}
 // Geriggte Teil-Meshes gleichen Materials zu einem SkinnedMesh verschmelzen (Draw-Calls: ~40 → ~8 je Fahrer). Voraussetzung: gleiche Knochen und gleiche bindMatrix.
 function mergeSkinned(root){const Tj=T();const groups=new Map();root.updateMatrixWorld(true);
  root.traverse(o=>{if(!o.isSkinnedMesh||Array.isArray(o.material))return;const key=o.material.uuid+'|'+o.bindMatrix.elements.map(v=>v.toFixed(4)).join(',');if(!groups.has(key))groups.set(key,[]);groups.get(key).push(o)});
  groups.forEach(list=>{if(list.length<2)return;const first=list[0];const attrs=['position','normal','skinIndex','skinWeight'];if(!attrs.every(a=>list.every(m=>m.geometry.attributes[a])))return;
   const data={position:[],normal:[],skinIndex:[],skinWeight:[]},idx=[];let off=0;const inv=new Tj.Matrix4().copy(root.matrixWorld).invert();const nm=new Tj.Matrix3();const v=new Tj.Vector3();
   list.forEach(m=>{const g=m.geometry;const M=new Tj.Matrix4().multiplyMatrices(inv,m.matrixWorld);nm.getNormalMatrix(M);const P=g.attributes.position,N=g.attributes.normal,SI=g.attributes.skinIndex,SW=g.attributes.skinWeight;
    for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(M);data.position.push(v.x,v.y,v.z);v.fromBufferAttribute(N,i).applyMatrix3(nm).normalize();data.normal.push(v.x,v.y,v.z);for(let j=0;j<4;j++){data.skinIndex.push(SI.getComponent(i,j));data.skinWeight.push(SW.getComponent(i,j))}}
    if(g.index){for(let i=0;i<g.index.count;i++)idx.push(g.index.getX(i)+off)}else{for(let i=0;i<P.count;i++)idx.push(i+off)}off+=P.count;m.parent&&m.parent.remove(m)});
   const geo=new Tj.BufferGeometry();geo.setAttribute('position',new Tj.Float32BufferAttribute(data.position,3));geo.setAttribute('normal',new Tj.Float32BufferAttribute(data.normal,3));geo.setAttribute('skinIndex',new Tj.Uint16BufferAttribute(data.skinIndex,4));geo.setAttribute('skinWeight',new Tj.Float32BufferAttribute(data.skinWeight,4));geo.setIndex(idx);
   const sm=new Tj.SkinnedMesh(geo,first.material);sm.name='merged_'+(first.material.name||'mat');sm.castShadow=sm.receiveShadow=true;sm.frustumCulled=false;root.add(sm);sm.bind(first.skeleton,first.bindMatrix)});
  root.traverse(o=>{if(o.isSkinnedMesh)o.frustumCulled=false});return root}
 function dispose(root){root.traverse(o=>{if(o.isMesh){o.geometry&&o.geometry.dispose();const ms=Array.isArray(o.material)?o.material:[o.material];ms.forEach(m=>m&&m.dispose&&m.dispose())}})}
 // ---------- RenderStudio V1 (ChatGPT-Paket, assets/renderstudio): PBR-Materialien, Wasser/Wasserfall/Schaum, Kristall, Effekt-Sprites ----------
 // Portierung von src/renderstudio.mjs auf das Single-Script-Spiel (kein ES-Modul). Texturen als WebP (1024², Effekte 512² RGBA).
 function studio(scene,maxParticles){const T3=T();const RS='renderstudio/textures/';const flows=[];const owned=[];
  const tex=(p,o={})=>{const t=texture(RS+p,{linear:!o.color,repeat:o.repeat||[1,1]});if(o.clamp){t.wrapS=t.wrapT=T3.ClampToEdgeWrapping}t.anisotropy=8;return t};
  const clone=t=>{const c=t.clone();c.needsUpdate=true;owned.push(c);return c};
  const pbr=(prefix,repeat)=>({map:tex(prefix+'_basecolor.webp',{color:true,repeat}),normalMap:tex(prefix+'_normal.webp',{repeat}),roughnessMap:tex(prefix+'_roughness.webp',{repeat})});
  const vehicle=(kind,{color=0xffffff,repeat=[1,1]}={})=>{const v={rubber:[0,.95,.45],leather:[0,.95,.45],carbon:[.3,1,.45],brushed_metal:[.8,1,.3],paint:[.28,1,.15]}[kind];if(!v)throw new Error('RenderStudio: unbekanntes Fahrzeugmaterial '+kind);const [metalness,roughness,strength]=v;const params={...pbr('vehicle/'+kind,repeat),color,metalness,roughness,normalScale:new T3.Vector2(strength,strength)};return kind==='paint'?new T3.MeshPhysicalMaterial({...params,clearcoat:.85,clearcoatRoughness:.22}):new T3.MeshStandardMaterial(params)};
  const water=({repeat=[3,3],color=0xffffff,opacity=1}={})=>{const maps=pbr('water/water',repeat);maps.map=clone(maps.map);maps.normalMap=clone(maps.normalMap);const m=new T3.MeshPhysicalMaterial({...maps,color,metalness:.08,roughness:1,normalScale:new T3.Vector2(.65,.65),clearcoat:.75,clearcoatRoughness:.2,transparent:opacity<1,opacity});flows.push({t:maps.normalMap,x:.028,y:.017},{t:maps.map,x:-.009,y:.012});return m};
  const waterfall=({repeatY=3,opacity=.82}={})=>{const repeat=[1,repeatY];const maps=pbr('water/waterfall',repeat);Object.keys(maps).forEach(k=>{maps[k]=clone(maps[k]);maps[k].wrapS=T3.ClampToEdgeWrapping});const alphaMap=clone(tex('water/waterfall_alpha.webp',{repeat}));alphaMap.wrapS=T3.ClampToEdgeWrapping;[...Object.values(maps),alphaMap].forEach(t=>flows.push({t,x:0,y:.52}));return new T3.MeshStandardMaterial({...maps,alphaMap,transparent:true,opacity,depthWrite:false,alphaTest:.02,side:T3.DoubleSide,roughness:1,metalness:0,normalScale:new T3.Vector2(.35,.35)})};
  const foam=({repeat=[2,2],opacity=.65}={})=>{const map=clone(tex('water/foam_basecolor.webp',{color:true,repeat})),alphaMap=clone(tex('water/foam_alpha.webp',{repeat}));flows.push({t:map,x:.025,y:.015},{t:alphaMap,x:.025,y:.015});return new T3.MeshBasicMaterial({map,alphaMap,transparent:true,opacity,depthWrite:false,alphaTest:.02,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,side:T3.DoubleSide})};
  const crystal=({color=0x65d9ce,emissive=0x14766a,emissiveIntensity:ei=.22,transmission=false}={})=>new T3.MeshPhysicalMaterial({color,metalness:.08,roughness:.22,flatShading:true,clearcoat:.8,clearcoatRoughness:.14,emissive,emissiveIntensity:ei,transmission:transmission?.3:0,thickness:.35,ior:1.47});
  // Sprite-Pool
  const names=['smoke','dust','mist','spray','flame_blue','flame_orange','explosion','spark','shockwave','glow'];const maps={};names.forEach(n=>{maps[n]=tex('effects/'+n+'.webp',{color:true,clamp:true})});
  const additive=new Set(['flame_blue','flame_orange','spark','explosion','shockwave','glow']);const pool=[],live=[];const max=maxParticles||120;
  function spawn(kind,pos,{velocity,life=.65,size=.45,growth=1.6,opacity=.85,rotation=0,spin=0,fadeIn=true}={}){if(!maps[kind]||live.length>=max)return null;let p=pool.pop();if(!p){const m=new T3.SpriteMaterial({transparent:true,depthWrite:false,depthTest:true});p={s:new T3.Sprite(m),vel:new T3.Vector3()};p.s.renderOrder=3;scene.add(p.s)}const s=p.s,m=s.material;m.map=maps[kind];m.blending=additive.has(kind)?T3.AdditiveBlending:T3.NormalBlending;m.opacity=opacity;m.rotation=rotation;m.needsUpdate=true;s.position.copy(pos);s.scale.set(size,size,1);s.visible=true;p.vel.copy(velocity||new T3.Vector3());Object.assign(p,{age:0,life:Math.max(.05,life),size,growth,opacity,spin,fadeIn});live.push(p);return p}
  function update(dt){dt=Math.max(0,Math.min(.1,dt));for(const f of flows){f.t.offset.x=(f.t.offset.x+dt*f.x)%1;f.t.offset.y=(f.t.offset.y+dt*f.y)%1}
   for(let i=live.length-1;i>=0;i--){const p=live[i];p.age+=dt;const q=p.age/p.life,s=p.s;if(q>=1){s.visible=false;pool.push(p);live.splice(i,1);continue}s.position.addScaledVector(p.vel,dt);const sc=p.size*(1+q*p.growth);s.scale.set(sc,sc,1);s.material.opacity=p.opacity*(p.fadeIn?Math.min(1,.15+q*12):1)*Math.pow(1-q,1.4);s.material.rotation+=p.spin*dt}}
  function dispose(){[...pool,...live].forEach(p=>{scene.remove(p.s);p.s.material.dispose()});owned.forEach(t=>t.dispose());pool.length=live.length=flows.length=0}
  return {vehicle,water,waterfall,foam,crystal,spawn,update,dispose,tex,get live(){return live.length}}}
 // Fahrzeug-PBR (RenderStudio) ohne Szene – für prepareKart; Cache je Art+Farbe
 const vehCache={};function vehicleMat(kind,color,repeat){const key=kind+'|'+color+'|'+(repeat||'');if(vehCache[key])return vehCache[key];const T3=T();const RS='renderstudio/textures/vehicle/';const rep=repeat||[1,1];const tx=(n,lin)=>{const t=texture(RS+kind+'_'+n+'.webp',{linear:lin,repeat:rep});t.anisotropy=8;return t};
  const v={rubber:[0,.72,.6],leather:[0,.9,.45],carbon:[.3,1,.45],brushed_metal:[.8,1,.3],paint:[.28,1,.15]}[kind];if(!v)return null;const [metalness,roughness,strength]=v;
  const params={map:tx('basecolor',false),normalMap:tx('normal',true),roughnessMap:tx('roughness',true),color,metalness,roughness,normalScale:new T3.Vector2(strength,strength)};
  const m=kind==='paint'?new T3.MeshPhysicalMaterial({...params,clearcoat:.85,clearcoatRoughness:.22,envMapIntensity:3}):new T3.MeshStandardMaterial({...params,envMapIntensity:kind==='brushed_metal'?3.6:1.5});/* Szene dämpft das Env auf .28 (gegen Blaustich) – Metall/Lack brauchen Reflexion, sonst schwarz */m.side=T3.DoubleSide; /* Blender-Teile (Felgenring, Profil) sind beidseitig */vehCache[key]=m;return m}
 return {gltf,texture,applyTextures,hdri,prepareMaterials,mergeByMaterial,recolor,mergeSkinned,dispose,loadManifest,entry,BASES,log,studio,fixNormals,vehicleMat}
})();

/* ---------- RCharacter: geriggter Fahrer mit AnimationMixer, Ereignis → Clip ----------
   Clip-Namen (siehe ASSET-SPEC.md): idle, drive, steer_left, steer_right, drift_left, drift_right, boost, brake, jump, land, hit, attack, ultimate, win, lose.
   Andere Namensschemata werden zugeordnet (Rally Asset Pack V2: Idle, Accelerate, SteerLeft, DriftLeft, Attack, Ultimate, Victory …).
   Fehlen Clips, werden einfache prozedurale Ersatzbewegungen auf dem Wurzelknoten erzeugt (lehnen, ducken, jubeln). */
const RCLIP_ALIAS={idle:['idle'],drive:['drive','accelerate','driving','run'],steer_left:['steer_left','steerleft','turn_left','turnleft'],steer_right:['steer_right','steerright','turn_right','turnright'],
 drift_left:['drift_left','driftleft'],drift_right:['drift_right','driftright'],boost:['boost','turbo','nitro'],brake:['brake','braking'],jump:['jump'],land:['land','landing'],hit:['hit','damage','stumble'],
 attack:['attack','throw','cast'],ultimate:['ultimate','ult','special'],win:['win','victory','cheer','celebrate'],lose:['lose','defeat','sad','brake']};
function RCharacter(T,root,animations,o={}){
 const mixer=new T.AnimationMixer(root);const raw={};(animations||[]).forEach(c=>{raw[c.name.toLowerCase().replace(/[\s-]/g,'_')]=c});
 const clips={};Object.entries(RCLIP_ALIAS).forEach(([n,alts])=>{const hit=alts.find(a=>raw[a]);if(hit)clips[n]=raw[hit]});
 const procedural=Object.keys(clips).length===0;
 if(procedural){ // Ersatz-Clips auf dem Wurzelknoten: Rotation/Position als Keyframes
  const mk=(name,dur,tracks)=>{clips[name]=new T.AnimationClip(name,dur,tracks)};
  const q=(ax,deg)=>{const e=new T.Euler(ax==='x'?deg*Math.PI/180:0,ax==='y'?deg*Math.PI/180:0,ax==='z'?deg*Math.PI/180:0);return new T.Quaternion().setFromEuler(e).toArray()};
  const Q=(times,vals)=>new T.QuaternionKeyframeTrack('.quaternion',times,vals.flat());const P=(times,vals)=>new T.VectorKeyframeTrack('.position',times,vals.flat());
  mk('idle',2,[P([0,1,2],[[0,0,0],[0,.015,0],[0,0,0]])]);
  mk('drive',1,[P([0,.5,1],[[0,0,0],[0,.01,0],[0,0,0]])]);
  mk('steer_left',.4,[Q([0,.4],[q('z',0),q('z',14)])]);mk('steer_right',.4,[Q([0,.4],[q('z',0),q('z',-14)])]);
  mk('boost',.6,[Q([0,.3,.6],[q('x',0),q('x',10),q('x',4)])]);
  mk('jump',.5,[P([0,.25,.5],[[0,0,0],[0,.08,0],[0,.04,0]]),Q([0,.5],[q('x',0),q('x',-8)])]);
  mk('land',.4,[P([0,.15,.4],[[0,.04,0],[0,-.06,0],[0,0,0]])]);
  mk('hit',.7,[Q([0,.15,.3,.45,.7],[q('z',0),q('z',18),q('z',-14),q('z',8),q('z',0)])]);
  mk('win',1.6,[P([0,.3,.6,.9,1.2,1.6],[[0,0,0],[0,.18,0],[0,0,0],[0,.18,0],[0,0,0],[0,0,0]]),Q([0,.8,1.6],[q('y',0),q('y',360),q('y',720)])]);
  mk('lose',1.2,[Q([0,.6,1.2],[q('x',0),q('x',22),q('x',18)])]);
 }
 const actions={};Object.entries(clips).forEach(([n,c])=>{const a=mixer.clipAction(c);actions[n]=a;a.enabled=true;a.setEffectiveWeight(0);a.play()});
 const oneShot={boost:1,jump:1,land:1,hit:1,win:1,lose:1,attack:1,ultimate:1};Object.keys(oneShot).forEach(n=>{if(actions[n]){actions[n].setLoop(T.LoopOnce,1);actions[n].clampWhenFinished=true}});
 let base='idle';const target={};let current=null;
 const api={mixer,actions,clips,procedural,
  // Dauerzustand: idle | drive (Gewichte werden weich überblendet)
  setBase(n){if(actions[n])base=n},
  // Lenkgewicht -1..1 (steer_left/steer_right additiv); |v|>1 = Drift → drift_left/right, falls vorhanden
  steer(v){const drift=Math.abs(v)>1&&(actions.drift_left||actions.drift_right);const a=Math.min(1,Math.abs(v));target.steer_left=!drift&&v>0?a:0;target.steer_right=!drift&&v<0?a:0;target.drift_left=drift&&v>0?1:0;target.drift_right=drift&&v<0?1:0},
  // Bremsen (brake-Clip als Zustand, Gewicht 0..1)
  brake(w){target.brake=Math.max(0,Math.min(1,w||0))},
  // Ereignis einmalig abspielen (boost, jump, land, hit, win, lose)
  play(n){const a=actions[n];if(!a)return false;a.reset();a.setEffectiveWeight(1);a.fadeIn(.08);current=n;setTimeout(()=>{if(current===n)current=null},a.getClip().duration*1000+50);return true},
  update(dt){Object.entries(actions).forEach(([n,a])=>{if(oneShot[n])return;let w=n===base?1:(target[n]||0);if(current&&(n===base))w*=.4;a.setEffectiveWeight(a.getEffectiveWeight()+(w-a.getEffectiveWeight())*Math.min(1,dt*8))});mixer.update(dt)},
  dispose(){mixer.stopAllAction();mixer.uncacheRoot(root)}};
 return api}

/* ---------- RInstancer: Instancing + LOD für wiederkehrende Objekte ----------
   geosByLod: [[{geo,mat},...] für LOD0, [...] für LOD1, ...]; dist: Umschaltdistanzen [d1,d2,...]; max: Instanzen. */
function RInstancer(T,scene,geosByLod,dist,max,hideNear){const hide2=(hideNear||0)**2;
 const lods=geosByLod.map(parts=>parts.map(({geo,mat})=>{const im=new T.InstancedMesh(geo,mat,max);im.count=0;im.castShadow=true;im.receiveShadow=true;im.frustumCulled=false;im.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(im);return im}));
 const items=[];const M=new T.Matrix4();let lastT=-1;
 const api={add(matrix,colorHex){items.push({m:matrix.clone(),p:new T.Vector3().setFromMatrixPosition(matrix),c:colorHex});return items.length-1},
  // Instanzen den LOD-Stufen nach Kameradistanz zuweisen (alle 250 ms)
  update(cam,now){if(now-lastT<(hide2?60:250))return;lastT=now;const counts=lods.map(()=>0);const cp=cam.position;
   items.forEach(it=>{if(hide2&&it.p.distanceToSquared(cp)<hide2)return;const d=it.p.distanceTo(cp);let l=0;while(l<dist.length&&d>dist[l])l++;if(l>=lods.length)return;const i=counts[l]++;lods[l].forEach(im=>{im.setMatrixAt(i,it.m);if(it.c!=null&&im.instanceColor!==undefined)im.setColorAt&&im.setColorAt(i,new T.Color(it.c))})});
   lods.forEach((parts,l)=>parts.forEach(im=>{im.count=counts[l];im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true}))},
  // Eine LOD-Stufe nachträglich ersetzen (z. B. prozedural → GLB, sobald geladen)
  setLod(l,parts){(lods[l]||[]).forEach(im=>{scene.remove(im);im.dispose()});lods[l]=parts.map(({geo,mat})=>{const im=new T.InstancedMesh(geo,mat,max);im.count=0;im.castShadow=true;im.receiveShadow=true;im.frustumCulled=false;im.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(im);return im});lastT=-1},
  get count(){return items.length},lods,items,
  dispose(){lods.flat().forEach(im=>{scene.remove(im);im.dispose()})}};
 return api}

/* ---------- RSkidMarks: Reifenspuren als wachsendes Band (ein Draw-Call) ---------- */
function RSkidMarks(T,scene,max){
 const N=max||1500;const geo=new T.BufferGeometry();const pos=new Float32Array(N*4*3),alpha=new Float32Array(N*4),idx=[];
 for(let i=0;i<N;i++){const a=i*4;idx.push(a,a+1,a+2,a+2,a+1,a+3)}
 geo.setAttribute('position',new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage));geo.setAttribute('alpha',new T.BufferAttribute(alpha,1).setUsage(T.DynamicDrawUsage));geo.setIndex(idx);geo.setDrawRange(0,0);
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{c:{value:new T.Color(0x14120f)}},vertexShader:'attribute float alpha;varying float va;void main(){va=alpha;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 c;varying float va;void main(){gl_FragColor=vec4(c,va*.55);}'});
 const mesh=new T.Mesh(geo,mat);mesh.frustumCulled=false;mesh.renderOrder=1;scene.add(mesh);
 let head=0,used=0;const last={};
 const api={// ein Spur-Stück von der letzten zur aktuellen Position eines Rades (id) hinzufügen
  add(id,x,z,w,strength){const l=last[id];last[id]={x,z};if(!l)return;const dx=x-l.x,dz=z-l.z;const L=Math.hypot(dx,dz);if(L<.05||L>3)return;const nx=-dz/L*w/2,nz=dx/L*w/2;const i=head;const a=i*4;
   const p=[l.x+nx,.025,l.z+nz, l.x-nx,.025,l.z-nz, x+nx,.025,z+nz, x-nx,.025,z-nz];for(let k=0;k<12;k++)pos[a*3+k]=p[k];for(let k=0;k<4;k++)alpha[a+k]=Math.min(1,strength);
   head=(head+1)%N;used=Math.min(N,used+1);geo.setDrawRange(0,used*6);geo.attributes.position.needsUpdate=true;geo.attributes.alpha.needsUpdate=true},
  lift(id){delete last[id]},
  dispose(){scene.remove(mesh);geo.dispose();mat.dispose()}};
 return api}

/* ---------- RBlobShadow: weicher Kontaktschatten unter einem Objekt ---------- */
function RBlobShadow(T,scene,size){
 if(!RBlobShadow.tex){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');const g=x.createRadialGradient(64,64,6,64,64,62);g.addColorStop(0,'rgba(0,0,0,.75)');g.addColorStop(.6,'rgba(0,0,0,.35)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,128,128);RBlobShadow.tex=new T.CanvasTexture(c)}
 const m=new T.Mesh(new T.PlaneGeometry(size,size*.7),new T.MeshBasicMaterial({map:RBlobShadow.tex,transparent:true,depthWrite:false,opacity:1}));m.rotation.x=-Math.PI/2;m.renderOrder=2;scene.add(m);
 return {mesh:m,set(x,y,z,h){m.position.set(x,.03,z);m.rotation.z=-h;const k=Math.max(0,1-y/3);m.material.opacity=.9*k;m.scale.setScalar(1+y*.15)},dispose(){scene.remove(m);m.geometry.dispose();m.material.dispose()}}}
