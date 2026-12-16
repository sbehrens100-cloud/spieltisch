
/* ===== Gemeinsame 3D-Basis (three.js): Szene, Licht, Kamera, Klick, Tweens ===== */
const SCENES=[];function clearScenes(){while(SCENES.length)SCENES.pop().destroy()}
function Scene3D(host,o){
 const T=THREE;const full=o.full!==false;const size=()=>full?[innerWidth,innerHeight]:[host.clientWidth||600,Math.round((host.clientWidth||600)*(o.aspect||.8))];
 let [W,H]=size();
 const renderer=new T.WebGLRenderer({antialias:true,alpha:true});renderer.setPixelRatio(Math.min(2,devicePixelRatio||1));renderer.setSize(W,H,false);
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
 const el=renderer.domElement;
 if(full){el.className='scene3d';document.body.append(el);host.classList.add('scene-host');document.body.classList.add('has3d')}else{el.style.cssText='display:block;width:100%;height:auto;border-radius:12px;cursor:pointer;touch-action:manipulation';host.append(el)}
 const scene=new T.Scene();const cam=new T.PerspectiveCamera(o.fov||34,W/H,.1,200);
 let yaw=0,pitch=0;const R=o.r||13,EL=o.el||.7,look=(o.look||[0,0,0]).slice(),ym=o.yawMax==null?.5:o.yawMax;
 // Im Vollbild: Brett links von der Seitenleiste und unter der Kopfzeile platzieren
 function frame(){if(!full)return;const panel=innerWidth>960?.11:0,top=innerWidth<700?-.2:(o.top!=null?o.top:.1);cam.setViewOffset(W,H,-W*panel,H*top,W,H)}
 const fit=()=>{if(!full)return 1;const a=W/H,base=o.baseAspect||1.5;return a>=base?1:Math.pow(base/a,a<.8?.5:.75)};
 function placeCam(){const e=EL+pitch,Rf=R*fit();cam.position.set(Math.sin(yaw)*Rf*Math.cos(e)+look[0],Rf*Math.sin(e)+look[1],Math.cos(yaw)*Rf*Math.cos(e)+look[2]);cam.lookAt(...look)}placeCam();frame();
 scene.add(new T.HemisphereLight(0xfff1dc,0x3a2414,.75));
 const key=new T.DirectionalLight(0xffe6c0,2.0);key.position.set(-6,10,5);key.castShadow=true;key.shadow.mapSize.set(2048,2048);const sz=o.shadow||7;
 Object.assign(key.shadow.camera,{left:-sz,right:sz,top:sz,bottom:-sz,near:1,far:40});key.shadow.bias=-.0006;key.shadow.radius=4;scene.add(key);
 const fill=new T.DirectionalLight(0xcfe3ff,.45);fill.position.set(6,5,-5);scene.add(fill);
 // Der Tisch selbst ist Teil der Szene: große Holzplatte mit Foto-Textur, Lampenlicht, Dunkelheit zum Rand
 if(full){const tex=new T.TextureLoader().load('assets/tisch-2k.jpg',()=>{dirty=true});tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.MirroredRepeatWrapping;tex.repeat.set(4,4);tex.anisotropy=renderer.capabilities.getMaxAnisotropy();tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;
  const table=new T.Mesh(new T.PlaneGeometry(120,120),new T.MeshStandardMaterial({map:tex,color:0xffffff,roughness:.62,metalness:.03}));table.rotation.x=-Math.PI/2;table.position.y=-(o.tableDrop||.55);table.receiveShadow=true;scene.add(table);
  const lamp=new T.PointLight(0xffd9a6,45,70,1.5);lamp.position.set(-9,10,-3);scene.add(lamp);scene.fog=new T.FogExp2(0x2a170b,.014)}
 const pick=[],tweens=[];let dirty=true,alive=true;
 function tween(obj,to,ms,ease,done){tweens.push({obj,from:{x:obj.position.x,y:obj.position.y,z:obj.position.z},to,ms,t0:performance.now(),ease:ease||(k=>1-Math.pow(1-k,3)),done,arc:to.arc||0})}
 const anims=[];
 function loop(){if(!alive)return;requestAnimationFrame(loop);const now=performance.now();
  for(let i=tweens.length-1;i>=0;i--){const t=tweens[i],k=Math.min(1,(now-t.t0)/t.ms),e=t.ease(k);t.obj.position.set(t.from.x+(t.to.x-t.from.x)*e,t.from.y+(t.to.y-t.from.y)*e+Math.sin(k*Math.PI)*t.arc,t.from.z+(t.to.z-t.from.z)*e);dirty=true;if(k>=1){tweens.splice(i,1);t.done&&t.done()}}
  anims.forEach(f=>{if(f(now))dirty=true});
  if(dirty){renderer.render(scene,cam);dirty=false}}
 loop();
 const ray=new T.Raycaster(),v=new T.Vector2();let down=null,moved=false;
 el.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY,yaw,pitch];moved=false});
 el.addEventListener('pointermove',e=>{if(!down||!ym)return;const dx=e.clientX-down[0],dy=e.clientY-down[1];if(Math.abs(dx)+Math.abs(dy)>6){moved=true;yaw=Math.max(-ym,Math.min(ym,down[2]+dx*.005));pitch=Math.max(-(o.pitchMax||.2),Math.min(o.pitchMax||.3,down[3]-dy*.004));placeCam();dirty=true}});
 el.addEventListener('pointerup',e=>{const m=moved;down=null;if(m||!o.onPick)return;const r=el.getBoundingClientRect();v.set((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height*2-1));ray.setFromCamera(v,cam);
  const hit=ray.intersectObjects(pick,true)[0];if(!hit)return;let ob=hit.object;while(ob&&ob.userData.pick==null)ob=ob.parent;if(ob)o.onPick(ob.userData.pick,hit)});
 el.addEventListener('pointerleave',()=>{down=null});
 const onResize=()=>{[W,H]=size();if(!W)return;renderer.setSize(W,H,false);cam.aspect=W/H;frame();placeCam();cam.updateProjectionMatrix();dirty=true};
 const ro=new ResizeObserver(onResize);ro.observe(host);addEventListener('resize',onResize);
 const mat=(c,x={})=>new T.MeshStandardMaterial({color:c,roughness:.5,...x});
 const shadowed=obj=>{obj.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true}});return obj};
 const ring=(r,c)=>{const m=new T.Mesh(new T.TorusGeometry(r,.035,10,40),mat(c,{emissive:c,emissiveIntensity:.35}));m.rotation.x=Math.PI/2;return m};
 const disc=(r,c)=>{const m=new T.Mesh(new T.CylinderGeometry(r,r,.04,28),mat(c,{emissive:c,emissiveIntensity:.3,transparent:true,opacity:.9}));return m};
 const api={T,scene,cam,renderer,el,pick,tween,anims,mat,shadowed,ring,disc,dirty:()=>{dirty=true},destroy(){if(!alive)return;alive=false;const ix=SCENES.indexOf(api);if(ix>=0)SCENES.splice(ix,1);ro.disconnect();removeEventListener('resize',onResize);renderer.dispose();el.remove();host.classList.remove('scene-host');document.body.classList.remove('has3d')}};SCENES.push(api);return api
}
// Holzbrett mit Rand
function woodBoard(S,w,d,top,h,color){const T=S.T;const g=new T.Group();const base=new T.Mesh(new T.BoxGeometry(w,h,d),S.mat(color||0x4a2c17,{roughness:.55}));base.position.y=-h/2;g.add(base);
 const t=new T.Mesh(new T.BoxGeometry(w-.3,.06,d-.3),S.mat(top,{roughness:.5}));t.position.y=0;g.add(t);return S.shadowed(g)}
