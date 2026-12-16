
/* ===== Spieltisch Rallye: 3D-Kart-Rennen (three.js) =====
   Fahrerwahl → Rennen gegen 4 Bots, WASD fahren, 1/2/3 Attacke wählen, Maus feuert, 4 = Ulti.
   Punkte: Münzen, Kisten, Stunts, Abkürzung. Punkte schalten Attacken frei; die Ulti kostet Punkte. */

const RI={ // Icons (SVG) für Attacken
 boost:'<svg viewBox="0 0 48 48"><path d="M8 10l14 14L8 38h9l14-14L17 10zM22 10l14 14-14 14h9l14-14L31 10z" fill="#4fc3ff"/></svg>',
 oel:'<svg viewBox="0 0 48 48"><ellipse cx="24" cy="30" rx="18" ry="10" fill="#2b2b2b"/><ellipse cx="20" cy="27" rx="7" ry="3.5" fill="#6a6a6a" opacity=".6"/><path d="M28 8c-2 6-8 9-8 14a8 8 0 0 0 16 0c0-5-6-8-8-14z" fill="#3b3b3b"/></svg>',
 schild:'<svg viewBox="0 0 48 48"><path d="M24 4l16 6v12c0 10-7 18-16 22C15 40 8 32 8 22V10z" fill="#3aa0ff"/><path d="M24 9l11 4v9c0 7-5 13-11 16V9z" fill="#9bd4ff"/></svg>',
 ult_blitz:'<svg viewBox="0 0 48 48"><path d="M8 26h8l-4 10 20-16h-8l4-10z" fill="#ffd23a"/><path d="M26 30h14M28 36h10M30 24h12" stroke="#ffd23a" stroke-width="3" stroke-linecap="round"/></svg>',
 ramm:'<svg viewBox="0 0 48 48"><path d="M6 22h18l-4-8h8l12 10-12 10h-8l4-8H6z" fill="#ff5a3a"/><circle cx="36" cy="24" r="4" fill="#ffd23a"/></svg>',
 mine:'<svg viewBox="0 0 48 48"><circle cx="24" cy="26" r="12" fill="#333"/><path d="M24 6v8M8 26h8M32 26h8M12 14l6 6M36 14l-6 6" stroke="#333" stroke-width="4" stroke-linecap="round"/><circle cx="24" cy="26" r="4" fill="#ff3a3a"/></svg>',
 panzer:'<svg viewBox="0 0 48 48"><path d="M24 6l16 5v11c0 10-7 18-16 22C15 40 8 32 8 22V11z" fill="#8a9099"/><path d="M14 20h20v6H14zM21 14h6v18h-6z" fill="#454b52"/></svg>',
 ult_brecher:'<svg viewBox="0 0 48 48"><path d="M4 36l8-10 6 6 8-14 6 8 6-6 6 16z" fill="#8a5a2b"/><path d="M14 30l4-6 2 3M28 24l3 4" stroke="#ffd23a" stroke-width="3" stroke-linecap="round"/><path d="M6 36h36" stroke="#ffd23a" stroke-width="3"/></svg>',
 rakete:'<svg viewBox="0 0 48 48"><path d="M30 6c-8 2-14 10-16 20l8 8c10-2 18-8 20-16 1-4 0-8-2-10-2-2-6-3-10-2z" fill="#eee"/><circle cx="29" cy="19" r="4" fill="#4fc3ff"/><path d="M14 26l-6 2 4 4-2 6 6-2 4 4 2-6z" fill="#ff5a3a"/><path d="M8 34l6-6" stroke="#ffd23a" stroke-width="3"/></svg>',
 rauch:'<svg viewBox="0 0 48 48"><circle cx="16" cy="30" r="9" fill="#9a9a9a"/><circle cx="28" cy="26" r="11" fill="#b5b5b5"/><circle cx="36" cy="32" r="7" fill="#8a8a8a"/><circle cx="24" cy="16" r="7" fill="#c8c8c8"/></svg>',
 sprung:'<svg viewBox="0 0 48 48"><path d="M6 38l24-14v14z" fill="#d9a520"/><path d="M6 38h24" stroke="#8a6a10" stroke-width="3"/><path d="M30 20c4-8 8-10 12-10" stroke="#4fc3ff" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M38 6l6 4-5 5z" fill="#4fc3ff"/></svg>',
 ult_trickser:'<svg viewBox="0 0 48 48"><path d="M10 18h20l-4-6h6l8 9-8 9h-6l4-6H10z" fill="#ff5fa0"/><path d="M38 32H18l4 6h-6l-8-9 8-9h6l-4 6h20z" fill="#9b6bff" opacity=".9"/></svg>',
 ult_rosa:'<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="16" fill="#ff5fa0"/></svg>',
 ult_blau:'<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="16" fill="#3a7bd5"/></svg>'
};
const RCHARS=[
 {id:'blitz',name:'Blitz',col:0xf2c020,ui:'#f2c020',hair:0x5a3a1a,stats:[5,2,3],speed:1.08,grip:1.0,body:'flach',
  ab:[{id:'boost',n:'Boost',cd:7},{id:'oel',n:'Ölspur',cd:9},{id:'schild',n:'Schild',cd:12}],ult:{id:'ueberschall',n:'Überschall',ic:'ult_blitz'},
  desc:'Der Schnellste im Feld. Boost, Ölspur für Verfolger, Schild gegen Treffer. Ulti: 5 Sekunden Überschall – nichts hält dich auf.'},
 {id:'brecher',name:'Brecher',col:0x4caf3c,ui:'#5ed44a',hair:0x222222,stats:[2,5,2],speed:.96,grip:1.1,body:'buggy',
  ab:[{id:'ramm',n:'Rammstoß',cd:8},{id:'mine',n:'Minen',cd:9},{id:'panzer',n:'Panzerung',cd:12}],ult:{id:'erdbeben',n:'Erdbeben',ic:'ult_brecher'},
  desc:'Schwer und stark. Rammt Gegner weg, legt Minen, ist gepanzert. Ulti: Erdbeben – alle anderen Fahrer sind 3 Sekunden gelähmt.'},
 {id:'trickser',name:'Trickser',col:0x9b3fd6,ui:'#b55cff',hair:0x7a2bb5,stats:[3,3,5],speed:1.0,grip:.95,body:'hover',
  ab:[{id:'rakete',n:'Rakete',cd:7},{id:'rauch',n:'Rauch',cd:9},{id:'sprung',n:'Sprung',cd:8}],ult:{id:'platztausch',n:'Platztausch',ic:'ult_trickser'},
  desc:'Der Gerissene. Zielsuchende Rakete, Rauchwolke, großer Sprung für Stunts. Ulti: Platztausch – du tauschst mit dem Erstplatzierten.'},
 // Nur als Bots
 {id:'rosa',name:'Rosa',col:0xff5fa0,ui:'#ff5fa0',hair:0xff8ac0,stats:[4,2,4],speed:1.02,grip:1,body:'flach',bot:true,
  ab:[{id:'boost',n:'Boost',cd:7},{id:'rakete',n:'Rakete',cd:8},{id:'schild',n:'Schild',cd:12}],ult:{id:'ueberschall',n:'Überschall',ic:'ult_rosa'}},
 {id:'blau',name:'Kobalt',col:0x3a7bd5,ui:'#5a9bf5',hair:0x1a3a7a,stats:[3,4,3],speed:1.0,grip:1,body:'buggy',bot:true,
  ab:[{id:'rakete',n:'Rakete',cd:8},{id:'mine',n:'Minen',cd:9},{id:'panzer',n:'Panzerung',cd:12}],ult:{id:'erdbeben',n:'Erdbeben',ic:'ult_blau'}}
];
const RAB_IC={boost:'boost',oel:'oel',schild:'schild',ramm:'ramm',mine:'mine',panzer:'panzer',rakete:'rakete',rauch:'rauch',sprung:'sprung'};
const RUNLOCK=[100,250,450],RULT_COST=600,RLAPS=3;

/* ---------- Fahrerwahl ---------- */
function rallye(){gameToken++;clearScenes();setChatPlayers([]);
 let sel=store.get('r_char','blitz'),diff=store.get('diff','mittel');
 const sel3=RCHARS.filter(c=>!c.bot);
 app.innerHTML=`<div class="rsel"><div class="rtop"><button class="btn ghost sm" id="back">← Lobby</button><div class="rtitle">Fahrer wählen</div><span class="tag" style="opacity:0">x</span></div>
 <div class="rcards">${sel3.map(c=>`<div class="rcard ${c.id===sel?'on':''}" data-c="${c.id}" style="--c:${c.ui}"><div class="podium"><canvas data-pod="${c.id}"></canvas></div>
  <h3><i>${RI[c.ult.ic]}</i>${c.name}</h3>
  <div class="abs">${c.ab.map((a,i)=>`<div class="ab"><div class="ic"><span class="k">${i+1}</span>${RI[RAB_IC[a.id]]}</div>${a.n}</div>`).join('')}<div class="ab ult"><div class="ic"><span class="k">ULTI</span>${RI[c.ult.ic]}</div>${c.ult.n}</div></div>
  <div class="stats">${['Tempo','Stärke','Tricks'].map((s,i)=>`<div class="st"><b>${s}</b><div class="bar">${Array.from({length:5},(_,j)=>`<i class="${j<c.stats[i]?'f':''}"></i>`).join('')}</div></div>`).join('')}</div>
  <div class="desc">${c.desc}</div></div>`).join('')}</div>
 <div class="rstart"><div class="diffs">${['leicht','mittel','schwer'].map(d=>`<button class="btn sm ${d===diff?'':'ghost'}" data-d="${d}">Bots: ${d}</button>`).join('')}</div>
  <button class="big" id="rgo">Rennen starten »</button>
  <div class="hint"><span>⌨ Fahren: <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd></span>·<span>Attacke wählen: <kbd>1</kbd><kbd>2</kbd><kbd>3</kbd></span>·<span>Abfeuern: 🖱 Maus</span>·<span>Ulti: <kbd>4</kbd></span>·<span>Hüpfen: <kbd>Leertaste</kbd></span></div></div></div>`;
 $$('.rcard').forEach(el=>el.onclick=()=>{sel=el.dataset.c;store.set('r_char',sel);$$('.rcard').forEach(x=>x.classList.toggle('on',x.dataset.c===sel))});
 $$('.diffs button').forEach(b=>b.onclick=()=>{diff=b.dataset.d;store.set('diff',diff);$$('.diffs button').forEach(x=>x.classList.toggle('ghost',x.dataset.d!==diff))});
 $('#back').onclick=()=>{location.hash='lobby';lobby()};
 $('#rgo').onclick=()=>startRennen(sel,diff);
 // Podest-Vorschau: kleine 3D-Szene je Fahrer
 if(window.THREE)sel3.forEach(c=>rennenPodium($(`canvas[data-pod="${c.id}"]`),c));
 scrollTo(0,0)}

