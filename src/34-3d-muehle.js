
/* ===== Mühle in 3D ===== */
function Mill3D(host,onPick){
 const S=Scene3D(host,{aspect:.86,r:15,el:.9,look:[0,0,.1],yawMax:.45,shadow:6,onPick});const T=S.T;
 const sc=1.15,xz=i=>[(MXY[i][0]-3)*sc,(MXY[i][1]-3)*sc];
 S.scene.add(woodBoard(S,8.6,8.6,0xd8b98a,.5,0x5a3a22));
 const line=S.mat(0x3b2414,{roughness:.7});
 const seg=(a,b)=>{const [x1,z1]=xz(a),[x2,z2]=xz(b);const L=Math.hypot(x2-x1,z2-z1);const m=new T.Mesh(new T.BoxGeometry(L,.03,.08),line);m.position.set((x1+x2)/2,.035,(z1+z2)/2);m.rotation.y=-Math.atan2(z2-z1,x2-x1);S.scene.add(m)};
 for(let k=0;k<3;k++)for(let i=0;i<8;i++)seg(8*k+i,8*k+(i+1)%8);[[1,9],[9,17],[3,11],[11,19],[5,13],[13,21],[7,15],[15,23]].forEach(([a,b])=>seg(a,b));
 const spots=[];for(let i=0;i<24;i++){const [x,z]=xz(i);const d=new T.Mesh(new T.CylinderGeometry(.16,.16,.04,24),line);d.position.set(x,.04,z);S.scene.add(d);
  const hit=new T.Mesh(new T.CylinderGeometry(.5,.5,.3,16),S.mat(0xffffff,{transparent:true,opacity:0}));hit.position.set(x,.15,z);hit.userData.pick=i;S.scene.add(hit);S.pick.push(hit);spots.push(hit)}
 const stoneGeo=new T.LatheGeometry([[0,0],[.34,0],[.4,.05],[.42,.14],[.38,.22],[.3,.26],[0,.27]].map(([x,y])=>new T.Vector2(x,y)),40);
 const mW=new T.MeshPhysicalMaterial({color:0xf1e6d0,roughness:.35,clearcoat:.5}),mB=new T.MeshPhysicalMaterial({color:0x2a1a10,roughness:.4,clearcoat:.5});
 const stones=new T.Group(),hl=new T.Group();S.scene.add(stones,hl);
 function update(B,sel,can,removing,millCells){stones.clear();hl.clear();
  B.forEach((v,i)=>{if(!v)return;const [x,z]=xz(i);const m=new T.Mesh(stoneGeo,v===1?mW:mB);m.position.set(x,.05,z);S.shadowed(m);stones.add(m);
   if(i===sel){const r=S.ring(.5,0x3f8a52);r.position.set(x,.1,z);hl.add(r)}if(millCells&&millCells.includes(i)){const r=S.ring(.5,0xd9b46a);r.position.set(x,.1,z);hl.add(r)}});
  (can||[]).forEach(i=>{const [x,z]=xz(i);if(B[i]){const r=S.ring(.5,removing?0xd63a2a:0x3f8a52);r.position.set(x,.1,z);hl.add(r)}else{const d=S.disc(.17,0x3f8a52);d.position.set(x,.07,z);hl.add(d)}});
  S.dirty()}
 return {update,destroy:S.destroy}
}