// Spielkegel (Mensch-ärgere-dich-nicht-Figur)
function pawnGeo(T,scale=1){const pts=[[0,0],[.3,0],[.32,.04],[.22,.12],[.14,.3],[.12,.46],[.2,.52],[.2,.56],[.1,.6],[.15,.68],[.18,.78],[.1,.9],[0,.94]].map(([x,y])=>new T.Vector2(x*scale,y*scale));return new T.LatheGeometry(pts,36)}
// Würfel mit Augen
function dieMesh(S,size,colorFace){const T=S.T,g=new T.Group();const box=new T.Mesh(new T.BoxGeometry(size,size,size,4,4,4),S.mat(colorFace||0xf6efe0,{roughness:.35}));g.add(box);
 const pip=S.mat(0x111111,{roughness:.6});const P={1:[[0,0]],2:[[-1,-1],[1,1]],3:[[-1,-1],[0,0],[1,1]],4:[[-1,-1],[1,-1],[-1,1],[1,1]],5:[[-1,-1],[1,-1],[0,0],[-1,1],[1,1]],6:[[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]]};
 const faces=[[1,[0,0,1]],[6,[0,0,-1]],[2,[0,1,0]],[5,[0,-1,0]],[3,[1,0,0]],[4,[-1,0,0]]];
 faces.forEach(([n,[x,y,z]])=>{P[n].forEach(([a,b])=>{const m=new T.Mesh(new T.CylinderGeometry(size*.075,size*.075,.02,16),pip);const o=size*.25;
  if(z){m.rotation.x=Math.PI/2;m.position.set(a*o,b*o,z*size/2)}else if(y){m.position.set(a*o,y*size/2,b*o)}else{m.rotation.z=Math.PI/2;m.position.set(x*size/2,a*o,b*o)}g.add(m)})});
 return S.shadowed(g)}
// Rotation, damit Augenzahl n oben liegt
const DIE_UP={1:[-Math.PI/2,0,0],6:[Math.PI/2,0,0],2:[0,0,0],5:[Math.PI,0,0],3:[0,0,Math.PI/2],4:[0,0,-Math.PI/2]};