function rennenPodium(cv,ch){const T=THREE;if(!cv)return;const W=cv.clientWidth||300,H=cv.clientHeight||170;
 const r=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true});r.setPixelRatio(Math.min(2,devicePixelRatio||1));r.setSize(W,H,false);r.toneMapping=T.ACESFilmicToneMapping;r.shadowMap.enabled=true;
 const sc=new T.Scene();const cam=new T.PerspectiveCamera(30,W/H,.1,50);cam.position.set(0,2.2,6.2);cam.lookAt(0,.55,0);
 sc.add(new T.HemisphereLight(0xffffff,0x332211,1.1));const k=new T.DirectionalLight(0xfff0dd,2.2);k.position.set(3,6,4);k.castShadow=true;sc.add(k);
 const spot=new T.SpotLight(new T.Color(ch.col),60,20,.6,.6);spot.position.set(0,6,1);sc.add(spot);
 const pod=new T.Mesh(new T.CylinderGeometry(2.3,2.5,.3,48),new T.MeshStandardMaterial({color:0x1a1715,roughness:.4,metalness:.3}));pod.position.y=-.15;pod.receiveShadow=true;sc.add(pod);
 const rim=new T.Mesh(new T.TorusGeometry(2.35,.05,8,64),new T.MeshStandardMaterial({color:ch.col,emissive:ch.col,emissiveIntensity:1.2}));rim.rotation.x=Math.PI/2;rim.position.y=.02;sc.add(rim);
 const kart=buildKart(T,ch);kart.scale.setScalar(1.15);sc.add(kart);
 let alive=true,t0=performance.now();const api={destroy(){alive=false;r.dispose()}};SCENES.push(api);
 (function loop(){if(!alive||!cv.isConnected){api.destroy();const i=SCENES.indexOf(api);i>=0&&SCENES.splice(i,1);return}requestAnimationFrame(loop);kart.rotation.y=(performance.now()-t0)/1800;r.render(sc,cam)})()}

/* ---------- Kart-Modell ---------- */
function buildKart(T,ch){
 const g=new T.Group();const col=ch.col;const paint=new T.MeshStandardMaterial({color:col,roughness:.35,metalness:.15});
 const dark=new T.MeshStandardMaterial({color:0x1d1d1f,roughness:.6});const chrome=new T.MeshStandardMaterial({color:0xbfc4cc,roughness:.25,metalness:.8});
 const white=new T.MeshStandardMaterial({color:0xf6f3ea,roughness:.5});const glowO=new T.MeshStandardMaterial({color:0xff7a2a,emissive:0xff5a1a,emissiveIntensity:2.2});
 const tyre=new T.MeshStandardMaterial({color:0x151515,roughness:.9});const hub=new T.MeshStandardMaterial({color:0xf2c020,roughness:.4,metalness:.4});
 const add=(m,x,y,z,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0)=>{m.position.set(x,y,-z);m.scale.set(sx,sy,sz);m.rotation.set(rx,ry,rz);m.castShadow=true;m.receiveShadow=true;g.add(m);return m};
 const buggy=ch.body==='buggy',hover=ch.body==='hover';
 // Chassis: abgerundete Wanne
 const shp=new T.Shape();const L=2.3,Wd=1.25;const r0=.22;
 shp.moveTo(-L/2+r0,-Wd/2);shp.lineTo(L/2-r0,-Wd/2);shp.quadraticCurveTo(L/2,-Wd/2,L/2,-Wd/2+r0);shp.lineTo(L/2,Wd/2-r0);shp.quadraticCurveTo(L/2,Wd/2,L/2-r0,Wd/2);shp.lineTo(-L/2+r0,Wd/2);shp.quadraticCurveTo(-L/2,Wd/2,-L/2,Wd/2-r0);shp.lineTo(-L/2,-Wd/2+r0);shp.quadraticCurveTo(-L/2,-Wd/2,-L/2+r0,-Wd/2);
 const body=new T.Mesh(new T.ExtrudeGeometry(shp,{depth:.32,bevelEnabled:true,bevelThickness:.08,bevelSize:.08,bevelSegments:3}),paint);body.rotation.x=-Math.PI/2;body.rotation.z=Math.PI/2;body.position.set(0,.3,0);body.castShadow=true;body.receiveShadow=true;g.add(body);
 // Nase + Seitenkästen
 add(new T.Mesh(new T.BoxGeometry(.9,.22,.7),paint),0,.42,-1.05,1,1,1);
 add(new T.Mesh(new T.BoxGeometry(.5,.16,1.4),paint),-.75,.5,.1);add(new T.Mesh(new T.BoxGeometry(.5,.16,1.4),paint),.75,.5,.1);
 // Streifen
 add(new T.Mesh(new T.BoxGeometry(.22,.02,1.9),white),-.17,.63,-.1);add(new T.Mesh(new T.BoxGeometry(.22,.02,1.9),white),.17,.63,-.1);
 // Heckflügel
 add(new T.Mesh(new T.BoxGeometry(1.5,.06,.45),dark),0,1.05,1.05);add(new T.Mesh(new T.BoxGeometry(.06,.4,.3),dark),-.55,.85,1.05);add(new T.Mesh(new T.BoxGeometry(.06,.4,.3),dark),.55,.85,1.05);
 // Rücklichter + Auspuff
 add(new T.Mesh(new T.BoxGeometry(1.4,.3,.3),dark),0,.42,1.2);add(new T.Mesh(new T.BoxGeometry(.52,.13,.06),glowO),-.38,.55,1.37);add(new T.Mesh(new T.BoxGeometry(.52,.13,.06),glowO),.38,.55,1.37);
 add(new T.Mesh(new T.BoxGeometry(.9,.25,.8),dark),0,.62,.35);
 const flames=[];[-.22,.22].forEach(x=>{add(new T.Mesh(new T.CylinderGeometry(.09,.1,.4,14),chrome),x,.36,1.25,1,1,1,Math.PI/2);
  const f=new T.Mesh(new T.ConeGeometry(.11,.7,12,1,true),new T.MeshBasicMaterial({color:0x66c4ff,transparent:true,opacity:.85}));f.rotation.x=-Math.PI/2;f.position.set(x,.36,-1.75);g.add(f);flames.push(f)});
 // Scheinwerfer
 add(new T.Mesh(new T.BoxGeometry(.22,.12,.06),new T.MeshStandardMaterial({color:0xfff2c0,emissive:0xffe08a,emissiveIntensity:1.5})),-.3,.46,-1.4);add(new T.Mesh(new T.BoxGeometry(.22,.12,.06),new T.MeshStandardMaterial({color:0xfff2c0,emissive:0xffe08a,emissiveIntensity:1.5})),.3,.46,-1.4);
 // Räder
 const wheels=[];const wr=buggy?.42:.36,ww=buggy?.4:.32;
 if(!hover)[[-.78,.75],[.78,.75],[-.8,-.8],[.8,-.8]].forEach(([x,z],i)=>{const w=new T.Group();const t=new T.Mesh(new T.CylinderGeometry(wr,wr,ww,22),tyre);t.rotation.z=Math.PI/2;t.castShadow=true;w.add(t);const tr=new T.Mesh(new T.TorusGeometry(wr*.86,wr*.16,6,22),tyre);tr.rotation.y=Math.PI/2;tr.position.x=ww*.52*Math.sign(x);w.add(tr);
  const h=new T.Mesh(new T.CylinderGeometry(wr*.52,wr*.52,ww+.03,16),hub);h.rotation.z=Math.PI/2;w.add(h);w.position.set(x,wr,z);g.add(w);wheels.push(w)});
 else{[[-.75,-.7],[.75,-.7],[-.75,.75],[.75,.75]].forEach(([x,z])=>{const d=new T.Mesh(new T.CylinderGeometry(.42,.3,.14,20),new T.MeshStandardMaterial({color:0x2a2a2e,roughness:.5,metalness:.4}));d.position.set(x,.2,z);g.add(d);
  const gl=new T.Mesh(new T.CylinderGeometry(.36,.36,.05,20),new T.MeshBasicMaterial({color:col,transparent:true,opacity:.7}));gl.position.set(x,.12,z);g.add(gl)})}
 if(buggy){add(new T.Mesh(new T.BoxGeometry(1.6,.08,.08),chrome),0,1.0,-1.1);add(new T.Mesh(new T.CylinderGeometry(.12,.12,.16,12),new T.MeshStandardMaterial({color:0xffe08a,emissive:0xffd23a,emissiveIntensity:1.6})),-.4,1.05,-1.12,1,1,1,Math.PI/2);add(new T.Mesh(new T.CylinderGeometry(.12,.12,.16,12),new T.MeshStandardMaterial({color:0xffe08a,emissive:0xffd23a,emissiveIntensity:1.6})),.4,1.05,-1.12,1,1,1,Math.PI/2)}
 // Fahrer: Körper, Kopf, Helm, Brille, Schal, Lenkrad
 const suit=new T.MeshStandardMaterial({color:col,roughness:.6});const skin=new T.MeshStandardMaterial({color:0xf3c9a0,roughness:.7});
 add(new T.Mesh(new T.CapsuleGeometry(.27,.3,4,12),suit),0,.8,.2);
 add(new T.Mesh(new T.SphereGeometry(.24,20,16),skin),0,1.22,.18);
 const helm=add(new T.Mesh(new T.SphereGeometry(.275,20,16,0,Math.PI*2,0,Math.PI*.62),new T.MeshStandardMaterial({color:0xe03a2a,roughness:.3})),0,1.23,.18);
 add(new T.Mesh(new T.BoxGeometry(.08,.02,.5),white),0,1.49,.18);add(new T.Mesh(new T.TorusGeometry(.27,.03,6,24),dark),0,1.2,.18,1,1,1,Math.PI/2);
 add(new T.Mesh(new T.TorusGeometry(.1,.035,8,18),dark),-.1,1.22,-.05,1,1,1,0,0,0);add(new T.Mesh(new T.TorusGeometry(.1,.035,8,18),dark),.1,1.22,-.05);add(new T.Mesh(new T.BoxGeometry(.5,.07,.05),dark),0,1.22,-.02);
 const scarf=add(new T.Mesh(new T.BoxGeometry(.3,.08,.75),new T.MeshStandardMaterial({color:0xe03a2a,roughness:.7})),.05,1.0,.6,1,1,1,-.25);
 add(new T.Mesh(new T.TorusGeometry(.2,.035,8,20),dark),0,1.0,-.35,1,1,1,-.9);
 add(new T.Mesh(new T.SphereGeometry(.09,10,8),new T.MeshStandardMaterial({color:0x222,roughness:.8})),-.22,1.02,-.3);add(new T.Mesh(new T.SphereGeometry(.09,10,8),new T.MeshStandardMaterial({color:0x222,roughness:.8})),.22,1.02,-.3);
 helm.material.color.set(ch.col===0xe03a2a?0xffffff:0xe03a2a);
 g.scale.setScalar(1.18);g.userData={wheels,flames,scarf,paint};return g}

