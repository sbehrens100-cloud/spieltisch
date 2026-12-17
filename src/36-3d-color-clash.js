
/* ===== Color Clash in 3D: Filzmatte, Stapel, eigene Hand im Fächer, Gegner mit verdeckten Karten ===== */
function Cards3D(host,onPick){
 const S=Scene3D(host,{r:20,el:.95,look:[0,0,.5],yawMax:.35,pitchMax:.12,shadow:9,top:-.1,onPick});const T=S.T;
 const CW=1.5,CH=2.1;
 // Filzmatte
 const mat=new T.Mesh(new T.BoxGeometry(14,.06,9.5),S.own(S.mat(0x1f4d32,{roughness:.95,bumpMap:S.own(tableGrain(T,'felt')),bumpScale:.023})));mat.position.y=-.03;mat.receiveShadow=true;S.scene.add(mat);
 const rim=new T.Mesh(S.own(roundedBoardGeo(T,14.5,10,.12,.028)),S.mat(0x5a3a22,{roughness:.6}));rim.position.y=-.1;S.shadowed(rim);S.scene.add(rim);
 // Texturen
 const texCache={};const red=s=>s==='h'||s==='k';
 function faceTex(c){const k=c.s+c.r;if(texCache[k])return texCache[k];const cv=document.createElement('canvas');cv.width=256;cv.height=358;const g=cv.getContext('2d');
  g.fillStyle='#fffaf0';g.fillRect(0,0,256,358);g.strokeStyle='rgba(0,0,0,.15)';g.lineWidth=4;g.strokeRect(6,6,244,346);
  const col=red(c.s)?'#b8352b':'#222';g.fillStyle=col;g.font='bold 54px "Playfair Display",serif';g.textAlign='left';g.fillText(c.r,20,66);g.font='44px serif';g.fillText(SS[c.s],20,112);
  g.save();g.translate(256,358);g.rotate(Math.PI);g.font='bold 54px "Playfair Display",serif';g.fillText(c.r,20,66);g.font='44px serif';g.fillText(SS[c.s],20,112);g.restore();
  g.textAlign='center';if('BDK'.includes(c.r)){g.strokeStyle=col;g.lineWidth=3;g.strokeRect(70,110,116,138);g.font='bold 90px "Playfair Display",serif';g.fillText(c.r,128,212)}else{g.font='150px serif';g.fillText(SS[c.s],128,232)}
  const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return texCache[k]=t}
 const backTex=(()=>{const cv=document.createElement('canvas');cv.width=256;cv.height=358;const g=cv.getContext('2d');g.fillStyle='#2f6b3f';g.fillRect(0,0,256,358);g.strokeStyle='#285c36';g.lineWidth=7;for(let i=-358;i<512;i+=22){g.beginPath();g.moveTo(i,0);g.lineTo(i+358,358);g.stroke()}g.strokeStyle='#f3ead6';g.lineWidth=10;g.strokeRect(14,14,228,330);g.fillStyle='#f3ead6';g.font='bold 40px "Playfair Display",serif';g.textAlign='center';g.fillText('CC',128,195);const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;return t})();
 const edge=S.mat(0xe8dcc0,{roughness:.7});const backMat=new T.MeshStandardMaterial({map:backTex,roughness:.6});
 const geo=new T.BoxGeometry(CW,.03,CH);
 function card(c){const m=new T.Mesh(geo,[edge,edge,c?new T.MeshStandardMaterial({map:faceTex(c),roughness:.55}):backMat,backMat,edge,edge]);S.shadowed(m);return m}
 const hand=new T.Group(),opps=new T.Group(),mid=new T.Group(),hl=new T.Group();S.scene.add(hand,opps,mid,hl);
 const drawHit=card(null);drawHit.userData.pick={draw:true};
 S.anims.push(now=>{let any=false;hand.children.forEach(m=>{if(m.userData.ok){m.position.y=m.userData.y0+.12+Math.sin(now/300+m.position.x)*.05;any=true}});return any});
 function update(P,cur,topCard,okMask,drewThis,pend,wish){
  // Ablage + Ziehstapel
  mid.clear();const dr=card(null);dr.position.set(-1.3,.15,-.2);dr.scale.y=8;mid.add(dr);drawHit.position.copy(dr.position);drawHit.scale.copy(dr.scale);mid.add(drawHit);S.pick.length=0;S.pick.push(drawHit);
  const tc=card(topCard);tc.position.set(1.3,.03,-.2);tc.rotation.y=.12;mid.add(tc);
  // eigene Hand: Fächer unten, zur Kamera geneigt
  hand.clear();const n=P[0].hand.length,spread=Math.min(1.05,9/Math.max(n,1));
  P[0].hand.forEach((c,i)=>{const m=card(c);const t=(i-(n-1)/2);m.position.set(t*spread,.03+i*.004,3.4+Math.abs(t)*.08);m.rotation.y=-t*.06;m.rotation.x=-.25;m.userData.y0=m.position.y;m.userData.pick={i};m.userData.ok=!!okMask[i];if(!okMask[i]){m.material=m.material.map(mm=>mm===edge?edge:Object.assign(mm.clone(),{color:new T.Color(0xb9b2a4)}))}hand.add(m);S.pick.push(m)});
  // Gegner: verdeckte Fächer oben / seitlich
  opps.clear();const spots=[[0,-4.2,0],[-5.6,-1.5,Math.PI/2],[5.6,-1.5,-Math.PI/2]];
  P.slice(1).forEach((q,j)=>{const [x,z,ry]=spots[j];const k=q.hand.length,sp=Math.min(.5,5/Math.max(k,1));for(let i=0;i<k;i++){const m=card(null);const t=i-(k-1)/2;m.rotation.y=ry;m.rotation.z=Math.PI;m.position.set(x+(ry?0:t*sp),.03+i*.004,z+(ry?t*sp:0));opps.add(m)}
   if(cur===j+1){const r=S.ring(.5,0x7fd196);r.position.set(x+(ry?(ry>0?1.4:-1.4):0),.05,z+(ry?0:1.6));opps.add(r)}});
  S.dirty()}
 return {update,destroy:S.destroy}
}
