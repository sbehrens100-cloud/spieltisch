
/* ===== Race & Roll in 3D ===== */
function Ludo3D(host,onPick){
 const S=Scene3D(host,{aspect:.9,r:21,el:.84,look:[0,0,.2],yawMax:.4,shadow:8,onPick});const T=S.T;
 const C=1,ofs=5;const xz=([x,y])=>[(x-ofs)*C,(y-ofs)*C];
 S.scene.add(woodBoard(S,12.2,12.2,0xe6d5b0,.5,0x5a3a22));
 const COL=LCOL.map(c=>new T.Color(c));
 const cell=(x,z,c,emiss)=>{const m=new T.Mesh(new T.CylinderGeometry(.4,.4,.05,32),S.mat(c,{roughness:.45}));m.position.set(x,.05,z);m.receiveShadow=true;m.castShadow=true;S.scene.add(m);return m};
 LPATH.forEach((p,i)=>{const [x,z]=xz(p);const st=[0,10,20,30].indexOf(i);cell(x,z,st>=0?COL[st]:0xfffaf0)});
 LGOAL.forEach((g,pi)=>g.forEach(p=>{const [x,z]=xz(p);cell(x,z,COL[pi].clone().lerp(new T.Color(0xffffff),.15))}));
 LHOME.forEach((g,pi)=>{const mx=Math.min(...g.map(c=>c[0])),my=Math.min(...g.map(c=>c[1]));const [x,z]=xz([mx+.5,my+.5]);
  const pad=new T.Mesh(new T.BoxGeometry(2.6,.04,2.6),S.mat(COL[pi].clone().lerp(new T.Color(0xe6d5b0),.55)));pad.position.set(x,.04,z);pad.receiveShadow=true;S.scene.add(pad);g.forEach(p=>{const [a,b]=xz(p);cell(a,b,COL[pi])})});
 const pg=pawnGeo(T,1.05);const pawns=[];
 for(let pi=0;pi<4;pi++)for(let k=0;k<4;k++){const m=new T.Mesh(pg,new T.MeshPhysicalMaterial({color:COL[pi],roughness:.35,clearcoat:.6,clearcoatRoughness:.25}));S.shadowed(m);m.userData.pick={pi,k};const rg=S.ring(.42,0x7fd196);rg.visible=false;rg.position.y=.03;m.add(rg);m.userData.ring=rg;S.scene.add(m);S.pick.push(m);pawns.push(m)}
 const die=dieMesh(S,.7);die.position.set(0,.45,0);die.userData.pick={die:true};S.scene.add(die);S.pick.push(die);
 let bob=0;S.anims.push(now=>{let any=false;pawns.forEach(m=>{if(m.userData.can){m.position.y=.08+Math.abs(Math.sin(now/260))*.18;any=true}});return any});
 let spin=null;S.anims.push(now=>{if(!spin)return false;const k=Math.min(1,(now-spin.t0)/520);die.rotation.set(spin.a[0]+(1-k)*8,spin.a[1]+(1-k)*6,spin.a[2]);die.position.y=.45+Math.sin(k*Math.PI)*.9;if(k>=1){die.rotation.set(...spin.a);spin=null}return true});
 let coords=null;
 function update(P,canSet,dieVal,cur,instant){coords=coords||P.map(()=>[]);
  P.forEach((p,pi)=>p.pcs.forEach((r,k)=>{const m=pawns[pi*4+k];let c;if(r<0)c=LHOME[pi][k];else if(r>=40)c=LGOAL[pi][r-40];else c=LPATH[(pi*10+r)%40];const [x,z]=xz(c);
   const can=!!(canSet&&canSet.has(pi*4+k));m.userData.can=can;m.userData.ring.visible=can;if(!can)m.position.y=.08;
   if(instant||(Math.abs(m.position.x-x)<.001&&Math.abs(m.position.z-z)<.001))m.position.set(x,.08,z);else S.tween(m,{x,y:.08,z,arc:.45},170)}));
  if(dieVal&&dieVal!==update.last){update.last=dieVal;spin={a:DIE_UP[dieVal],t0:performance.now()}}
  S.dirty()}
 return {update,rollFx(){},destroy:S.destroy}
}
