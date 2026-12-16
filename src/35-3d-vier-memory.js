
/* ===== Connect Four Lines in 3D: stehender Rahmen mit echten Löchern, fallende Scheiben ===== */
function C4_3D(host,onPick){
 const S=Scene3D(host,{aspect:.8,r:14,el:.3,look:[0,3.3,0],yawMax:.45,shadow:7,onPick});const T=S.T;
 const front=new T.DirectionalLight(0xfff1dc,.9);front.position.set(2,6,12);S.scene.add(front);
 const CW=1,R=.42,W=7*CW+.6,H=6*CW+.6;
 // Tischschatten-Platte + Standfüße
 const base=new T.Mesh(new T.BoxGeometry(W+1.2,.3,1.6),S.mat(0x1f4a7e,{roughness:.5}));base.position.y=.15;S.shadowed(base);S.scene.add(base);
 const blue=S.mat(0x3570b8,{roughness:.45});
 const plate=(z)=>{const sh=new T.Shape();sh.moveTo(-W/2,0);sh.lineTo(W/2,0);sh.lineTo(W/2,H);sh.lineTo(-W/2,H);sh.closePath();
  for(let c=0;c<7;c++)for(let r=0;r<6;r++){const p=new T.Path();p.absarc((c-3)*CW,(5-r)*CW+.8,R,0,Math.PI*2,true);sh.holes.push(p)}
  const m=new T.Mesh(new T.ExtrudeGeometry(sh,{depth:.12,bevelEnabled:true,bevelThickness:.02,bevelSize:.02,bevelSegments:2}),blue);m.position.set(0,.3,z);S.shadowed(m);S.scene.add(m);return m};
 plate(.18);plate(-.3);
 // Seitenwände + Trennstege
 const side=(x)=>{const m=new T.Mesh(new T.BoxGeometry(.14,H,.6),blue);m.position.set(x,.3+H/2,0);S.shadowed(m);S.scene.add(m)};side(-W/2+.07);side(W/2-.07);
 for(let c=1;c<7;c++){const m=new T.Mesh(new T.BoxGeometry(.06,H-.2,.46),S.mat(0x244d80));m.position.set((c-3.5)*CW,.3+H/2,0);S.scene.add(m)}
 // Klickbare Spalten
 for(let c=0;c<7;c++){const m=new T.Mesh(new T.BoxGeometry(CW,H+1,1.2),S.mat(0xffffff,{transparent:true,opacity:0}));m.position.set((c-3)*CW,.3+H/2+.5,0);m.userData.pick=c;S.scene.add(m);S.pick.push(m)}
 const discGeo=new T.CylinderGeometry(R-.04,R-.04,.34,36);const mR=new T.MeshPhysicalMaterial({color:0xd8402f,roughness:.35,clearcoat:.6,emissive:0x5a1208,emissiveIntensity:.25}),mY=new T.MeshPhysicalMaterial({color:0xf0c04a,roughness:.35,clearcoat:.6,emissive:0x5a4208,emissiveIntensity:.25});
 const discs=new T.Group();S.scene.add(discs);const placed=new Map();
 const pos=(r,c)=>[(c-3)*CW,(5-r)*CW+.8+.3,0];
 function update(B,lastI,win){B.forEach((v,i)=>{if(!v)return;const r=Math.floor(i/7),c=i%7;let d=placed.get(i);if(!d){d=new T.Mesh(discGeo,v===1?mR:mY);d.rotation.x=Math.PI/2;S.shadowed(d);const [x,y,z]=pos(r,c);if(i===lastI){d.position.set(x,H+1.2,z);S.tween(d,{x,y,z},420,k=>k*k)}else d.position.set(x,y,z);discs.add(d);placed.set(i,d)}
   if(win&&win.includes(i)){d.material=d.material.clone();d.material.emissive=new T.Color(0xffffff);d.material.emissiveIntensity=.45}});
  if(!B.some(Boolean)){discs.clear();placed.clear()}S.dirty()}
 return {update,destroy:S.destroy}
}

/* ===== Match Pairs in 3D: Karten liegen auf dem Tisch und drehen sich um ===== */
function Pairs3D(host,onPick){
 const S=Scene3D(host,{aspect:.8,r:15,el:.95,look:[0,0,.4],yawMax:.35,shadow:8,onPick});const T=S.T;
 const COLS=6,CW=1.35,CH=1.8,GX=1.55,GY=2.0;
 const faceTex=s=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle='#fffaf0';g.fillRect(0,0,256,256);g.strokeStyle='#d9c49a';g.lineWidth=10;g.strokeRect(14,14,228,228);g.font='140px serif';g.textAlign='center';g.textBaseline='middle';g.fillText(s,128,140);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t};
 const backTex=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle='#2f6b3f';g.fillRect(0,0,256,256);g.strokeStyle='#285c36';g.lineWidth=8;for(let i=-256;i<512;i+=24){g.beginPath();g.moveTo(i,0);g.lineTo(i+256,256);g.stroke()}g.strokeStyle='#f3ead6';g.lineWidth=12;g.strokeRect(16,16,224,224);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t})();
 const edge=S.mat(0xe8dcc0,{roughness:.7});const cards=[];let built=false;
 function build(list){list.forEach((c,i)=>{const mats=[edge,edge,new T.MeshStandardMaterial({map:faceTex(c.s),roughness:.6}),new T.MeshStandardMaterial({map:backTex,roughness:.6}),edge,edge];
   const m=new T.Mesh(new T.BoxGeometry(CW,.06,CH),mats);const col=i%COLS,row=Math.floor(i/COLS);m.position.set((col-(COLS-1)/2)*GX,.03,(row-1.5)*GY);m.rotation.x=0;m.rotation.z=Math.PI;m.userData.pick=i;S.shadowed(m);S.scene.add(m);S.pick.push(m);cards.push(m)});built=true}
 S.anims.push(now=>{let any=false;cards.forEach(m=>{const tgt=m.userData.up?0:Math.PI;const d=tgt-m.rotation.z;if(Math.abs(d)>.01){m.rotation.z+=d*.18;m.position.y=.03+Math.abs(Math.sin(m.rotation.z))*.5;any=true}else{m.rotation.z=tgt;m.position.y=.03}});return any});
 function update(list){if(!built)build(list);list.forEach((c,i)=>{const m=cards[i];m.userData.up=c.up||c.gone;m.visible=!c.gone;});S.dirty()}
 return {update,destroy:S.destroy}
}
