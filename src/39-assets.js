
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
 function gltf(path){if(cache[path])return cache[path];
  cache[path]=new Promise((res,rej)=>{if(!window.GLTFLoader)return rej(new Error('GLTFLoader fehlt'));const L=new GLTFLoader();const tryAt=i=>{if(i>=BASES.length)return rej(new Error('GLB nicht gefunden: '+path));L.load(BASES[i]+path,g=>{prepareMaterials(g.scene);res({scene:g.scene,animations:g.animations||[],path})},undefined,()=>tryAt(i+1))};tryAt(0)});return cache[path]}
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
 function dispose(root){root.traverse(o=>{if(o.isMesh){o.geometry&&o.geometry.dispose();const ms=Array.isArray(o.material)?o.material:[o.material];ms.forEach(m=>m&&m.dispose&&m.dispose())}})}
 return {gltf,texture,applyTextures,hdri,prepareMaterials,mergeByMaterial,dispose,loadManifest,entry,BASES,log}
})();

/* ---------- RCharacter: geriggter Fahrer mit AnimationMixer, Ereignis → Clip ----------
   Clip-Namen (siehe ASSET-SPEC.md): idle, drive, steer_left, steer_right, boost, jump, land, hit, win, lose.
   Fehlen Clips, werden einfache prozedurale Ersatzbewegungen auf dem Wurzelknoten erzeugt (lehnen, ducken, jubeln). */
function RCharacter(T,root,animations,o={}){
 const mixer=new T.AnimationMixer(root);const clips={};(animations||[]).forEach(c=>{clips[c.name.toLowerCase()]=c});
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
 const oneShot={boost:1,jump:1,land:1,hit:1,win:1,lose:1};Object.keys(oneShot).forEach(n=>{if(actions[n]){actions[n].setLoop(T.LoopOnce,1);actions[n].clampWhenFinished=true}});
 let base='idle';const target={};let current=null;
 const api={mixer,actions,clips,procedural,
  // Dauerzustand: idle | drive (Gewichte werden weich überblendet)
  setBase(n){if(actions[n])base=n},
  // Lenkgewicht -1..1 (steer_left/steer_right additiv)
  steer(v){target.steer_left=Math.max(0,v);target.steer_right=Math.max(0,-v)},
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
