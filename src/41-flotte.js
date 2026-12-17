
/* ===== Fleet Battle: Seeschlacht in 3D (three.js) =====
   Vollbild-Szene: offenes Meer, zwei Gefechtsfelder (eigenes links, Gegner rechts), fünf Schiffstypen mit je eigener Waffe,
   Flugbahnen, Explosionen, brennende Schiffe (Flammen-Sheet aus Sebis Feuer-Paket) und langsames Sinken. 2D-Plan als Alternative. */

const FTYPES=[
 {id:'traeger',name:'Flugzeugträger',code:'CV',len:5,w:'jet'},
 {id:'schlacht',name:'Schlachtschiff',code:'BB',len:4,w:'kanone'},
 {id:'kreuzer',name:'Kreuzer',code:'CA',len:3,w:'marschflug'},
 {id:'zerstoerer',name:'Zerstörer',code:'DD',len:3,w:'torpedo'},
 {id:'schnell',name:'Schnellboot',code:'PT',len:2,w:'salve'}];
const FWEAP={
 jet:{n:'Jagdbomber',d:'Startet vom Deck, wirft eine Bombe über dem Ziel ab.',dur:3000},
 kanone:{n:'Hauptgeschütz',d:'Schwere Granate in hohem Bogen.',dur:2100},
 marschflug:{n:'Marschflugkörper',d:'Fliegt flach übers Wasser und stürzt aufs Ziel.',dur:2400},
 torpedo:{n:'Torpedo',d:'Läuft unter Wasser – Blasenspur, dumpfer Einschlag.',dur:3000},
 salve:{n:'Raketensalve',d:'Drei kleine Raketen kurz hintereinander.',dur:2000}};
const FSHIP_ICON='<svg viewBox="0 0 42 20" fill="currentColor"><path d="M1 12h40l-6 6H8zM10 10h22v2H10zm8-5h10v5H18zm5-4h2v4h-2zM5 8h9v2H5z"/></svg>';
// Flotte zufällig legen (ohne Berührung), Zellen = Index 0..99 (Zeile*10+Spalte)
function fCells(s){return Array.from({length:s.len},(_,k)=>s.h?s.r*10+s.c+k:(s.r+k)*10+s.c)}
function fOcc(ships,allowTouch){const occ=Array(100).fill(-1);
 for(let i=0;i<ships.length;i++){const s=ships[i];if(s.r<0||s.c<0||(s.h?s.c+s.len>10:s.r+s.len>10))return null;for(const k of fCells(s)){if(occ[k]>=0)return null;occ[k]=i}}
 if(!allowTouch){for(let i=0;i<ships.length;i++)for(const k of fCells(ships[i])){const r=Math.floor(k/10),c=k%10;for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){const r2=r+dr,c2=c+dc;if(r2>=0&&r2<10&&c2>=0&&c2<10){const o=occ[r2*10+c2];if(o>=0&&o!==i)return null}}}}
 return occ}
function fPlace(){for(let tries=0;tries<400;tries++){const ships=[];let ok=true;
 for(let t=0;t<FTYPES.length;t++){const len=FTYPES[t].len;let placed=false;for(let k=0;k<300&&!placed;k++){const h=Math.random()<.5;const s={t,len,h,r:rnd(h?10:11-len),c:rnd(h?11-len:10),hits:0,hitCells:new Set()};ships.push(s);if(fOcc(ships))placed=true;else ships.pop()}if(!placed){ok=false;break}}
 if(ok)return {ships,occ:fOcc(ships),shot:Array(100).fill(0)}}}
/* ---- Klang: alles synthetisch (WebAudio), je Waffe eigener Ton ---- */
function fAudio(){let ctx=null;const get=()=>{try{ctx??=new (window.AudioContext||window.webkitAudioContext)();if(ctx.state==='suspended')ctx.resume();return ctx}catch(e){return null}};
 const noise=(c,dur,color=1800,gain=.3,decay=2.5,delay=0)=>{const n=Math.floor(c.sampleRate*dur),b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,decay);const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=b;f.type='lowpass';f.frequency.value=color;g.gain.value=gain;s.connect(f).connect(g).connect(c.destination);s.start(c.currentTime+delay)};
 const tone=(c,f0,f1,dur,type='sine',gain=.2,delay=0)=>{const o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f0,c.currentTime+delay);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),c.currentTime+delay+dur);g.gain.setValueAtTime(gain,c.currentTime+delay);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+delay+dur);o.connect(g).connect(c.destination);o.start(c.currentTime+delay);o.stop(c.currentTime+delay+dur+.05)};
 let on=true;
 return {set on(v){on=v},get on(){return on},
  fire(w){const c=on&&get();if(!c)return;
   if(w==='kanone'){noise(c,.5,500,.9,3);tone(c,90,30,.6,'triangle',.5);tone(c,1800,600,1.6,'sine',.05,.3)}
   else if(w==='jet'){noise(c,2.2,2600,.25,1.2);tone(c,220,420,2.0,'sawtooth',.06)}
   else if(w==='marschflug'){noise(c,1.8,1400,.35,1.4);tone(c,160,120,1.8,'sawtooth',.08)}
   else if(w==='torpedo'){noise(c,.35,900,.35,2);for(let i=0;i<12;i++)tone(c,500+Math.random()*700,300,.08,'sine',.03,.3+i*.2)}
   else{for(let i=0;i<3;i++){noise(c,.35,2200,.35,2.2,i*.25);tone(c,900,200,.3,'square',.06,i*.25)}}},
  hit(big){const c=on&&get();if(!c)return;noise(c,big?1.4:.9,big?420:700,big?1:.7,2.2);tone(c,70,25,big?1.2:.7,'triangle',.5)},
  splash(){const c=on&&get();if(!c)return;noise(c,.7,3200,.22,2.6);tone(c,300,80,.3,'sine',.08)},
  sink(){const c=on&&get();if(!c)return;for(let i=0;i<6;i++){tone(c,120-i*8,40,1.2,'sawtooth',.05,i*.5);noise(c,.4,500,.12,2,i*.5+.2)}}}}