/* ---------- Rennen ---------- */
function startRennen(charId,diff){gameToken++;clearScenes();const tok=gameToken;const T=THREE;
 const me=RCHARS.find(c=>c.id===charId)||RCHARS[0];
 const botChars=RCHARS.filter(c=>c.id!==me.id).slice(0,4);
 const DIFF={leicht:{sp:.82,ab:.25,rb:.5},mittel:{sp:.92,ab:.55,rb:.8},schwer:{sp:1.0,ab:.9,rb:1.1}}[diff]||{sp:.92,ab:.55,rb:.8};
 setChatPlayers(botChars.map(c=>({name:c.name,color:c.ui})));
 /* -- HUD -- */
 app.innerHTML=`<div class="rhud" id="rhud">
  <div class="rbar"><button class="btn ghost sm" id="rback">← Lobby</button><button class="btn ghost sm" id="rsel">Fahrer wechseln</button><button class="btn ghost sm" id="rrules">Steuerung</button></div>
  <div class="pos"><b id="hpos">5</b><span>/5</span></div>
  <div class="time"><small>Runde <span id="hlap">1</span>/${RLAPS}</small><b id="htime">0:00.0</b></div>
  <div class="list" id="hlist"></div>
  <div class="slots" id="hslots">${me.ab.map((a,i)=>`<div class="slot lock" data-i="${i}" style="--c:${me.ui}"><span class="k">${i+1}</span>${RI[RAB_IC[a.id]]}<span class="n">${a.n}</span><span class="lk">ab ${RUNLOCK[i]}<br>Punkte</span></div>`).join('')}
   <div class="ult" id="hult" style="--p:0;--c:${me.ui}">${RI[me.ult.ic]}<span class="n">ULTI</span><span class="p" id="hultp">0%</span></div></div>
  <div class="pts"><b id="hpts">0</b><span>PUNKTE</span></div>
  <div class="speed"><span id="hspd">0</span><small>km/h</small></div>
  <div class="map"><canvas id="hmap" width="300" height="300"></canvas></div>
  <div class="ban" id="hban"></div><div class="cnt" id="hcnt"></div><div class="cross" id="hcross"></div><div class="ko" id="hko"></div><div class="ult-flash" id="hflash"></div></div>`;
 const H=id=>$('#'+id);
 $('#rback').onclick=()=>{location.hash='lobby';lobby()};$('#rsel').onclick=()=>rallye();
 $('#rrules').onclick=()=>modal(`<h2>Steuerung</h2><p><b>W/A/S/D</b> fahren · <b>Leertaste</b> hüpfen (in der Luft A/D = Stunt-Drehung)<br><b>1 / 2 / 3</b> Attacke wählen · <b>Maus-Klick</b> abfeuern (Maus zielt bei Raketen) · <b>4</b> oder Klick auf den Ring = Ulti</p><p>Punkte: Münze 10 · Kiste 40 · Stunt 20 · Abkürzung 50 · Treffer 25. Attacken schalten sich ab ${RUNLOCK.join(' / ')} Punkten frei, die Ulti kostet ${RULT_COST} Punkte.</p><div class="row"><button class="btn" id="rk">Los!</button></div>`,b=>$('#rk',b).onclick=closeModal);

 /* -- Renderer / Szene -- */
 const lowfx=!!window.__lowfx||store.get('r_lowfx',false);const renderer=new T.WebGLRenderer({antialias:!lowfx});renderer.setPixelRatio(lowfx?.5:Math.min(1.5,devicePixelRatio||1));renderer.setSize(innerWidth,innerHeight,false);
 renderer.shadowMap.enabled=!lowfx;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
 const el=renderer.domElement;el.className='scene3d';document.body.append(el);document.body.classList.add('has3d');
 const scene=new T.Scene();const cam=new T.PerspectiveCamera(62,innerWidth/innerHeight,.3,900);
 // Himmel (Abendrot wie im Konzeptbild)
 const sky=new T.Mesh(new T.SphereGeometry(700,24,12),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{t:{value:new T.Color(0x3d7fd6)},m:{value:new T.Color(0xa9d3f5)},h:{value:new T.Color(0xffc48a)}},
  vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform vec3 t,m,h;varying vec3 p;void main(){float y=normalize(p).y;vec3 c=y<0.22?mix(h,m,smoothstep(-0.02,0.22,y)):mix(m,t,smoothstep(0.22,0.75,y));gl_FragColor=vec4(c,1.);}'}));scene.add(sky);
 scene.fog=new T.Fog(0xf0cfae,110,400);
 scene.add(new T.HemisphereLight(0xffeedd,0x4a6a2a,.9));
 const sun=new T.DirectionalLight(0xffe6c4,2.4);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-45,right:45,top:45,bottom:-45,near:5,far:220});sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;sun.shadow.camera.updateProjectionMatrix();scene.add(sun,sun.target);
 try{const pm=new T.PMREMGenerator(renderer);scene.environment=pm.fromScene(new T.Scene().add(sky.clone()),.1).texture;pm.dispose()}catch(e){}
 // Sonne als Scheibe + Wolken
 const sunDisc=new T.Mesh(new T.SphereGeometry(26,16,12),new T.MeshBasicMaterial({color:0xfff1c4,fog:false}));sunDisc.position.set(-320,110,-520);scene.add(sunDisc);
 const cloudM=new T.MeshStandardMaterial({color:0xffffff,roughness:1,emissive:0xffdcc0,emissiveIntensity:.25});
 for(let i=0;i<14;i++){const c=new T.Group();const n=3+Math.floor(Math.random()*3);for(let j=0;j<n;j++){const s=new T.Mesh(new T.SphereGeometry(6+Math.random()*7,10,8),cloudM);s.position.set(j*8-n*4,Math.random()*2,Math.random()*4);c.add(s)}const a=Math.random()*Math.PI*2;c.position.set(Math.cos(a)*380,70+Math.random()*50,Math.sin(a)*380);scene.add(c)}

 /* -- Strecke -- */
 const V=(x,z)=>new T.Vector3(x,0,z);
 const mainPts=[V(0,0),V(44,-4),V(84,-18),V(112,-52),V(104,-94),V(66,-112),V(26,-98),V(-14,-112),V(-58,-104),V(-92,-72),V(-104,-30),V(-84,8),V(-42,14)];
 const curve=new T.CatmullRomCurve3(mainPts,true,'catmullrom',.6);
 const SC_U0=.27,SC_U1=.454; // Anschluss der Abkürzung an die Hauptstrecke (Parameter)
 const ROADW=11,SCW=5.2;
 const samp=(cv,n)=>{const a=[];for(let i=0;i<n;i++){const tt=cv.closed?i/n:i/(n-1);const p=cv.getPointAt(tt),tg=cv.getTangentAt(tt).normalize();a.push({p,tg,n:new T.Vector3(-tg.z,0,tg.x),u:tt})}return a};
 const MS=samp(curve,700);
 const A=MS[Math.round(SC_U0*700)],B=MS[Math.round(SC_U1*700)];const SC_I0=Math.round(SC_U0*700),SC_I1=Math.round(SC_U1*700);
 const scPts=[A.p.clone().addScaledVector(A.n,-3.5),A.p.clone().addScaledVector(A.n,-10).addScaledVector(A.tg,7),V(90,-76),V(72,-72),V(54,-80),V(40,-90),B.p.clone().addScaledVector(B.n,-10).addScaledVector(B.tg,-7),B.p.clone().addScaledVector(B.n,-3.5)];
 const scurve=new T.CatmullRomCurve3(scPts,false,'catmullrom',.5);
 const SS=samp(scurve,160);
 const ribbon=(S,w,mat,closed,uvScale=1)=>{const pos=[],uv=[],idx=[];S.forEach((s,i)=>{const l=s.p.clone().addScaledVector(s.n,w/2),r=s.p.clone().addScaledVector(s.n,-w/2);pos.push(l.x,.02,l.z,r.x,.02,r.z);uv.push(0,i*uvScale,1,i*uvScale)});
  const n=S.length,m=closed?n:n-1;for(let i=0;i<m;i++){const a=i*2,b=((i+1)%n)*2;idx.push(a,b,a+1,a+1,b,b+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();const mesh=new T.Mesh(g,mat);mesh.receiveShadow=true;return mesh};
 const canvasTex=(w,h,draw,rep)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'));const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;if(rep)t.repeat.set(rep[0],rep[1]);return t};
 const asphalt=canvasTex(256,256,x=>{x.fillStyle='#4a494e';x.fillRect(0,0,256,256);for(let i=0;i<9000;i++){x.fillStyle=`rgba(${30+Math.random()*70|0},${30+Math.random()*70|0},${35+Math.random()*70|0},.5)`;x.fillRect(Math.random()*256,Math.random()*256,2,2)}},[1,.25]);
 const dirt=canvasTex(256,256,x=>{x.fillStyle='#8a6a42';x.fillRect(0,0,256,256);for(let i=0;i<6000;i++){x.fillStyle=`rgba(${90+Math.random()*80|0},${60+Math.random()*60|0},${30+Math.random()*40|0},.6)`;x.fillRect(Math.random()*256,Math.random()*256,3,3)}x.fillStyle='rgba(60,40,20,.35)';x.fillRect(60,0,24,256);x.fillRect(172,0,24,256)},[1,.3]);
 const grassT=canvasTex(512,512,x=>{x.fillStyle='#4e8a2e';x.fillRect(0,0,512,512);for(let i=0;i<30000;i++){x.fillStyle=`rgba(${40+Math.random()*80|0},${110+Math.random()*90|0},${30+Math.random()*50|0},.55)`;x.fillRect(Math.random()*512,Math.random()*512,3,5)}},[60,60]);
 scene.add(ribbon(MS,ROADW,new T.MeshStandardMaterial({map:asphalt,roughness:.85}),true));
 scene.add(ribbon(SS,SCW,new T.MeshStandardMaterial({map:dirt,roughness:.95}),false));
 // Randsteine rot/weiß
 const curb=(S,off,closed)=>{const pos=[],col=[],idx=[];S.forEach((s,i)=>{const c=(Math.floor(i/5)%2)?[.93,.9,.85]:[.82,.14,.1];[off-.5,off+.5].forEach(o=>{const p=s.p.clone().addScaledVector(s.n,o);pos.push(p.x,.05,p.z);col.push(...c)})});
  const n=S.length,m=closed?n:n-1;for(let i=0;i<m;i++){const a=i*2,b=((i+1)%n)*2;idx.push(a,b,a+1,a+1,b,b+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();const mesh=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.6,side:T.DoubleSide}));mesh.receiveShadow=true;return mesh};
 scene.add(curb(MS,ROADW/2+.5,true),curb(MS,-ROADW/2-.5,true));
 // Boden
 const ground=new T.Mesh(new T.PlaneGeometry(1400,1400),new T.MeshStandardMaterial({map:grassT,roughness:1}));ground.rotation.x=-Math.PI/2;ground.position.y=-.02;ground.receiveShadow=true;scene.add(ground);
 // Fluss unter der Abkürzung
 const river=new T.Mesh(new T.PlaneGeometry(26,70),new T.MeshStandardMaterial({color:0x2a8fbf,roughness:.2,metalness:.1,transparent:true,opacity:.9}));{const rp0=scurve.getPointAt(.5),rt0=scurve.getTangentAt(.5);river.rotation.x=-Math.PI/2;river.rotation.z=-Math.atan2(rt0.x,rt0.z);river.position.set(rp0.x,-.01,rp0.z)}scene.add(river);
 // Zäune (Holzpfosten + Seil)
 const woodM=new T.MeshStandardMaterial({color:0x7a4f2a,roughness:.8}),ropeM=new T.MeshStandardMaterial({color:0xd9c39a,roughness:.9});
 const postG=new T.CylinderGeometry(.1,.12,1.1,8);
 const fence=(S,off,ranges)=>{ranges.forEach(([a,b])=>{const pts=[];for(let i=a;i<=b;i+=6){const q=S[((i%S.length)+S.length)%S.length];const p=q.p.clone().addScaledVector(q.n,off);const m=new T.Mesh(postG,woodM);m.position.set(p.x,.55,p.z);m.castShadow=true;scene.add(m);pts.push(new T.Vector3(p.x,.95,p.z))}
  const closed=b-a>=S.length;const rope=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts,closed),pts.length*3,.035,5,closed),ropeM);scene.add(rope)})};
 fence(MS,ROADW/2+2.2,[[0,700]]);fence(MS,-ROADW/2-2.2,[[SC_I0+14,SC_I1-14],[SC_I1+14,700+SC_I0-14]]);
 // Deko: Bäume, Felsen, Pilze, Kristalle
 const treeTop=[0x3f8a2e,0x5aa33a,0xd9842a,0xc94a2a,0xe6a63a],trunkM=new T.MeshStandardMaterial({color:0x5a3a1f,roughness:.9});
 const coneG=new T.ConeGeometry(1,1,9),trunkG=new T.CylinderGeometry(.18,.25,1,7),ballG=new T.SphereGeometry(1,10,8),rockG=new T.DodecahedronGeometry(1,0),rockM=new T.MeshStandardMaterial({color:0x8a7f72,roughness:.95,flatShading:true});
 const nearSC=(x,z)=>SS.some(s=>(s.p.x-x)**2+(s.p.z-z)**2<64);
 const nearMain=(x,z,d)=>MS.some((s,i)=>i%3===0&&(s.p.x-x)**2+(s.p.z-z)**2<d*d);
 for(let i=0;i<MS.length;i+=4){const s=MS[i];for(const side of[1,-1]){if(Math.random()<.45)continue;const off=side*(ROADW/2+5+Math.random()*16);const p=s.p.clone().addScaledVector(s.n,off);if(nearSC(p.x,p.z)||nearMain(p.x,p.z,ROADW/2+3))continue;
   const g=new T.Group();const h=2.2+Math.random()*2.6;const tr=new T.Mesh(trunkG,trunkM);tr.scale.set(1,h*.5,1);tr.position.y=h*.25;g.add(tr);
   const m=new T.MeshStandardMaterial({color:treeTop[Math.floor(Math.random()*treeTop.length)],roughness:.9,flatShading:true});
   if(Math.random()<.4){const c=new T.Mesh(coneG,m);c.scale.set(1.6+Math.random(),h,1.6+Math.random());c.position.y=h*.5+h*.4;g.add(c);const c2=new T.Mesh(coneG,m);c2.scale.set(1.2+Math.random()*.6,h*.7,1.2+Math.random()*.6);c2.position.y=h*.9+h*.3;g.add(c2)}
   else{const n=3+Math.floor(Math.random()*3);for(let q=0;q<n;q++){const b=new T.Mesh(ballG,m);const r=1.3+Math.random()*1.2;b.scale.set(r*1.1,r*.9,r*1.1);const a=q/n*Math.PI*2;b.position.set(Math.cos(a)*(q?1:0)*1.1,h*.5+1.4+(q?Math.random()*.6-.6:.8),Math.sin(a)*(q?1:0)*1.1);g.add(b)}}
   g.traverse(o=>{if(o.isMesh)o.castShadow=true});g.position.set(p.x,0,p.z);g.rotation.y=Math.random()*6;scene.add(g)}}
 for(let i=0;i<MS.length;i+=9){const s=MS[i];const side=Math.random()<.5?1:-1;const p=s.p.clone().addScaledVector(s.n,side*(ROADW/2+9+Math.random()*20));if(nearSC(p.x,p.z)||nearMain(p.x,p.z,ROADW/2+4))continue;const r=new T.Mesh(rockG,rockM);r.scale.set(1.5+Math.random()*3,1+Math.random()*2.5,1.5+Math.random()*3);r.position.set(p.x,0,p.z);r.rotation.set(Math.random(),Math.random()*6,Math.random());r.castShadow=true;scene.add(r)}
 // Canyonwände außen (große Felsen im Ring)
 const mtnCols=[0x9a7a5c,0x8a6e52,0xa88a66,0x7f6b55];
 for(let a=0;a<Math.PI*2;a+=.11){const rr=160+Math.random()*30;const x=Math.cos(a)*rr+4,z=Math.sin(a)*rr-50;const r=new T.Mesh(rockG,new T.MeshStandardMaterial({color:mtnCols[Math.floor(Math.random()*4)],roughness:1,flatShading:true}));r.scale.set(14+Math.random()*16,12+Math.random()*22,14+Math.random()*16);r.position.set(x,2,z);r.rotation.y=Math.random()*6;scene.add(r);
  for(let q=0;q<4;q++){const t=new T.Mesh(coneG,new T.MeshStandardMaterial({color:treeTop[Math.floor(Math.random()*treeTop.length)],roughness:.9,flatShading:true}));const h=5+Math.random()*5;t.scale.set(3+Math.random()*2,h,3+Math.random()*2);const rr2=rr-18-Math.random()*22;t.position.set(Math.cos(a+Math.random()*.1-.05)*rr2+4,h/2,Math.sin(a+Math.random()*.1-.05)*rr2-50);scene.add(t)}}
 for(let a=0;a<Math.PI*2;a+=.17){const rr=240+Math.random()*40;const x=Math.cos(a)*rr+4,z=Math.sin(a)*rr-50;const r=new T.Mesh(rockG,new T.MeshStandardMaterial({color:0x8d7f8a,roughness:1,flatShading:true}));r.scale.set(30+Math.random()*30,40+Math.random()*50,30+Math.random()*30);r.position.set(x,5,z);r.rotation.y=Math.random()*6;scene.add(r)}
 // Büsche und Blumen direkt am Straßenrand
 const bushM=[0x3f8a2e,0x58a83a,0x2f7a2a].map(c=>new T.MeshStandardMaterial({color:c,roughness:.95,flatShading:true}));const flowM=[0xff6a6a,0xffd23a,0xffffff,0xff9ad0].map(c=>new T.MeshBasicMaterial({color:c}));
 for(let i=0;i<MS.length;i+=5){const s=MS[i];for(const side of[1,-1]){if(Math.random()<.55)continue;if(side<0&&i>SC_I0-16&&i<SC_I0+16)continue;if(side<0&&i>SC_I1-16&&i<SC_I1+16)continue;const p=s.p.clone().addScaledVector(s.n,side*(ROADW/2+1+Math.random()*1.1));
   if(Math.random()<.6){const b=new T.Mesh(ballG,bushM[Math.floor(Math.random()*3)]);const r=.5+Math.random()*.7;b.scale.set(r*1.3,r,r*1.3);b.position.set(p.x,r*.6,p.z);b.castShadow=true;scene.add(b)}
   else for(let q=0;q<3;q++){const f=new T.Mesh(new T.SphereGeometry(.12,6,5),flowM[Math.floor(Math.random()*4)]);f.position.set(p.x+Math.random()-.5,.35,p.z+Math.random()-.5);scene.add(f);const st=new T.Mesh(new T.CylinderGeometry(.02,.02,.35,4),bushM[1]);st.position.set(f.position.x,.17,f.position.z);scene.add(st)}}}
 // Pilze am Rand
 const mushG=new T.SphereGeometry(.5,10,6,0,Math.PI*2,0,Math.PI/2),stemG=new T.CylinderGeometry(.14,.18,.5,8);
 for(let i=0;i<MS.length;i+=23){const s=MS[i];const p=s.p.clone().addScaledVector(s.n,(Math.random()<.5?1:-1)*(ROADW/2+3+Math.random()*2));const g=new T.Group();const st=new T.Mesh(stemG,new T.MeshStandardMaterial({color:0xf2e8d8}));st.position.y=.25;g.add(st);const cp=new T.Mesh(mushG,new T.MeshStandardMaterial({color:0xd8302a}));cp.position.y=.5;g.add(cp);for(let k=0;k<4;k++){const d=new T.Mesh(new T.SphereGeometry(.08,6,4),new T.MeshStandardMaterial({color:0xffffff}));const a=Math.random()*6;d.position.set(Math.cos(a)*.3,.75,Math.sin(a)*.3);g.add(d)}g.position.set(p.x,0,p.z);scene.add(g)}
 // Kristalle an der Abkürzung (Höhlen-Look)
 const cryM=new T.MeshStandardMaterial({color:0x4fe0d0,emissive:0x1fb0a0,emissiveIntensity:.6,roughness:.2,transparent:true,opacity:.9});const cryG=new T.OctahedronGeometry(1,0);
 for(let i=14;i<SS.length-14;i+=6){const s=SS[i];for(const side of[1,-1]){const p=s.p.clone().addScaledVector(s.n,side*(SCW/2+2+Math.random()*3));const c=new T.Mesh(cryG,cryM);c.scale.set(.8+Math.random(),2+Math.random()*3,.8+Math.random());c.position.set(p.x,.5,p.z);c.rotation.set(Math.random()*.4,Math.random()*6,Math.random()*.4);c.castShadow=true;scene.add(c)}}
 // Rampe (auf der Abkürzung) + kaputte Planken
 const RAMP_S=.46;const rp=scurve.getPointAt(RAMP_S),rt=scurve.getTangentAt(RAMP_S);
 const ramp=new T.Mesh(new T.BoxGeometry(SCW+.6,.4,7),new T.MeshStandardMaterial({color:0x8a5a2b,roughness:.9}));ramp.position.set(rp.x,.9,rp.z);ramp.rotation.y=Math.atan2(rt.x,rt.z);ramp.rotation.x=-.22;ramp.castShadow=true;ramp.receiveShadow=true;scene.add(ramp);
 const chevM=new T.MeshStandardMaterial({color:0xffffff,emissive:0xffffff,emissiveIntensity:.2});for(let k=0;k<3;k++){const ch=new T.Mesh(new T.BoxGeometry(2.2,.05,.4),chevM);ch.position.set(0,.22,-2+k*1.6);ch.rotation.y=.6;ramp.add(ch);const ch2=ch.clone();ch2.rotation.y=-.6;ramp.add(ch2)}
 // Schild "ABKÜRZUNG +50"
 const signT=canvasTex(256,128,x=>{x.fillStyle='#7a4f2a';x.fillRect(0,0,256,128);x.fillStyle='#5a3a1a';x.fillRect(0,60,256,6);x.fillStyle='#ffe9a8';x.font='900 36px Nunito Sans,sans-serif';x.textAlign='center';x.fillText('ABKÜRZUNG',128,46);x.fillStyle='#ffd23a';x.font='900 40px Nunito Sans,sans-serif';x.fillText('+50 ★ →',128,108)});
 const sp0=MS[SC_I0-28];const sgp=sp0.p.clone().addScaledVector(sp0.n,-(ROADW/2+3.2));const sign=new T.Group();const sb=new T.Mesh(new T.BoxGeometry(4.4,2.2,.2),new T.MeshStandardMaterial({map:signT}));sb.position.y=3;sign.add(sb);const sp=new T.Mesh(new T.CylinderGeometry(.14,.16,3,8),woodM);sp.position.y=1.5;sign.add(sp);sign.position.copy(sgp);sign.lookAt(sp0.p.clone().addScaledVector(sp0.tg,-20));sign.traverse(o=>{if(o.isMesh)o.castShadow=true});scene.add(sign);
 // Start/Ziel-Bogen mit Karo-Banner und Flaggen
 const checker=canvasTex(128,64,x=>{for(let i=0;i<16;i++)for(let j=0;j<8;j++){x.fillStyle=(i+j)%2?'#111':'#fff';x.fillRect(i*8,j*8,8,8)}},[4,1]);
 const s0=MS[0];const arch=new T.Group();[-1,1].forEach(sd=>{const p=new T.Mesh(new T.CylinderGeometry(.55,.65,9,12),new T.MeshStandardMaterial({color:0xb8352b,roughness:.5}));p.position.set(sd*(ROADW/2+2.2),4.5,0);p.castShadow=true;arch.add(p)});
 const beam=new T.Mesh(new T.BoxGeometry(ROADW+6,2.2,.6),new T.MeshStandardMaterial({map:checker}));beam.position.y=8.4;arch.add(beam);
 const stripe=new T.Mesh(new T.PlaneGeometry(ROADW,2),new T.MeshStandardMaterial({map:checker.clone()}));stripe.material.map.repeat.set(6,1);stripe.rotation.x=-Math.PI/2;stripe.position.y=.06;arch.add(stripe);
 arch.position.copy(s0.p);arch.rotation.y=Math.atan2(s0.tg.x,s0.tg.z);scene.add(arch);
 // Rote Banner-Flaggen entlang der Strecke
 const flagM=new T.MeshStandardMaterial({color:0xc83a2a,roughness:.7,side:T.DoubleSide});
 for(let i=30;i<MS.length;i+=70){const s=MS[i];const p=s.p.clone().addScaledVector(s.n,ROADW/2+3.2);const g=new T.Group();const pole=new T.Mesh(new T.CylinderGeometry(.08,.1,5,8),woodM);pole.position.y=2.5;g.add(pole);const f=new T.Mesh(new T.PlaneGeometry(1.2,2.4),flagM);f.position.set(.65,3.6,0);g.add(f);const ch=new T.Mesh(new T.PlaneGeometry(.8,.5),new T.MeshStandardMaterial({map:checker.clone(),side:T.DoubleSide}));ch.material.map.repeat.set(1,1);ch.position.set(.65,4.3,.01);g.add(ch);g.position.copy(p);g.lookAt(p.clone().add(s.n));g.traverse(o=>{if(o.isMesh)o.castShadow=true});scene.add(g)}

 /* -- Sammelobjekte -- */
 const coinG=new T.CylinderGeometry(.7,.7,.14,20),coinM=new T.MeshStandardMaterial({color:0xffc83a,emissive:0xcc8a00,emissiveIntensity:.45,roughness:.3,metalness:.6});
 const starG=new T.CylinderGeometry(.38,.38,.16,5),starM=new T.MeshStandardMaterial({color:0xfff0a0,emissive:0xffd23a,emissiveIntensity:.6});
 const coins=[];const mkCoin=(x,z)=>{const g=new T.Group();const c=new T.Mesh(coinG,coinM);c.rotation.x=Math.PI/2;g.add(c);const s=new T.Mesh(starG,starM);s.rotation.x=Math.PI/2;s.position.z=.07;g.add(s);g.position.set(x,1,z);g.castShadow=true;scene.add(g);coins.push({m:g,x,z,on:true,t:0})};
 for(let i=25;i<MS.length;i+=38){const lane=(Math.floor(i/38)%3-1)*3.2;for(let k=0;k<4;k++){const s=MS[(i+k*4)%MS.length];const p=s.p.clone().addScaledVector(s.n,lane);mkCoin(p.x,p.z)}}
 for(let i=12;i<SS.length;i+=14){const s=SS[i];if(Math.abs(i/SS.length-RAMP_S)<.1)continue;mkCoin(s.p.x,s.p.z)}
 // Münzen im Sprungbogen über dem Fluss
 for(let k=1;k<=4;k++){const s=SS[Math.min(SS.length-1,Math.floor((RAMP_S+.03*k)*SS.length))];const c=coins.length;mkCoin(s.p.x,s.p.z);coins[c].m.position.y=1+Math.sin(k/5*Math.PI)*5;coins[c].y=coins[c].m.position.y}
 const crateM=new T.MeshStandardMaterial({color:0x8a3fd6,emissive:0x6a1fb0,emissiveIntensity:.7,roughness:.3,transparent:true,opacity:.92});const crateG=new T.BoxGeometry(1.3,1.3,1.3);
 const qT=canvasTex(128,128,x=>{x.fillStyle='rgba(0,0,0,0)';x.clearRect(0,0,128,128);x.fillStyle='#ffd23a';x.font='900 96px Nunito Sans,sans-serif';x.textAlign='center';x.fillText('?',64,100)});
 const crates=[];for(let i=60;i<MS.length;i+=140){const s=MS[i];for(const lane of[-3,3]){const p=s.p.clone().addScaledVector(s.n,lane);const g=new T.Group();const b=new T.Mesh(crateG,crateM);b.castShadow=true;g.add(b);
  [0,Math.PI/2,Math.PI,-Math.PI/2].forEach(a=>{const q=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:qT,transparent:true}));q.rotation.y=a;q.position.set(Math.sin(a)*.67,0,Math.cos(a)*.67);g.add(q)});
  g.position.set(p.x,1.1,p.z);scene.add(g);crates.push({m:g,x:p.x,z:p.z,on:true,t:0})}}

 /* -- Fahrer -- */
 const karts=[];const mkKart=(ch,isMe,grid)=>{const m=buildKart(T,ch);scene.add(m);const s=MS[(MS.length-3-grid*4)%MS.length];const off=(grid%2?1:-1)*2.6;const p=s.p.clone().addScaledVector(s.n,off);
  const k={ch,me:isMe,m,x:p.x,z:p.z,y:0,vy:0,h:Math.atan2(s.tg.x,s.tg.z),v:0,steer:0,si:MS.length-3-grid*4,ss:0,track:'main',u:s.u,prog:0,lap:1,half:false,fin:0,pts:0,earned:0,
   cd:[0,0,0],ult:0,ultT:0,boost:0,shield:0,armor:0,spin:0,stun:0,dash:0,smoke:0,air:0,spinAcc:0,hitT:0,sc:{in:false,s:0},slot:0,unlocked:[false,false,false],bot:!isMe,botT:Math.random()*2,lane:off,wantSC:false,name:ch.name};
  m.position.set(k.x,0,k.z);m.rotation.y=k.h;return k};
 const player=mkKart(me,true,0);karts.push(player);botChars.forEach((c,i)=>karts.push(mkKart(c,false,i+1)));
 // Schild-/Panzer-/Ulti-Optik
 const shieldG=new T.SphereGeometry(1.9,20,14);karts.forEach(k=>{k.sh=new T.Mesh(shieldG,new T.MeshBasicMaterial({color:0x3aa0ff,transparent:true,opacity:.28,depthWrite:false}));k.sh.position.y=.9;k.sh.visible=false;k.m.add(k.sh);
  k.wave=new T.Mesh(new T.ConeGeometry(2.6,7,18,1,true),new T.MeshBasicMaterial({color:0x66c4ff,transparent:true,opacity:.35,side:T.DoubleSide,depthWrite:false}));k.wave.rotation.x=Math.PI/2;k.wave.position.set(0,.8,-2.5);k.wave.visible=false;k.m.add(k.wave)});

 /* -- Projektile, Fallen, Partikel -- */
 const rockets=[],traps=[],parts=[],rings=[];
 const rocketG=new T.ConeGeometry(.25,1.1,10),rocketM=new T.MeshStandardMaterial({color:0xeeeeee,roughness:.3});const rNose=new T.MeshStandardMaterial({color:0xff5a3a,emissive:0xff2a1a,emissiveIntensity:1});
 const partG=new T.SphereGeometry(.3,6,5);
 const puff=(x,y,z,c,n,sp,life,sz)=>{for(let i=0;i<n;i++){const m=new T.Mesh(partG,new T.MeshBasicMaterial({color:c,transparent:true,opacity:.8}));m.position.set(x,y,z);m.scale.setScalar(sz||1);scene.add(m);parts.push({m,vx:(Math.random()-.5)*sp,vy:Math.random()*sp*.6+.5,vz:(Math.random()-.5)*sp,t:life||.8,T:life||.8,grow:(sz||1)*1.6})}};
 const ringFx=(x,z,c)=>{const m=new T.Mesh(new T.TorusGeometry(1,.15,8,40),new T.MeshBasicMaterial({color:c,transparent:true,opacity:.9}));m.rotation.x=Math.PI/2;m.position.set(x,.3,z);scene.add(m);rings.push({m,t:0})};
 const oilG=new T.CylinderGeometry(1.7,1.7,.04,18),oilM=new T.MeshStandardMaterial({color:0x111111,roughness:.15,metalness:.5});
 const mineG=new T.SphereGeometry(.45,12,10),mineM=new T.MeshStandardMaterial({color:0x333333,roughness:.5,metalness:.6}),mineLight=new T.MeshBasicMaterial({color:0xff3030});
 const smokeM=new T.MeshBasicMaterial({color:0xa8a8a8,transparent:true,opacity:.4,depthWrite:false});

 /* -- Hilfen: nächster Streckenpunkt -- */
 const nearest=(S,i0,x,z,win)=>{let best=i0,bd=1e9;const n=S.length;for(let d=-win;d<=win;d++){const i=((i0+d)%n+n)%n;const s=S[i];const dd=(s.p.x-x)**2+(s.p.z-z)**2;if(dd<bd){bd=dd;best=i}}return[best,Math.sqrt(bd)]};
 const sideOf=(s,x,z)=>(x-s.p.x)*s.n.x+(z-s.p.z)*s.n.z;
 const uMain=k=>k.track==='sc'?SC_U0+(SC_U1-SC_U0)*k.ss/(SS.length-1):MS[k.si].u;

 /* -- Attacken -- */
 const useAb=(k,i,target)=>{const a=k.ch.ab[i];if(!a||k.cd[i]>0||k.spin>0||k.stun>0||state!=='race')return false;if(k.me&&!k.unlocked[i])return false;
  k.cd[i]=a.cd;const fwd=new T.Vector3(Math.sin(k.h),0,Math.cos(k.h));const back=k.m.position.clone().addScaledVector(fwd,-2.2);
  switch(a.id){
   case'boost':k.boost=Math.max(k.boost,2.2);puff(k.x,.5,k.z,0x66c4ff,10,6,.6);break;
   case'oel':{const m=new T.Mesh(oilG,oilM);m.position.set(back.x,.03,back.z);scene.add(m);traps.push({m,kind:'oel',x:back.x,z:back.z,r:2,owner:k,t:22});break}
   case'schild':k.shield=Math.max(k.shield,6);break;
   case'ramm':k.dash=.55;k.boost=Math.max(k.boost,.6);karts.forEach(o=>{if(o===k)return;const d=new T.Vector3(o.x-k.x,0,o.z-k.z);if(d.length()<4.5&&d.normalize().dot(fwd)>.5)hit(o,k,1.2,d)});puff(k.x+fwd.x*1.5,.6,k.z+fwd.z*1.5,0xff8a3a,8,5,.5);break;
   case'mine':{const g=new T.Group();const b=new T.Mesh(mineG,mineM);g.add(b);for(let j=0;j<6;j++){const s=new T.Mesh(new T.CylinderGeometry(.06,.06,.5,6),mineM);const a=j/6*Math.PI*2;s.position.set(Math.cos(a)*.45,0,Math.sin(a)*.45);s.rotation.z=Math.PI/2;s.rotation.y=-a;g.add(s)}const l=new T.Mesh(new T.SphereGeometry(.12,8,6),mineLight);l.position.y=.4;g.add(l);g.position.set(back.x,.45,back.z);scene.add(g);traps.push({m:g,kind:'mine',x:back.x,z:back.z,r:1.9,owner:k,t:30,arm:1});break}
   case'panzer':k.armor=Math.max(k.armor,5);break;
   case'rakete':{let tg=target;if(!tg||tg===k){let bd=1e9;karts.forEach(o=>{if(o===k)return;const d=new T.Vector3(o.x-k.x,0,o.z-k.z);const L=d.length();if(L<70&&d.normalize().dot(fwd)>.2&&L<bd){bd=L;tg=o}})}
    const g=new T.Group();const b=new T.Mesh(rocketG,rocketM);b.rotation.x=Math.PI/2;g.add(b);const n=new T.Mesh(new T.ConeGeometry(.25,.4,10),rNose);n.rotation.x=Math.PI/2;n.position.z=.75;g.add(n);const fl=new T.Mesh(new T.ConeGeometry(.2,.8,8,1,true),new T.MeshBasicMaterial({color:0xffa030,transparent:true,opacity:.8}));fl.rotation.x=-Math.PI/2;fl.position.z=-.9;g.add(fl);
    g.position.set(k.x+fwd.x*2,.9,k.z+fwd.z*2);scene.add(g);rockets.push({m:g,x:g.position.x,z:g.position.z,h:k.h,v:38,tg,owner:k,t:5});break}
   case'rauch':{for(let j=0;j<3;j++){const m=new T.Mesh(new T.SphereGeometry(1.6,10,8),smokeM.clone());const p=back.clone().addScaledVector(fwd,-j*2.5);m.position.set(p.x,1.2,p.z);scene.add(m);traps.push({m,kind:'rauch',x:p.x,z:p.z,r:2.6,owner:k,t:9})}break}
   case'sprung':if(k.y<.05){k.vy=9.5;k.boost=Math.max(k.boost,.8);k.air=0;k.spinAcc=0;puff(k.x,.3,k.z,0xffd23a,8,4,.5)}break;
  }return true};
 const useUlt=k=>{if(state!=='race'||k.ultT>0)return false;if(k.me){if(k.pts<RULT_COST)return false;if(k.ch.ult.id==='platztausch'&&[...karts].filter(x=>!x.fin).sort((a,b)=>b.prog-a.prog)[0]===k){flash('Du bist schon Erster!');return false}k.pts-=RULT_COST}else{if(k.ult<1)return false;k.ult=0}
  const u=k.ch.ult.id;k.ultT=u==='ueberschall'?5:u==='erdbeben'?3:1.2;
  if(u==='ueberschall'){k.boost=5.2;k.shield=Math.max(k.shield,5.2);k.wave.visible=true;if(k.me){banner('Überschall!');H('hflash').style.opacity=1;setTimeout(()=>H('hflash').style.opacity=0,900)}}
  if(u==='erdbeben'){karts.forEach(o=>{if(o!==k&&!(o.shield>0)){o.stun=3;o.v*=.2}});shake=1.2;ringFx(k.x,k.z,0xffb040);ringFx(k.x,k.z,0xff6a20);if(k.me)banner('Erdbeben!');else if(player.stun>0)flash(`${k.name}: Erdbeben!`)}
  if(u==='platztausch'){const lead=[...karts].filter(x=>!x.fin).sort((a,b)=>b.prog-a.prog)[0];if(lead&&lead!==k){const sw=['x','z','h','si','ss','track','u','lap','half','v','y','vy'];const tmp={};sw.forEach(p=>{tmp[p]=k[p]});sw.forEach(p=>{k[p]=lead[p]});sw.forEach(p=>{lead[p]=tmp[p]});k.m.position.set(k.x,k.y,k.z);lead.m.position.set(lead.x,lead.y,lead.z);ringFx(k.x,k.z,0xff5fa0);ringFx(lead.x,lead.z,0x9b6bff);if(k.me)banner('Platztausch!');else if(lead===player)flash(`${k.name} tauscht mit dir!`)}}
  return true};
 const hit=(o,by,spin,dir)=>{if(o.shield>0||o.armor>0||o.ultT>0&&o.ch.ult.id==='ueberschall'){puff(o.x,1,o.z,0x66c4ff,6,4,.4);if(o.shield>0&&!(o.ultT>0))o.shield=0;return}
  o.spin=Math.max(o.spin,spin);o.v*=.35;o.hitT=.5;if(dir){o.x+=dir.x*1.2;o.z+=dir.z*1.2}puff(o.x,.8,o.z,0xffa030,14,7,.7,1.2);puff(o.x,.8,o.z,0x333333,8,3,1.1,1.4);
  if(by&&by!==o){addPts(by,25,by.me?'+25 Treffer':null)}if(o.me){H('hko').style.opacity=1;setTimeout(()=>H('hko').style.opacity=0,500)}};

 /* -- Punkte / HUD -- */
 const addPts=(k,n,txt)=>{k.pts+=n;k.earned+=n;if(k.bot)k.ult=Math.min(1,k.ult+n/RULT_COST);if(k.me){for(let i=0;i<3;i++)if(!k.unlocked[i]&&k.earned>=RUNLOCK[i]){k.unlocked[i]=true;flash(`${k.ch.ab[i].n} freigeschaltet!`);const sl=$$('.slot')[i];sl.classList.remove('lock');const lk=sl.querySelector('.lk');lk&&lk.remove()}if(txt)flash(txt)}};
 let flashT=0;const flash=t=>{const d=document.createElement('div');d.className='fx';d.textContent=t;d.style.top=(36+((flashT++)%3)*6)+'%';H('rhud').append(d);setTimeout(()=>d.remove(),1700)};
 const banner=(t,gold)=>{const b=H('hban');b.textContent=t;b.className='ban'+(gold?' gold':'');void b.offsetWidth;b.classList.add('show')};
 const rank=k=>[...karts].sort((a,b)=>b.prog-a.prog).indexOf(k)+1;
 const mapC=H('hmap').getContext('2d');const mapPts=MS.filter((_,i)=>i%5===0).map(s=>s.p);const mapS=SS.filter((_,i)=>i%5===0).map(s=>s.p);
 let mx0=1e9,mx1=-1e9,mz0=1e9,mz1=-1e9;mapPts.forEach(p=>{mx0=Math.min(mx0,p.x);mx1=Math.max(mx1,p.x);mz0=Math.min(mz0,p.z);mz1=Math.max(mz1,p.z)});const mapSc=260/Math.max(mx1-mx0,mz1-mz0);const mp=(x,z)=>[20+(x-mx0)*mapSc,20+(z-mz0)*mapSc];
 function drawMap(){const c=mapC;c.clearRect(0,0,300,300);c.lineCap='round';c.lineJoin='round';c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=12;c.beginPath();mapPts.forEach((p,i)=>{const [x,y]=mp(p.x,p.z);i?c.lineTo(x,y):c.moveTo(x,y)});c.closePath();c.stroke();c.strokeStyle='#d9a560';c.lineWidth=7;c.beginPath();mapS.forEach((p,i)=>{const [x,y]=mp(p.x,p.z);i?c.lineTo(x,y):c.moveTo(x,y)});c.stroke();
  const [sx,sy]=mp(MS[0].p.x,MS[0].p.z);c.fillStyle='#111';c.fillRect(sx-6,sy-6,12,12);c.fillStyle='#fff';c.fillRect(sx-6,sy-6,6,6);c.fillRect(sx,sy,6,6);
  karts.forEach(k=>{const [x,y]=mp(k.x,k.z);c.beginPath();c.arc(x,y,k.me?11:8,0,7);c.fillStyle=k.ch.ui;c.fill();c.lineWidth=3;c.strokeStyle=k.me?'#fff':'#111';c.stroke()})}
 function hud(){const p=player;H('hpos').textContent=rank(p);H('hlap').textContent=Math.min(RLAPS,p.lap);const t=Math.max(0,raceT);H('htime').textContent=`${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')}.${Math.floor(t*10%10)}`;
  H('hpts').textContent=p.pts;H('hspd').textContent=Math.round(Math.abs(p.v)*3.6*1.4);
  $$('.slot').forEach((s,i)=>{s.classList.toggle('sel',p.slot===i);let cd=s.querySelector('.cd');if(p.cd[i]>0&&p.unlocked[i]){if(!cd){cd=document.createElement('span');cd.className='cd';s.append(cd)}cd.textContent=Math.ceil(p.cd[i])}else cd&&cd.remove()});
  const pct=Math.min(100,Math.round(p.pts/RULT_COST*100));const u=H('hult');u.style.setProperty('--p',pct);H('hultp').textContent=p.ultT>0?'AKTIV':pct+'%';u.classList.toggle('ready',pct>=100&&p.ultT<=0);
  const order=[...karts].sort((a,b)=>b.prog-a.prog);H('hlist').innerHTML=order.map((k,i)=>`<div class="${k.me?'me':''}" style="--c:${k.ch.ui}"><i></i>${i+1}. ${k.me?'Du':k.name}<span>${k.fin?'Ziel':k.pts+' P'}</span></div>`).join('');drawMap()}

 /* -- Eingaben -- */
 const keys={};let mouse={x:innerWidth/2,y:innerHeight/2},mouseTarget=null;
 const onKey=e=>{if(tok!==gameToken)return;const k=e.key.toLowerCase();if(e.type==='keydown'){if(['1','2','3'].includes(k)){player.slot=+k-1;return}if(k==='4'){useUlt(player);return}if(k===' '&&player.y<.05&&state==='race'){player.vy=4.2;player.air=0;player.spinAcc=0}}
  if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright',' '].includes(k)){keys[k]=e.type==='keydown';e.preventDefault()}};
 addEventListener('keydown',onKey);addEventListener('keyup',onKey);
 const onMove=e=>{mouse={x:e.clientX,y:e.clientY};const c=H('hcross');if(c){c.style.display='block';c.style.left=e.clientX+'px';c.style.top=e.clientY+'px'}};
 addEventListener('pointermove',onMove);
 const fire=()=>{if(state!=='race')return;useAb(player,player.slot,mouseTarget)};
 el.addEventListener('pointerdown',e=>{if(e.button===0)fire();if(e.button===2)useUlt(player)});el.addEventListener('contextmenu',e=>e.preventDefault());
 $$('.slot').forEach((s,i)=>s.onclick=()=>{player.slot=i;fire()});H('hult').onclick=()=>useUlt(player);
 const ray=new T.Raycaster(),v2=new T.Vector2();
 function aim(){v2.set(mouse.x/innerWidth*2-1,-(mouse.y/innerHeight*2-1));ray.setFromCamera(v2,cam);let best=null,bd=.08;karts.forEach(k=>{if(k.me)return;const p=k.m.position.clone();p.y+=.8;const d=ray.ray.distanceToPoint(p)/Math.max(8,p.distanceTo(cam.position));if(d<bd){bd=d;best=k}});mouseTarget=best;H('hcross').classList.toggle('lock',!!best)}

 /* -- Simulation -- */
 let state='count',countT=3.4,raceT=0,shake=0,last=performance.now(),alive=true,finished=false,hudT=0;
 const V3=new T.Vector3();
 function stepKart(k,dt){
  const max=27*k.ch.speed*(k.bot?DIFF.sp:1);let maxV=max;
  // Bot-Steuerung: Punkt voraus anpeilen
  let thr=0,brk=0,st=0;
  if(k.me){thr=(keys.w||keys.arrowup)?1:0;brk=(keys.s||keys.arrowdown)?1:0;st=((keys.a||keys.arrowleft)?1:0)-((keys.d||keys.arrowright)?1:0)}
  else{const S=k.track==='sc'?SS:MS;const ahead=Math.round(6+k.v*.35);let ti=k.track==='sc'?Math.min(SS.length-1,k.ss+ahead):(k.si+ahead)%MS.length;let tp=S[ti].p.clone().addScaledVector(S[ti].n,k.track==='sc'?0:k.lane);
   if(k.track==='sc'&&k.ss>=SS.length-4){const mi=Math.floor(SC_U1*MS.length)+6;tp=MS[mi].p.clone()}
   const dx=tp.x-k.x,dz=tp.z-k.z;let want=Math.atan2(dx,dz);let d=want-k.h;while(d>Math.PI)d-=Math.PI*2;while(d<-Math.PI)d+=Math.PI*2;st=Math.max(-1,Math.min(1,d*2.2));thr=1;if(Math.abs(d)>1.1&&k.v>12)brk=.5;
   // Gummiband + Fähigkeiten
   const gap=player.prog-k.prog;if(gap>.06)maxV*=1+Math.min(.18,gap*1.2)*DIFF.rb;else if(gap<-.08&&DIFF.sp<1)maxV*=.9;
   k.botT-=dt;if(k.botT<=0&&state==='race'){k.botT=1.2+Math.random()*2;if(Math.random()<DIFF.ab){const fwd=new T.Vector3(Math.sin(k.h),0,Math.cos(k.h));let aheadK=null,behindK=null;karts.forEach(o=>{if(o===k)return;const d=new T.Vector3(o.x-k.x,0,o.z-k.z);const L=d.length();const dot=d.normalize().dot(fwd);if(L<45&&dot>.4)aheadK=o;if(L<14&&dot<-.4)behindK=o});
     const ids=k.ch.ab.map(a=>a.id);const tryA=id=>{const i=ids.indexOf(id);return i>=0&&k.cd[i]<=0&&useAb(k,i,aheadK)};
     (aheadK&&(tryA('rakete')||tryA('ramm')))||(behindK&&(tryA('oel')||tryA('mine')||tryA('rauch')))||(Math.random()<.5&&(tryA('boost')||tryA('sprung')))||(behindK&&(tryA('schild')||tryA('panzer')))}
    if(k.ult>=1&&Math.random()<DIFF.ab*.8)useUlt(k)}
   if(k.si>SC_I0-40&&k.si<SC_I0&&k.track==='main'&&!k.wantSC)k.wantSC=Math.random()<DIFF.ab*.6?1:-1;
   if(k.wantSC===1&&k.track==='main'&&k.si>=SC_I0-30&&k.si<SC_I0+30){const tp=SS[k.si<SC_I0-8?2:10].p;let want=Math.atan2(tp.x-k.x,tp.z-k.z);let d=want-k.h;while(d>Math.PI)d-=Math.PI*2;while(d<-Math.PI)d+=Math.PI*2;st=Math.max(-1,Math.min(1,d*2.2))}
   if(k.si>SC_I1+30&&k.track==='main')k.wantSC=false;
   // festgefahren? kurz rückwärts
   if(Math.abs(k.v)<1.5&&state==='race'&&!k.fin&&k.stun<=0&&k.spin<=0)k.stuckT=(k.stuckT||0)+dt;else k.stuckT=0;
   if(k.stuckT>1.5){k.rev=1;k.stuckT=0}if(k.rev>0){k.rev-=dt;thr=0;brk=1;st=-st}}
  if(state!=='race'||k.fin){thr=0;brk=k.fin?.3:0;st=k.fin?0:st}
  if(k.stun>0){thr=0;brk=1;st=0}if(k.spin>0){thr=0;st=0}
  // Fahrphysik
  const onGround=k.y<=.001;const grip=k.ch.grip;
  const revOK=k.me?(brk&&k.v<=.5&&!k.fin&&k.stun<=0):(k.rev>0);let acc=thr*14-(k.v>0?brk*24:0)+(revOK?-6:0);
  if(k.boost>0)maxV*=k.boost>3?1.65:1.45;if(k.dash>0)maxV*=1.6;if(k.armor>0)maxV*=.85;
  // Untergrund
  let surf=1;
  if(k.track==='main'){const [i,d]=nearest(MS,k.si,k.x,k.z,k.hitT>0?60:24);k.si=i;const s=MS[i];const side=sideOf(s,k.x,k.z);const lim=ROADW/2+1.9;
   if(Math.abs(side)>ROADW/2+.5)surf=.55;
   const gate=(i>=SC_I0-6&&i<=SC_I0+16||i>=SC_I1-16&&i<=SC_I1+6)&&side<0;
   if(Math.abs(side)>lim&&!gate){const push=(Math.abs(side)-lim);k.x-=s.n.x*Math.sign(side)*push*.6;k.z-=s.n.z*Math.sign(side)*push*.6;k.v*=.96;if(push>.3&&Math.abs(k.v)>6){k.v*=.8;puff(k.x,.5,k.z,0xd9c39a,3,2,.4,.6)}}
   // Übergang zur Abkürzung (erst wenn der Weg sich von der Straße gelöst hat)
   if(i>=SC_I0-6&&i<=SC_I0+40&&(k.me||k.wantSC===1)){const [j,dd]=nearest(SS,8,k.x,k.z,8);if(dd<SCW/2-.4&&j>=5&&j<=16){k.track='sc';k.ss=j;k.sc={in:true,s:j/SS.length}}}
   const u=s.u;if(k.half&&u<.1&&k.u>.9){k.lap++;k.half=false;if(k.me&&k.lap<=RLAPS)flash(`Runde ${k.lap}/${RLAPS}`);if(k.lap>RLAPS&&!k.fin){k.fin=raceT;if(k.me)finishRace()}}if(u>.45&&u<.6)k.half=true;k.u=u}
  else{const [j,d]=nearest(SS,k.ss,k.x,k.z,20);k.ss=j;const s=SS[j];const side=sideOf(s,k.x,k.z);const lim=SCW/2+1.2;surf=.92;
   if(Math.abs(side)>lim&&k.y<.5){const push=Math.abs(side)-lim;k.x-=s.n.x*Math.sign(side)*push*.6;k.z-=s.n.z*Math.sign(side)*push*.6;k.v*=.95}
   const sN=j/(SS.length-1);
   if(sN>RAMP_S-.03&&sN<RAMP_S+.015&&k.y<.1&&k.v>6){k.vy=6.5+k.v*.28;k.air=0;k.spinAcc=0}
   if(j>=SS.length-3||(sN>.9&&d>SCW)){k.track='main';k.si=Math.floor(SC_U1*MS.length);if(k.sc.in&&k.sc.s<.35){addPts(k,50,k.me?'+50 Abkürzung':null);if(k.me)banner('+50 Abkürzung',true)}k.sc={in:false,s:0};k.u=SC_U1}}
  if(onGround)maxV*=surf;
  const dragC=.012;k.v+=acc*dt;k.v-=k.v*Math.abs(k.v)*dragC*dt*(k.v>maxV?6:1);if(thr===0&&brk===0)k.v-=Math.sign(k.v)*Math.min(Math.abs(k.v),3*dt);k.v=Math.max(-9,Math.min(k.v,Math.max(maxV,k.v-40*dt)));
  const steerF=Math.min(1,Math.abs(k.v)/9)*(1-.3*Math.min(1,Math.abs(k.v)/max))*grip;
  if(onGround){k.h+=st*2.3*steerF*dt*Math.sign(k.v||1);k.steer+=(st-k.steer)*Math.min(1,dt*8)}else{k.spinAcc+=st*4.5*dt;k.h+=st*4.5*dt;k.air+=dt}
  if(k.spin>0){k.h+=dt*9;k.spin-=dt}
  k.x+=Math.sin(k.h)*k.v*dt;k.z+=Math.cos(k.h)*k.v*dt;
  // Sprung / Schwerkraft
  if(!onGround||k.vy>0){k.vy-=22*dt;k.y+=k.vy*dt;if(k.y<=0){k.y=0;if(k.air>.5){puff(k.x,.3,k.z,0xd9c39a,6,3,.5);if(Math.abs(k.spinAcc)>4.2)addPts(k,20,k.me?'+20 Stunt':null);else if(k.air>.9&&k.me)flash('Sprung!')}k.vy=0;k.air=0;k.spinAcc=0}}
  // Timer
  for(let i=0;i<3;i++)if(k.cd[i]>0)k.cd[i]-=dt;['boost','shield','armor','stun','dash','hitT','smoke'].forEach(p=>{if(k[p]>0)k[p]-=dt});if(k.ultT>0){k.ultT-=dt;if(k.ultT<=0)k.wave.visible=false}
  if(k.bot&&state==='race')k.ult=Math.min(1,k.ult+dt*.012*DIFF.ab);
  if(k.smoke>0)maxV*=.65;
  // Fortschritt
  k.prog=k.fin?100-k.fin*.001:k.lap+uMain(k);
  // Fallen
  traps.forEach(tr=>{if(tr.owner===k&&tr.t>(tr.kind==='mine'?28:20))return;if(tr.arm>0)return;const dd=(tr.x-k.x)**2+(tr.z-k.z)**2;if(dd<tr.r*tr.r&&k.y<.6){if(tr.kind==='oel'){if(k.spin<=0&&k.hitT<=0&&tr.owner!==k)hit(k,tr.owner,1.1)}else if(tr.kind==='mine'){if(tr.owner!==k||tr.t<28){hit(k,tr.owner,1.4);tr.t=0;ringFx(tr.x,tr.z,0xff6a20);puff(tr.x,.8,tr.z,0xff8a30,16,8,.7,1.3)}}else if(tr.kind==='rauch'){if(tr.owner!==k)k.smoke=.4}}});
  // Münzen / Kisten
  coins.forEach(c=>{if(!c.on)return;if((c.x-k.x)**2+(c.z-k.z)**2<2.6&&Math.abs((c.y||1)-k.y-1)<2.2){c.on=false;c.t=9;c.m.visible=false;addPts(k,10,null);if(k.me){puff(c.x,c.y||1,c.z,0xffd23a,6,3,.5,.5)}}});
  crates.forEach(c=>{if(!c.on)return;if((c.x-k.x)**2+(c.z-k.z)**2<3.2&&k.y<1.5){c.on=false;c.t=12;c.m.visible=false;const bonus=Math.random()<.4;addPts(k,40,k.me?(bonus?'+40 Kiste · Boost!':'+40 Kiste'):null);if(bonus)k.boost=Math.max(k.boost,1.6);puff(c.x,1,c.z,0xb55cff,14,6,.7,.8);ringFx(c.x,c.z,0xb55cff)}});
  // Modell
  const m=k.m;m.position.set(k.x,k.y,k.z);m.rotation.set(0,k.h,0);m.rotation.z=-k.steer*.08*Math.min(1,k.v/10);m.rotation.x=k.vy*.03;
  const ud=m.userData;ud.wheels.forEach((w,i)=>{w.rotation.x+=k.v*dt/.33;if(i<2)w.rotation.y=k.steer*.45});
  const fl=k.boost>0?1.9:thr?1:.35;ud.flames.forEach(f=>{f.scale.set(1,fl*(1+Math.sin(performance.now()/30)*.15),1);f.material.color.set(k.boost>0?0x66c4ff:0xffa030)});
  ud.scarf.rotation.x=.3+Math.sin(performance.now()/90)*.25*Math.min(1,k.v/10);
  k.sh.visible=k.shield>0||k.armor>0;if(k.sh.visible){k.sh.material.color.set(k.armor>0?0xaab0b8:0x3aa0ff);k.sh.scale.setScalar(1+Math.sin(performance.now()/120)*.04)}
  if(k.wave.visible){k.wave.scale.setScalar(1+Math.sin(performance.now()/60)*.15);k.wave.material.opacity=.25+Math.random()*.2}
  if(onGround&&Math.abs(k.v)>8&&(surf<1||Math.abs(k.steer)>.6||k.spin>0)&&Math.random()<.5)puff(k.x-Math.sin(k.h)*1.1,.25,k.z-Math.cos(k.h)*1.1,surf<1?0xc8b088:0xdddddd,1,1.5,.7,.6);
 }
 function stepRockets(dt){for(let i=rockets.length-1;i>=0;i--){const r=rockets[i];r.t-=dt;if(r.tg&&!r.tg.fin){let want=Math.atan2(r.tg.x-r.x,r.tg.z-r.z);let d=want-r.h;while(d>Math.PI)d-=Math.PI*2;while(d<-Math.PI)d+=Math.PI*2;r.h+=Math.max(-3*dt,Math.min(3*dt,d))}
   r.x+=Math.sin(r.h)*r.v*dt;r.z+=Math.cos(r.h)*r.v*dt;r.m.position.set(r.x,.9+Math.sin(r.t*20)*.05,r.z);r.m.rotation.y=r.h;if(Math.random()<.7)puff(r.x,.9,r.z,0xdddddd,1,.8,.5,.35);
   let boom=false;karts.forEach(k=>{if(k===r.owner)return;if((k.x-r.x)**2+(k.z-r.z)**2<3.2){hit(k,r.owner,1.5);boom=true}});
   if(boom||r.t<=0){puff(r.x,1,r.z,0xff8a30,16,9,.7,1.3);puff(r.x,1,r.z,0xffd23a,8,6,.5,.8);ringFx(r.x,r.z,0xff6a20);scene.remove(r.m);rockets.splice(i,1)}}}
 function stepFx(dt){for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.t-=dt;p.m.position.x+=p.vx*dt;p.m.position.y+=p.vy*dt;p.m.position.z+=p.vz*dt;p.vy-=4*dt;const k=p.t/p.T;p.m.material.opacity=k*.8;p.m.scale.setScalar(p.grow*(1.4-k));if(p.t<=0){scene.remove(p.m);p.m.material.dispose();parts.splice(i,1)}}
  for(let i=rings.length-1;i>=0;i--){const r=rings[i];r.t+=dt;r.m.scale.setScalar(1+r.t*14);r.m.material.opacity=Math.max(0,.9-r.t*1.6);if(r.t>.6){scene.remove(r.m);rings.splice(i,1)}}
  for(let i=traps.length-1;i>=0;i--){const t=traps[i];t.t-=dt;if(t.arm>0)t.arm-=dt;if(t.kind==='rauch'){t.m.scale.setScalar(1+(9-t.t)*.06);t.m.material.opacity=Math.min(.4,t.t*.15);t.m.position.y=1.0+(9-t.t)*.08}if(t.kind==='mine'&&t.m.children[7])t.m.children[7].visible=Math.sin(performance.now()/150)>0;if(t.t<=0){scene.remove(t.m);traps.splice(i,1)}}
  const now=performance.now()/1000;coins.forEach(c=>{if(c.on)c.m.rotation.y=now*3;else{c.t-=dt;if(c.t<=0){c.on=true;c.m.visible=true}}});crates.forEach(c=>{if(c.on){c.m.rotation.y=now*1.2;c.m.rotation.x=Math.sin(now*1.5)*.3;c.m.position.y=1.1+Math.sin(now*2)*.15}else{c.t-=dt;if(c.t<=0){c.on=true;c.m.visible=true}}});}
 function collide(){for(let i=0;i<karts.length;i++)for(let j=i+1;j<karts.length;j++){const a=karts[i],b=karts[j];if(Math.abs(a.y-b.y)>1.2)continue;const dx=b.x-a.x,dz=b.z-a.z;const d=Math.hypot(dx,dz);if(d<2.4&&d>0){const o=(2.4-d)/2;const nx=dx/d,nz=dz/d;let wa=a.ch.body==='buggy'?.6:1,wb=b.ch.body==='buggy'?.6:1;
   const aStill=a.stun>0||Math.abs(a.v)<2,bStill=b.stun>0||Math.abs(b.v)<2;
   if(aStill!==bStill){// ein stehendes Kart wird zur Seite geschoben, das fahrende rutscht vorbei
    const mv=aStill?b:a,st=aStill?a:b;const fx=Math.sin(mv.h),fz=Math.cos(mv.h);const sx=-fz,sz=fx;const sgn=((st.x-mv.x)*sx+(st.z-mv.z)*sz)>=0?1:-1;st.x+=sx*sgn*o*2.2;st.z+=sz*sgn*o*2.2;mv.x-=sx*sgn*o*.4;mv.z-=sz*sgn*o*.4;mv.v*=.985}
   else{a.x-=nx*o*wa;a.z-=nz*o*wa;b.x+=nx*o*wb;b.z+=nz*o*wb;const rel=(a.v-b.v)*.3;a.v-=rel;b.v+=rel}if(a.dash>0&&b.spin<=0)hit(b,a,1.2,new T.Vector3(nx,0,nz));if(b.dash>0&&a.spin<=0)hit(a,b,1.2,new T.Vector3(-nx,0,-nz))}}}
 /* -- Kamera -- */
 const camPos=new T.Vector3(),camLook=new T.Vector3();let camInit=false;
 function camera(dt){const k=player;const fwd=new T.Vector3(Math.sin(k.h),0,Math.cos(k.h));const spd=Math.min(1,Math.abs(k.v)/27);
  const tgt=new T.Vector3(k.x,0,k.z).addScaledVector(fwd,-(5.2+spd*1.3)).add(new T.Vector3(0,2.35+k.y*.6,0));const lk=new T.Vector3(k.x,1.1+k.y*.8,k.z).addScaledVector(fwd,6);
  if(!camInit){camPos.copy(tgt);camLook.copy(lk);camInit=true}const f=1-Math.pow(.001,dt);camPos.lerp(tgt,f*(k.spin>0?.4:1));camLook.lerp(lk,f);
  cam.position.copy(camPos);if(shake>0){shake-=dt;cam.position.x+=(Math.random()-.5)*shake*.6;cam.position.y+=(Math.random()-.5)*shake*.4}cam.lookAt(camLook);
  const fov=62+spd*10+(k.boost>0?8:0);cam.fov+=(fov-cam.fov)*Math.min(1,dt*4);cam.updateProjectionMatrix();
  sun.position.set(k.x-40,70,k.z+30);sun.target.position.set(k.x,0,k.z);sky.position.set(k.x,0,k.z)}
 /* -- Ablauf -- */
 function finishRace(){if(finished)return;finished=true;state='done';const p=player;const pl=rank(p);banner(pl===1?'Sieg!':pl===2?'2. Platz!':pl===3?'3. Platz!':'Ziel!',true);
  const bonus=[300,200,120,60,30][pl-1]||0;p.pts+=bonus;
  setTimeout(()=>{if(tok!==gameToken)return;const order=[...karts].sort((a,b)=>b.prog-a.prog);
   modal(`<h2>${pl===1?'Gewonnen!':'Platz '+pl+' von 5'}</h2><p>Zeit: ${H('htime').textContent} · ${p.pts} Punkte (inkl. ${bonus} Platz-Bonus)</p><div class="rend">${order.map((k,i)=>`<div class="${k.me?'me':''}" style="--c:${k.ch.ui}"><b>${i+1}.</b><i></i>${k.me?'Du':k.name} (${k.ch.name})<span>${k.pts} P</span></div>`).join('')}</div><div class="row"><button class="btn ghost" style="color:var(--ink)" id="ev">Weiter zuschauen</button><button class="btn paper" id="el">Fahrer wechseln</button><button class="btn" id="ea">Nochmal</button></div>`,
    b=>{$('#ev',b).onclick=closeModal;$('#el',b).onclick=()=>{closeModal();rallye()};$('#ea',b).onclick=()=>{closeModal();startRennen(charId,diff)}})},2200)}
 function sim(dt){
  if(state==='count'){countT-=dt;const c=H('hcnt');const n=Math.ceil(countT);if(countT>0.4){c.textContent=n>3?'':n;c.className='cnt'}else{c.textContent='LOS!';c.className='cnt go';if(countT<=0){state='race';c.textContent='';raceT=0}}}
  if(state==='race'||state==='done'){raceT+=dt;karts.forEach(k=>stepKart(k,dt));collide();stepRockets(dt)}
  stepFx(dt);aim();camera(dt);hudT+=dt;if(hudT>.1){hudT=0;hud()}}
 function loop(){if(!alive)return;requestAnimationFrame(loop);const now=performance.now();let dt=Math.min(.05,(now-last)/1000);last=now;sim(dt);renderer.render(scene,cam)}
 const onResize=()=>{renderer.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()};addEventListener('resize',onResize);
 const api={destroy(){if(!alive)return;alive=false;removeEventListener('keydown',onKey);removeEventListener('keyup',onKey);removeEventListener('pointermove',onMove);removeEventListener('resize',onResize);renderer.dispose();el.remove();document.body.classList.remove('has3d');const i=SCENES.indexOf(api);i>=0&&SCENES.splice(i,1)}};SCENES.push(api);
 window.__rennen={karts,player,useAb,useUlt,traps,rockets,get state(){return state},keys,addPts,MS,SS,sim,render(){hud();renderer.render(scene,cam)},step(sec){for(let i=0;i<sec*60;i++)sim(1/60);hud();renderer.render(scene,cam)}};
 addMsg(null,`Rennen gestartet: ${me.name} gegen ${botChars.map(c=>c.name).join(', ')}. 3 Runden – viel Glück!`,1);
 hud();loop();scrollTo(0,0)}
