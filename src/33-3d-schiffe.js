
/* ===== Fleet Battle in 3D: zwei Meere auf dem Tisch, echte Schiffsmodelle ===== */
function shipMesh(S,len,name){const T=S.T,g=new T.Group();const grey=S.mat(0x7d868c,{roughness:.55,metalness:.25}),dark=S.mat(0x4b5358,{roughness:.6,metalness:.3}),deck=S.mat(0x9aa3a8,{roughness:.7});
 const L=len*.96,W=.56;
 const hull=new T.Shape();hull.moveTo(-L/2,-W/2);hull.lineTo(L/2-.45,-W/2);hull.quadraticCurveTo(L/2,0,L/2-.45,W/2);hull.lineTo(-L/2,W/2);hull.lineTo(-L/2,-W/2);
 const h=new T.Mesh(new T.ExtrudeGeometry(hull,{depth:.22,bevelEnabled:true,bevelThickness:.04,bevelSize:.05,bevelSegments:2}),grey);h.rotation.x=-Math.PI/2;h.position.y=.02;g.add(h);
 const d=new T.Mesh(new T.BoxGeometry(L-.5,.04,W-.14),deck);d.position.set(-.1,.27,0);g.add(d);
 if(len>=3){const b=new T.Mesh(new T.BoxGeometry(len>=5?1.1:.7,.28,W-.24),grey);b.position.set(-.1,.42,0);g.add(b);const br=new T.Mesh(new T.BoxGeometry(.4,.2,W-.3),dark);br.position.set(-.1,.65,0);g.add(br)}
 if(len>=4){const f=new T.Mesh(new T.CylinderGeometry(.07,.09,.4,14),dark);f.position.set(-.55,.75,0);g.add(f)}
 if(len>=5){const f2=new T.Mesh(new T.CylinderGeometry(.07,.09,.35,14),dark);f2.position.set(.35,.72,0);g.add(f2)}
 const turret=(x)=>{const t=new T.Mesh(new T.CylinderGeometry(.14,.16,.12,18),dark);t.position.set(x,.35,0);g.add(t);const gun=new T.Mesh(new T.CylinderGeometry(.025,.025,.4,8),dark);gun.rotation.z=Math.PI/2;gun.position.set(x+.25,.38,0);g.add(gun)};
 if(len>=4)turret(L/2-.7);if(len>=5)turret(-L/2+.5);if(len===3)turret(L/2-.6);
 if(len===2){const c=new T.Mesh(new T.BoxGeometry(.4,.18,.3),dark);c.position.set(-.1,.37,0);g.add(c)}
 const mast=new T.Mesh(new T.CylinderGeometry(.015,.02,.5,6),dark);mast.position.set(-.1,.95,0);g.add(mast);
 return S.shadowed(g)}
function Fleet3D(host,onPick){
 const S=Scene3D(host,{aspect:.55,r:24.5,el:.9,look:[0,0,1.2],yawMax:.12,pitchMax:.08,shadow:14,fov:36,onPick});const T=S.T;
 const GAP=12.2,C=1;const x0=(side)=>(side?GAP/2:-GAP/2)-4.5;const cellXZ=(side,i)=>[x0(side)+(i%10)*C,(Math.floor(i/10)-4.5)*C];
 const water=S.mat(0x1f5a86,{roughness:.25,metalness:.15});const frameMat=S.mat(0x4a2c17,{roughness:.55});
 const boards=[0,1].map(side=>{const g=new T.Group();const fr=new T.Mesh(new T.BoxGeometry(11.2,.5,11.2),frameMat);fr.position.set(x0(side)+4.5,-.26,0);S.shadowed(fr);g.add(fr);
  const sea=new T.Mesh(new T.BoxGeometry(10.3,.08,10.3),water);sea.position.set(x0(side)+4.5,0,0);sea.receiveShadow=true;g.add(sea);
  const lines=new T.Group();for(let k=0;k<=10;k++){const a=new T.Mesh(new T.BoxGeometry(10.3,.02,.04),S.mat(0x8fc3e8,{transparent:true,opacity:.4}));a.position.set(x0(side)+4.5,.06,k-5);lines.add(a);const b=new T.Mesh(new T.BoxGeometry(.04,.02,10.3),S.mat(0x8fc3e8,{transparent:true,opacity:.4}));b.position.set(x0(side)+k-.5,.06,0);lines.add(b)}g.add(lines);
  const cells=[];for(let i=0;i<100;i++){const [x,z]=cellXZ(side,i);const m=new T.Mesh(new T.BoxGeometry(C,.02,C),S.mat(0x1f5a86,{transparent:true,opacity:0}));m.position.set(x,.05,z);m.userData.pick={side,i};g.add(m);cells.push(m);if(!side)S.pick.push(m)}
  S.scene.add(g);return {g,cells,marks:new T.Group(),ships:new T.Group()}});
 boards.forEach(b=>{S.scene.add(b.marks,b.ships)});
 const pegR=S.mat(0xd63a2a,{emissive:0xff3b1f,emissiveIntensity:.6}),pegW=S.mat(0xf3ead6,{roughness:.6});
 function ships(side,bd,reveal){const b=boards[side];b.ships.clear();bd.ships.forEach(s=>{const sunk=s.hits===s.len;if(!reveal&&!sunk)return;const m=shipMesh(S,s.len,s.name);const first=s.cells[0],last=s.cells[s.cells.length-1];const [x1,z1]=cellXZ(side,first),[x2,z2]=cellXZ(side,last);m.position.set((x1+x2)/2,sunk?-.12:0,(z1+z2)/2);if(!s.h)m.rotation.y=Math.PI/2;if(sunk){m.rotation.z=(s.h?1:0)*.25;m.rotation.x=(s.h?0:1)*.25;m.traverse(o=>{if(o.isMesh)o.material=S.mat(0x3a3f43,{roughness:.8})})}b.ships.add(m)})}
 function marks(side,bd){const b=boards[side];b.marks.clear();bd.shot.forEach((s,i)=>{if(!s)return;const [x,z]=cellXZ(side,i);const hit=bd.occ[i]>=0;const m=new T.Mesh(new T.CylinderGeometry(.12,.1,hit?.5:.25,14),hit?pegR:pegW);m.position.set(x,hit?.3:.15,z);m.castShadow=true;b.marks.add(m);
  if(hit){const fl=new T.Mesh(new T.ConeGeometry(.16,.4,10),S.mat(0xff9a2e,{emissive:0xff6a00,emissiveIntensity:.9,transparent:true,opacity:.85}));fl.position.set(x,.75,z);fl.userData.flame=true;b.marks.add(fl)}})}
 S.anims.push(now=>{let any=false;boards.forEach(b=>b.marks.children.forEach(m=>{if(m.userData.flame){m.scale.y=.8+Math.sin(now/90+m.position.x*7)*.25;any=true}}));return any});
 function update(foe,mine,over){ships(0,foe,over);ships(1,mine,true);marks(0,foe);marks(1,mine);S.dirty()}
 return {update,destroy:S.destroy}
}
