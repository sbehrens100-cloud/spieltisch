
/* ===== Echtes 3D-Schach mit three.js (WebGL): gedrechselte Figuren, Licht, Schatten ===== */
function webglOK(){try{const c=document.createElement('canvas');return !!(window.THREE&&(c.getContext('webgl2')||c.getContext('webgl')))}catch(e){return false}}
function Chess3D(host,onSquare){
 const SC=Scene3D(host,{r:19,el:.7,top:-.1,look:[0,.3,.2],yawMax:.6,pitchMax:.3,shadow:6,onPick:i=>onSquare(i)});const T=SC.T,scene=SC.scene;
 // Brett
 const S=1,half=4;const frame=new T.Mesh(new T.BoxGeometry(8*S+1.1,.5,8*S+1.1),new T.MeshStandardMaterial({color:0x4a2c17,roughness:.55,metalness:.05}));frame.position.y=-.26;frame.receiveShadow=true;frame.castShadow=true;scene.add(frame);
 const edge=new T.Mesh(new T.BoxGeometry(8*S+.3,.52,8*S+.3),new T.MeshStandardMaterial({color:0x2b190c,roughness:.6}));edge.position.y=-.255;scene.add(edge);
 const mL=new T.MeshStandardMaterial({color:0xf0e3c6,roughness:.45}),mD=new T.MeshStandardMaterial({color:0x5c4330,roughness:.5});
 const squares=[];for(let i=0;i<64;i++){const r=i>>3,c=i&7;const m=new T.Mesh(new T.BoxGeometry(S,.06,S),((r+c)%2?mD:mL).clone());m.position.set((c-3.5)*S,0,(r-3.5)*S);m.receiveShadow=true;m.userData.pick=i;m.userData.base=m.material.color.clone();scene.add(m);squares.push(m);SC.pick.push(m)}
 // Staunton-Figuren: Drehprofile (Radius 0..40, Höhe 118=Fuß .. 0=Spitze)
 const ST={
  p:[[0,118],[30,118],[32,112],[27,106],[22,100],[17,96],[13,82],[11,70],[19,64],[19,58],[11,54],[0,52]],
  r:[[0,118],[32,118],[34,112],[28,106],[22,100],[17,92],[15,60],[18,54],[26,50],[26,30],[19,30],[19,40],[0,40]],
  b:[[0,118],[32,118],[34,112],[28,106],[22,100],[17,96],[13,78],[11,66],[19,60],[19,54],[11,50],[16,42],[16,30],[10,18],[0,14]],
  q:[[0,118],[34,118],[36,112],[30,106],[24,100],[19,96],[15,76],[13,62],[21,56],[21,50],[13,46],[17,36],[22,26],[18,22],[0,22]],
  k:[[0,118],[34,118],[36,112],[30,106],[24,100],[19,96],[15,76],[13,62],[21,56],[21,50],[13,46],[17,36],[22,28],[14,24],[0,24]]};
 const PH=1.62/118,PR=.5/40,Y=y=>(118-y)*PH,R=r=>r*PR;
 const geo={};for(const t in ST)geo[t]=new T.LatheGeometry(ST[t].map(([x,y])=>new T.Vector2(R(x),Y(y))),48);
 {const sh=new T.Shape();const pts=[[30,118],[70,118],[72,108],[62,100],[62,92],[66,82],[72,70],[76,58],[74,46],[70,36],[66,28],[60,20],[56,30],[50,24],[46,34],[40,42],[34,52],[30,62],[28,70],[32,74],[40,72],[44,78],[40,88],[38,100],[28,108]];
  pts.forEach(([x,y],i)=>{const X=R(x-50),Yv=Y(y);i?sh.lineTo(X,Yv):sh.moveTo(X,Yv)});sh.closePath();
  const g=new T.ExtrudeGeometry(sh,{depth:.2,bevelEnabled:true,bevelThickness:.06,bevelSize:.05,bevelSegments:4});g.translate(0,0,-.1);geo.n=g;
  geo.nb=new T.LatheGeometry([[0,118],[32,118],[34,112],[28,106],[22,100],[0,100]].map(([x,y])=>new T.Vector2(R(x),Y(y))),48)}
 const matW=new T.MeshPhysicalMaterial({color:0xeadbb8,roughness:.42,clearcoat:.5,clearcoatRoughness:.3}),matB=new T.MeshPhysicalMaterial({color:0x5a3a24,roughness:.45,clearcoat:.5,clearcoatRoughness:.3});
 const pieces=new T.Group();scene.add(pieces);
 const pos=i=>[((i&7)-3.5)*S,0,((i>>3)-3.5)*S];
 function mkPiece(p){const t=p.toLowerCase(),w=isW(p),m=w?matW:matB;const obj=new T.Group();
  const sph=(r,y,x=0,z=0)=>{const q=new T.Mesh(new T.SphereGeometry(r,28,18),m);q.position.set(x,y,z);return q};
  if(t==='n'){const h=new T.Mesh(geo.n,m);h.rotation.y=w?-Math.PI/2:Math.PI/2;obj.add(new T.Mesh(geo.nb,m),h);obj.add(sph(R(2.2),Y(38),w?-R(8):R(8),w?-R(12):R(12)))}
  else{obj.add(new T.Mesh(geo[t],m));
   if(t==='p')obj.add(sph(R(11.5),Y(42)));
   if(t==='r'){for(let k=0;k<6;k++){const a=k/6*Math.PI*2;const b=new T.Mesh(new T.BoxGeometry(R(8),R(9),R(8)),m);b.position.set(Math.cos(a)*R(22),Y(34),Math.sin(a)*R(22));b.rotation.y=-a;obj.add(b)}}
   if(t==='b'){obj.add(sph(R(5),Y(8)));const cut=new T.Mesh(new T.BoxGeometry(R(3),R(14),R(40)),new T.MeshStandardMaterial({color:w?0x8a7452:0x0e0804,roughness:.6}));cut.position.y=Y(32);cut.rotation.y=.6;cut.scale.z=.5;obj.add(cut)}
   if(t==='q'){obj.add(sph(R(6.5),Y(12)));for(let k=0;k<8;k++){const a=k/8*Math.PI*2;obj.add(sph(R(3.4),Y(24),Math.cos(a)*R(18),Math.sin(a)*R(18)))}}
   if(t==='k'){const c1=new T.Mesh(new T.BoxGeometry(R(5),R(22),R(5)),m),c2=new T.Mesh(new T.BoxGeometry(R(16),R(5),R(5)),m);c1.position.y=Y(12);c2.position.y=Y(11);obj.add(c1,c2)}}
  obj.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});return obj}
 const dots=new T.Group();scene.add(dots);const dotGeo=new T.CylinderGeometry(.13,.13,.04,24),ringGeo=new T.TorusGeometry(.4,.04,12,40),dotMat=new T.MeshStandardMaterial({color:0x2f6b3f,roughness:.5,transparent:true,opacity:.85});
 function update(b,sel,last,chk,targets){
  pieces.clear();b.forEach((p,i)=>{if(!p)return;const o=mkPiece(p);const [x,y,z]=pos(i);o.position.set(x,y,z);o.userData.pick=i;pieces.add(o);
   if(last&&i===last.t&&!last.done){const [fx,,fz]=pos(last.f);o.position.set(fx,0,fz);SC.tween(o,{x,y:0,z,arc:.35},260);last.done=true}});
  squares.forEach((m,i)=>{const c=m.userData.base.clone();if(last&&(i===last.f||i===last.t))c.lerp(new T.Color(0xe8732e),.6);if(i===sel)c.lerp(new T.Color(0x3f8a52),.5);if(i===chk)c.lerp(new T.Color(0xd63a2a),.6);m.material.color.copy(c)});
  dots.clear();(targets||[]).forEach(({t,cap})=>{const [x,,z]=pos(t);const d=new T.Mesh(cap?ringGeo:dotGeo,dotMat);if(cap)d.rotation.x=Math.PI/2;d.position.set(x,cap?.05:.05,z);dots.add(d)});
  SC.dirty()}
 SC.pick.push(pieces);
 return {update,destroy:SC.destroy}
}
