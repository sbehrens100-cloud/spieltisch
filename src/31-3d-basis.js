
/* ===== Gemeinsame 3D-Basis (three.js): Szene, Licht, Kamera, Klick, Tweens ===== */
const SCENES=[];window.__scenes=SCENES;function clearScenes(){while(SCENES.length)SCENES.pop().destroy()}
function Scene3D(host,o){
 const T=THREE;const full=o.full!==false;const mobile=matchMedia('(pointer:coarse)').matches||innerWidth<700,owned=new Set();const own=res=>{owned.add(res);return res};const size=()=>full?[innerWidth,innerHeight]:[host.clientWidth||600,Math.round((host.clientWidth||600)*(o.aspect||.8))];
 let [W,H]=size();
 const renderer=new T.WebGLRenderer({antialias:true,alpha:true});renderer.setPixelRatio(Math.min(mobile?1.5:2,devicePixelRatio||1));renderer.setSize(W,H,false);
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=full?1.0:1.05;
 const el=renderer.domElement;
 if(full){el.className='scene3d';document.body.append(el);host.classList.add('scene-host');document.body.classList.add('has3d')}else{el.style.cssText='display:block;width:100%;height:auto;border-radius:12px;cursor:pointer;touch-action:manipulation';host.append(el)}
 const scene=new T.Scene();const cam=new T.PerspectiveCamera(o.fov||34,W/H,.1,200);
 let yaw=0,pitch=0;const R=o.r||13,EL=(o.mobileEl&&(innerWidth<=860||innerHeight<=500))?o.mobileEl:(o.el||.7),look=(o.look||[0,0,0]).slice(),ym=o.yawMax==null?.5:o.yawMax;
 // Im Vollbild: Brett links von der Seitenleiste und unter der Kopfzeile platzieren
 function frame(){if(!full)return;if(smallScreen()){mobileFrame();return}const panel=innerWidth>960?.13:0,top=innerWidth<700?-.2:(o.top!=null?o.top:.1);cam.setViewOffset(W,H,W*panel,H*top,W,H)}
 // Handy (Hochformat ≤ 860 px breit oder Querformat ≤ 500 px hoch): Brett in den freien Bereich neben/unter den Bedienfeldern einpassen,
 // damit keine antippbaren Felder unter Spielerliste, Buttons oder Kopfzeile liegen. Desktop bleibt unverändert.
 function smallScreen(){return innerWidth<=860||innerHeight<=500}
 const BLOCK='header.top,main .gbar,main .side,main .players,main .status,main .dlrow,main .wpctl,main .dltop,main .banner,main .pl,main .hand2d,main .mbar,main .tbar,[data-block3d]';
 let boardBox=null,lastFree='';
 function contentBox(){const b=new T.Box3(),tmp=new T.Box3();scene.children.forEach(c=>{if(c.isLight||c.userData.table||c.userData.noFit)return;tmp.setFromObject(c);if(tmp.isEmpty())return;const sz=tmp.getSize(new T.Vector3());if(sz.length()>40)return;b.union(tmp)});return b.isEmpty()?null:b}
 function freeRect(){const top0=0,rects=[];document.querySelectorAll(BLOCK).forEach(e=>{if(e.closest('.hidden')||!e.offsetParent&&getComputedStyle(e).position!=='fixed')return;const r=e.getBoundingClientRect();if(r.width<4||r.height<4||r.bottom<=0||r.top>=H)return;rects.push(r)});
  // Kandidat A: Band unter den oberen und über den unteren Elementen (Hochformat); Kandidat B: Fläche links neben rechts angedockten Panels (Querformat)
  // Stapel von oben (Kopfzeile, Leiste, Status, Spieler …) und von unten (Hand, Buttons) ablaufen; Lücken > 40 px beenden den Stapel
  let topEdge=top0,botEdge=H;const full=rects.filter(r=>r.width>W*.3);full.slice().sort((a,b)=>a.top-b.top).forEach(r=>{if(r.top<=topEdge+40&&r.top<H*.7)topEdge=Math.max(topEdge,r.bottom)});
  full.slice().sort((a,b)=>b.bottom-a.bottom).forEach(r=>{if(r.bottom>=botEdge-40&&r.top>topEdge+40)botEdge=Math.min(botEdge,r.top)});
  const fab=document.getElementById('chatFab');let fabR=null;if(fab&&getComputedStyle(fab).display!=='none'&&getComputedStyle(fab).visibility!=='hidden'){const fr=fab.getBoundingClientRect();if(fr.width>0){fabR=fr;if(fr.top<botEdge)botEdge=Math.max(topEdge+H*.22,fr.top-12)}} // Chat-Button unten rechts nicht über Feldern
  const A={x:0,y:topEdge,w:W,h:Math.max(0,botEdge-topEdge)};
  let rightEdge=W,leftEdge=0,topB=0;rects.forEach(r=>{if(r.width>W*.6){if((r.top+r.bottom)/2<H*.5)topB=Math.max(topB,r.bottom);return}const cx=(r.left+r.right)/2;if(cx>W*.5)rightEdge=Math.min(rightEdge,r.left);else if(r.top>topB-2)leftEdge=Math.max(leftEdge,r.right)});
  const B={x:leftEdge,y:topB,w:Math.max(0,rightEdge-leftEdge-10),h:(fabR&&fabR.left<rightEdge-10?Math.max(H*.4,fabR.top-12):H)-topB};
  // Band A ist nur gültig, wenn kein seitliches Panel hineinragt
  const sideIn=rects.some(r=>r.width<=W*.6&&r.bottom>A.y+8&&r.top<A.y+A.h-8&&(r.left>W*.5||r.right<W*.5));if(sideIn&&B.w>W*.35)return B;
  const score=q=>Math.min(q.w,q.h*1.25);return score(B)>score(A)*1.08?B:A}
 function mobileFrame(){cam.clearViewOffset();cam.updateProjectionMatrix();cam.updateMatrixWorld();if(!boardBox)boardBox=contentBox();if(!boardBox){cam.setViewOffset(W,H,0,0,W,H);return}
  const c=[];for(let i=0;i<8;i++){const v=new T.Vector3(i&1?boardBox.max.x:boardBox.min.x,i&2?boardBox.max.y:boardBox.min.y,i&4?boardBox.max.z:boardBox.min.z).project(cam);c.push([(v.x+1)/2*W,(1-v.y)/2*H])}
  const x0=Math.min(...c.map(p=>p[0])),x1=Math.max(...c.map(p=>p[0])),y0=Math.min(...c.map(p=>p[1])),y1=Math.max(...c.map(p=>p[1]));
  const f=freeRect();lastFree=[f.x,f.y,f.w,f.h].map(Math.round).join(',');const pad=10;const s=Math.min(1.25,(f.w-2*pad)/Math.max(1,x1-x0),(f.h-2*pad)/Math.max(1,y1-y0));const k=Math.max(.35,s);
  const cx=(x0+x1)/2,cy=(y0+y1)/2,tx=f.x+f.w/2,ty=f.y+f.h/2;cam.setViewOffset(W,H,cx-tx/k,cy-ty/k,W/k,H/k)}
 // Bedienfelder ändern ihre Höhe im Spiel (Log, Hinweise): auf dem Handy freie Fläche nachführen (mit Toleranz, damit das Brett nicht zittert)
 let mobT=0;const mobTick=()=>{if(!alive)return;mobT=setTimeout(mobTick,500);if(!full||!smallScreen())return;const prev=lastFree;const nb=contentBox();if(nb&&(!boardBox||nb.min.distanceTo(boardBox.min)+nb.max.distanceTo(boardBox.max)>.8))boardBox=nb;const f=freeRect();const now=[f.x,f.y,f.w,f.h].map(Math.round);const pv=prev.split(',').map(Number);if(prev&&now.every((v,i)=>Math.abs(v-pv[i])<20)&&boardBox)return;frame();cam.updateProjectionMatrix();dirty=true};setTimeout(mobTick,60);
 const fit=()=>{if(!full)return 1;const a=W/H,base=o.baseAspect||1.5;return a>=base?1:Math.pow(base/a,a<.8?.5:.75)};
 function placeCam(){const e=EL+pitch,Rf=R*fit(),Y=yaw+(o.yaw0||0);cam.position.set(Math.sin(Y)*Rf*Math.cos(e)+look[0],Rf*Math.sin(e)+look[1],Math.cos(Y)*Rf*Math.cos(e)+look[2]);cam.lookAt(...look)}placeCam();frame();
 scene.add(new T.HemisphereLight(0xfff3e2,0x5a3a22,full?.95:.75));
 const key=new T.DirectionalLight(0xffe2bd,full?2.3:2.0);key.position.set(-7,11,5);key.castShadow=true;const shadowSize=Math.min(renderer.capabilities.maxTextureSize,mobile?2048:4096);key.shadow.mapSize.set(shadowSize,shadowSize);const sz=o.shadow||7;
 Object.assign(key.shadow.camera,{left:-sz,right:sz,top:sz,bottom:-sz,near:1,far:40});key.shadow.bias=-.0004;key.shadow.normalBias=.02;key.shadow.radius=6;scene.add(key);
 const fill=new T.DirectionalLight(0xdfe9ff,.55);fill.position.set(7,6,-4);scene.add(fill);
 const rim=new T.DirectionalLight(0xffd3a0,.5);rim.position.set(0,5,-10);scene.add(rim);
 // Der Tisch selbst ist Teil der Szene: große Holzplatte mit Foto-Textur, warmer Lampenschein oben links, sanfte Dunkelheit nur weit außen
 if(full){const tex=own(new T.TextureLoader().load('assets/tisch-2k.jpg',()=>{dirty=true}));tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.MirroredRepeatWrapping;tex.repeat.set(3,3);tex.anisotropy=renderer.capabilities.getMaxAnisotropy();tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;
  const table=new T.Mesh(new T.PlaneGeometry(120,120),new T.MeshStandardMaterial({map:tex,color:0xf2e6d6,roughness:.6,metalness:.02}));table.rotation.x=-Math.PI/2;table.position.y=-(o.tableDrop||.55);table.receiveShadow=true;table.userData.table=true;scene.add(table);
  const lamp=new T.SpotLight(0xffd6a0,300,90,1.0,1,1.6);lamp.position.set(-22,24,-10);lamp.target.position.set(-6,0,2);scene.add(lamp,lamp.target);
  const glow=new T.PointLight(0xffc27a,50,40,1.8);glow.position.set(-14,6,-8);scene.add(glow);
  scene.fog=new T.Fog(0x2a160a,26,80);
  // Umgebungslicht (weiche Reflexe auf Lack und Holz)
  try{const pm=new T.PMREMGenerator(renderer);const es=new T.Scene();es.background=new T.Color(0x3a2415);
   const add=(c,i,x,y,z,sx,sy)=>{const m=new T.Mesh(new T.PlaneGeometry(sx,sy),new T.MeshBasicMaterial({color:c}));m.material.color.multiplyScalar(i);m.position.set(x,y,z);m.lookAt(0,0,0);es.add(m)};
   add(0xffe6c4,3,-6,10,-3,8,8);add(0xfff4e6,1.2,6,9,4,10,6);add(0xd9e6ff,.5,0,3,12,12,6);add(0x7a5030,.6,0,-5,0,20,20);
   scene.environment=own(pm.fromScene(es,.04)).texture;es.traverse(m=>{if(m.isMesh){m.geometry.dispose();m.material.dispose()}});pm.dispose()}catch(e){}}
 const pick=[],tweens=[];let dirty=true,alive=true;
 function tween(obj,to,ms,ease,done){tweens.push({obj,from:{x:obj.position.x,y:obj.position.y,z:obj.position.z},to,ms,t0:performance.now(),ease:ease||(k=>1-Math.pow(1-k,3)),done,arc:to.arc||0})}
 const anims=[];
 function loop(){if(!alive)return;requestAnimationFrame(loop);const now=performance.now();
  for(let i=tweens.length-1;i>=0;i--){const t=tweens[i],k=Math.min(1,(now-t.t0)/t.ms),e=t.ease(k);t.obj.position.set(t.from.x+(t.to.x-t.from.x)*e,t.from.y+(t.to.y-t.from.y)*e+Math.sin(k*Math.PI)*t.arc,t.from.z+(t.to.z-t.from.z)*e);dirty=true;if(k>=1){tweens.splice(i,1);t.done&&t.done()}}
  anims.forEach(f=>{if(f(now))dirty=true});
  if(dirty){renderer.render(scene,cam);dirty=false}}
 loop();
 const ray=new T.Raycaster(),v=new T.Vector2();let down=null,moved=false;
 // Kamera ist fest: kein Drehen per Ziehen (auf Wunsch von Sebi)
 el.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY];moved=false});
 el.addEventListener('pointermove',e=>{if(!down)return;if(Math.abs(e.clientX-down[0])+Math.abs(e.clientY-down[1])>12)moved=true});
 el.addEventListener('pointerup',e=>{const m=moved;down=null;if(m||!o.onPick)return;const r=el.getBoundingClientRect();v.set((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height*2-1));ray.setFromCamera(v,cam);
  const hit=ray.intersectObjects(pick,true)[0];if(!hit)return;let ob=hit.object;while(ob&&ob.userData.pick==null)ob=ob.parent;if(ob)o.onPick(ob.userData.pick,hit)});
 el.addEventListener('pointerleave',()=>{down=null});
 const onResize=()=>{[W,H]=size();if(!W)return;renderer.setSize(W,H,false);cam.aspect=W/H;frame();placeCam();cam.updateProjectionMatrix();dirty=true};
 const ro=new ResizeObserver(onResize);ro.observe(host);addEventListener('resize',onResize);
 const mat=(c,x={})=>new T.MeshStandardMaterial({color:c,roughness:.5,...x});
 const shadowed=obj=>{obj.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true}});return obj};
 const ring=(r,c)=>{const m=new T.Mesh(new T.TorusGeometry(r,.035,10,40),mat(c,{emissive:c,emissiveIntensity:.35}));m.rotation.x=Math.PI/2;return m};
 const disc=(r,c)=>{const m=new T.Mesh(new T.CylinderGeometry(r,r,.04,28),mat(c,{emissive:c,emissiveIntensity:.3,transparent:true,opacity:.9}));return m};
 const api={T,scene,cam,renderer,el,pick,tween,anims,mat,shadowed,ring,disc,own,dirty:()=>{dirty=true},destroy(){if(!alive)return;alive=false;clearTimeout(mobT);const ix=SCENES.indexOf(api);if(ix>=0)SCENES.splice(ix,1);ro.disconnect();removeEventListener('resize',onResize);owned.forEach(x=>x.dispose());owned.clear();if(key.shadow.map)key.shadow.map.dispose();renderer.dispose();el.remove();host.classList.remove('scene-host');document.body.classList.remove('has3d')}};SCENES.push(api);return api
}
// Kleine prozedurale Oberflächendetails, ohne externe Downloads und ohne Spielzustand.
function tableGrain(T,kind='wood'){
 const n=128,a=new Uint8Array(n*n*4);let seed=817;
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  seed=(seed*16807)%2147483647;const rnd=seed/2147483647-.5,xx=x/n*2*Math.PI,yy=y/n*2*Math.PI;
  const v=kind==='felt'?128+16*Math.sin(xx*31)*Math.sin(yy*29)+rnd*30:128+23*Math.sin(xx*9+1.4*Math.sin(yy*2))+10*Math.sin(xx*21+Math.sin(yy*3))+rnd*9;
  const k=(y*n+x)*4;a[k]=a[k+1]=a[k+2]=Math.max(0,Math.min(255,Math.round(v)));a[k+3]=255;
 }
 const tex=new T.DataTexture(a,n,n);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true;return tex;
}
function roundedBoardGeo(T,w,d,h,bevel=.045){
 const b=Math.min(bevel,h*.24,w*.04,d*.04),x=w/2-b,z=d/2-b,r=Math.min(.13,x*.2,z*.2),sh=new T.Shape();
 sh.moveTo(-x+r,-z);sh.lineTo(x-r,-z);sh.quadraticCurveTo(x,-z,x,-z+r);sh.lineTo(x,z-r);sh.quadraticCurveTo(x,z,x-r,z);sh.lineTo(-x+r,z);sh.quadraticCurveTo(-x,z,-x,z-r);sh.lineTo(-x,-z+r);sh.quadraticCurveTo(-x,-z,-x+r,-z);sh.closePath();
 const g=new T.ExtrudeGeometry(sh,{depth:h-2*b,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:3,curveSegments:5,steps:1});g.rotateX(-Math.PI/2);g.translate(0,-h/2+b,0);g.computeBoundingBox();g.computeBoundingSphere();return g;
}
// Holzbrett mit abgerundeten Kanten, gebeiztem Rahmen und feiner Maserung.
function woodBoard(S,w,d,top,h,color){const T=S.T;const g=new T.Group(),grain=S.own(tableGrain(T));grain.repeat.set(.65,.65);
 const base=new T.Mesh(S.own(roundedBoardGeo(T,w,d,h)),S.own(S.mat(color||0x4a2c17,{roughness:.57,bumpMap:grain,bumpScale:.035})));base.position.y=-h/2;g.add(base);
 const t=new T.Mesh(S.own(roundedBoardGeo(T,w-.3,d-.3,.06,.012)),S.own(S.mat(top,{roughness:.56,bumpMap:grain,bumpScale:.016})));t.position.y=0;g.add(t);return S.shadowed(g)}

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