/* ---- Schiffsmodelle: Loft-Rumpf mit Stahlplatten-Textur, Aufbauten je Typ ---- */
function fShipModel(T,type,M){
 const g=new T.Group();const L=type.len*.94,W=[1.05,.72,.6,.54,.46][type.t],H=[.3,.3,.27,.25,.22][type.t],K=[.26,.26,.2,.18,.14][type.t];
 // Rumpf (Querschnitte entlang z, Bug bei +z)
 const stations=[[-.5,.55],[-.44,.9],[-.3,1],[-.05,1],[.2,.97],[.38,.72],[.49,.18],[.5,.04]];
 const sec=[];for(let i=0;i<stations.length-1;i++){const a=stations[i],b=stations[i+1];for(let j=0;j<4;j++){const t=j/4,u=t*t*(3-2*t);sec.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*u])}}sec.push(stations.at(-1));
 const ring=(zf,wf)=>{const z=zf*L,w=W*wf,k=K*wf;return [[-w/2,H,z],[-w*.49,.02,z],[-w*.42,-k*.55,z],[-w*.27,-k*.94,z],[0,-k*1.1,z],[w*.27,-k*.94,z],[w*.42,-k*.55,z],[w*.49,.02,z],[w/2,H,z]]};
 const rings=sec.map(s=>ring(...s));const pos=[],uv=[],idx=[],N=rings[0].length;
 rings.forEach((r,i)=>r.forEach((p,j)=>{pos.push(...p);uv.push((i/(rings.length-1))*4,j/(N-1))}));
 for(let i=0;i<rings.length-1;i++)for(let j=0;j<N-1;j++){const a=i*N+j,b=a+N;idx.push(a,a+1,b,a+1,b+1,b)}
 const hullG=new T.BufferGeometry();hullG.setAttribute('position',new T.Float32BufferAttribute(pos,3));hullG.setAttribute('uv',new T.Float32BufferAttribute(uv,2));hullG.setIndex(idx);hullG.computeVertexNormals();
 const hull=new T.Mesh(hullG,M.steel);g.add(hull);
 for(const side of [0,1]){const r=side?rings.at(-1):rings[0],sh=new T.Shape();r.forEach((p,i)=>{i?sh.lineTo(p[0],p[1]):sh.moveTo(p[0],p[1])});sh.closePath();const cap=new T.Mesh(new T.ShapeGeometry(sh),M.steel);cap.position.z=r[0][2];if(!side)cap.rotation.y=Math.PI;g.add(cap)}
 // Deck
 const deckS=new T.Shape();deckS.moveTo(rings[0][0][0],rings[0][0][2]);rings.forEach(r=>deckS.lineTo(r[0][0],r[0][2]));[...rings].reverse().forEach(r=>deckS.lineTo(r[N-1][0],r[N-1][2]));
 const deck=new T.Mesh(new T.ShapeGeometry(deckS),M.deck);deck.rotation.x=-Math.PI/2;deck.position.y=H+.004;deck.scale.y=-1;g.add(deck);
 const box=(x,y,z,w,h,d,m)=>{const b=new T.Mesh(new T.BoxGeometry(w,h,d),m||M.steel);b.position.set(x,y,z);g.add(b);return b};
 const cyl=(x,y,z,r,h,m,rt=.0)=>{const c=new T.Mesh(new T.CylinderGeometry(r*(1-rt),r,h,14),m||M.dark);c.position.set(x,y,z);g.add(c);return c};
 const turret=(z,big)=>{const r=big?.15:.1,hh=big?.13:.09;cyl(0,H+.03,z,r*1.1,.06,M.dark);box(0,H+.06+hh/2,z,r*1.9,hh,r*1.7,M.steel);for(const x of big?[-.07,.07]:[0]){const b=new T.Mesh(new T.CylinderGeometry(.018,.022,big?.5:.36,8),M.dark);b.rotation.x=Math.PI/2;b.position.set(x,H+.11,z+r*1.4);g.add(b)}};
 const mast=(x,z,y)=>{cyl(x,y+.26,z,.02,.52,M.dark,.5);box(x,y+.4,z,.3,.03,.06,M.dark);box(x,y+.52,z,.14,.1,.03,M.steel);cyl(x,y+.6,z,.008,.16,M.dark)};
 const rails=()=>{for(const s of[-1,1]){const r=new T.Mesh(new T.BoxGeometry(.012,.07,L*.78),M.rail);r.position.set(s*W*.47,H+.04,0);g.add(r)}};
 if(type.t===0){ /* Träger-Platzhalter (GLB kommt, sobald geladen) */ box(0,H+.08,0,W*.98,.14,L*.95,M.deckC);box(W*.3,H+.45,-L*.1,.22,.6,.6,M.steel);mast(W*.3,-L*.1,H+.75)}
 else if(type.t===1){box(0,H+.14,-L*.03,W*.62,.26,L*.28);box(0,H+.36,L*.02,W*.46,.2,L*.12);box(0,H+.49,L*.04,W*.4,.06,L*.12,M.dark);for(const z of[-L*.14,-L*.28]){cyl(0,H+.4,z,.07,.5,M.dark,.2);cyl(0,H+.66,z,.075,.04,M.black)}turret(L*.3,true);turret(L*.14,true);turret(-L*.36,true);mast(0,-L*.02,H+.5);rails()}
 else if(type.t===2){box(0,H+.12,-L*.02,W*.6,.22,L*.3);box(0,H+.3,L*.03,W*.44,.16,L*.13);cyl(0,H+.36,-L*.2,.06,.42,M.dark,.2);turret(L*.3,false);turret(-L*.36,false);box(0,H+.05,-L*.12,.26,.08,.3,M.dark);for(let i=0;i<3;i++)for(let j=0;j<3;j++)box(-.08+i*.08,H+.095,-L*.12-.09+j*.09,.06,.012,.06,M.black);mast(0,0,H+.46);rails()}
 else if(type.t===3){box(0,H+.11,-L*.03,W*.58,.2,L*.3);box(0,H+.27,L*.02,W*.42,.14,L*.12);cyl(0,H+.33,-L*.2,.05,.36,M.dark,.2);turret(L*.32,false);box(0,H+.05,-L*.33,.2,.08,.26,M.dark);for(let i=0;i<2;i++)for(let j=0;j<3;j++)box(-.045+i*.09,H+.095,-L*.33-.08+j*.08,.06,.012,.06,M.black);for(const s of[-1,1]){const t=new T.Mesh(new T.CylinderGeometry(.03,.03,.3,8),M.dark);t.rotation.x=Math.PI/2;t.position.set(s*.14,H+.06,L*.05);g.add(t)}mast(0,-L*.02,H+.41);rails()}
 else {box(0,H+.1,-L*.05,W*.6,.18,L*.36);box(0,H+.22,-L*.02,W*.44,.1,L*.14,M.dark);box(0,H+.16,L*.25,.22,.05,.22,M.dark);cyl(0,H+.22,L*.25,.05,.1,M.dark);const b=new T.Mesh(new T.CylinderGeometry(.012,.014,.28,8),M.dark);b.rotation.x=Math.PI/2;b.position.set(0,H+.25,L*.33);g.add(b);mast(0,-L*.1,H+.27)}
 // Zusätzliche Silhouettendetails: Brückenfenster, Lüfter, Relingpfosten und Rettungsboote.
 if(type.t>0){
  const bz=type.t===4?-L*.02:L*.02,by=H+(type.t===1?.40:type.t===2?.33:type.t===3?.30:.23);
  const bw=W*(type.t===1?.40:.38);
  for(let i=0;i<5;i++){box((i-2)*bw*.18,by,bz+L*.071,bw*.13,.045,.009,M.glass)}
  for(const side of [-1,1]){
   for(let j=0;j<5;j++)box(side*W*.455,H+.047,-L*.32+j*L*.16,.018,.09,.018,M.rail);
   if(type.t<4){const boat=new T.Mesh(new T.SphereGeometry(1,12,8),M.red);boat.scale.set(.075,.055,L*.075);boat.position.set(side*W*.34,H+.17,-L*.16);g.add(boat)}
   for(let j=0;j<3;j++)box(side*W*.27,H+.02,L*.05+j*.07,.055,.04,.05,M.dark);
  }
  if(type.t===1||type.t===2){box(0,by+.23,bz,.21,.025,.07,M.rail);box(0,by+.19,bz,.025,.09,.025,M.dark)}
 }
 g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});
 g.userData.len=L;g.userData.ownGeometry=true;return g}
/* ---- Partikel: Flammen (Sheet 4x4), Rauch, Funken – InstancedBufferGeometry, Billboards im Shader ---- */
function fParticles(T,opts){
 const N=opts.max||300;const geo=new T.InstancedBufferGeometry();const q=new T.PlaneGeometry(1,1);geo.index=q.index;geo.attributes.position=q.attributes.position;geo.attributes.uv=q.attributes.uv;
 const A=(n,k)=>{const a=new T.InstancedBufferAttribute(new Float32Array(N*k),k);a.setUsage(T.DynamicDrawUsage);geo.setAttribute(n,a);return a};
 const aPos=A('iPos',3),aVel=A('iVel',3),aT=A('iT',2),aS=A('iS',2),aMisc=A('iMisc',3);// iT: born, life; iS: size0,size1; iMisc: tile, rot, alpha
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:opts.additive?T.AdditiveBlending:T.NormalBlending,uniforms:{map:{value:opts.map},time:{value:0},tiles:{value:new T.Vector2(opts.cols||1,opts.rows||1)},tint:{value:new T.Color(opts.tint||0xffffff)},fps:{value:opts.fps||0},grav:{value:opts.grav||0}},
  vertexShader:`attribute vec3 iPos,iVel,iMisc;attribute vec2 iT,iS;uniform float time,fps,grav;uniform vec2 tiles;varying vec2 vUv;varying float vA;
   void main(){float age=time-iT.x;float u=clamp(age/iT.y,0.,1.);vA=iMisc.z*(u<.15?u/.15:1.-(u-.15)/.85);if(age<0.||age>iT.y){gl_Position=vec4(2.,2.,2.,1.);return;}
   float s=mix(iS.x,iS.y,u);vec3 p=iPos+iVel*age+vec3(0.,grav*age*age,0.);float c=cos(iMisc.y),sn=sin(iMisc.y);vec2 o=vec2(position.x*c-position.y*sn,position.x*sn+position.y*c)*s;
   vec4 mv=modelViewMatrix*vec4(p,1.);mv.xy+=o;gl_Position=projectionMatrix*mv;
   float tile=fps>0.?floor(mod(iMisc.x+age*fps,tiles.x*tiles.y)):iMisc.x;float tx=mod(tile,tiles.x),ty=floor(tile/tiles.x);vUv=(uv+vec2(tx,ty))/tiles;}`,
  fragmentShader:`uniform sampler2D map;uniform vec3 tint;varying vec2 vUv;varying float vA;void main(){vec4 c=texture2D(map,vUv);gl_FragColor=vec4(c.rgb*tint,c.a*vA);if(gl_FragColor.a<.01)discard;}`});
 const mesh=new T.Mesh(geo,mat);mesh.frustumCulled=false;let head=0;const born=new Float32Array(N),life=new Float32Array(N);
 const emit=(p,v,lifeS,s0,s1,tile,rot,alpha,t)=>{const i=head;head=(head+1)%N;aPos.setXYZ(i,p.x,p.y,p.z);aVel.setXYZ(i,v.x,v.y,v.z);aT.setXY(i,t,lifeS);aS.setXY(i,s0,s1);aMisc.setXYZ(i,tile,rot,alpha);born[i]=t;life[i]=lifeS;aPos.needsUpdate=aVel.needsUpdate=aT.needsUpdate=aS.needsUpdate=aMisc.needsUpdate=true};
 return {mesh,emit,set time(t){mat.uniforms.time.value=t},dispose(){geo.dispose();mat.dispose()}}}
