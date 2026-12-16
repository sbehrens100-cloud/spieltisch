
/* ===== Gemeinsame 3D-Basis (three.js): Szene, Licht, Kamera, Klick, Tweens ===== */
function Scene3D(host,o){
 const T=THREE,W=host.clientWidth||600,asp=o.aspect||.8,H=Math.round(W*asp);
 const renderer=new T.WebGLRenderer({antialias:true,alpha:true});renderer.setPixelRatio(Math.min(2,devicePixelRatio||1));renderer.setSize(W,H,false);
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
 const el=renderer.domElement;el.style.cssText='display:block;width:100%;height:auto;border-radius:12px;cursor:pointer;touch-action:manipulation';host.append(el);
 const scene=new T.Scene();const cam=new T.PerspectiveCamera(o.fov||34,W/H,.1,100);
 let yaw=0,pitch=0;const R=o.r||13,EL=o.el||.7,look=o.look||[0,0,0],ym=o.yawMax==null?.5:o.yawMax;
 function placeCam(){const e=EL+pitch;cam.position.set(Math.sin(yaw)*R*Math.cos(e)+look[0],R*Math.sin(e)+look[1],Math.cos(yaw)*R*Math.cos(e)+look[2]);cam.lookAt(...look)}placeCam();
 scene.add(new T.HemisphereLight(0xfff1dc,0x3a2414,.75));
 const key=new T.DirectionalLight(0xffe6c0,2.0);key.position.set(-6,10,5);key.castShadow=true;key.shadow.mapSize.set(2048,2048);const sz=o.shadow||7;
 Object.assign(key.shadow.camera,{left:-sz,right:sz,top:sz,bottom:-sz,near:1,far:40});key.shadow.bias=-.0006;key.shadow.radius=4;scene.add(key);
 const fill=new T.DirectionalLight(0xcfe3ff,.45);fill.position.set(6,5,-5);scene.add(fill);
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
 const ro=new ResizeObserver(()=>{const w=host.clientWidth;if(!w)return;const h=Math.round(w*asp);renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();dirty=true});ro.observe(host);
 const mat=(c,x={})=>new T.MeshStandardMaterial({color:c,roughness:.5,...x});
 const shadowed=obj=>{obj.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true}});return obj};
 const ring=(r,c)=>{const m=new T.Mesh(new T.TorusGeometry(r,.035,10,40),mat(c,{emissive:c,emissiveIntensity:.35}));m.rotation.x=Math.PI/2;return m};
 const disc=(r,c)=>{const m=new T.Mesh(new T.CylinderGeometry(r,r,.04,28),mat(c,{emissive:c,emissiveIntensity:.3,transparent:true,opacity:.9}));return m};
 return {T,scene,cam,renderer,el,pick,tween,anims,mat,shadowed,ring,disc,dirty:()=>{dirty=true},destroy(){alive=false;ro.disconnect();renderer.dispose();el.remove()}}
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
