
/* ===== Echtes 3D-Schach mit three.js (WebGL): gedrechselte Figuren, Licht, Schatten ===== */
function webglOK(){try{const c=document.createElement('canvas');return !!(window.THREE&&(c.getContext('webgl2')||c.getContext('webgl')))}catch(e){return false}}
function Chess3D(host,onSquare){
 const T=THREE,W=host.clientWidth||600,H=Math.round(W*0.82);
 const renderer=new T.WebGLRenderer({antialias:true,alpha:true});renderer.setPixelRatio(Math.min(2,devicePixelRatio||1));renderer.setSize(W,H);
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
 renderer.domElement.style.cssText='display:block;width:100%;height:auto;border-radius:12px;cursor:pointer;touch-action:manipulation';host.append(renderer.domElement);
 const scene=new T.Scene();
 const cam=new T.PerspectiveCamera(34,W/H,.1,100);let yaw=0,pitch=0;
 function placeCam(){const r=13.2,el=.8+pitch;cam.position.set(Math.sin(yaw)*r*Math.cos(el),r*Math.sin(el),Math.cos(yaw)*r*Math.cos(el));cam.lookAt(0,.2,.3)}placeCam();
 // Licht: warme Tischlampe von oben links + weiches Umgebungslicht
 scene.add(new T.HemisphereLight(0xfff1dc,0x3a2414,.75));
 const key=new T.DirectionalLight(0xffe6c0,2.1);key.position.set(-5,9,4);key.castShadow=true;key.shadow.mapSize.set(2048,2048);
 Object.assign(key.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:1,far:30});key.shadow.bias=-.0006;key.shadow.radius=4;scene.add(key);
 const fill=new T.DirectionalLight(0xcfe3ff,.5);fill.position.set(6,5,-5);scene.add(fill);
 // Brett
 const S=1,half=4;const frame=new T.Mesh(new T.BoxGeometry(8*S+1.1,.5,8*S+1.1),new T.MeshStandardMaterial({color:0x4a2c17,roughness:.55,metalness:.05}));frame.position.y=-.26;frame.receiveShadow=true;frame.castShadow=true;scene.add(frame);
 const edge=new T.Mesh(new T.BoxGeometry(8*S+.3,.52,8*S+.3),new T.MeshStandardMaterial({color:0x2b190c,roughness:.6}));edge.position.y=-.255;scene.add(edge);
 const mL=new T.MeshStandardMaterial({color:0xecd8b2,roughness:.5}),mD=new T.MeshStandardMaterial({color:0x9c6a3c,roughness:.5});
 const squares=[];for(let i=0;i<64;i++){const r=i>>3,c=i&7;const m=new T.Mesh(new T.BoxGeometry(S,.06,S),((r+c)%2?mD:mL).clone());m.position.set((c-3.5)*S,0,(r-3.5)*S);m.receiveShadow=true;m.userData.i=i;m.userData.base=m.material.color.clone();scene.add(m);squares.push(m)}
 // Figuren-Geometrie (Lathe aus den Profilen, Springer extrudiert)
 const geo={};const PH=1.5,PR=.46;const prof=(t)=>CH_PROFILE[t].map(([x,y])=>new T.Vector2((x-50)/40*PR,(118-y)/118*PH));
 for(const t of 'prbqk'){geo[t]=new T.LatheGeometry(prof(t),40)}
 {const sh=new T.Shape();
  // Springer: Umriss aus dem SVG-Pfad in Punkte wandeln
  const pts=[[30,118],[72,118],[74,108],[64,102],[64,90],[68,82],[74,74],[82,66],[84,56],[80,46],[76,30],[68,36],[62,24],[54,32],[42,36],[30,46],[28,58],[30,68],[40,62],[44,68],[36,78],[34,88],[36,102],[28,108]];
  pts.forEach(([x,y],i)=>{const X=(x-50)/40*PR,Y=(118-y)/118*PH;i?sh.lineTo(X,Y):sh.moveTo(X,Y)});sh.closePath();
  const g=new T.ExtrudeGeometry(sh,{depth:.22,bevelEnabled:true,bevelThickness:.05,bevelSize:.04,bevelSegments:3});g.translate(0,0,-.11);geo.n=g;
  const base=new T.LatheGeometry([new T.Vector2(0,0),new T.Vector2(.4,0),new T.Vector2(.42,.1),new T.Vector2(.3,.16),new T.Vector2(0,.16)],32);geo.nb=base}
 const matW=new T.MeshStandardMaterial({color:0xf3e6c8,roughness:.38,metalness:.05}),matB=new T.MeshStandardMaterial({color:0x3a2416,roughness:.42,metalness:.08});
 const pieces=new T.Group();scene.add(pieces);
 const pos=i=>[((i&7)-3.5)*S,0,((i>>3)-3.5)*S];
 function mkPiece(p){const t=p.toLowerCase(),w=isW(p),m=w?matW:matB;let obj;
  if(t==='n'){obj=new T.Group();const b=new T.Mesh(geo.nb,m);const h=new T.Mesh(geo.n,m);h.rotation.y=w?-Math.PI/2:Math.PI/2;obj.add(b,h);obj.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}})}
  else{obj=new T.Group();const body=new T.Mesh(geo[t],m);obj.add(body);const Y=y=>(118-y)/118*PH,R=r=>r/40*PR;
   if(t==='p')obj.add(sph(R(11.5),Y(36)));if(t==='b')obj.add(sph(R(5.5),Y(12)));if(t==='q'){obj.add(sph(R(6.5),Y(12)));for(let k=0;k<5;k++){const a=k/5*Math.PI*2;const b=sph(R(4),Y(24));b.position.x=Math.cos(a)*R(14);b.position.z=Math.sin(a)*R(14);obj.add(b)}}
   if(t==='k'){const c1=new T.Mesh(new T.BoxGeometry(R(5),R(20),R(5)),m),c2=new T.Mesh(new T.BoxGeometry(R(16),R(5),R(5)),m);c1.position.y=Y(12);c2.position.y=Y(11);obj.add(c1,c2)}
   obj.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}})
   function sph(r,y){const q=new T.Mesh(new T.SphereGeometry(r,24,16),m);q.position.y=y;return q}}
  return obj}
 const dots=new T.Group();scene.add(dots);const dotGeo=new T.CylinderGeometry(.13,.13,.04,24),ringGeo=new T.TorusGeometry(.4,.04,12,40),dotMat=new T.MeshStandardMaterial({color:0x2f6b3f,roughness:.5,transparent:true,opacity:.85});
 let anim=null,dirty=true;
 function update(b,sel,last,chk,targets){
  pieces.clear();b.forEach((p,i)=>{if(!p)return;const o=mkPiece(p);const [x,y,z]=pos(i);o.position.set(x,y,z);o.userData.i=i;pieces.add(o);
   if(last&&i===last.t&&!last.done){const [fx,,fz]=pos(last.f);o.position.set(fx,0,fz);anim={o,fx,fz,tx:x,tz:z,t0:performance.now()};last.done=true}});
  squares.forEach((m,i)=>{const c=m.userData.base.clone();if(last&&(i===last.f||i===last.t))c.lerp(new T.Color(0xd9b46a),.45);if(i===sel)c.lerp(new T.Color(0x3f8a52),.5);if(i===chk)c.lerp(new T.Color(0xd63a2a),.6);m.material.color.copy(c)});
  dots.clear();(targets||[]).forEach(({t,cap})=>{const [x,,z]=pos(t);const d=new T.Mesh(cap?ringGeo:dotGeo,dotMat);if(cap)d.rotation.x=Math.PI/2;d.position.set(x,cap?.05:.05,z);dots.add(d)});
  dirty=true}
 function loop(){requestAnimationFrame(loop);if(anim){const k=Math.min(1,(performance.now()-anim.t0)/260),e=1-Math.pow(1-k,3);anim.o.position.set(anim.fx+(anim.tx-anim.fx)*e,Math.sin(k*Math.PI)*.35,anim.fz+(anim.tz-anim.fz)*e);dirty=true;if(k>=1)anim=null}
  if(dirty){renderer.render(scene,cam);dirty=false}}
 loop();
 // Klick -> Feld (Raycast); leichtes Drehen per Ziehen
 const ray=new T.Raycaster(),v=new T.Vector2();let down=null,moved=false;
 const el=renderer.domElement;
 el.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY,yaw,pitch];moved=false});
 el.addEventListener('pointermove',e=>{if(!down)return;const dx=e.clientX-down[0],dy=e.clientY-down[1];if(Math.abs(dx)+Math.abs(dy)>6){moved=true;yaw=Math.max(-.6,Math.min(.6,down[2]+dx*.005));pitch=Math.max(-.25,Math.min(.3,down[3]-dy*.004));placeCam();dirty=true}});
 el.addEventListener('pointerup',e=>{const wasMoved=moved;down=null;if(wasMoved)return;const r=el.getBoundingClientRect();v.set((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height*2-1));ray.setFromCamera(v,cam);
  const hit=ray.intersectObjects([...squares,...pieces.children],true)[0];if(!hit)return;let o=hit.object;while(o&&o.userData.i==null)o=o.parent;if(o)onSquare(o.userData.i)});
 el.addEventListener('pointerleave',()=>{down=null});
 const ro=new ResizeObserver(()=>{const w=host.clientWidth;if(!w)return;const h=Math.round(w*.82);renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();dirty=true});ro.observe(host);
 return {update,destroy(){ro.disconnect();renderer.dispose();el.remove()}}
}