function fSoftTex(T,kind){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');
 if(kind==='smoke'){for(let i=0;i<22;i++){const r=20+Math.random()*26,px=28+Math.random()*72,py=28+Math.random()*72;const g=x.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,'rgba(255,255,255,.16)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128)}}
 else if(kind==='spark'){const g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(255,240,200,.9)');g.addColorStop(.6,'rgba(255,150,60,.35)');g.addColorStop(1,'rgba(255,80,0,0)');x.fillStyle=g;x.fillRect(0,0,128,128)}
 else {const g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.5,'rgba(255,255,255,.45)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128)}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
// Offenes Meer: kontinuierliches Gitter, richtungsabhängige Wellenneigung,
// Fresnel-Himmelsreflexion, Sonnenreflexe, lokale Druckwellen und Kontaktwasser am Rumpf.
function fSeaSurface(T,scene,sun,quality){
 const low=quality==='niedrig',n=low?80:144,geo=new T.PlaneGeometry(640,640,n,n),p=geo.attributes.position;
 // Dichte Geometrie im Gefechtsbereich; ein durchgehender Horizont ohne Ring-Naht.
 const remap=v=>{const t=Math.abs(v/320);return Math.sign(v)*(t<=.65?t/.65*38:38+(t-.65)/.35*282)};
 for(let i=0;i<p.count;i++)p.setXYZ(i,remap(p.getX(i)),remap(p.getY(i)),0);p.needsUpdate=true;geo.rotateX(-Math.PI/2);geo.computeBoundingSphere();
 const impacts=Array.from({length:8},()=>new T.Vector4(0,0,-100,0)),hulls=Array.from({length:10},()=>new T.Vector4());
 const uniforms={uTime:{value:0},uSun:{value:sun.clone().normalize()},uDeep:{value:new T.Color(0x14546d)},uBlue:{value:new T.Color(0x2a8798)},uSky:{value:new T.Color(0x619acb)},uHorizon:{value:new T.Color(0xc5dfe6)},uFoam:{value:new T.Color(0xe2f8f3)},uImpacts:{value:impacts},uHulls:{value:hulls},uDetail:{value:low?.55:1}};
 const waveCode=`
 vec3 wave(vec2 p,vec2 d,float k,float amp,float speed,float t){float phase=dot(p,d)*k+t*speed;return vec3(amp*sin(phase),amp*k*cos(phase)*d);}
 vec3 swell(vec2 p,float t){return wave(p,vec2(.85,.527),1.32,.022,.86,t)+wave(p,vec2(-.37,.929),2.1,.017,-1.03,t)+wave(p,vec2(.24,-.971),3.7,.009,1.42,t);}
 `;
 const mat=new T.ShaderMaterial({name:'FleetOcean',uniforms,vertexShader:`
 uniform float uTime;varying vec3 vWorld;
 ${waveCode}
 void main(){vec4 w=modelMatrix*vec4(position,1.);w.y+=swell(w.xz,uTime).x;vWorld=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}
 `,fragmentShader:`
 uniform float uTime,uDetail;
 uniform vec3 uSun,uDeep,uBlue,uSky,uHorizon,uFoam;
 uniform vec4 uImpacts[8],uHulls[10];
 varying vec3 vWorld;
 ${waveCode}
 void main(){
  vec2 p=vWorld.xz;float t=uTime;
  vec3 V=normalize(cameraPosition-vWorld);
  float footprint=max(length(dFdx(p)),length(dFdy(p)));
  float fine=(1.-smoothstep(.055,.20,footprint))*uDetail;
  vec3 w=swell(p,t);
  w+=wave(p,vec2(.98,.199),6.2,.018,1.7,t)*fine;
  w+=wave(p,vec2(-.71,.704),9.7,.014,-2.16,t)*fine;
  w+=wave(p,vec2(.46,.888),15.3,.008,2.4,t)*fine;
  w+=wave(p,vec2(.19,-.982),23.1,.0035,-3.3,t)*fine;
  float foam=0.,shadow=0.;
  // Expandierende Ringwellen nur an tatsächlich beschossenen Feldern.
  for(int i=0;i<8;i++){vec4 e=uImpacts[i];float age=t-e.z;
   if(e.w>0.&&age>=0.&&age<3.2){vec2 d=p-e.xy;float r=length(d),front=r-age*1.65;
    float env=exp(-front*front*5.)*(1.-smoothstep(1.7,3.2,age))*e.w;
    float phase=front*15.;w.yz+=normalize(d+vec2(.0001))*cos(phase)*env*.22;
    foam=max(foam,env*smoothstep(.35,.95,sin(phase))*.55);
   }}
  // Kontaktwasser und leichtes Schaumband ausschließlich an sichtbaren Schiffen.
  for(int i=0;i<10;i++){vec4 h=uHulls[i];if(abs(h.z)>.1&&h.w>0.){
   vec2 d=abs(p-h.xy);float along=h.z>0.?d.x:d.y,across=h.z>0.?d.y:d.x;
   float dist=length(vec2(max(0.,along-abs(h.z)*.43),across));
   shadow=max(shadow,(1.-smoothstep(.12,.67,dist))*.55*h.w);
   float rim=(1.-smoothstep(.045,.15,abs(dist-.37)))*h.w;
   foam=max(foam,rim*(.10+.18*smoothstep(-.2,.85,sin(dot(p,vec2(12.,9.))+t*1.4))));
  }}
  vec3 N=normalize(vec3(-w.y,1.,-w.z));
  float nv=max(dot(N,V),0.);float fres=.026+.974*pow(1.-nv,5.);
  vec3 R=reflect(-V,N);float skyHeight=clamp(R.y,0.,1.);
  vec3 reflected=mix(uHorizon,uSky,pow(skyHeight,.65));
  // Große, weiche Himmelsspiegelungen und einzelne Sonnen-Glanzpunkte.
  float cloud=.5+.5*sin(p.x*.34+p.y*.21+sin(p.y*.51)*1.6+t*.07);
  reflected=mix(reflected,uHorizon,smoothstep(.65,.97,cloud)*.16);
  float variation=.5+.5*sin(dot(p,vec2(.43,.28))+sin(dot(p,vec2(-.17,.64)))*1.4+t*.19);
  float tilt=clamp(dot(N,normalize(vec3(-.44,.72,.53)))*.5+.5,0.,1.);
  vec3 body=mix(uDeep,uBlue,clamp(.24+variation*.37+tilt*.30+w.x*1.3,0.,1.));
  body*=1.-shadow;
  // Offenes Wasser bleibt undurchsichtig; keine Sicht auf unentdeckte oder versenkte Modelle.
  vec3 col=mix(body,reflected,clamp(fres+.065,0.,1.));
  vec3 H=normalize(V+uSun);float nh=max(dot(N,H),0.);
  float sunGlint=pow(nh,80.)*.85+pow(nh,16.)*.055;
  float crest=smoothstep(.020,.054,w.x)*(.13+.22*variation)*(1.-smoothstep(.09,.24,footprint));
  col+=vec3(1.,.92,.76)*sunGlint;
  col=mix(col,uFoam,clamp(foam+crest*.32,0.,.70));
  // Glatte atmosphärische Überblendung statt sichtbarer Kante am Horizont.
  float haze=smoothstep(42.,280.,length(cameraPosition.xz-p));
  col=mix(col,uHorizon,haze*.82);
  gl_FragColor=vec4(col,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }
 `});
 const mesh=new T.Mesh(geo,mat);mesh.name='FleetOcean';scene.add(mesh);let cursor=0;
 return {mesh,uniforms,impact(p,time,strength){impacts[cursor].set(p.x,p.z,time,strength);cursor=(cursor+1)%impacts.length},
  update(time,groups){uniforms.uTime.value=time;let k=0;
   for(const side of ['own','enemy'])for(const g of groups[side]){const s=g.userData.ship;const strength=g.visible?Math.max(0,1-(g.userData.sink||0)*1.7):0;
    hulls[k++].set(g.position.x,g.position.z,s.h?s.len:-s.len,strength)}
   while(k<hulls.length)hulls[k++].set(0,0,0,0);
  },
  dispose(){scene.remove(mesh);geo.dispose();mat.dispose()}
 };
}
/* ================= Spiel ================= */
GAMEFN.schiffe=(root,{diff,bots},api)=>{
 const bot=bots[0];const T=THREE;
 let mine=fPlace(),foe=fPlace(),phase='setup',turn='player',over=false,busy=false,selShip=0,atkShip=0,target=null,hover=null,shots=0,hitsOnFoe=0,plan=false,focus='both';
 const snd=fAudio();snd.on=store.get('sound',true);
 /* ---- HUD ---- */
 root.innerHTML=`<div class="fhud" id="fhud"><div class="ffade"></div>
  <aside class="fpanel l"><div class="eyebrow">BLAUE FLOTTE</div><h3>Deine Schiffe</h3><div class="sub" id="fsubm">5 Schiffe · 17 Felder</div><div id="flm"></div><div class="ffoot"><span>Einsatzbereit</span><b id="falm">5 / 5</b></div></aside>
  <aside class="fpanel r"><div class="eyebrow">ROTE FLOTTE</div><h3>${esc(bot.name)}</h3><div class="sub">Positionen unbekannt</div><div id="flf"></div><div class="ffoot"><span>Versenkt</span><b id="fsnk">0 / 5</b></div></aside>
  <div class="fevent" id="fev">Flotte bereitmachen</div><div class="fhover" id="fhv"></div><div class="fbanner" id="fban"></div>
  <div class="fplan" id="fplan"><section><h4>Deine Gewässer <span id="fps1"></span></h4><div class="fboard" id="fb1"></div></section><section><h4>Feindliche Gewässer <span id="fps2"></span></h4><div class="fboard" id="fb2"></div></section></div>
  <nav class="fview"><button data-f="both" class="on">Übersicht</button><button data-f="own">Deine Flotte</button><button data-f="enemy">Gegner</button><span class="rule"></span><button id="ftop">▦ Draufsicht</button><button id="fplanb">2D-Plan</button><button id="fsnd">${snd.on?'♪':'♪̸'}</button></nav>
  <div class="fqc"><button data-c="l">↶</button><button data-c="r">↷</button><button data-c="i">+</button><button data-c="o">−</button></div><div class="ffps" id="ffps"></div>
  <div class="fbottom"><div><div class="fturn"><i id="fdot"></i><span id="fttl">Flotte aufstellen</span></div><div class="fhint" id="fhint"></div></div>
   <div class="facts" id="facts"><label class="fweapon" id="fwl"><span>ANGRIFFSSCHIFF</span><select id="fwsel"></select></label><button class="fbtn" id="frot">↻ Drehen</button><button class="fbtn" id="frnd">Zufällig</button><button class="fbtn go" id="fgo">Partie starten</button><button class="fbtn go" id="ffire" hidden>Feuer!</button></div>
   <div class="fstats"><div class="fstat"><span>TREFFER</span><b id="fst1">00</b></div><div class="fstat"><span>SCHÜSSE</span><b id="fst2">00</b></div><div class="fstat"><span>QUOTE</span><b id="fst3">—</b></div></div></div></div>`;
 const H=id=>$('#'+id,root);const ev=t=>{H('fev').innerHTML=t};
 /* ---- Renderer / Szene ---- */
 const qSel=window.__lowfx?'niedrig':store.get('r_quality','auto');let qLevel=qSel==='auto'?'hoch':qSel;const Q=RQUAL[qLevel]||RQUAL.hoch;
 const renderer=new T.WebGLRenderer({antialias:Q.aa});renderer.setPixelRatio(Math.min(Q.pr,devicePixelRatio||1));renderer.setSize(innerWidth,innerHeight,false);renderer.shadowMap.enabled=Q.shadow>0;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.0;
 const el=renderer.domElement;el.className='scene3d';document.body.append(el);document.body.classList.add('has3d','flotte');
 const scene=new T.Scene();const cam=new T.PerspectiveCamera(42,innerWidth/innerHeight,.2,600);
 const SUN=new T.Vector3(-.5,.36,.6).normalize();
 const sky=new T.Mesh(new T.SphereGeometry(400,32,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{t:{value:new T.Color(0x1f4f9a)},m:{value:new T.Color(0x8fb9e6)},h:{value:new T.Color(0xd9e2ea)},g:{value:new T.Color(0xfff0d0)},sd:{value:SUN}},
  vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform vec3 t,m,h,g,sd;varying vec3 p;void main(){vec3 d=normalize(p);float y=d.y;vec3 c=y<0.18?mix(h,m,smoothstep(-0.05,0.18,y)):mix(m,t,smoothstep(0.18,0.75,y));float s=max(dot(d,sd),0.);c+=g*(pow(s,8.)*.35+pow(s,260.)*1.8);gl_FragColor=vec4(c,1.);}'}));scene.add(sky);
 scene.fog=new T.Fog(0xcfdbe6,60,260);
 scene.add(new T.HemisphereLight(0xdfeeff,0x1b3a55,.9));
 const sun=new T.DirectionalLight(0xfff6ea,2.6);sun.position.copy(SUN).multiplyScalar(60);sun.castShadow=Q.shadow>0;sun.shadow.mapSize.set(Q.shadow||1024,Q.shadow||1024);Object.assign(sun.shadow.camera,{left:-15,right:15,top:10,bottom:-10,near:10,far:120});sun.shadow.bias=-.0003;sun.shadow.normalBias=.03;scene.add(sun,sun.target);
 try{const pm=new T.PMREMGenerator(renderer);scene.environment=pm.fromScene(new T.Scene().add(sky.clone()),.03).texture;pm.dispose()}catch(e){}
 const sunDisc=new T.Mesh(new T.SphereGeometry(9,16,12),new T.MeshBasicMaterial({color:new T.Color(2.5,2.3,1.9),fog:false}));sunDisc.position.copy(SUN).multiplyScalar(380);scene.add(sunDisc);
 const cloudM=new T.MeshStandardMaterial({color:0xffffff,roughness:1,emissive:0xd9e6f2,emissiveIntensity:.3,fog:false});
 for(let i=0;i<14;i++){const c=new T.Group();const n=3+rnd(4);for(let j=0;j<n;j++){const s=new T.Mesh(new T.SphereGeometry(5+Math.random()*7,10,8),cloudM);s.position.set(j*7-n*3.5,Math.random()*2-(j%2),Math.random()*4);s.scale.y=.5;c.add(s)}const a=Math.random()*Math.PI*2,rr=200+Math.random()*90;c.position.set(Math.cos(a)*rr,45+Math.random()*40,Math.sin(a)*rr);c.scale.setScalar(1+Math.random());scene.add(c)}
 /* ---- Meer: neue durchgehende Wasseroberfläche ---- */
 const ocean=fSeaSurface(T,scene,SUN,qLevel);
 /* ---- Felder ---- */
 const CX={own:-6.6,enemy:6.6};const cellPos=(side,i)=>new T.Vector3(CX[side]+(i%10)-4.5,0,Math.floor(i/10)-4.5);
 for(const side of['own','enemy']){const pts=[];for(let k=0;k<=10;k++){pts.push(CX[side]-5,.06,k-5,CX[side]+5,.06,k-5,CX[side]+k-5,.06,-5,CX[side]+k-5,.06,5)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));scene.add(new T.LineSegments(g,new T.LineBasicMaterial({color:side==='own'?0x7fd9d4:0xffb27a,transparent:true,opacity:.45})));
  const frame=new T.Mesh(new T.RingGeometry(0,1,4),new T.MeshBasicMaterial({visible:false}));scene.add(frame);
  // Koordinaten als Sprites
  const lab=(txt,x,z,c)=>{const cv=document.createElement('canvas');cv.width=64;cv.height=64;const x2=cv.getContext('2d');x2.font='900 44px Nunito Sans,sans-serif';x2.textAlign='center';x2.textBaseline='middle';x2.fillStyle=c;x2.fillText(txt,32,34);const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;const s=new T.Sprite(new T.SpriteMaterial({map:t,transparent:true,depthWrite:false}));s.scale.set(.42,.42,1);s.material.opacity=.85;s.position.set(x,.22,z);scene.add(s)};
  for(let k=0;k<10;k++){lab('ABCDEFGHIJ'[k],CX[side]-5.5,k-4.5,side==='own'?'#bfeeea':'#ffd7bd');lab(String(k+1),CX[side]+k-4.5,-5.5,side==='own'?'#bfeeea':'#ffd7bd')}}
 const hiMat=new T.MeshBasicMaterial({color:0xf3cf86,transparent:true,opacity:.35,depthWrite:false});const hi=new T.Mesh(new T.PlaneGeometry(.96,.96),hiMat);hi.rotation.x=-Math.PI/2;hi.position.y=.07;hi.visible=false;scene.add(hi);
 const ghostG=new T.Group();scene.add(ghostG);const tgtRing=new T.Mesh(new T.RingGeometry(.3,.42,32),new T.MeshBasicMaterial({color:0xffb84a,transparent:true,opacity:.9,depthWrite:false}));tgtRing.rotation.x=-Math.PI/2;tgtRing.position.y=.08;tgtRing.visible=false;scene.add(tgtRing);
 const pickPlane=new T.Mesh(new T.PlaneGeometry(40,20),new T.MeshBasicMaterial({visible:false}));pickPlane.rotation.x=-Math.PI/2;scene.add(pickPlane);
 /* ---- Materialien / Modelle ---- */
 const TL=new T.TextureLoader();const tex=(n,rep,srgb)=>{const t=TL.load('assets/ships/'+n,()=>{});if(srgb)t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rep,rep);t.anisotropy=8;return t};
 const M={steel:new T.MeshStandardMaterial({map:tex('plate.jpg',2,true),normalMap:tex('plateN.jpg',2,false),color:0xaeb6bb,roughness:.62,metalness:.3}),
  deck:new T.MeshStandardMaterial({map:tex('plate.jpg',3,true),normalMap:tex('plateN.jpg',3,false),color:0x5a6166,roughness:.9,metalness:.1}),deckC:new T.MeshStandardMaterial({map:tex('plate.jpg',4,true),color:0x3f464b,roughness:.95}),
  dark:new T.MeshStandardMaterial({color:0x3a4248,roughness:.6,metalness:.5}),black:new T.MeshStandardMaterial({color:0x15181b,roughness:.8}),rail:new T.MeshStandardMaterial({color:0x9aa4aa,roughness:.5,metalness:.6}),
  red:new T.MeshStandardMaterial({color:0x7a2a22,roughness:.7,metalness:.1}),glass:new T.MeshPhysicalMaterial({color:0x183040,roughness:.15,metalness:.5})};
 const shipAssets={};
 const shipGroups={own:new T.Group(),enemy:new T.Group()};scene.add(shipGroups.own,shipGroups.enemy);
 const shipObjs={own:[],enemy:[]};
 const freeFallback=g=>{if(!g.userData.ownGeometry)return;const geos=new Set();g.traverse(o=>{if(o.isMesh)geos.add(o.geometry)});geos.forEach(geo=>geo.dispose());g.userData.ownGeometry=false};
 // Austausch erhält Gruppenobjekt, Treffer und Sinkanimation.
 const putShipAsset=(g,t)=>{const a=shipAssets[t];if(!a)return false;const r=a.scene.clone(true);if(t===0){r.scale.setScalar(4.7/314);r.position.y=-.05}
  r.traverse(o=>{if(!o.isMesh)return;o.castShadow=true;o.receiveShadow=true;if(t>0){const key=(o.material.name||'').replace(/^fleet_/,'');if(M[key])o.material=M[key]}});
  freeFallback(g);g.clear();g.add(r);g.userData.asset=true;g.userData.len=t===0?4.7:FTYPES[t].len*.94;return true};
 const mkShip=t=>{const g=new T.Group();return putShipAsset(g,t)?g:fShipModel(T,{...FTYPES[t],t},M)};
 FTYPES.forEach((type,t)=>{RAssets.gltf('ships/'+type.id+'.glb').then(a=>{if(!a||!alive())return;shipAssets[t]=a;for(const side of ['own','enemy'])shipObjs[side].forEach(g=>{if(g.userData.ship.t===t&&!g.userData.asset)putShipAsset(g,t)})}).catch(e=>console.warn('Fleet-GLB fehlt:',type.id,e))});
 function rebuildShips(){for(const side of['own','enemy']){shipGroups[side].children.forEach(freeFallback);shipGroups[side].clear();shipObjs[side]=[];const bd=side==='own'?mine:foe;bd.ships.forEach((s,i)=>{const g=mkShip(s.t);const cells=fCells(s),a=cellPos(side,cells[0]),b=cellPos(side,cells.at(-1));g.position.set((a.x+b.x)/2,0,(a.z+b.z)/2);g.rotation.y=s.h?Math.PI/2:0;g.userData.ship=s;g.userData.side=side;g.userData.base=g.position.clone();g.userData.sink=s.sunk?1:0;g.visible=side==='own'||!!s.sunk;shipGroups[side].add(g);shipObjs[side][i]=g})}}
 rebuildShips();
 /* ---- Effekte ---- */
 const fireTex=TL.load('assets/ships/fire_sheet.webp');fireTex.colorSpace=T.SRGBColorSpace;
 const PF=fParticles(T,{map:fireTex,cols:4,rows:4,additive:true,fps:0,max:400});const PS=fParticles(T,{map:fSoftTex(T,'smoke'),additive:false,tint:0x2a2a2a,max:500});const PG=fParticles(T,{map:fSoftTex(T,'spark'),additive:true,max:300,grav:-1.6});const PW=fParticles(T,{map:fSoftTex(T,'soft'),additive:false,tint:0xeaf6ff,max:300,grav:-1.2});
 scene.add(PS.mesh,PW.mesh,PF.mesh,PG.mesh);
 const fires=[];// {p:Vector3, side, until, obj}
 let now=0;const V=(x,y,z)=>new T.Vector3(x,y,z);
 function explosion(p,big){const n=big?26:16;for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,r=Math.random()*(big?.5:.3);PG.emit(V(p.x+Math.cos(a)*r*.3,p.y+.1,p.z+Math.sin(a)*r*.3),V(Math.cos(a)*r*3,1.2+Math.random()*(big?3:2),Math.sin(a)*r*3),.5+Math.random()*.5,.05,.02,0,0,1,now)}
  for(let i=0;i<(big?10:6);i++)PF.emit(V(p.x+(Math.random()-.5)*.3,p.y+.15+Math.random()*.3,p.z+(Math.random()-.5)*.3),V((Math.random()-.5)*.6,.9+Math.random()*1.2,(Math.random()-.5)*.6),.5+Math.random()*.4,.5,big?1.6:1.1,rnd(16),0,1,now+Math.random()*.15);
  for(let i=0;i<(big?14:8);i++)PS.emit(V(p.x+(Math.random()-.5)*.4,p.y+.3,p.z+(Math.random()-.5)*.4),V((Math.random()-.5)*.5,.7+Math.random()*.9,(Math.random()-.5)*.5),2.5+Math.random()*2,.3,big?2.4:1.6,0,Math.random()*6.3,.8,now+Math.random()*.3)}
 function splash(p){for(let i=0;i<28;i++){const a=Math.random()*Math.PI*2,r=Math.random();PW.emit(V(p.x+Math.cos(a)*r*.25,.02,p.z+Math.sin(a)*r*.25),V(Math.cos(a)*r*1.4,2.2+Math.random()*2.2,Math.sin(a)*r*1.4),.9+Math.random()*.5,.08,.4,0,Math.random()*6,.9,now+Math.random()*.1)}
  PW.emit(V(p.x,.05,p.z),V(0,.2,0),1.2,.6,2.2,0,0,.55,now)}
 function tick(dt){PF.time=PS.time=PG.time=PW.time=now;
  for(const f of fires){if(f.obj&&f.obj.userData.sink>=.7){continue}const y=f.obj?f.obj.position.y+(f.obj.userData.sink>0?.1:.28):.05;if(Math.random()<dt*14){PF.emit(V(f.p.x+(Math.random()-.5)*.35,y,f.p.z+(Math.random()-.5)*.35),V((Math.random()-.5)*.15,.5+Math.random()*.5,(Math.random()-.5)*.15),.55+Math.random()*.35,.45+Math.random()*.25,.9,rnd(16),0,.95,now)}
   if(Math.random()<dt*5){PS.emit(V(f.p.x+(Math.random()-.5)*.3,y+.4,f.p.z+(Math.random()-.5)*.3),V(.15+(Math.random()-.5)*.3,.7+Math.random()*.6,(Math.random()-.5)*.3),3+Math.random()*2.5,.35,1.9,0,Math.random()*6,.6,now)}
   if(Math.random()<dt*3)PG.emit(V(f.p.x,y+.2,f.p.z),V((Math.random()-.5)*1.2,1.5+Math.random()*1.5,(Math.random()-.5)*1.2),.6+Math.random()*.6,.05,.01,0,0,1,now)}
  // Wellengang der Schiffe + Sinken
  for(const side of['own','enemy'])shipObjs[side].forEach(g=>{if(!g.visible)return;const s=g.userData.ship,b=g.userData.base;if(s.sunk){g.userData.sink=Math.min(1,g.userData.sink+dt/13);const p=g.userData.sink,e=p*p;g.position.y=b.y-e*1.45;g.rotation.z=(s.t%2?1:-1)*e*.55;g.rotation.x=(s.h?-1:1)*e*.28+Math.sin(now*1.1+s.t)*.01;
    if(p<1&&Math.random()<dt*18)PW.emit(V(g.position.x+(Math.random()-.5)*g.userData.len*.8,.02,g.position.z+(Math.random()-.5)*.5),V(0,.5,0),.8,.06,.3,0,0,.7,now)}
   else{g.position.y=b.y+Math.sin(now*1.3+s.t*1.7+b.x)*.02;g.rotation.z=Math.cos(now*.9+s.t)*.012;g.rotation.x=(g.rotation.x*0)+Math.sin(now*1.1+s.t)*.01}});
  ocean.update(now,shipObjs);
  // Geschosse
  for(let i=shots3d.length-1;i>=0;i--){const s=shots3d[i];const u=(now-s.t0)/s.dur;if(u<0)continue;if(u>=1){scene.remove(s.obj);shots3d.splice(i,1);s.done();continue}s.step(u,dt)}}
 const shots3d=[];
 /* ---- Waffen: Flugbahnen + Modelle ---- */
 const mkMissile=(len,r,col)=>{const g=new T.Group();const b=new T.Mesh(new T.CylinderGeometry(r,r,len,10),new T.MeshStandardMaterial({color:col||0xd8dde0,roughness:.4,metalness:.5}));b.rotation.x=Math.PI/2;g.add(b);const n=new T.Mesh(new T.ConeGeometry(r,len*.35,10),new T.MeshStandardMaterial({color:0x333,roughness:.5}));n.rotation.x=Math.PI/2;n.position.z=len*.67;g.add(n);for(let k=0;k<4;k++){const f=new T.Mesh(new T.BoxGeometry(r*.3,r*3,len*.22),b.material);f.rotation.z=k*Math.PI/2;f.position.z=-len*.4;g.add(f)}return g};
 const mkJet=()=>{const g=new T.Group();const m=new T.MeshStandardMaterial({color:0x8e979c,roughness:.45,metalness:.5});const f=new T.Mesh(new T.CylinderGeometry(.045,.03,.6,10),m);f.rotation.x=Math.PI/2;g.add(f);const w=new T.Mesh(new T.BoxGeometry(.7,.012,.22),m);w.position.z=-.02;g.add(w);const t=new T.Mesh(new T.BoxGeometry(.3,.01,.12),m);t.position.z=-.26;g.add(t);const v=new T.Mesh(new T.BoxGeometry(.01,.14,.14),m);v.position.set(0,.07,-.25);g.add(v);const n=new T.Mesh(new T.ConeGeometry(.045,.16,10),m);n.rotation.x=Math.PI/2;n.position.z=.38;g.add(n);return g};
 const bez=(a,b,c,d,u)=>{const t=1-u;return a.clone().multiplyScalar(t*t*t).add(b.clone().multiplyScalar(3*t*t*u)).add(c.clone().multiplyScalar(3*t*u*u)).add(d.clone().multiplyScalar(u*u*u))};
 function launch(weapon,from,to,onImpact){const W=FWEAP[weapon];const dur=W.dur/1000;const t0=now;let obj,path,trail,impactAt=1;const dir=to.clone().sub(from);const d=dir.length();
  if(weapon==='kanone'){obj=new T.Mesh(new T.SphereGeometry(.07,10,8),new T.MeshStandardMaterial({color:0x333,roughness:.6,emissive:0xff6a1a,emissiveIntensity:.6}));const top=from.clone().lerp(to,.5);top.y=3.2+d*.12;path=u=>bez(from.clone().setY(.4),from.clone().lerp(top,.5).setY(top.y*.9),to.clone().lerp(top,.5).setY(top.y*.9),to.clone().setY(.05),u);trail=(p,u)=>{if(u<.15)PS.emit(p,V(0,.3,0),.8,.15,.5,0,0,.5,now)};explosion(from.clone().setY(.45),false);for(let i=0;i<10;i++)PG.emit(from.clone().setY(.45),V((Math.random()-.5),.6,(Math.random()-.5)).add(dir.clone().normalize().multiplyScalar(2+Math.random()*2)),.35,.08,.02,0,0,1,now)}
  else if(weapon==='marschflug'){obj=mkMissile(.45,.045,0xcfd6da);path=u=>{const p=from.clone().lerp(to,u);p.y=.5+Math.sin(Math.min(1,u*1.15)*Math.PI)*1.1;if(u>.82)p.y=.5*(1-(u-.82)/.18)+.05;return p};trail=(p)=>{PS.emit(p,V(0,.12,0),1.4,.1,.5,0,Math.random()*6,.6,now);PG.emit(p,V(0,0,0),.12,.12,.04,0,0,1,now)}}
  else if(weapon==='torpedo'){obj=mkMissile(.5,.04,0x3b4a52);path=u=>{const p=from.clone().lerp(to,u);p.y=-.12;return p};trail=(p)=>{PW.emit(V(p.x,.02,p.z),V(0,.25,0),1.2,.05,.25,0,0,.55,now);if(Math.random()<.5)PW.emit(V(p.x+(Math.random()-.5)*.1,-.05,p.z+(Math.random()-.5)*.1),V(0,.3,0),.5,.03,.06,0,0,.8,now)};splash(from.clone())}
  else if(weapon==='salve'){obj=new T.Group();const rs=[0,1,2].map(k=>{const m=mkMissile(.22,.022,0xe0e4e6);m.userData.k=k;obj.add(m);return m});path=null;
   const paths=rs.map((m,k)=>{const o=V((Math.random()-.5)*.6,0,(Math.random()-.5)*.6);return u=>{const p=from.clone().lerp(to.clone().add(o.clone().multiplyScalar(1-u)),u);p.y=.35+Math.sin(u*Math.PI)*(1.4+k*.4);return p}});
   const s={obj,t0,dur,step(u,dt){rs.forEach((m,k)=>{const uu=Math.min(1,Math.max(0,(u-k*.12)/.76));if(uu<=0){m.visible=false;return}m.visible=uu<1;const p=paths[k](uu),p2=paths[k](Math.min(1,uu+.02));m.position.copy(p);m.lookAt(p2);if(Math.random()<.9)PS.emit(p,V(0,.1,0),.9,.06,.3,0,Math.random()*6,.5,now);if(uu>=1&&!m.userData.hit){m.userData.hit=true;if(k<2){explosion(to.clone().setY(.05),false);snd.hit(false)}}})},done:onImpact};scene.add(obj);shots3d.push(s);snd.fire(weapon);return}
  else { // Jet: startet vom Träger, Bogen übers Ziel, wirft Bombe ab
   obj=mkJet();const up=from.clone().setY(.4);const peak=from.clone().lerp(to,.55).setY(2.6+d*.08);const beyond=to.clone().add(dir.clone().normalize().multiplyScalar(6)).setY(2.0);
   path=u=>bez(up,up.clone().add(dir.clone().normalize().multiplyScalar(d*.3)).setY(2.2),peak.clone().setY(peak.y),beyond,u);
   let bomb=null,bombT=0;const s={obj,t0,dur,step(u,dt){const p=path(u),p2=path(Math.min(1,u+.01));obj.position.copy(p);obj.lookAt(p2);obj.rotation.z+=Math.sin(u*9)*.05;if(Math.random()<.7)PS.emit(p.clone().add(V(0,-.02,0)),V(0,.05,0),1.2,.05,.25,0,0,.35,now);
     if(!bomb&&u>.5){bomb=new T.Mesh(new T.SphereGeometry(.06,8,6),new T.MeshStandardMaterial({color:0x222}));bomb.position.copy(p);bombT=now;scene.add(bomb);bomb.userData.v=p2.clone().sub(p).multiplyScalar(60)}
     if(bomb&&bomb.visible){const a=now-bombT;const bp=bomb.position;bp.add(bomb.userData.v.clone().multiplyScalar(dt));bomb.userData.v.y-=9*dt;if(bp.y<=.05){bomb.visible=false;s.impactDone=true;onImpact();}}},
    done(){if(bomb)scene.remove(bomb);if(!s.impactDone)onImpact()}};scene.add(obj);shots3d.push(s);snd.fire(weapon);return}
  obj.position.copy(path(0));scene.add(obj);snd.fire(weapon);
  shots3d.push({obj,t0,dur,step(u){const p=path(u),p2=path(Math.min(1,u+.015));obj.position.copy(p);if(p2.distanceToSquared(p)>1e-6)obj.lookAt(p2);trail&&trail(p,u)},done:onImpact})}
 /* ---- Kamera ---- */
 const camS={yaw:0,pitch:.86,dist:21,x:0,z:0},camD={...camS};
 const setFocus=f=>{focus=f;camD.x=f==='both'?0:CX[f];camD.z=.4;camD.dist=f==='both'?Math.max(19,25/(innerWidth/innerHeight)):Math.max(11.5,13/(innerWidth/innerHeight));camD.pitch=.86;$$('.fview [data-f]',root).forEach(b=>b.classList.toggle('on',b.dataset.f===f));if(plan)renderPlan()};
 $$('.fview [data-f]',root).forEach(b=>b.onclick=()=>setFocus(b.dataset.f));H('ftop').onclick=()=>{camD.pitch=1.5;camD.yaw=0};
 $$('.fqc button',root).forEach(b=>b.onclick=()=>{const c=b.dataset.c;if(c==='l')camD.yaw-=Math.PI/6;if(c==='r')camD.yaw+=Math.PI/6;if(c==='i')camD.dist=Math.max(5,camD.dist*.8);if(c==='o')camD.dist=Math.min(60,camD.dist*1.25)});
 function placeCam(){for(const k in camS)camS[k]+=(camD[k]-camS[k])*.12;const e=camS.pitch;cam.position.set(camS.x+Math.sin(camS.yaw)*Math.cos(e)*camS.dist,Math.sin(e)*camS.dist,camS.z+Math.cos(camS.yaw)*Math.cos(e)*camS.dist);cam.lookAt(camS.x,0,camS.z);sun.target.position.set(camS.x,0,camS.z);sun.position.copy(SUN).multiplyScalar(60).add(sun.target.position)}
 /* ---- Zeiger: Drehen, Zoomen, Zellen wählen ---- */
 const ray=new T.Raycaster();const ptr=new T.Vector2();let drag=false,down=null,pinch=0;const ptrs=new Map();
 const pickCell=(cx,cy)=>{ptr.set(cx/innerWidth*2-1,-(cy/innerHeight)*2+1);ray.setFromCamera(ptr,cam);const h=ray.intersectObject(pickPlane)[0];if(!h)return null;for(const side of['own','enemy']){const c=Math.floor(h.point.x-CX[side]+5),r=Math.floor(h.point.z+5);if(c>=0&&c<10&&r>=0&&r<10)return {side,i:r*10+c}}return null};
 const onDown=e=>{if(e.target!==el)return;ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});if(ptrs.size===1){drag=false;down={x:e.clientX,y:e.clientY,b:e.button}}else{drag=true;pinch=0}};
 const onMove=e=>{const o=ptrs.get(e.pointerId);if(o){ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});if(ptrs.size===2){const[a,b]=[...ptrs.values()],d=Math.hypot(a.x-b.x,a.y-b.y);if(pinch>0)camD.dist=Math.min(60,Math.max(5,camD.dist*pinch/d));pinch=d;drag=true;return}
   if(down&&Math.hypot(e.clientX-down.x,e.clientY-down.y)>5)drag=true;if(drag){camD.yaw-=(e.clientX-o.x)*.006;camD.pitch=Math.min(1.5,Math.max(.18,camD.pitch+(e.clientY-o.y)*.005));hover=null;H('fhv').style.display='none'}return}
  if(e.target!==el){hover=null;H('fhv').style.display='none';return}hover=pickCell(e.clientX,e.clientY);const hv=H('fhv');if(hover&&!over&&!plan){hv.style.display='block';hv.style.left=e.clientX+'px';hv.style.top=e.clientY+'px';hv.textContent=(hover.side==='own'?'Eigene Flotte · ':'Ziel · ')+coord(hover.i)}else hv.style.display='none'};
 const onUp=e=>{if(!ptrs.has(e.pointerId))return;const tap=!drag&&ptrs.size===1&&down&&down.b===0;ptrs.delete(e.pointerId);if(tap)selectCell(pickCell(e.clientX,e.clientY));if(!ptrs.size){down=null;pinch=0}};
 const onWheel=e=>{if(e.target!==el)return;e.preventDefault();camD.dist=Math.min(60,Math.max(5,camD.dist*Math.exp(e.deltaY*.0012)))};
 addEventListener('pointerdown',onDown);addEventListener('pointermove',onMove);addEventListener('pointerup',onUp);addEventListener('pointercancel',onUp);el.addEventListener('wheel',onWheel,{passive:false});
 const coord=i=>'ABCDEFGHIJ'[Math.floor(i/10)]+(i%10+1);
 function selectCell(p){if(!p||over)return;
  if(phase==='setup'){if(p.side!=='own')return;const s=mine.ships[selShip];const old={r:s.r,c:s.c};s.r=Math.floor(p.i/10);s.c=p.i%10;const occ=fOcc(mine.ships,true);if(!occ){Object.assign(s,old);const hitI=mine.occ[p.i];if(hitI>=0&&hitI!==selShip){selShip=hitI;ev(FTYPES[mine.ships[selShip].t].name+' ausgewählt')}else ev('Kein Platz – anderes Feld wählen')}else{mine.occ=occ;ev(FTYPES[s.t].name+' positioniert');rebuildShips()}render();return}
  if(phase!=='play'||turn!=='player'||busy)return;
  if(p.side==='own'){const i=mine.occ[p.i];if(i>=0&&!mine.ships[i].sunk)chooseAtk(i);return}
  if(foe.shot[p.i])return;if(target===p.i){fire();return}target=p.i;ev('Ziel <b>'+coord(p.i)+'</b> erfasst – nochmal klicken oder „Feuer!“');render()}
 function chooseAtk(i){atkShip=i;ev(FTYPES[mine.ships[i].t].name+' als Angriffsschiff gewählt – '+FWEAP[FTYPES[mine.ships[i].t].w].n);render()}
 function ensureAtk(){if(!mine.ships[atkShip]||mine.ships[atkShip].sunk){const a=mine.ships.findIndex(s=>!s.sunk);atkShip=a<0?0:a}}
 /* ---- Spielzug ---- */
 const alive=()=>api.alive()&&isAlive;let isAlive=true;
 function shipCenter(side,s){const cells=fCells(s),a=cellPos(side,cells[0]),b=cellPos(side,cells.at(-1));return a.add(b).multiplyScalar(.5)}
 function resolve(bd,side,i,byHuman){bd.shot[i]=1;const si=bd.occ[i];const p=cellPos(side,i);ocean.impact(p,now,si<0?.85:bd.ships[si].hits+1===bd.ships[si].len?1.3:1.0);
  if(si<0){splash(p);snd.splash();return 'miss'}
  const s=bd.ships[si];s.hits++;s.hitCells.add(i);const obj=shipObjs[side][si];explosion(p.clone().setY(.3),s.hits===s.len);snd.hit(s.hits===s.len);
  fires.push({p,side,obj:side==='own'||s.sunk?obj:null,cell:i});
  if(s.hits===s.len){s.sunk=true;if(side==='enemy'){obj.visible=true;obj.userData.sink=0}fires.forEach(f=>{if(f.side===side&&s.hitCells.has(f.cell))f.obj=obj});setTimeout(()=>snd.sink(),600);banner((side==='enemy'?'Versenkt: ':'Verloren: ')+FTYPES[s.t].name);return 'sunk'}
  return 'hit'}
 function banner(t){const b=H('fban');b.textContent=t;b.classList.add('on');setTimeout(()=>b.classList.remove('on'),1800)}
 function fire(){if(phase!=='play'||turn!=='player'||busy||target==null||foe.shot[target])return;ensureAtk();const s=mine.ships[atkShip],w=FTYPES[s.t].w;const tg=target;target=null;busy=true;turn='flight';shots++;
  ev(FTYPES[s.t].name+' · '+FWEAP[w].n+' unterwegs nach <b>'+coord(tg)+'</b>');render();
  const from=shipCenter('own',s);from.y=.3;const to=cellPos('enemy',tg);
  launch(w,from,to,()=>{if(!alive())return;const r=resolve(foe,'enemy',tg,true);if(r!=='miss')hitsOnFoe++;ev('<b>'+coord(tg)+'</b> · '+(r==='sunk'?FTYPES[foe.ships[foe.occ[tg]].t].name+' versenkt!':r==='hit'?'Treffer!':'Wasser'));
   if(r==='sunk')say(bot,'sunkMine',.8);
   if(foe.ships.every(x=>x.sunk)){over=true;busy=false;turn='player';render();api.end(true,'Die gesamte gegnerische Flotte liegt auf dem Meeresgrund – '+hitsOnFoe+' Treffer bei '+shots+' Schüssen.');return}
   if(r==='miss'){turn='enemy';render();setTimeout(()=>alive()&&botTurn(),700)}else{turn='player';busy=false;render()}})}
 function aiPick(){const shot=mine.shot,free=[...Array(100).keys()].filter(i=>!shot[i]);const sunkCells=new Set(mine.ships.filter(s=>s.sunk).flatMap(s=>fCells(s)));
  const near=i=>{const r=Math.floor(i/10),c=i%10;for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){const r2=r+dr,c2=c+dc;if(r2>=0&&r2<10&&c2>=0&&c2<10&&sunkCells.has(r2*10+c2))return true}return false};
  const cand=free.filter(i=>!near(i));if(diff==='easy')return pick(cand.length?cand:free);
  const open=[...Array(100).keys()].filter(i=>shot[i]&&mine.occ[i]>=0&&!sunkCells.has(i));
  if(diff==='medium'){if(open.length){const nb=[];open.forEach(i=>{const r=Math.floor(i/10),c=i%10;[[r-1,c],[r+1,c],[r,c-1],[r,c+1]].forEach(([a,b])=>{if(a>=0&&a<10&&b>=0&&b<10&&!shot[a*10+b])nb.push(a*10+b)})});
    if(open.length>=2){const h=Math.floor(open[0]/10)===Math.floor(open[1]/10);const line=nb.filter(i=>h?Math.floor(i/10)===Math.floor(open[0]/10):i%10===open[0]%10);if(line.length)return pick(line)}if(nb.length)return pick(nb)}
   const par=cand.filter(i=>(Math.floor(i/10)+i%10)%2===0);return pick(par.length?par:cand)}
  const left=mine.ships.filter(s=>!s.sunk).map(s=>s.len);const w=Array(100).fill(0);
  for(const len of left)for(let h=0;h<2;h++)for(let r=0;r<(h?10:11-len);r++)for(let c=0;c<(h?11-len:10);c++){const cells=Array.from({length:len},(_,k)=>h?r*10+c+k:(r+k)*10+c);
   if(cells.some(i=>(shot[i]&&mine.occ[i]<0)||sunkCells.has(i)||(!shot[i]&&near(i))))continue;const hitsIn=cells.filter(i=>open.includes(i)).length;if(open.length&&!hitsIn)continue;cells.forEach(i=>{if(!shot[i])w[i]+=1+hitsIn*6})}
  let best=-1,bw=-1;free.forEach(i=>{const v=w[i]+Math.random()*.5;if(v>bw){bw=v;best=i}});return best}
 function botTurn(){if(!alive()||over)return;busy=true;turn='enemy';render();const i=aiPick();if(i<0)return;const aliveFoe=foe.ships.filter(s=>!s.sunk);const s=pick(aliveFoe)||foe.ships[0];const w=FTYPES[s.t].w;
  ev(esc(bot.name)+' · '+FWEAP[w].n+' im Anflug');const to=cellPos('own',i);const from=s.sunk?shipCenter('enemy',s):V(CX.enemy+6.5+Math.random()*2,.3,(Math.random()-.5)*8);from.y=.3;
  launch(w,from,to,()=>{if(!alive())return;const r=resolve(mine,'own',i,false);ev(esc(bot.name)+' · <b>'+coord(i)+'</b> · '+(r==='sunk'?FTYPES[mine.ships[mine.occ[i]].t].name+' verloren':r==='hit'?'Treffer!':'Wasser'));if(r==='hit')say(bot,'hit',.35);
   if(mine.ships.every(x=>x.sunk)){over=true;busy=false;render();api.end(false,esc(bot.name)+' hat deine ganze Flotte versenkt.');return}
   if(r==='miss'){ensureAtk();turn='player';busy=false;render()}else setTimeout(()=>alive()&&botTurn(),900)})}
 /* ---- UI ---- */
 function fleetList(side){const bd=side==='own'?mine:foe;return bd.ships.map((s,i)=>{const t=FTYPES[s.t];const sel=phase==='setup'&&side==='own'&&selShip===i,atk=phase==='play'&&side==='own'&&atkShip===i;const en=side==='own'&&!s.sunk&&(phase==='setup'||(phase==='play'&&turn==='player'&&!busy));
  return `<button class="frow ${sel?'sel':''} ${atk?'atk':''} ${s.sunk?'sunk':''}" data-i="${i}" ${en?'':'disabled'}>${FSHIP_ICON}<span><span class="nm">${t.name}</span>${side==='own'?`<span class="wp">${FWEAP[t.w].n.toUpperCase()}${atk?' · ANGRIFF':''}</span>`:''}<span class="seg">${Array.from({length:t.len},(_,k)=>`<i class="${side==='own'?(k<s.hits?'h':''):(s.sunk?'h':'')}"></i>`).join('')}</span></span></button>`}).join('')}
 function render(){const setup=phase==='setup',play=phase==='play';ensureAtk();
  H('flm').innerHTML=fleetList('own');H('flf').innerHTML=fleetList('enemy');$$('#flm .frow',root).forEach(b=>b.onclick=()=>{const i=+b.dataset.i;if(setup){selShip=i;render()}else chooseAtk(i)});
  const al=mine.ships.filter(s=>!s.sunk).length,sk=foe.ships.filter(s=>s.sunk).length;H('falm').textContent=al+' / 5';H('fsnk').textContent=sk+' / 5';H('fsubm').textContent=(17-mine.ships.reduce((n,s)=>n+s.hits,0))+' / 17 Felder intakt';
  H('fwsel').innerHTML=mine.ships.map((s,i)=>`<option value="${i}" ${i===atkShip?'selected':''} ${s.sunk?'disabled':''}>${FTYPES[s.t].name} · ${FWEAP[FTYPES[s.t].w].n}${s.sunk?' (versenkt)':''}</option>`).join('');H('fwsel').disabled=!play||turn!=='player'||busy;H('fwl').style.display=setup?'none':'';
  H('fttl').textContent=over?'Partie beendet':setup?'Flotte aufstellen':turn==='player'?'Du bist am Zug':turn==='flight'?'Waffe unterwegs':esc(bot.name)+' ist am Zug';H('fdot').classList.toggle('w',turn!=='player'||over);
  H('fhint').textContent=over?'Neu starten über „Neu starten“ oben.':setup?'Schiff wählen, Feld anklicken (oder R drehen). Zufällig verteilt neu.':turn==='flight'?'Warte auf den Einschlag …':turn==='enemy'?esc(bot.name)+' greift an …':target!=null?'Ziel '+coord(target)+' – bestätige mit „Feuer!“ (Enter)':'Angriffsschiff wählen (jedes hat eine andere Waffe), gegnerisches Feld anklicken, feuern.';
  for(const id of['frot','frnd','fgo'])H(id).hidden=!setup;H('ffire').hidden=!play;H('ffire').disabled=target==null||turn!=='player'||busy;H('ffire').textContent=turn==='flight'?'Unterwegs …':target!=null?'Feuer! · '+coord(target):'Ziel wählen';
  H('fst1').textContent=String(hitsOnFoe).padStart(2,'0');H('fst2').textContent=String(shots).padStart(2,'0');H('fst3').textContent=shots?Math.round(hitsOnFoe/shots*100)+'%':'—';
  // 3D-Markierungen
  ghostG.clear();if(setup){const s=mine.ships[selShip];for(const k of fCells(s)){const m=new T.Mesh(new T.PlaneGeometry(.96,.96),hiMat);m.rotation.x=-Math.PI/2;m.position.copy(cellPos('own',k)).setY(.075);ghostG.add(m)}}
  else if(play&&!over){const s=mine.ships[atkShip];if(s)for(const k of fCells(s)){const m=new T.Mesh(new T.PlaneGeometry(.96,.96),new T.MeshBasicMaterial({color:0x7fe0c0,transparent:true,opacity:.22,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.copy(cellPos('own',k)).setY(.075);ghostG.add(m)}}
  tgtRing.visible=target!=null;if(target!=null)tgtRing.position.copy(cellPos('enemy',target)).setY(.08);
  // Permanente, vom Feuer und vom sinkenden Modell unabhängige Schuss-Marker.
  marks.clear();for(const side of ['own','enemy']){const bd=side==='own'?mine:foe;bd.shot.forEach((v,i)=>{if(!v)return;const si=bd.occ[i],kind=si<0?'miss':bd.ships[si].sunk?'sunk':'hit';const m=shotMarker(kind);
   m.position.copy(cellPos(side,i)).setY(.16);m.userData={side,cell:i,kind};marks.add(m)})}
  if(plan)renderPlan()}
 const marks=new T.Group();marks.name='FleetShotMarkers';scene.add(marks);
 const markerMat=(color,opacity=1)=>new T.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false,depthTest:false,toneMapped:false,fog:false,side:T.DoubleSide});
 const mm={miss:markerMat(0xdff3ff,.9),hit:markerMat(0xff5148),sink:markerMat(0xff5148,.42),edge:markerMat(0xff7668),dark:markerMat(0x371014,.85)};
 const mg={ring:new T.RingGeometry(.13,.25,28),tile:new T.PlaneGeometry(.88,.88),border:new T.RingGeometry(.51,.61,4),bar:new T.PlaneGeometry(.62,.10),diamond:new T.PlaneGeometry(.32,.32),outline:new T.PlaneGeometry(.39,.39)};
 function shotMarker(kind){const g=new T.Group();
  const add=(geo,mat,angle=0,level=0)=>{const m=new T.Mesh(geo,mat);m.rotation.set(-Math.PI/2,0,angle);m.position.y=level*.003;m.renderOrder=10+level;g.add(m)};
  if(kind==='miss')add(mg.ring,mm.miss);
  else if(kind==='hit'){add(mg.bar,mm.hit,Math.PI/4,2);add(mg.bar,mm.hit,-Math.PI/4,2)}
  else{add(mg.tile,mm.sink,0,0);add(mg.border,mm.edge,Math.PI/4,1);add(mg.outline,mm.dark,Math.PI/4,2);add(mg.diamond,mm.hit,Math.PI/4,3)}
  return g;
 }
 function renderPlan(){const mk=(id,side)=>{const bd=side==='own'?mine:foe;const el2=H(id);let h='<span></span>'+[...Array(10)].map((_,i)=>`<span class="ax">${i+1}</span>`).join('');
   for(let r=0;r<10;r++){h+=`<span class="ax">${'ABCDEFGHIJ'[r]}</span>`;for(let c=0;c<10;c++){const i=r*10+c,sh=bd.occ[i],s=sh>=0?bd.ships[sh]:null,v=bd.shot[i],known=side==='own'||(s&&s.sunk);const cls=['fcell',known&&s?'ship':'',phase==='setup'&&side==='own'&&sh===selShip?'ssel':'',v&&s?(s.sunk?'sunk':'hit'):v?'miss':'',side==='enemy'&&target===i?'tgt':''].filter(Boolean).join(' ');
    const en=phase==='setup'?side==='own':phase==='play'&&turn==='player'&&!busy&&(side==='enemy'?!v:!!s&&!s.sunk);const mark=v&&s?(s.sunk?'◆':'×'):v?'○':known&&s&&fCells(s)[0]===i?FTYPES[s.t].code:'';h+=`<button class="${cls}" data-i="${i}" ${en?'':'disabled'}>${mark}</button>`}}
   el2.innerHTML=h;$$('button:not(:disabled)',el2).forEach(b=>b.onclick=()=>selectCell({side,i:+b.dataset.i}))};mk('fb1','own');mk('fb2','enemy');H('fps1').textContent=mine.ships.filter(s=>!s.sunk).length+'/5 Schiffe';H('fps2').textContent=foe.ships.filter(s=>s.sunk).length+'/5 versenkt'}
 H('fplanb').onclick=()=>{plan=!plan;H('fplan').classList.toggle('on',plan);H('fplanb').classList.toggle('on',plan);el.style.visibility=plan?'hidden':'';render()};
 H('fsnd').onclick=()=>{snd.on=!snd.on;store.set('sound',snd.on);H('fsnd').textContent=snd.on?'♪':'♪̸'};
 H('frot').onclick=()=>rotate();H('frnd').onclick=()=>{mine=fPlace();selShip=0;rebuildShips();ev('Flotte neu verteilt');render()};
 H('fgo').onclick=()=>{phase='play';target=null;ensureAtk();setFocus('both');ev(FTYPES[mine.ships[atkShip].t].name+' bereit – wähle ein Ziel');addMsg(null,'Die Schlacht beginnt!',1);render()};
 H('ffire').onclick=fire;H('fwsel').onchange=e=>chooseAtk(+e.target.value);
 function rotate(){if(phase!=='setup')return;const s=mine.ships[selShip];s.h=!s.h;const occ=fOcc(mine.ships,true);if(!occ){s.h=!s.h;ev('Drehen nicht möglich – zu wenig Platz')}else{mine.occ=occ;ev(FTYPES[s.t].name+' gedreht');rebuildShips()}render()}
 const onKey=e=>{if($('#modal')&&!$('#modal').classList.contains('hidden'))return;if(e.key==='r'||e.key==='R')rotate();if(e.key==='Escape'){target=null;render()}if(e.key==='Enter')fire()};addEventListener('keydown',onKey);
 /* ---- Schleife ---- */
 let last=performance.now(),fpsN=0,fpsT=0;const onResize=()=>{renderer.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();setFocus(focus)};addEventListener('resize',onResize);
 function loop(ts){if(!isAlive)return;requestAnimationFrame(loop);const dt=Math.min(.1,(ts-last)/1000);last=ts;if(plan)return;now+=dt;tick(dt);placeCam();renderer.render(scene,cam);fpsN++;fpsT+=dt;if(fpsT>1){H('ffps').textContent=Math.round(fpsN/fpsT)+' fps · Grafik: '+qLevel;fpsN=0;fpsT=0}}
 requestAnimationFrame(loop);
 const destroy=()=>{if(!isAlive)return;isAlive=false;removeEventListener('pointerdown',onDown);removeEventListener('pointermove',onMove);removeEventListener('pointerup',onUp);removeEventListener('pointercancel',onUp);removeEventListener('keydown',onKey);removeEventListener('resize',onResize);[PF,PS,PG,PW].forEach(p=>p.dispose());ocean.dispose();Object.values(mg).forEach(g=>g.dispose());Object.values(mm).forEach(m=>m.dispose());marks.clear();scene.remove(marks);for(const side of ['own','enemy'])shipGroups[side].children.forEach(freeFallback);renderer.dispose();el.remove();document.body.classList.remove('has3d','flotte')};
 SCENES.push({destroy});const mo=new MutationObserver(()=>{if(!root.isConnected){destroy();mo.disconnect()}});mo.observe(document.body,{childList:true});
 setFocus('own');camS.dist=40;camS.pitch=1.2;ev('Flotte bereitmachen – Schiffe verschieben oder direkt starten');render();
 window.__flotte={camD,camS,M,ocean,renderer,get assetModels(){return Object.keys(shipAssets).length},marks,step(sec){for(let i=0;i<sec*30;i++){now+=1/30;tick(1/30)}},get mine(){return mine},get foe(){return foe},fire,selectCell,launch,resolve,scene,cam,shipObjs,fires,get phase(){return phase},set phase(v){phase=v},get turn(){return turn},setTarget(i){target=i},render,botTurn,get over(){return over}};
};
