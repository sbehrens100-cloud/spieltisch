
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
 ult_turbo:'<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="15" fill="none" stroke="#57f3eb" stroke-width="5" stroke-dasharray="70 25"/><path d="M14 24l8-10v7h8l-8 10v-7z" fill="#fff"/></svg>',
 ult_doppel:'<svg viewBox="0 0 48 48"><path d="M12 4l3 8 8 3-8 3-3 8-3-8-8-3 8-3zM36 4l3 8 8 3-8 3-3 8-3-8-8-3 8-3zM12 26l3 8 8 3-8 3-3 8-3-8-8-3 8-3zM36 26l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#ffda42"/></svg>',
 ult_eiszeit:'<svg viewBox="0 0 48 48"><path d="M24 4v40M7 14l34 20M7 34l34-20" stroke="#9fe8ff" stroke-width="4" stroke-linecap="round"/><path d="M24 4l-5 6M24 4l5 6M24 44l-5-6M24 44l5-6" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>',
 ult_breitseite:'<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="7" fill="#ffc676"/><path d="M24 4v8M24 36v8M4 24h8M36 24h8M10 10l6 6M32 32l6 6M38 10l-6 6M16 32l-6 6" stroke="#ff6a3a" stroke-width="4" stroke-linecap="round"/></svg>',
 ult_frosch:'<svg viewBox="0 0 48 48"><path d="M6 40c6-22 14-30 30-32" stroke="#a3f650" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M30 6l12 2-4 11z" fill="#a3f650"/><ellipse cx="10" cy="40" rx="6" ry="3" fill="#5a9a2a"/></svg>',
 ult_rosa:'<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="16" fill="#ff5fa0"/></svg>',
 ult_blau:'<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="16" fill="#3a7bd5"/></svg>',
 // Hai (Garage-Kart 2) – neue Attacken
 biss:'<svg viewBox="0 0 48 48"><path d="M4 24c6-10 16-16 40-14-4 6-12 8-14 14 2 6 10 8 14 14-24 2-34-4-40-14z" fill="#4fa3ff"/><path d="M14 18l3 6-3 6M20 16l3 8-3 8M26 15l3 9-3 9" stroke="#fff" stroke-width="2.4" fill="none" stroke-linejoin="round"/></svg>',
 welle:'<svg viewBox="0 0 48 48"><path d="M4 30c6-14 12-14 18-4 6 10 12 10 18-4" stroke="#4fa3ff" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M4 40c6-10 12-10 18-2 6 8 12 8 18-2" stroke="#9bd4ff" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M30 8l8 8-8 8" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/></svg>',
 sog:'<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="17" stroke="#4fa3ff" stroke-width="4" fill="none" stroke-dasharray="20 9"/><circle cx="24" cy="24" r="9" stroke="#9bd4ff" stroke-width="3" fill="none" stroke-dasharray="10 6"/><circle cx="24" cy="24" r="3" fill="#fff"/></svg>',
 ult_hai:'<svg viewBox="0 0 48 48"><path d="M6 36c4-16 14-26 36-26-6 6-6 14-2 20H12l-6 6z" fill="#ff4a4a"/><path d="M16 22l3 6-3 6M24 20l3 8-3 8" stroke="#fff" stroke-width="2.5" fill="none"/></svg>',
 // Mondzauber (Garage-Kart 10) – neue Attacken
 stern:'<svg viewBox="0 0 48 48"><path d="M24 4l5 13 14 1-11 9 4 14-12-8-12 8 4-14L5 18l14-1z" fill="#ffd23a"/><path d="M6 40l10-10" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>',
 portal:'<svg viewBox="0 0 48 48"><ellipse cx="24" cy="24" rx="11" ry="18" stroke="#b07cff" stroke-width="4" fill="#4a2a8a"/><ellipse cx="24" cy="24" rx="5" ry="10" fill="#e9d8ff"/><path d="M38 10l4 2-2 4M8 36l-2 4 4 2" stroke="#ffd23a" stroke-width="2.5" fill="none" stroke-linecap="round"/></svg>',
 fluch:'<svg viewBox="0 0 48 48"><path d="M24 6c-9 0-14 7-14 14 0 9 7 12 7 20h14c0-8 7-11 7-20 0-7-5-14-14-14z" fill="#b07cff"/><circle cx="18" cy="20" r="3" fill="#2a1a4a"/><circle cx="30" cy="20" r="3" fill="#2a1a4a"/><path d="M17 42h14" stroke="#2a1a4a" stroke-width="3"/></svg>',
 ult_mond:'<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="17" fill="#2a1a4a"/><path d="M30 8a17 17 0 1 0 10 28 13 13 0 0 1-10-28z" fill="#ffd23a"/><path d="M10 10l2 3 3 1-3 1-2 3-2-3-3-1 3-1z" fill="#fff"/></svg>'
};
const RCHARS=[ // die 10 Karts aus der Turbo-Tails-Garage (Modelle assets/karts/<id>.glb, Fahrwerte und Attacken vom Spieltisch)
 {id:'rallye-27',name:'Rallye 27',klasse:'Allrounder',col:0x57f3eb,ui:'#57f3eb',gstats:[7,7,7,7,7,7],stats:[4,4,4],speed:1.0,grip:1.0,acc:1.0,weight:7,body:'flach',
  ab:[{id:'boost',n:'Boost',cd:7},{id:'schild',n:'Schild',cd:12},{id:'rakete',n:'Rakete',cd:7}],ult:{id:'turbo',n:'Turbo-Runde',ic:'ult_turbo'},trick:'Perfekter Start',
  desc:'Ideal für deine erste Runde auf dem Caldera Circuit. Verzeiht kleine Lenkfehler, erreicht auf langen Geraden aber kein Spitzentempo. Boost · Schild · Rakete. Ulti: Turbo-Runde – 6 Sekunden Boost und Schild zugleich.'},
 {id:'hai-speed',name:'Hai-Speed',klasse:'Tempo in Steilkurven',col:0x66c5ff,ui:'#66c5ff',gstats:[9,6,7,8,4,8],stats:[4,4,4],speed:1.024,grip:1.0,acc:0.98,weight:8,body:'flach',
  ab:[{id:'biss',n:'Biss',cd:8},{id:'welle',n:'Welle',cd:10},{id:'sog',n:'Sog',cd:9}],ult:{id:'raubzug',n:'Raubzug',ic:'ult_hai'},trick:'Flossen-Boost',
  desc:'Hält in schnellen Steilkurven die Linie und zieht am Ausgang vorbei. Auf Sand verlierst du schnell den Anschluss. Biss · Welle · Sog. Ulti: Raubzug – 5 Sekunden Boost, jeder Rempler klaut 30 Punkte.'},
 {id:'brummblitz',name:'Brummblitz',klasse:'Blitzstart',col:0xffda42,ui:'#ffda42',gstats:[6,10,9,8,6,3],stats:[3,2,4],speed:0.988,grip:1.03,acc:1.06,weight:3,body:'flach',
  ab:[{id:'boost',n:'Boost',cd:7},{id:'stern',n:'Sternschnuppe',cd:7},{id:'sprung',n:'Sprung',cd:8}],ult:{id:'doppel',n:'Doppelzündung',ic:'ult_doppel'},trick:'Zweiter Anlauf',
  desc:'Kommt nach einem Treffer sofort wieder auf Touren. Halte dich aus dem Gedränge schwerer Karts heraus. Boost · Sternschnuppe · Sprung. Ulti: Doppelzündung – Vier Sterne auf einmal und ein kräftiger Schub.'},
 {id:'eisdrift',name:'Eisdrift',klasse:'Drift-Profi',col:0xff9fce,ui:'#ff9fce',gstats:[6,8,9,10,4,5],stats:[3,2,5],speed:0.988,grip:1.03,acc:1.02,weight:5,body:'flach',
  ab:[{id:'oel',n:'Ölspur',cd:9},{id:'rauch',n:'Rauch',cd:9},{id:'fluch',n:'Fluch',cd:10}],ult:{id:'eiszeit',n:'Eiszeit',ic:'ult_eiszeit'},trick:'Doppelkugel',
  desc:'Auf kurvigen Stadtstrecken kannst du einen Drift an den nächsten hängen. Bleib dabei auf dem Asphalt. Ölspur · Rauch · Fluch. Ulti: Eiszeit – Alle anderen fahren 4 Sekunden auf Eis – 60 % Tempo.'},
 {id:'kaeptn-keks',name:'Käpt’n Keks',klasse:'Zweikampf',col:0xffc676,ui:'#ffc676',gstats:[8,5,6,6,8,9],stats:[4,4,3],speed:1.012,grip:0.985,acc:0.96,weight:9,body:'flach',
  ab:[{id:'ramm',n:'Rammstoß',cd:8},{id:'mine',n:'Minen',cd:9},{id:'panzer',n:'Panzerung',cd:12}],ult:{id:'breitseite',n:'Volle Breitseite',ic:'ult_breitseite'},trick:'Volle Breitseite',
  desc:'Auf schmalen Holzbrücken lässt du dich kaum abdrängen. Nach einem Dreher brauchst du Platz zum Beschleunigen. Rammstoß · Minen · Panzerung. Ulti: Volle Breitseite – Wirft alle in 6 m um und legt drei Minen rundherum.'},
 {id:'quak-cross',name:'Quak Cross',klasse:'Geländespezialist',col:0xa3f650,ui:'#a3f650',gstats:[6,7,8,5,10,6],stats:[3,3,2],speed:0.988,grip:1.015,acc:1.0,weight:6,body:'flach',
  ab:[{id:'sprung',n:'Sprung',cd:8},{id:'oel',n:'Ölspur',cd:9},{id:'welle',n:'Welle',cd:10}],ult:{id:'frosch',n:'Froschsprung',ic:'ult_frosch'},trick:'Froschsprung',
  desc:'Nimm die Abkürzung durch Gras oder Schlamm. Auf einer reinen Asphaltstrecke fallen die kurzen Mini-Turbos auf. Sprung · Ölspur · Welle. Ulti: Froschsprung – Riesensprung 45 m die Strecke entlang, mit Schub bei der Landung.'},
 {id:'zuendfunke',name:'Zündfunke',klasse:'Höchsttempo',col:0xff836c,ui:'#ff836c',gstats:[10,8,4,9,4,7],stats:[5,4,4],speed:1.036,grip:0.955,acc:1.02,weight:7,body:'flach',
  ab:[{id:'boost',n:'Boost',cd:7},{id:'rakete',n:'Rakete',cd:7},{id:'stern',n:'Sternschnuppe',cd:7}],ult:{id:'ueberschall',n:'Nachbrenner',ic:'ult_blitz'},trick:'Nachbrenner',
  desc:'Auf der Geraden und vor dem Looping ist die Rakete am schnellsten. Enge Kurven musst du früh anfahren. Boost · Rakete · Sternschnuppe. Ulti: Nachbrenner – 5 Sekunden Überschall – nichts hält dich auf.'},
 {id:'lavabrocken',name:'Lavabrocken',klasse:'Schwergewicht',col:0xff954b,ui:'#ff954b',gstats:[9,4,4,6,9,10],stats:[4,5,3],speed:1.024,grip:0.955,acc:0.94,weight:10,body:'flach',
  ab:[{id:'ramm',n:'Rammstoß',cd:8},{id:'panzer',n:'Panzerung',cd:12},{id:'mine',n:'Minen',cd:9}],ult:{id:'erdbeben',n:'Felsfest',ic:'ult_brecher'},trick:'Felsfest',
  desc:'Auf Schotter und im dichten Feld bleibst du auf Kurs. Nach einem Treffer kostet der langsame Antritt Zeit. Rammstoß · Panzerung · Minen. Ulti: Felsfest – Alle anderen Fahrer sind 3 Sekunden gelähmt.'},
 {id:'quietschi',name:'Quietschi',klasse:'Wendigkeit',col:0x7deaff,ui:'#7deaff',gstats:[5,9,10,7,8,3],stats:[2,2,4],speed:0.976,grip:1.045,acc:1.04,weight:3,body:'flach',
  ab:[{id:'rauch',n:'Rauch',cd:9},{id:'sprung',n:'Sprung',cd:8},{id:'sog',n:'Sog',cd:9}],ult:{id:'platztausch',n:'Schaumbad',ic:'ult_trickser'},trick:'Schaumbad',
  desc:'Nimmt selbst engste Haarnadeln und fühlt sich in Pfützen wohl. Auf breiten Geraden können dich schwere Karts leicht verdrängen. Rauch · Sprung · Sog. Ulti: Schaumbad – Du tauschst mit dem Erstplatzierten.'},
 {id:'mondzauber',name:'Mondzauber',klasse:'Sprungtricks',col:0xce9dff,ui:'#ce9dff',gstats:[8,6,8,9,5,6],stats:[4,3,4],speed:1.012,grip:1.015,acc:0.98,weight:6,body:'flach',
  ab:[{id:'stern',n:'Sternschnuppe',cd:7},{id:'portal',n:'Portal',cd:12},{id:'fluch',n:'Fluch',cd:10}],ult:{id:'finsternis',n:'Sternenstaub',ic:'ult_mond'},trick:'Sternenstaub',
  desc:'Verbindet Rampen mit schnellen Drifts. Auf flachen Strecken ohne Sprünge fehlt dir der Landeboost. Sternschnuppe · Portal · Fluch. Ulti: Sternenstaub – 4 Sekunden Dunkelheit, alle anderen auf 60 % Tempo.'},
];
const RAB_IC={boost:'boost',oel:'oel',schild:'schild',ramm:'ramm',mine:'mine',panzer:'panzer',rakete:'rakete',rauch:'rauch',sprung:'sprung'};
const RIMG={boost:'ic_blitz_0',oel:'ic_blitz_1',schild:'ic_blitz_2',ueberschall:'ic_blitz_3',ramm:'ic_brecher_0',mine:'ic_brecher_1',panzer:'ic_brecher_2',erdbeben:'ic_brecher_3',rakete:'ic_trickser_0',rauch:'ic_trickser_1',sprung:'ic_trickser_2',platztausch:'ic_trickser_3'};
const RPOR=Object.fromEntries(RCHARS.map(c=>[c.id,'por_'+c.id]));
// Attacken-Symbol: Bild aus den Konzeptgrafiken, sonst SVG
const abIcon=id=>RIMG[id]?`<img src="assets/r/${RIMG[id]}.png" alt="">`:`<span class="svgic">${RI[id]||''}</span>`;
const RUNLOCK=[100,250,450],RULT_COST=600,RLAPS=3;
// Grafikprofile: Pixelverhältnis, Schattenauflösung, Nachbearbeitung, Kantenglättung, Vegetationsdichte
const RQUAL={niedrig:{pr:.6,shadow:0,post:false,aa:false,dens:.5},mittel:{pr:1,shadow:1024,post:true,aa:true,dens:.8},hoch:{pr:1.25,shadow:2048,post:true,aa:true,dens:1},ultra:{pr:1.5,shadow:2048,post:true,aa:true,dens:1.25}}; // 17.12.: ultra 4096-Schatten + 2× Pixel-Ratio waren die GPU-Fresser (Lüfter); 2048/1.5 sieht gleich aus
const RQ_ORDER=['niedrig','mittel','hoch','ultra'];

/* ---------- Fahrerwahl ---------- */
function rallye(){gameToken++;clearScenes();setChatPlayers([]);
 let sel=store.get('r_char','rallye-27'),diff=store.get('diff','mittel'),qual=store.get('r_quality','auto'),fpsCap=String(store.get('r_fps','60')),world=store.get('r_world','wald');if(!RWORLDS[world])world='wald';if(!RCHARS.some(c=>c.id===sel))sel='rallye-27';
 const GL=['Höchsttempo','Beschleunigung','Lenkung','Mini-Turbo','Gelände','Gewicht'];
 app.innerHTML=`<div class="rgar"><div class="rtop"><button class="btn ghost sm" id="back">← Lobby</button><div class="rtitle">Spieltisch Rallye</div><span class="rhint">Garage · wähle dein Kart</span></div>
  <div class="rgrid"><div class="rlist">${RCHARS.map(c=>`<button class="rk ${c.id===sel?'on':''}" data-c="${c.id}" style="--c:${c.ui}"><img src="assets/r/${RPOR[c.id]}.png" alt="" loading="lazy"><span><b>${c.name}</b><small>${c.klasse}</small></span></button>`).join('')}</div>
   <div class="rview"><div class="rcanvas" id="rcanvas"><div class="rload" id="rload">Lade Modell …</div><div class="rviewtools"><button type="button" id="rvreset" aria-label="Kamera zurücksetzen">Ansicht zurücksetzen</button><button type="button" id="rvspin" aria-pressed="true">Drehung an</button></div></div>
    <div class="rinfo"><h2 id="rname"></h2><div class="rklasse" id="rklasse"></div><div class="rstats" id="rstats"></div><div class="rabs" id="rabs"></div><p class="rdesc" id="rdesc"></p></div></div></div>
  <div class="rstart"><button class="big" id="rgo">Rennen starten</button>
   <div class="rbar2"><span>Welt:</span>${Object.entries(RWORLDS).map(([id,w])=>`<button class="btn sm ${id===world?'':'ghost'}" data-w="${id}" title="${w.desc}">${w.name}</button>`).join('')}<span style="width:14px"></span><span>Bots:</span>${['leicht','mittel','schwer'].map(d=>`<button class="btn sm ${d===diff?'':'ghost'}" data-d="${d}">${d}</button>`).join('')}<span style="width:14px"></span><span>Grafik:</span>${['auto','niedrig','mittel','hoch','ultra'].map(q=>`<button class="btn sm ${q===qual?'':'ghost'}" data-q="${q}">${q}</button>`).join('')}<span style="width:14px"></span><span>FPS:</span>${['30','60','120','0'].map(f=>`<button class="btn sm ${f===fpsCap?'':'ghost'}" data-f="${f}">${f==='0'?'∞':f}</button>`).join('')}</div>
   <div class="hint"><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> fahren · <kbd>1</kbd><kbd>2</kbd><kbd>3</kbd> Attacke · Maus feuert · <kbd>4</kbd> Ulti · <kbd>Leertaste</kbd> hüpfen/driften</div></div></div>`;
 /* 3D-Vorschau: eigener kleiner Renderer, Orbit per Ziehen, Auto-Drehung */
 const T=THREE;const host=$('#rcanvas');let W=host.clientWidth||600,Hh=host.clientHeight||380;
 const renderer=new T.WebGLRenderer({antialias:true,alpha:true});renderer.setPixelRatio(Math.min(2,devicePixelRatio||1));renderer.setSize(W,Hh,false);renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.0;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 renderer.domElement.style.cssText='width:100%;height:100%;display:block;cursor:grab;touch-action:none';host.prepend(renderer.domElement);
 const scene=new T.Scene();const cam=new T.PerspectiveCamera(32,W/Hh,.1,100);
 scene.add(new T.HemisphereLight(0xffffff,0x332a22,.9));const key=new T.DirectionalLight(0xfff2e0,2.6);key.position.set(4,7,5);key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-4,right:4,top:4,bottom:-4,near:1,far:20});scene.add(key);
 const rim=new T.DirectionalLight(0x9fd0ff,1.2);rim.position.set(-5,4,-6);scene.add(rim);
 try{const pm=new T.PMREMGenerator(renderer);const es=new T.Scene();es.background=new T.Color(0x2a2520);const add=(c,i,x,y,z,sx,sy)=>{const m=new T.Mesh(new T.PlaneGeometry(sx,sy),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i)}));m.position.set(x,y,z);m.lookAt(0,0,0);es.add(m)};add(0xffffff,6,0,8,0,6,3);add(0xfff0d8,3,6,3,4,4,3);add(0xcfe4ff,2,-6,3,-4,4,3);scene.environment=pm.fromScene(es,.04).texture;pm.dispose()}catch(e){}
 const floor=new T.Mesh(new T.CircleGeometry(3.2,48),new T.MeshStandardMaterial({color:0x1a1715,roughness:.35,metalness:.2}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);
 const ring=new T.Mesh(new T.RingGeometry(3.1,3.3,64),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.35}));ring.rotation.x=-Math.PI/2;ring.position.y=.005;scene.add(ring);
 let model=null,yaw=.6,pitch=.42,dist=6.2,auto=true,dragging=false,lx=0,ly=0,alive=true;
 const spinBtn=$('#rvspin');const setSpin=v=>{auto=v;spinBtn.textContent=v?'Drehung an':'Drehung aus';spinBtn.setAttribute('aria-pressed',String(v))};spinBtn.onclick=()=>setSpin(!auto);$('#rvreset').onclick=()=>{yaw=.6;pitch=.42;dist=6.2;setSpin(true)};
 const place=()=>{cam.position.set(Math.sin(yaw)*Math.cos(pitch)*dist,Math.sin(pitch)*dist+.5,Math.cos(yaw)*Math.cos(pitch)*dist);cam.lookAt(0,.6,0)};
 const el=renderer.domElement;el.onpointerdown=e=>{dragging=true;setSpin(false);lx=e.clientX;ly=e.clientY;el.setPointerCapture(e.pointerId);el.style.cursor='grabbing'};el.onpointermove=e=>{if(!dragging)return;yaw-=(e.clientX-lx)*.01;pitch=Math.min(1.2,Math.max(.08,pitch+(e.clientY-ly)*.006));lx=e.clientX;ly=e.clientY};el.onpointerup=el.onpointercancel=()=>{dragging=false;el.style.cursor='grab'};
 el.addEventListener('wheel',e=>{e.preventDefault();dist=Math.min(10,Math.max(3.5,dist*Math.exp(e.deltaY*.001)))},{passive:false});
 let loadTok=0;const show=async id=>{const c=RCHARS.find(x=>x.id===id);const tk=++loadTok;$('#rload').style.display='';ring.material.color.set(c.ui);
  try{const a=await loadKartGLB(KART_GLB[id]);if(!alive||tk!==loadTok)return;if(model){scene.remove(model)}model=prepareKart(T,a,c);model.traverse(o=>{if(o.isMesh)o.castShadow=true});if(model.userData.driver)model.userData.driver.visible=false;model.userData.flames.forEach(f=>f.visible=false);scene.add(model)}catch(e){console.warn('Vorschau',e)}$('#rload').style.display='none'};
 const bar=(v,c)=>`<i style="width:${v*10}%;background:${c}"></i>`;
 const info=id=>{const c=RCHARS.find(x=>x.id===id);$('#rname').textContent=c.name;$('#rname').style.color=c.ui;$('#rklasse').textContent=c.klasse+' · Trick: '+c.trick;
  $('#rstats').innerHTML=GL.map((l,i)=>`<div class="st"><span>${l}</span><div class="bar">${bar(c.gstats[i],c.ui)}</div><b>${c.gstats[i]}</b></div>`).join('');
  $('#rabs').innerHTML=c.ab.map((a,i)=>`<div class="ab"><div class="ic">${abIcon(a.id)}<span class="k">${i+1}</span></div>${a.n}</div>`).join('')+`<div class="ab ult" style="--c:${c.ui}"><div class="ic">${abIcon(c.ult.ic)}<span class="k">4</span></div>${c.ult.n}</div>`;$('#rdesc').textContent=c.desc};
 const pick=id=>{sel=id;store.set('r_char',sel);$$('.rk[data-c]').forEach(x=>x.classList.toggle('on',x.dataset.c===sel));info(id);show(id)};
 $$('.rk[data-c]').forEach(b=>b.onclick=()=>pick(b.dataset.c));pick(sel);
 $$('.rbar2 button[data-w]').forEach(b=>b.onclick=()=>{world=b.dataset.w;store.set('r_world',world);$$('.rbar2 button[data-w]').forEach(x=>x.classList.toggle('ghost',x.dataset.w!==world))});
 $$('.rbar2 button[data-d]').forEach(b=>b.onclick=()=>{diff=b.dataset.d;store.set('diff',diff);$$('.rbar2 button[data-d]').forEach(x=>x.classList.toggle('ghost',x.dataset.d!==diff))});
 $$('.rbar2 button[data-q]').forEach(b=>b.onclick=()=>{qual=b.dataset.q;store.set('r_quality',qual);$$('.rbar2 button[data-q]').forEach(x=>x.classList.toggle('ghost',x.dataset.q!==qual))});
$$('.rbar2 button[data-f]').forEach(b=>b.onclick=()=>{fpsCap=b.dataset.f;store.set('r_fps',fpsCap);$$('.rbar2 button[data-f]').forEach(x=>x.classList.toggle('ghost',x.dataset.f!==fpsCap))});
 const onResize=()=>{W=host.clientWidth||600;Hh=host.clientHeight||380;renderer.setSize(W,Hh,false);cam.aspect=W/Hh;cam.updateProjectionMatrix()};addEventListener('resize',onResize);
 let last=performance.now();const loop=ts=>{if(!alive)return;requestAnimationFrame(loop);const dt=Math.min(.05,(ts-last)/1000);last=ts;if(auto&&!dragging)yaw+=dt*.35;if(model){model.userData.wheels.forEach(w=>{w.roll.rotation.x+=dt*2})}place();renderer.render(scene,cam)};requestAnimationFrame(loop);
 const destroy=()=>{if(!alive)return;alive=false;removeEventListener('resize',onResize);renderer.dispose();el.remove()};SCENES.push({destroy});
 $('#back').onclick=()=>{location.hash='lobby';lobby()};
 $('#rgo').onclick=()=>startRennen(sel,diff);
 window.__garage={pick,chars:RCHARS,get sel(){return sel},get model(){return model},scene,cam,renderer};
 scrollTo(0,0)}

/* ---------- Grafik-Helfer: Rauschen, Geometrie-Verschmelzung, Nachbearbeitung ---------- */
const rNoise=(()=>{const P=new Uint8Array(512);for(let i=0;i<256;i++)P[i]=i;let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};for(let i=255;i>0;i--){const j=rnd()*(i+1)|0;const t=P[i];P[i]=P[j];P[j]=t}for(let i=0;i<256;i++)P[256+i]=P[i];
 const h=(x,y)=>P[(P[x&255]+y)&255]/255,f=t=>t*t*(3-2*t);
 const n2=(x,y)=>{const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=f(xf),v=f(yf);return (h(xi,yi)*(1-u)+h(xi+1,yi)*u)*(1-v)+(h(xi,yi+1)*(1-u)+h(xi+1,yi+1)*u)*v};
 const fbm=(x,y)=>n2(x,y)*.5+n2(x*2.1+7,y*2.1+3)*.25+n2(x*4.3+1,y*4.3+9)*.125+n2(x*8.7+5,y*8.7+2)*.0625;return {n2,fbm}})();
// Mehrere Geometrien (mit Matrix + Farbe) zu einer flach schattierten Geometrie verschmelzen
function mergeGeos(T,list){const pos=[],col=[];const v=new T.Vector3();list.forEach(({g,m,c})=>{const ng=g.index?g.toNonIndexed():g;const p=ng.attributes.position;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m);pos.push(v.x,v.y,v.z);const cc=typeof c==='function'?c(v,i):c;col.push(cc[0],cc[1],cc[2])}});
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(col,3));geo.computeVertexNormals();return geo}
const rgb=(hex,k=1)=>[((hex>>16)&255)/255*k,((hex>>8)&255)/255*k,(hex&255)/255*k];
const mixc=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
function makePost(T,renderer,scene,cam){
 const mk=(w,h)=>new T.WebGLRenderTarget(Math.max(2,w|0),Math.max(2,h|0),{type:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:true,samples:4});
 const mk4=(w,h)=>new T.WebGLRenderTarget(Math.max(2,w|0),Math.max(2,h|0),{type:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:false});
 let rtS,rtA,rtB;const size=()=>{const pr=renderer.getPixelRatio(),W=innerWidth*pr,H=innerHeight*pr;rtS&&rtS.dispose();rtA&&rtA.dispose();rtB&&rtB.dispose();rtS=mk(W,H);rtA=mk4(W/4,H/4);rtB=mk4(W/4,H/4)};size();
 const qc=new T.OrthographicCamera(-1,1,1,-1,0,1);const vs='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
 const bright=new T.ShaderMaterial({uniforms:{t:{value:null},th:{value:.9}},vertexShader:vs,fragmentShader:'uniform sampler2D t;uniform float th;varying vec2 vUv;void main(){vec3 c=texture2D(t,vUv).rgb;if(!(c.r==c.r)||!(c.g==c.g)||!(c.b==c.b))c=vec3(0.);c=clamp(c,0.,64.);float l=dot(c,vec3(.2126,.7152,.0722));gl_FragColor=vec4(c*smoothstep(th,th+.8,l),1.);}'});
 const blur=new T.ShaderMaterial({uniforms:{t:{value:null},d:{value:new T.Vector2()}},vertexShader:vs,fragmentShader:'uniform sampler2D t;uniform vec2 d;varying vec2 vUv;void main(){vec3 c=texture2D(t,vUv).rgb*.227;c+=texture2D(t,vUv+d*1.384).rgb*.316;c+=texture2D(t,vUv-d*1.384).rgb*.316;c+=texture2D(t,vUv+d*3.23).rgb*.07;c+=texture2D(t,vUv-d*3.23).rgb*.07;gl_FragColor=vec4(c,1.);}'});
 const comp=new T.ShaderMaterial({uniforms:{t:{value:null},b:{value:null},str:{value:.55},ex:{value:1.1},sat:{value:1.02},con:{value:1.05},vig:{value:.28}},vertexShader:vs,
  fragmentShader:'uniform sampler2D t,b;uniform float str,ex,sat,con,vig;varying vec2 vUv;vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}void main(){vec3 c=texture2D(t,vUv).rgb;if(!(c.r==c.r)||!(c.g==c.g)||!(c.b==c.b))c=vec3(0.);vec3 bl=texture2D(b,vUv).rgb;if(!(bl.r==bl.r)||!(bl.g==bl.g)||!(bl.b==bl.b))bl=vec3(0.);c=clamp(c,0.,64.)+bl*str;c=aces(c*ex);float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,sat);c=(c-.5)*con+.5;vec2 q=vUv-.5;c*=1.-vig*dot(q,q)*2.2;c=pow(max(c,0.),vec3(1./2.2));gl_FragColor=vec4(c,1.);}'});
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),bright);const qs=new T.Scene();qs.add(quad);
 const pass=(mat,src,dst)=>{quad.material=mat;mat.uniforms.t.value=src.texture;renderer.setRenderTarget(dst);renderer.render(qs,qc)};
 return {render(){renderer.setRenderTarget(rtS);renderer.render(scene,cam);pass(bright,rtS,rtA);for(let i=0;i<2;i++){blur.uniforms.d.value.set(1/rtA.width,0);pass(blur,rtA,rtB);blur.uniforms.d.value.set(0,1/rtA.height);pass(blur,rtB,rtA)}comp.uniforms.b.value=rtA.texture;pass(comp,rtS,null)},
  resize:size,dispose(){rtS.dispose();rtA.dispose();rtB.dispose()},comp}}

/* ---------- GLB-Karts (assets/karts/*.glb, Front -Z, Y hoch; Radknoten Wheel_FL/FR/RL/RR, Sockets) ---------- */
const KART_GLB=Object.fromEntries(RCHARS.map(c=>[c.id,c.id]));
// Laden über RAssets (Cache, Ersatzquelle). Ein Kart-Asset = {scene, animations}
function loadKartGLB(file){return RAssets.gltf('karts/'+file+'.glb')}
const mergeByMaterial=(T,root,skip)=>RAssets.mergeByMaterial(root,skip);
// Geladene Szene für ein Kart aufbereiten: Front nach +Z drehen, Rad-Pivots, Sockets, Umfärben
function prepareKart(T,asset,ch){const src=asset.scene||asset;const root=src.clone(true);const g=new T.Group();root.rotation.y=Math.PI;g.add(root);
 const isWheelPart=o=>/^Wheel_/.test(o.name);const isDriver=o=>o.name==='Driver';
 // Materialien nach Namen aufwerten (Garage-Export: lacquer_/metal_/frame_/tyre_/lamp_/glass_<hex>)
 const seen=new Map();root.traverse(o=>{if(!o.isMesh||!o.material)return;const m=o.material,n=m.name||'';if(seen.has(m.uuid)){o.material=seen.get(m.uuid);return}let nm=m;
  const hasUV=!!(o.geometry&&o.geometry.attributes.uv);const hex=m.color?m.color.getHex():0xffffff;const seat=/cockpit|seat|sitz/i.test(o.name||'');
  // Mit UVs (Blender-Pipeline, kart_uv.py): echte RenderStudio-PBR-Texturen – Gummi, Lack, gebürstetes Metall, Leder (Sitz)
  if(hasUV&&/^tyre|^tire|reifen|rubber/i.test(n)){nm=seat?RAssets.vehicleMat('leather',hex,[2,2]):RAssets.vehicleMat('rubber',0x33363b,[3,3])}
  else if(hasUV&&/^lacquer|paint|lack/i.test(n)){nm=RAssets.vehicleMat('paint',hex,[2,2])}
  else if(hasUV&&/^metal|chrome|frame/i.test(n)){nm=RAssets.vehicleMat('brushed_metal',m.color.clone().lerp(new T.Color(0xffffff),.3).getHex(),[2,2])}
  else if(/^tyre|^tire|reifen|rubber/i.test(n)){nm=new T.MeshStandardMaterial({name:n,color:0x16171a,roughness:.93,metalness:0,map:null})}
  else if(/^lacquer|paint|lack/i.test(n)){nm=new T.MeshPhysicalMaterial({name:n,color:m.color.clone(),roughness:.32,metalness:.08,clearcoat:1,clearcoatRoughness:.06,envMapIntensity:1.2})}
  else if(/^metal|chrome|frame/i.test(n)){nm=new T.MeshStandardMaterial({name:n,color:m.color.clone().lerp(new T.Color(0xffffff),.15),roughness:.3,metalness:.9,envMapIntensity:1.2})}
  else if(/^glass|visor/i.test(n)){nm=new T.MeshPhysicalMaterial({name:n,color:0x1a2228,roughness:.05,metalness:.3,clearcoat:1,envMapIntensity:1.4})}
  else if(/^lamp|light|led/i.test(n)){nm=new T.MeshStandardMaterial({name:n,color:m.color.clone(),emissive:m.color.clone(),emissiveIntensity:1.2,roughness:.3})}
  seen.set(m.uuid,nm);o.material=nm});
 // Umfärben (Bots mit gleichem Modell): Lack-Material klonen
 if(ch.recolor){root.traverse(o=>{if(o.isMesh&&o.material&&/lacquer|suit/.test(o.material.name||'')){o.material=o.material.clone();o.material.color.set(ch.recolor);if(/suit/.test(o.material.name))o.material.color.multiplyScalar(.65)}})}
 mergeByMaterial(T,root,o=>isWheelPart(o)||isDriver(o));
 const wheels=[];['Wheel_FL','Wheel_FR','Wheel_RL','Wheel_RR'].forEach(n=>{const w=root.getObjectByName(n);if(!w)return;mergeByMaterial(T,w,()=>false);const pivot=new T.Group();pivot.position.copy(w.position);w.parent.add(pivot);w.position.set(0,0,0);pivot.add(w);wheels.push({roll:w,steer:pivot})});
 const drv=root.getObjectByName('Driver');if(drv){mergeByMaterial(T,drv,()=>false);const seatN=root.getObjectByName('DriverSeat');if(seatN){const sp=seatN.position.clone();drv.position.copy(sp);drv.children.forEach(c=>c.position.sub(sp))}} // Drehpunkt des Fahrers = Sitz
 root.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;if(o.material&&o.material.isMeshStandardMaterial){o.material.envMapIntensity=1.0}}});
 // Flammen an den Auspuff-Sockets (im Root-Raum zeigt +Z nach hinten)
 const flames=[];['ExhaustSocket_L','ExhaustSocket_R'].forEach(n=>{const sock=root.getObjectByName(n);if(!sock)return;const f=new T.Mesh(new T.ConeGeometry(.095,.6,12,1,true),new T.MeshBasicMaterial({color:0xffa030,transparent:true,opacity:.75,depthWrite:false}));f.rotation.x=Math.PI/2;f.position.z=.3;sock.add(f);flames.push(f)});
 const sockets={};['AttackSocket_Rear','AttackSocket_Front','ShieldSocket','UltimateSocket','CameraTarget'].forEach(n=>{const o=root.getObjectByName(n);if(o)sockets[n]=o});
 const seat=root.getObjectByName('DriverSeat');g.userData={wheels,flames,sockets,glb:true,root,driver:drv,seat,animations:asset.animations||[]};return g}

// Fahrzeug-LOD: nur Geometrien wechseln; Radpivots, Materialien und Sockets bleiben identisch.
// Vertex-Clustering je Material mit Normalen- und UV-Bins, damit harte Kanten und UV-Inseln erhalten bleiben.
function rSimplifyKartGeo(T,g){
 const p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv;
 if(!p||!n||g.groups.length||g.morphAttributes.position||Object.keys(g.attributes).some(k=>!['position','normal','uv'].includes(k)))return null;
 const count=g.index?g.index.count:p.count;if(count<900||count%3)return null;
 g.computeBoundingBox();const b=g.boundingBox,size=b.getSize(new T.Vector3()),cell=Math.max(size.x,size.y,size.z)*.045;
 if(!Number.isFinite(cell)||cell<=0)return null;
 const map=new Map(),remap=new Uint32Array(p.count),pos=[],norm=[],tex=[];
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),nx=n.getX(i),ny=n.getY(i),nz=n.getZ(i),u=uv?uv.getX(i):0,v=uv?uv.getY(i):0;
  if(![x,y,z,nx,ny,nz,u,v].every(Number.isFinite))return null;
  const key=[Math.floor((x-b.min.x)/cell),Math.floor((y-b.min.y)/cell),Math.floor((z-b.min.z)/cell),Math.round(nx*2),Math.round(ny*2),Math.round(nz*2),Math.floor(u*12),Math.floor(v*12)].join(',');
  let j=map.get(key);if(j===undefined){j=pos.length/3;map.set(key,j);pos.push(x,y,z);norm.push(nx,ny,nz);if(uv)tex.push(u,v)}remap[i]=j;
 }
 const out=[],seen=new Set(),a=new T.Vector3(),bb=new T.Vector3(),cc=new T.Vector3(),ab=new T.Vector3(),ac=new T.Vector3();
 for(let i=0;i<count;i+=3){
  const ia=remap[g.index?g.index.getX(i):i],ib=remap[g.index?g.index.getX(i+1):i+1],ic=remap[g.index?g.index.getX(i+2):i+2];
  if(ia===ib||ib===ic||ic===ia)continue;
  a.fromArray(pos,ia*3);bb.fromArray(pos,ib*3);cc.fromArray(pos,ic*3);if(ab.subVectors(bb,a).cross(ac.subVectors(cc,a)).lengthSq()<1e-14)continue;
  // Gleich orientierte doppelte Flächen entfernen, Gegenflächen erhalten.
  const key=ia<ib&&ia<ic?ia+','+ib+','+ic:ib<ic?ib+','+ic+','+ia:ic+','+ia+','+ib;
  if(seen.has(key))continue;seen.add(key);out.push(ia,ib,ic);
 }
 if(out.length<12||out.length>count*.85)return null;
 // Nicht genutzte Cluster entfernen, damit der GPU-Upload ebenfalls kleiner wird.
 const used=new Map(),pp=[],nn=[],tt=[];for(let i=0;i<out.length;i++){const old=out[i];let id=used.get(old);if(id===undefined){id=pp.length/3;used.set(old,id);pp.push(...pos.slice(old*3,old*3+3));nn.push(...norm.slice(old*3,old*3+3));if(uv)tt.push(...tex.slice(old*2,old*2+2))}out[i]=id}
 const low=new T.BufferGeometry();low.setAttribute('position',new T.Float32BufferAttribute(pp,3));low.setAttribute('normal',new T.Float32BufferAttribute(nn,3));if(uv)low.setAttribute('uv',new T.Float32BufferAttribute(tt,2));low.setIndex(out);low.computeBoundingBox();low.computeBoundingSphere();return low;
}
const R_KART_LOD={niedrig:22,mittel:34,hoch:48,ultra:65};
function rKartLOD(T,model){
 const entries=[];const root=model.userData.root;if(!root)return null;
 root.traverse(o=>{if(!o.isMesh||o.isSkinnedMesh||!o.geometry||!o.material||Array.isArray(o.material)||o.material.transparent||o.material.alphaTest>0)return;
  // Fahrer, Effekt-Anker und Flammen nicht vereinfachen.
  for(let p=o;p&&p!==root;p=p.parent)if(p===model.userData.driver||/Socket|DriverSeat/.test(p.name))return;
  const high=o.geometry;const low=rSimplifyKartGeo(T,high);if(low)entries.push({mesh:o,high,low});
 });
 let level=0;return {entries,get level(){return level},update(distance,quality){const threshold=R_KART_LOD[quality]||48;
  const next=level?+(distance>threshold*.83):+(distance>threshold);
  if(next!==level){for(const e of entries)e.mesh.geometry=next?e.low:e.high;level=next}return level},
  dispose(){for(const e of entries){e.mesh.geometry=e.high;e.low.dispose()}entries.length=0;level=0}};
}

/* ---------- Kart-Modell (prozeduraler Platzhalter: nur solange das GLB lädt oder wenn es fehlt) ---------- */
function buildKart(T,ch,hero){
 const g=new T.Group();const col=hero?0xd8301f:ch.col;const buggy=ch.body==='buggy',hover=ch.body==='hover';
 const paint=new T.MeshPhysicalMaterial({color:col,roughness:.28,metalness:.1,clearcoat:1,clearcoatRoughness:.12});
 const paintD=new T.MeshPhysicalMaterial({color:new T.Color(col).multiplyScalar(.55),roughness:.35,metalness:.1,clearcoat:.6});
 const dark=new T.MeshStandardMaterial({color:0x1b1b1e,roughness:.55,metalness:.2});const chrome=new T.MeshStandardMaterial({color:0xd0d4da,roughness:.18,metalness:.9});
 const white=new T.MeshStandardMaterial({color:0xf6f3ea,roughness:.45});const glowO=new T.MeshStandardMaterial({color:0xff7a2a,emissive:0xff4a10,emissiveIntensity:3});
 const glowW=new T.MeshStandardMaterial({color:0xfff6d0,emissive:0xfff0b0,emissiveIntensity:2.5});
 const tyre=new T.MeshStandardMaterial({color:0x141414,roughness:.92});const hub=new T.MeshStandardMaterial({color:0xf2c020,roughness:.35,metalness:.5});
 const add=(m,x,y,z,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0,parent=g)=>{m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.rotation.set(rx,ry,rz);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m};
 // Wanne (abgerundet), Nase, Seitenkästen
 const shp=new T.Shape();const L=2.5,Wd=1.3,r0=.3;
 shp.moveTo(-L/2+r0,-Wd/2);shp.lineTo(L/2-r0,-Wd/2);shp.quadraticCurveTo(L/2,-Wd/2,L/2,-Wd/2+r0);shp.lineTo(L/2,Wd/2-r0);shp.quadraticCurveTo(L/2,Wd/2,L/2-r0,Wd/2);shp.lineTo(-L/2+r0,Wd/2);shp.quadraticCurveTo(-L/2,Wd/2,-L/2,Wd/2-r0);shp.lineTo(-L/2,-Wd/2+r0);shp.quadraticCurveTo(-L/2,-Wd/2,-L/2+r0,-Wd/2);
 const body=new T.Mesh(new T.ExtrudeGeometry(shp,{depth:.34,bevelEnabled:true,bevelThickness:.1,bevelSize:.1,bevelSegments:4}),paint);body.rotation.x=-Math.PI/2;body.rotation.z=Math.PI/2;body.position.set(0,.3,0);body.castShadow=true;body.receiveShadow=true;g.add(body);
 add(new T.Mesh(new T.SphereGeometry(.5,18,12),paint),0,.45,1.15,1.05,.55,1.5);            // Nase
 add(new T.Mesh(new T.CapsuleGeometry(.24,.9,4,12),paint),-.8,.52,.05,1,1,1,Math.PI/2);    // Seitenkästen
 add(new T.Mesh(new T.CapsuleGeometry(.24,.9,4,12),paint),.8,.52,.05,1,1,1,Math.PI/2);
 add(new T.Mesh(new T.BoxGeometry(.9,.32,1.1),dark),0,.62,.3);                              // Cockpit-Wanne
 add(new T.Mesh(new T.BoxGeometry(.7,.5,.16),paintD),0,.95,-.35);                            // Sitzlehne
 add(new T.Mesh(new T.TorusGeometry(.4,.05,8,18,Math.PI),chrome),0,.95,-.5,1,1,1,0,0,0);     // Überrollbügel
 // Streifen auf der Haube
 add(new T.Mesh(new T.BoxGeometry(.2,.015,1.1),white),-.16,.75,1.0);add(new T.Mesh(new T.BoxGeometry(.2,.015,1.1),white),.16,.75,1.0);
 // Heckflügel mit Endplatten, Diffusor, Rücklichter
 add(new T.Mesh(new T.BoxGeometry(1.5,.07,.5),paintD),0,1.08,-1.05);add(new T.Mesh(new T.BoxGeometry(.05,.3,.55),paintD),-.75,1.0,-1.05);add(new T.Mesh(new T.BoxGeometry(.05,.3,.55),paintD),.75,1.0,-1.05);
 add(new T.Mesh(new T.BoxGeometry(.06,.42,.3),dark),-.5,.85,-1.05);add(new T.Mesh(new T.BoxGeometry(.06,.42,.3),dark),.5,.85,-1.05);
 add(new T.Mesh(new T.BoxGeometry(1.45,.34,.3),dark),0,.4,-1.25);
 add(new T.Mesh(new T.BoxGeometry(.5,.14,.06),glowO),-.4,.56,-1.42);add(new T.Mesh(new T.BoxGeometry(.5,.14,.06),glowO),.4,.56,-1.42);
 // Scheinwerfer
 add(new T.Mesh(new T.BoxGeometry(.24,.13,.08),glowW),-.32,.5,1.62);add(new T.Mesh(new T.BoxGeometry(.24,.13,.08),glowW),.32,.5,1.62);
 // Auspuff + Flammen
 const flames=[];[-.24,.24].forEach(x=>{add(new T.Mesh(new T.CylinderGeometry(.09,.11,.42,14),chrome),x,.36,-1.3,1,1,1,Math.PI/2);
  const f=new T.Mesh(new T.ConeGeometry(.095,.6,12,1,true),new T.MeshBasicMaterial({color:0xffa030,transparent:true,opacity:.75,depthWrite:false}));f.rotation.x=-Math.PI/2;f.position.set(x,.36,-1.72);g.add(f);flames.push(f)});
 // Räder: Reifen mit Profil, goldene Felge mit Speichen
 const wheels=[];const wr=buggy?.44:.37,ww=buggy?.42:.32;
 if(!hover)[[-.82,.78],[.82,.78],[-.84,-.82],[.84,-.82]].forEach(([x,z],i)=>{const w=new T.Group();const t=new T.Mesh(new T.CylinderGeometry(wr,wr,ww,24),tyre);t.rotation.z=Math.PI/2;t.castShadow=true;w.add(t);
  const tr=new T.Mesh(new T.TorusGeometry(wr*.88,wr*.14,6,24),tyre);tr.rotation.y=Math.PI/2;tr.position.x=ww*.5*Math.sign(x);w.add(tr);
  const h=new T.Mesh(new T.CylinderGeometry(wr*.56,wr*.56,ww+.04,18),hub);h.rotation.z=Math.PI/2;w.add(h);
  for(let q=0;q<5;q++){const sp=new T.Mesh(new T.BoxGeometry(ww+.06,wr*.5,.07),dark);sp.rotation.x=q/5*Math.PI*2;sp.position.set(0,0,0);w.add(sp)}
  w.position.set(x,wr,z);g.add(w);wheels.push(w)});
 else{[[-.75,.7],[.75,.7],[-.75,-.75],[.75,-.75]].forEach(([x,z])=>{const d=new T.Mesh(new T.CylinderGeometry(.44,.3,.14,20),new T.MeshStandardMaterial({color:0x2a2a2e,roughness:.4,metalness:.5}));d.position.set(x,.2,z);g.add(d);
  const gl=new T.Mesh(new T.CylinderGeometry(.38,.38,.05,20),new T.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:2,transparent:true,opacity:.8}));gl.position.set(x,.12,z);g.add(gl)})}
 if(buggy){add(new T.Mesh(new T.BoxGeometry(1.6,.09,.09),chrome),0,1.05,1.0);[-.42,0,.42].forEach(x=>add(new T.Mesh(new T.CylinderGeometry(.11,.11,.16,12),glowW),x,1.1,1.02,1,1,1,Math.PI/2));
  add(new T.Mesh(new T.BoxGeometry(1.7,.16,.22),dark),0,.3,1.55)}
 // Fahrer: Körper, Arme, Kopf mit Haaren, Augen, Helm mit Brille, Schal
 const suit=new T.MeshStandardMaterial({color:col,roughness:.6});const suitD=new T.MeshStandardMaterial({color:new T.Color(col).multiplyScalar(.5),roughness:.7});const skin=new T.MeshStandardMaterial({color:0xf3c9a0,roughness:.7});
 add(new T.Mesh(new T.CapsuleGeometry(.28,.3,4,12),suit),0,.82,-.2);
 add(new T.Mesh(new T.SphereGeometry(.13,10,8),suitD),-.3,.98,-.15);add(new T.Mesh(new T.SphereGeometry(.13,10,8),suitD),.3,.98,-.15);
 add(new T.Mesh(new T.CapsuleGeometry(.08,.4,4,8),suit),-.28,.9,.1,1,1,1,1.2);add(new T.Mesh(new T.CapsuleGeometry(.08,.4,4,8),suit),.28,.9,.1,1,1,1,1.2);
 add(new T.Mesh(new T.SphereGeometry(.1,8,6),dark),-.26,.86,.36);add(new T.Mesh(new T.SphereGeometry(.1,8,6),dark),.26,.86,.36);
 add(new T.Mesh(new T.TorusGeometry(.2,.035,8,20),dark),0,.95,.38,1,1,1,-1.0);
 add(new T.Mesh(new T.SphereGeometry(.25,20,16),skin),0,1.24,-.18);
 add(new T.Mesh(new T.SphereGeometry(.05,8,6),white),-.09,1.27,.05);add(new T.Mesh(new T.SphereGeometry(.05,8,6),white),.09,1.27,.05);
 add(new T.Mesh(new T.SphereGeometry(.025,6,5),dark),-.09,1.27,.09);add(new T.Mesh(new T.SphereGeometry(.025,6,5),dark),.09,1.27,.09);
 add(new T.Mesh(new T.IcosahedronGeometry(.27,1),new T.MeshStandardMaterial({color:ch.hair||0x222222,roughness:.8,flatShading:true})),0,1.36,-.26,1,.7,1);
 const helmC=ch.col===0xe03a2a?0xffffff:0xe03a2a;
 add(new T.Mesh(new T.SphereGeometry(.29,20,16,0,Math.PI*2,0,Math.PI*.58),new T.MeshPhysicalMaterial({color:helmC,roughness:.25,clearcoat:1})),0,1.25,-.18);
 add(new T.Mesh(new T.BoxGeometry(.09,.02,.5),white),0,1.53,-.18);add(new T.Mesh(new T.TorusGeometry(.285,.03,6,24),dark),0,1.23,-.18,1,1,1,Math.PI/2);
 add(new T.Mesh(new T.TorusGeometry(.1,.035,8,18),dark),-.11,1.3,.06);add(new T.Mesh(new T.TorusGeometry(.1,.035,8,18),dark),.11,1.3,.06);
 add(new T.Mesh(new T.CircleGeometry(.08,14),new T.MeshStandardMaterial({color:0x8ad0ff,emissive:0x3a90ff,emissiveIntensity:.8,roughness:.1})),-.11,1.3,.08);add(new T.Mesh(new T.CircleGeometry(.08,14),new T.MeshStandardMaterial({color:0x8ad0ff,emissive:0x3a90ff,emissiveIntensity:.8,roughness:.1})),.11,1.3,.08);
 add(new T.Mesh(new T.BoxGeometry(.52,.07,.05),dark),0,1.3,.04);
 const scarfM=new T.MeshStandardMaterial({color:0xe03a2a,roughness:.7});const scarf=add(new T.Mesh(new T.BoxGeometry(.28,.07,.5),scarfM),.04,1.02,-.55,1,1,1,-.3);const scarf2=add(new T.Mesh(new T.BoxGeometry(.22,.06,.4),scarfM),.14,1.0,-.95,1,1,1,-.5,0,0,g);
 g.scale.setScalar(1.18);g.userData={wheels:wheels.map(w=>({roll:w,steer:w})),flames,scarf,scarf2,paint,glb:false};return g}

/* ---------- Rennen ---------- */
/* ---------- Welten (Strecke + Umgebung). Welt 2 „Lagune“: Insel im Meer, Strand, Palmen, Sandstein ---------- */
const RWORLDS={
 wald:{name:'Caldera-Wald',desc:'Wald, Canyon, Wasserfall – die erste Strecke.',main:[[0,0],[44,-4],[84,-18],[112,-52],[104,-94],[66,-112],[26,-98],[-14,-112],[-58,-104],[-92,-72],[-104,-30],[-84,8],[-42,14]],
  sky:{t:0x2f6fd0,m:0x9cc8f2,h:0xffb878,g:0xffe2a0},fog:0xf2c9a6,waterfall:true,canyon:true,trees:['eiche','fichte','ahorn','kirsche'],rocks:['findling','sandstein','kiesel','basalt'],
  pal:[[0x2f7a22,0xa0e050],[0x3a8a2a,0x8ad040],[0xb05a18,0xffb040],[0x9a2a18,0xff7a3a],[0xb08a18,0xffe060],[0x2d6a28,0x70b848]],ground:{g1:0x98c080,g2:0xffffff,y:0xf8f0a8,r:0xc0a888,r2:0xe0c8a8}},
 lagune:{name:'Lagune',desc:'Insel im türkisen Meer: Strand, Palmen, Sandstein, Holzsteg – und die Abkürzung führt übers Wasser.',island:true,
  main:[[0,0],[58,8],[108,-8],[132,-56],[112,-108],[62,-128],[4,-118],[-54,-136],[-114,-104],[-134,-44],[-98,8],[-44,22]],scRel:[[.31,-22],[.37,-30],[.42,-24]],
  sky:{t:0x1e63c8,m:0xa9d6f5,h:0xeaf4ff,g:0xfff4d8},fog:0xcfe9f4,waterfall:false,canyon:false,trees:['palme','kirsche','palme','eiche'],rocks:['sandstein','kiesel','findling','sandstein'],
  pal:[[0x2f8a3a,0x9ae060],[0x3a9a2a,0xb0f050],[0x7a9a2a,0xd8f070],[0x2f7a22,0xa0e050],[0x9a7a2a,0xffe070],[0x2d6a28,0x70b848]],ground:{g1:0x58a846,g2:0xb6e07a,y:0xd8e890,r:0xe8d9a8,r2:0xf4e6b8},sea:{level:-.7,color:0x1f8fae}},
 stadion:{name:'Apex-Stadion',desc:'Technischer Asphalt-Rundkurs mit langen Geraden, enger Schikane und einer Schotterabkürzung.',stadium:true,
 main:[[0,0],[45,0],[95,-6],[121,-31],[121,-66],[91,-94],[43,-90],[6,-69],[-32,-90],[-75,-96],[-106,-65],[-106,-25],[-75,0],[-37,0]],scRel:[[.31,-17],[.37,-22],[.42,-18]],
 sky:{t:0x326bb9,m:0xa7c7e4,h:0xf2e5cf,g:0xffe6bf},fog:0xd9dfe4,waterfall:false,canyon:false,trees:['eiche','fichte','ahorn','kirsche'],rocks:['findling','sandstein','kiesel','basalt'],
 pal:[[0x466f36,0x93bd65],[0x3f693d,0x88aa60],[0x879a54,0xc0cf85],[0x436a3e,0x83a766]],ground:{g1:0x8eaa6b,g2:0xb8c693,y:0xd2c493,r:0xb9ad9b,r2:0xd6c6ad}}};
// Start/Ziel: modulare Renntribüne; alle Teile lokal, instanziert und ohne Zufallsplatzierung.
function rBuildGrandstand(T,s,roadWidth,terrH,density){
 const group=new T.Group();group.name='Rallye_Starttribuene';
 const base=s.p.clone().addScaledVector(s.n,roadWidth/2+5.4);
 base.y=terrH(base.x,base.z);group.position.copy(base);group.rotation.y=Math.atan2(s.n.x,s.n.z);
 const contains=(x,z)=>{const dx=x-base.x,dz=z-base.z;const u=dx*s.tg.x+dz*s.tg.z,v=dx*s.n.x+dz*s.n.z;return Math.abs(u)<14.5&&v>-1.2&&v<9.5};
 const box=new T.BoxGeometry(1,1,1),head=new T.IcosahedronGeometry(1,0);
 const parts={concrete:[],steel:[],seat:[],shirt:[],skin:[]};
 const put=(kind,x,y,z,w,h,d,color,rx=0)=>parts[kind].push({x,y,z,w,h,d,color,rx});
 const steel=0x46525b,trim=0x273440,concrete=0x92979a,step=0x747c80;
 const rows=6,pitch=1.12,rise=.64,width=24;
 put('concrete',0,-.55,3.35,width+1,1.3,7.8,step);
 for(let r=0;r<rows;r++){
  const z=.56+r*pitch,top=(r+1)*rise;
  put('concrete',0,(top-.14)/2,z,width,top+.14,pitch,concrete);
  put('concrete',0,top-.045,z-.50,width,.09,.10,step);
  for(const x of [-10.8,0,10.8]){
   put('concrete',x,top-rise*.75,z-.81,1.25,rise*.5,.50,0xb0b4b5);
  }
  for(let i=0;i<32;i++){
   const x=-10.15+i*.655;
   if(Math.abs(x)<.78||Math.abs(x)>10.25)continue;
   const shade=[0x147e88,0x19555e,0x244353][Math.floor(i/5)%3];
   put('seat',x,top+.19,z+.14,.53,.105,.47,shade);
   put('seat',x,top+.44,z+.34,.53,.43,.09,shade,-.12);
   const id=r*32+i;
   if((id*37+11)%100>=Math.round(65*Math.min(1,density)))continue;
   const c=[0xc34d39,0xd1a33f,0x2d7197,0x568b50,0xe3ded3,0x514b68,0x39464d][(id*13+3)%7];
   const skin=[0xb97f59,0xe3b68c,0x795442,0xd79c77][(id*7+1)%4];
   const h=.92+(id%5)*.045;
   put('shirt',x,top+.43*h,z+.03,.34,.45*h,.28,c,-.07);
   put('shirt',x,top+.25,z-.24,.30,.15,.35,0x303b46);
   put('skin',x,top+.74*h,z+.02,.13,.155,.13,skin);
  }
 }
 // Dach mit geneigter Deckung, Pfetten und sichtbarer Stahlkonstruktion.
 put('steel',0,6.35,3.35,25.6,.18,8.1,0xd4dce0,.085);
 put('steel',0,6.62,-.69,25.6,.42,.18,0x126e79);
 put('steel',0,5.99,7.34,25.6,.29,.26,trim);
 for(const x of [-12.1,-6,0,6,12.1]){
  put('steel',x,3.0,7.1,.19,6.2,.23,steel);
  put('steel',x,6.08,3.35,.17,.22,7.8,steel,.085);
  put('steel',x,5.47,6.05,.14,2.4,.15,steel,.62);
 }
 for(const x of [-12.1,12.1]){
  put('steel',x,3.15,-.43,.17,6.3,.19,steel);
  for(let r=0;r<rows;r++){
   const z=.56+r*pitch,y=(r+1)*rise;
   put('steel',x,y+.55,z,.075,1.1,.075,trim);
   put('steel',x,y+.87,z,.085,.085,1.22,trim,-.52);
  }
 }
 for(const x of [-11.9,-8,-4,0,4,8,11.9])put('steel',x,rows*rise+.55,6.72,.075,1.1,.075,steel);
 put('steel',0,rows*rise+1.04,6.72,24,.08,.08,steel);
 put('steel',0,rows*rise+.58,6.72,24,.065,.065,steel);
 for(const side of [-1,1]){
  for(let j=0;j<5;j++)put('steel',side*(1.1+j*2.65),.98,-.09,.075,.68,.075,steel);
  put('steel',side*6.4,1.32,-.09,10.8,.075,.075,steel);
 }
 const meshes=[],materials=[];const m4=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),v=new T.Vector3(),scale=new T.Vector3();
 for(const [kind,list] of Object.entries(parts)){
  if(!list.length)continue;
  const mat=new T.MeshStandardMaterial({roughness:kind==='steel'?.48:.82,metalness:kind==='steel'?.42:0});
  materials.push(mat);const inst=new T.InstancedMesh(kind==='skin'?head:box,mat,list.length);inst.name='Tribuenen_'+kind;
  list.forEach((p,i)=>{q.setFromEuler(e.set(p.rx,0,0));m4.compose(v.set(p.x,p.y,p.z),q,scale.set(p.w,p.h,p.d));inst.setMatrixAt(i,m4);inst.setColorAt(i,new T.Color(p.color))});
  inst.instanceMatrix.needsUpdate=true;inst.instanceColor.needsUpdate=true;inst.computeBoundingBox();inst.computeBoundingSphere();
  inst.castShadow=kind==='concrete'||kind==='steel';inst.receiveShadow=true;group.add(inst);meshes.push(inst);
 }
 const dispose=()=>{meshes.forEach(m=>m.dispose());materials.forEach(m=>m.dispose());box.dispose();head.dispose();group.removeFromParent()};
 return {group,contains,dispose};
}

// Streckennahe Details: gezielt komponierte Gruppen; keine Kollisionen oder Änderungen der Rennlinie.
function rSceneryDetails(T,scene,MS,SS,world,terrain,roadWidth,grandstand,density,lag,waterfall){
 const group=new T.Group();group.name='Rallye_SceneryDetails';scene.add(group);
 const owned=[],meshes=[],m4=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),p=new T.Vector3(),s=new T.Vector3();
 const distance=(x,z,path)=>{let min=Infinity;for(const a of path)min=Math.min(min,(a.p.x-x)**2+(a.p.z-z)**2);return Math.sqrt(min)};
 const safe=(x,z,margin)=>distance(x,z,MS)>roadWidth/2+margin&&distance(x,z,SS)>2.6+margin&&!grandstand.contains(x,z)&&(!world.waterfall||Math.hypot(x-waterfall.x,z-waterfall.z)>14)&&(!world.island||Math.hypot(x-lag.x,z-lag.z)>27);
 const create=(name,geo,mat,items,shadow=false)=>{
  if(!items.length){geo.dispose();mat.dispose();return null}
  owned.push(geo,mat);const inst=new T.InstancedMesh(geo,mat,items.length);inst.name=name;inst.castShadow=shadow;inst.receiveShadow=true;
  items.forEach((v,i)=>{q.setFromEuler(e.set(v.rx||0,v.ry||0,v.rz||0));m4.compose(p.set(v.x,v.y,v.z),q,s.set(v.sx,v.sy,v.sz));inst.setMatrixAt(i,m4);inst.setColorAt(i,new T.Color(v.c))});
  inst.instanceMatrix.needsUpdate=true;inst.instanceColor.needsUpdate=true;inst.computeBoundingBox();inst.computeBoundingSphere();group.add(inst);meshes.push(inst);return inst;
 };
 const blades=new T.BufferGeometry(),verts=[],colors=[]; // 7 gebogene Halme pro Büschel, keine Textur nötig
 for(let k=0;k<7;k++){
  const a=k*2.399963,dx=Math.cos(a),dz=Math.sin(a),h=.44+.13*(k%3),bx=dx*.12,bz=dz*.12,wx=-dz*.045,wz=dx*.045;
  const rows=[[bx-wx,0,bz-wz,bx+wx,0,bz+wz],[bx+dx*.08-wx*.7,h*.52,bz+dz*.08-wz*.7,bx+dx*.08+wx*.7,h*.52,bz+dz*.08+wz*.7]];
  const v=[rows[0].slice(0,3),rows[0].slice(3),rows[1].slice(0,3),rows[1].slice(3),[bx+dx*.27,h,bz+dz*.27]];
  for(const i of [0,1,2,1,3,2,2,3,4]){verts.push(...v[i]);const t=v[i][1]/h;colors.push(.54+.46*t,.62+.38*t,.44+.56*t)}
 }
 blades.setAttribute('position',new T.Float32BufferAttribute(verts,3));blades.setAttribute('color',new T.Float32BufferAttribute(colors,3));blades.computeVertexNormals();
 const grassMat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:1});const wind={value:0};
 grassMat.onBeforeCompile=sh=>{sh.uniforms.rWind=wind;sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform float rWind;').replace('#include <begin_vertex>','#include <begin_vertex>\nfloat phase=instanceMatrix[3].x*.18+instanceMatrix[3].z*.13; transformed.x+=sin(rWind*1.6+phase)*position.y*position.y*.25; transformed.z+=cos(rWind*1.1+phase)*position.y*position.y*.12;')};
 const grass=[],leaves=[],rocks=[];const patches=world.island?[72,143,324,526,620]:[74,148,315,515,616];
 for(const center of patches)for(let j=-11;j<=11;j+=density<.8?4:2)for(const side of [-1,1]){
  const a=MS[(center+j+MS.length)%MS.length];for(let row=0;row<2;row++){
   const off=side*(roadWidth/2+1.55+row*1.45),x=a.p.x+a.n.x*off,z=a.p.z+a.n.z*off;if(!safe(x,z,.85)||terrain(x,z)<-.15)continue;
   const h=.65+((center+j*7+row*11+side*13+1000)%9)*.055;
   grass.push({x,y:terrain(x,z)-.06,z,sx:h,sy:h,sz:h,ry:(j+row)*1.7,c:world.island?0x9eb66a:0x72954b});
   if(!world.island&&row===1)leaves.push({x:x+.18,y:terrain(x+.18,z)+.035,z,sx:.19,sy:.02,sz:.12,ry:j*.67,c:[0x98723b,0xa65c31,0xc0a052][Math.abs(j)%3]});
  }
 }
 create('Grasgruppen',blades,grassMat,grass);create('Herbstlaub',new T.IcosahedronGeometry(1,0),new T.MeshStandardMaterial({roughness:1}),leaves);
 // Gesteinsbänke am Schluchteingang und -ausgang, kompakte geschichtete Formationen.
 if(world.canyon)for(const center of [377,398,474,493])for(const side of [-1,1]){
  const a=MS[center],off=side*(roadWidth/2+10.5),x=a.p.x+a.n.x*off,z=a.p.z+a.n.z*off;if(!safe(x,z,5))continue;
  const y=terrain(x,z)-.55,yaw=Math.atan2(a.tg.x,a.tg.z);
  for(let k=0;k<4;k++)rocks.push({x:x+a.n.x*side*k*.23,y:y+.6+k*.88,z:z+a.n.z*side*k*.23,sx:2.7-k*.25,sy:.82,sz:3.3-k*.3,ry:yaw+k*.09,c:[0x8e7965,0xa28b70,0xb5a18a,0x927c64][k]});
 }
 const rockGeo=new T.IcosahedronGeometry(1,1);create('Sedimentbaenke',rockGeo,new T.MeshStandardMaterial({roughness:.98,flatShading:true}),rocks,true);
 // Uferschaum: Streifen folgen der tatsächlichen Höhenlinie der Lagune, keine starre Kreisform.
 const foam=[];
 if(world.sea){const y=-.4;for(let i=0;i<96;i++){
  const a=i/96*Math.PI*2,dx=Math.cos(a),dz=Math.sin(a);let lo=8,hi=32;
  if(terrain(lag.x+dx*lo,lag.z+dz*lo)>y||terrain(lag.x+dx*hi,lag.z+dz*hi)<y)continue;
  for(let k=0;k<12;k++){const m=(lo+hi)*.5;if(terrain(lag.x+dx*m,lag.z+dz*m)<y)lo=m;else hi=m}
  const x=lag.x+dx*(lo-.32),z=lag.z+dz*(lo-.32);if(distance(x,z,SS)<4||distance(x,z,MS)<roadWidth/2+1)continue;
  foam.push({x,y:y+.09,z,sx:.85,sy:.022,sz:.12+.08*Math.sin(i*1.7)**2,ry:-a-Math.PI/2,c:0xe9f9ee});
 }}
 const foamMat=new T.MeshStandardMaterial({roughness:.9,transparent:true,opacity:.63,depthWrite:false});
 const shore=create('Lagune_Uferschaum',new T.SphereGeometry(1,8,4),foamMat,foam);
 return {group,counts:{grass:grass.length,leaves:leaves.length,rocks:rocks.length,foam:foam.length},update(t){wind.value=t/1000;if(shore)shore.material.opacity=.52+.15*Math.sin(t*.0016)},dispose(){meshes.forEach(m=>m.dispose());owned.forEach(x=>x.dispose());group.removeFromParent()}};
}

// Stadionkulisse: Flutlichtmasten als gebaute Architektur, bei Tageslicht keine zusätzlichen Schattenlichter.
function rStadiumMasts(T,scene,MS,SS,terrain,grandstand){
 const group=new T.Group();group.name='Apex_Flutlichtmasten';scene.add(group);
 const steel=new T.MeshStandardMaterial({color:0x7d8b93,roughness:.5,metalness:.55}),panel=new T.MeshStandardMaterial({color:0x273440,roughness:.55}),lamp=new T.MeshStandardMaterial({color:0xfff3db,emissive:0xffe6b5,emissiveIntensity:.35,roughness:.4});
 const pole=new T.CylinderGeometry(.13,.25,14,10),box=new T.BoxGeometry(1,1,1);
 let count=0;
 for(const i of [60,155,350,455,550,640]){
  const a=MS[i],p=a.p.clone().addScaledVector(a.n,15);if(grandstand.contains(p.x,p.z)||MS.some(q=>q.p.distanceTo(p)<11)||SS.some(q=>q.p.distanceTo(p)<7))continue;
  const g=new T.Group();g.position.set(p.x,terrain(p.x,p.z),p.z);g.rotation.y=Math.atan2(-a.n.x,-a.n.z);
  const add=(geo,mat,x,y,z,sx=1,sy=1,sz=1)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=true;m.receiveShadow=true;g.add(m);return m};
  add(pole,steel,0,7,0);add(box,steel,0,.2,0,1.3,.4,1.3);add(box,steel,0,13.8,.24,3.8,.12,.15);
  for(let col=0;col<4;col++){const x=(col-1.5)*.88;add(box,panel,x,13.7,.32,.79,.64,.26);add(box,lamp,x,13.7,.47,.66,.48,.045)}
  group.add(g);count++;
 }
 return {group,count,dispose(){group.removeFromParent();[pole,box,steel,panel,lamp].forEach(o=>o.dispose())}};
}

// Staub-/Drift-Emissionen pro Sekunde, unabhängig von der Bildrate.
const R_TRAIL_RATE={niedrig:[8,5,3],mittel:[14,9,5],hoch:[20,13,8],ultra:[24,16,10]};
function rTrailTick(k,key,dt,rate){
 if(!rate){k[key]=0;return false}
 const n=(k[key]||0)+dt*rate;if(n<1-1e-8){k[key]=n;return false}
 k[key]=Math.max(0,Math.min(1,n-1));return true;
}

function startRennen(charId,diff){gameToken++;clearScenes();const tok=gameToken;const T=THREE;const WORLD=RWORLDS[store.get('r_world','wald')]||RWORLDS.wald;
 const me=RCHARS.find(c=>c.id===charId)||RCHARS[0];
 const botChars=RCHARS.filter(c=>c.id!==me.id).sort(()=>Math.random()-.5).slice(0,4);
 const DIFF={leicht:{sp:.82,ab:.25,rb:.5},mittel:{sp:.92,ab:.55,rb:.8},schwer:{sp:1.0,ab:.9,rb:1.1}}[diff]||{sp:.92,ab:.55,rb:.8};
 setChatPlayers(botChars.map(c=>({name:c.name,color:c.ui})));
 /* -- HUD -- */
 app.innerHTML=`<div class="rhud" id="rhud">
  <div class="rbar"><button class="btn ghost sm" id="rback">← Lobby</button><button class="btn ghost sm" id="rsel">Fahrer wechseln</button><button class="btn ghost sm" id="rrules">Steuerung</button></div>
  <div class="pos"><b id="hpos">5</b><span>/5</span></div>
  <div class="time"><small>Runde <span id="hlap">1</span>/${RLAPS}</small><b id="htime">0:00.0</b><em id="hfps"></em></div>
  <div class="list" id="hlist"></div>
  <div class="slots" id="hslots">${me.ab.map((a,i)=>`<div class="slot lock" data-i="${i}" style="--c:${me.ui}">${abIcon(a.id)}<span class="k">${i+1}</span><span class="n">${a.n}</span><span class="lk">ab ${RUNLOCK[i]}<br>Punkte</span></div>`).join('')}
   <div class="ult" id="hult" style="--p:0;--c:${me.ui}">${abIcon(me.ult.id)||abIcon(me.ult.ic)}<span class="n">ULTI</span><span class="p" id="hultp">0%</span></div></div>
  <div class="pts"><b id="hpts">0</b><span>PUNKTE</span></div>
  <div class="gauge"><svg viewBox="0 0 120 72"><path class="bg" d="M12 64 A48 48 0 0 1 108 64"/><path class="fg" id="hgf" d="M12 64 A48 48 0 0 1 108 64"/></svg><b id="hspd">0</b><small>km/h</small></div><div class="speedfx" id="hsfx"></div>
  <div class="map"><canvas id="hmap" width="300" height="300"></canvas></div>
  <div class="ban" id="hban"></div><div class="cnt" id="hcnt"></div><div class="cross" id="hcross"></div><div class="ko" id="hko"></div><div class="ult-flash" id="hflash"></div><div class="dark" id="hdark"></div><div class="rtouch" aria-label="Touch-Steuerung"><div><button data-rkey="a" aria-label="Links">◀</button><button data-rkey="d" aria-label="Rechts">▶</button></div><div><button data-rkey=" " aria-label="Springen oder driften">↥</button><button data-rkey="s" aria-label="Bremsen">▼</button><button data-rkey="w" aria-label="Gas">▲</button></div></div></div>`;
 const H=id=>$('#'+id);
 $('#rback').onclick=()=>{location.hash='lobby';lobby()};$('#rsel').onclick=()=>rallye();
 $('#rrules').onclick=()=>modal(`<h2>Steuerung</h2><p><b>W/A/S/D</b> fahren · <b>Leertaste</b> hüpfen (in der Luft A/D = Stunt-Drehung)<br><b>1 / 2 / 3</b> Attacke wählen · <b>Maus-Klick</b> abfeuern (Maus zielt bei Raketen) · <b>4</b> oder Klick auf den Ring = Ulti</p><p>Grafikprofil: ${qSel} (aktuell ${qLevel}) – Auswahl auf der Fahrerwahl-Seite. Bei „auto“ wird bei unter 45 fps automatisch heruntergeschaltet.</p><p>Punkte: Münze 10 · Kiste 40 · Stunt 20 · Abkürzung 50 · Treffer 25. Attacken schalten sich ab ${RUNLOCK.join(' / ')} Punkten frei, die Ulti kostet ${RULT_COST} Punkte.</p><div class="row"><button class="btn" id="rk">Los!</button></div>`,b=>$('#rk',b).onclick=closeModal);

 /* -- Renderer / Szene -- */
 let qSel=window.__lowfx?'niedrig':store.get('r_quality','auto');let qLevel=qSel==='auto'?'hoch':qSel;const Q0=RQUAL[qLevel];const lowfx=qLevel==='niedrig';
 const renderer=new T.WebGLRenderer({antialias:Q0.aa});renderer.setPixelRatio(Math.min(Q0.pr,devicePixelRatio||1));renderer.setSize(innerWidth,innerHeight,false);
 renderer.shadowMap.enabled=Q0.shadow>0;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
 const el=renderer.domElement;el.className='scene3d';document.body.append(el);document.body.classList.add('has3d','rallye-race');
 const scene=new T.Scene();const cam=new T.PerspectiveCamera(62,innerWidth/innerHeight,.3,900);const studio=RAssets.studio(scene,lowfx?40:160); // RenderStudio V1: Effekt-Sprites, Wasser, Kristall
 let compileT=0;const precompile=()=>{clearTimeout(compileT);compileT=setTimeout(()=>{if(!alive)return;try{const t0=performance.now();renderer.compile(scene,cam);RAssets.log('Shader vorkompiliert',Math.round(performance.now()-t0)+' ms')}catch(e){}},60)}; // verhindert 300-ms-Ruckler, wenn nachgeladene Materialien erstmals sichtbar werden
 // Himmel: Abendlicht mit Sonnenglühen (wie Konzeptbild 1)
 const SUN=new T.Vector3(-.55,.42,.72).normalize();
 const sky=new T.Mesh(new T.SphereGeometry(700,32,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{t:{value:new T.Color(WORLD.sky.t)},m:{value:new T.Color(WORLD.sky.m)},h:{value:new T.Color(WORLD.sky.h)},g:{value:new T.Color(WORLD.sky.g)},sd:{value:SUN}},
  vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform vec3 t,m,h,g,sd;varying vec3 p;void main(){vec3 d=normalize(p);float y=d.y;vec3 c=y<0.2?mix(h,m,smoothstep(-0.04,0.2,y)):mix(m,t,smoothstep(0.2,0.8,y));float s=max(dot(d,sd),0.);c+=g*(pow(s,6.)*.45+pow(s,180.)*1.6);c=mix(c,h*1.05,smoothstep(0.08,-0.02,y)*.6);gl_FragColor=vec4(c,1.);}'}));scene.add(sky);
 scene.fog=WORLD.island?new T.FogExp2(0xdfe6ea,.0019):new T.FogExp2(0xe6ddd0,.0026); // atmosphärischer Dunst, warmgrau statt blau
 const hemi=new T.HemisphereLight(WORLD.island?0xe1f2ff:0xe9e2d6,WORLD.island?0x8a8167:0x6b6350,WORLD.island?1.12:1.05);scene.add(hemi); /* Schatten neutral-warm statt blau: Hemi trägt das Füll-Licht, Env nur .28 */const fill=new T.DirectionalLight(0xfff1dc,.35);fill.position.set(-60,40,-30);scene.add(fill);const hemiI0=hemi.intensity;
 const sun=new T.DirectionalLight(WORLD.island?0xfff0d7:0xffe6c4,WORLD.stadium?2.55:2.4);const sunI0=sun.intensity;sun.castShadow=true;sun.shadow.mapSize.set(Q0.shadow||1024,Q0.shadow||1024);Object.assign(sun.shadow.camera,{left:-48,right:48,top:48,bottom:-48,near:5,far:260});sun.shadow.bias=-.0003;sun.shadow.normalBias=.06;sun.shadow.radius=4;sun.shadow.camera.updateProjectionMatrix();scene.add(sun,sun.target);
 try{const pm=new T.PMREMGenerator(renderer);scene.environment=pm.fromScene(new T.Scene().add(sky.clone()),.04).texture;pm.dispose()}catch(e){}
 // Wolkenpanorama (ChatGPT-Paket, horizontal kachelbar): Himmelzylinder folgt der Kamera; oben schließt der Shader-Himmel ab. Umgebungslicht aus dem Panorama.
 const panoT=RAssets.texture('world/tex/sky.webp',{repeat:[1,1]});panoT.wrapS=T.RepeatWrapping;panoT.wrapT=T.ClampToEdgeWrapping;panoT.colorSpace=T.SRGBColorSpace;
 const domeG=(()=>{const g=new T.SphereGeometry(650,96,40,0,Math.PI*2,0,Math.PI*.56);const uv=g.attributes.uv,pos=g.attributes.position;for(let i=0;i<uv.count;i++){const y=pos.getY(i)/650;const el=Math.asin(Math.max(-1,Math.min(1,y)));/* Höhe über Horizont 0..1, unten gestreckt, oben gestaucht → Wolken behalten ihre Form */const v=Math.pow(Math.max(0,el/(Math.PI/2)),.62);uv.setY(i,Math.max(0,Math.min(1,v)))}uv.needsUpdate=true;return g})();
 const skyCyl=new T.Mesh(domeG,new T.MeshBasicMaterial({map:panoT,side:T.BackSide,depthWrite:false,fog:false}));skyCyl.position.y=-30;skyCyl.renderOrder=-9;scene.add(skyCyl);
 sky.visible=false;
 panoT.image&&0;const panoImg=new Image();panoImg.onload=()=>{try{if(!alive)return;const t=new T.Texture(panoImg);t.colorSpace=T.SRGBColorSpace;t.mapping=T.EquirectangularReflectionMapping;t.needsUpdate=true;const pm=new T.PMREMGenerator(renderer);/* Panorama nur als Reflexion für Lack/Wasser (gedämpft), nicht als blaues Füll-Licht */scene.environment=pm.fromEquirectangular(t).texture;pm.dispose();scene.environmentIntensity=.28}catch(e){}};panoImg.src=RAssets.BASES[0]+'world/tex/sky.webp';
 // Optionales HDRI (Manifest env.hdr): ersetzt Umgebungslicht/Reflexionen, optional auch den Himmel (env.background)
 RAssets.loadManifest().then(m=>{const env=m.env||{};if(!env.hdr||!alive)return;RAssets.hdri(renderer,env.hdr).then(r=>{if(!r||!alive)return;scene.environment=r.env;if(env.background){scene.background=r.sky;sky.visible=false}RAssets.log('HDRI aktiv:',env.hdr)})});
 // Sonne als leuchtende Scheibe + weiche Wolken
 const sunDisc=new T.Mesh(new T.SphereGeometry(22,16,12),new T.MeshBasicMaterial({color:new T.Color(2.4,2.1,1.5),fog:false}));sunDisc.position.copy(SUN).multiplyScalar(660);scene.add(sunDisc);
 // (Kugelwolken entfernt – Himmel kommt aus dem Wolkenpanorama)

 const anims=[];const bills=[];
 const TL=new T.TextureLoader();const rtex=(n,rep)=>{const t=TL.load('assets/r/'+n);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;if(rep)t.repeat.set(rep[0],rep[1]);return t};
 const billboard=(n,w,h,x,y,z,o={})=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:rtex(n),transparent:true,alphaTest:.2,side:T.DoubleSide,depthWrite:true,...o}));m.position.set(x,y,z);scene.add(m);bills.push(m);return m};
 /* -- Strecke -- */
 const V=(x,z)=>new T.Vector3(x,0,z);
 const mainPts=WORLD.main.map(a=>V(a[0],a[1]));
 const curve=new T.CatmullRomCurve3(mainPts,true,'catmullrom',.6);
 const SC_U0=.27,SC_U1=.454; // Anschluss der Abkürzung an die Hauptstrecke (Parameter)
 const ROADW=11,SCW=5.2;
 const samp=(cv,n)=>{const a=[];for(let i=0;i<n;i++){const tt=cv.closed?i/n:i/(n-1);const p=cv.getPointAt(tt),tg=cv.getTangentAt(tt).normalize();a.push({p,tg,n:new T.Vector3(-tg.z,0,tg.x),u:tt})}return a};
 const MS=samp(curve,700);
 const A=MS[Math.round(SC_U0*700)],B=MS[Math.round(SC_U1*700)];const SC_I0=Math.round(SC_U0*700),SC_I1=Math.round(SC_U1*700);
 const scMid=WORLD.scRel?WORLD.scRel.map(([u,o])=>{const q=MS[Math.round(u*700)];return q.p.clone().addScaledVector(q.n,o)}):[V(90,-76),V(72,-72),V(54,-80),V(40,-90)];
 const scPts=[A.p.clone().addScaledVector(A.n,-3.5),A.p.clone().addScaledVector(A.n,-10).addScaledVector(A.tg,7),...scMid,B.p.clone().addScaledVector(B.n,-10).addScaledVector(B.tg,-7),B.p.clone().addScaledVector(B.n,-3.5)];
 const scurve=new T.CatmullRomCurve3(scPts,false,'catmullrom',.5);
 const SS=samp(scurve,160);
 const ribbon=(S,w,mat,closed,uvScale=1)=>{const pos=[],uv=[],idx=[];S.forEach((s,i)=>{const l=s.p.clone().addScaledVector(s.n,w/2),r=s.p.clone().addScaledVector(s.n,-w/2);pos.push(l.x,.02,l.z,r.x,.02,r.z);uv.push(0,i*uvScale,1,i*uvScale)});
  const n=S.length,m=closed?n:n-1;for(let i=0;i<m;i++){const a=i*2,b=((i+1)%n)*2;idx.push(a,b,a+1,a+1,b,b+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();const mesh=new T.Mesh(g,mat);mesh.receiveShadow=true;return mesh};
 const canvasTex=(w,h,draw,rep)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'));const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;if(rep)t.repeat.set(rep[0],rep[1]);return t};
 const asphalt=canvasTex(512,512,x=>{x.fillStyle='#55545a';x.fillRect(0,0,512,512);for(let i=0;i<40000;i++){const g=30+Math.random()*80|0;x.fillStyle=`rgba(${g},${g},${g+6},.55)`;x.fillRect(Math.random()*512,Math.random()*512,2,2)}for(let i=0;i<60;i++){x.fillStyle='rgba(20,20,22,.18)';x.fillRect(Math.random()*512,0,8+Math.random()*30,512)}x.fillStyle='rgba(255,255,255,.08)';x.fillRect(0,0,512,8);x.fillRect(0,504,512,8)},[1,.12]);
 const dirt=canvasTex(256,256,x=>{x.fillStyle='#8a6a42';x.fillRect(0,0,256,256);for(let i=0;i<6000;i++){x.fillStyle=`rgba(${90+Math.random()*80|0},${60+Math.random()*60|0},${30+Math.random()*40|0},.6)`;x.fillRect(Math.random()*256,Math.random()*256,3,3)}x.fillStyle='rgba(60,40,20,.35)';x.fillRect(60,0,24,256);x.fillRect(172,0,24,256)},[1,.3]);
 const grassT=canvasTex(512,512,x=>{x.fillStyle='#d8dcc8';x.fillRect(0,0,512,512);for(let i=0;i<30000;i++){const g=150+Math.random()*105|0;x.fillStyle=`rgba(${g-30},${g},${g-50},.6)`;x.fillRect(Math.random()*512,Math.random()*512,3,6)}},[60,60]);
 const WTr=(n,rep,lin)=>{const t=RAssets.texture('world/tex/'+n+'.webp',{repeat:rep,linear:!!lin});t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t};
 const roadMat=new T.MeshStandardMaterial({map:WTr('asphalt',[ROADW/1.3,1/1.3]),normalMap:WTr('asphalt_n',[ROADW/1.3,1/1.3],1),normalScale:new T.Vector2(.5,.5),roughness:.9,metalness:0,color:0xb9b9bd}),dirtMat=new T.MeshStandardMaterial({map:WTr('soil',[SCW/2,1/2]),normalMap:WTr('soil_n',[SCW/2,1/2],1),normalScale:new T.Vector2(.9,.9),roughness:1});
 scene.add(ribbon(MS,ROADW,roadMat,true));scene.add(ribbon(SS,SCW,dirtMat,false));
 // Durchgehende Fahrbahnrandmarkierungen, ohne Z-Fighting mit Asphalt.
 const roadPaint=new T.MeshStandardMaterial({color:0xe9e5d7,roughness:.92,side:T.DoubleSide});
 const roadLines=[-1,1].map(side=>{const line=ribbon(MS.map(q=>({...q,p:q.p.clone().addScaledVector(q.n,side*(ROADW/2-.38))})),.10,roadPaint,true);line.position.y=.024;scene.add(line);return line});
 // Hochwertige Textursets (Manifest textures.road / dirt / ground / rock: map, normalMap, roughnessMap, aoMap)
 RAssets.loadManifest().then(m=>{const tx=m.textures||{};if(!alive)return;if(tx.road){roadMat.color.set(0xffffff);RAssets.applyTextures(roadMat,tx.road,[1,.07])}if(tx.dirt)RAssets.applyTextures(dirtMat,tx.dirt,[1,.25]);if(tx.ground&&ground){RAssets.applyTextures(ground.material,tx.ground,[110,110])}if(tx.rock&&rockTM)RAssets.applyTextures(rockTM,tx.rock,[1,1])});
 // Randsteine rot/weiß
 const curb=(S,off,closed)=>{const pos=[],col=[],idx=[];S.forEach((s,i)=>{const c=(Math.floor(i/5)%2)?[.93,.9,.85]:[.82,.14,.1];[off-.55,off+.55].forEach(o=>{const p=s.p.clone().addScaledVector(s.n,o);pos.push(p.x,.09,p.z);col.push(...c)})});
  const n=S.length,m=closed?n:n-1;for(let i=0;i<m;i++){const a=i*2,b=((i+1)%n)*2;idx.push(a,b,a+1,a+1,b,b+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();const mesh=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.6,side:T.DoubleSide}));mesh.receiveShadow=true;return mesh};
 scene.add(curb(MS,ROADW/2+.5,true),curb(MS,-ROADW/2-.5,true));
 // Boden
 // Gelände: flach an der Strecke, Hügel dahinter, Canyonwände außen; Farben per Vertex
 const flatPts=[...MS.filter((_,i)=>i%7===0).map(s=>s.p),...SS.filter((_,i)=>i%8===0).map(s=>s.p)];
 const WF=MS[434].p.clone().addScaledVector(MS[434].n,27);if(WORLD.waterfall)flatPts.push(WF); // Wasserfall-Becken bleibt flach
 const distTrack=(x,z)=>{let bd=1e9;for(const q of flatPts){const d=(q.x-x)**2+(q.z-z)**2;if(d<bd)bd=d}return Math.sqrt(bd)};
 const LAG=SS[Math.floor(SS.length*.5)].p;const terrH=WORLD.island?((x,z)=>{const d=distTrack(x,z);const sm=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)};const f=rNoise.fbm(x/70+3,z/70+9);const rr=Math.hypot(x-2,z+58);const dl=Math.hypot(x-LAG.x,z-LAG.z);return sm(14,50,d)*(f*9+1)-sm(150,215,rr)*(9+f*4)-(1-sm(9,26,dl))*3.4})
  :((x,z)=>{const d=distTrack(x,z);const sm=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)};const f=rNoise.fbm(x/85+3,z/85+9);let h=sm(15,60,d)*(f*26+2)+sm(140,250,d)*(45+f*40);
   if(WORLD.canyon){const w=canyonW(x,z);if(w>0){const f2=rNoise.fbm(x/22+1,z/22+4);h+=w*sm(14,34,d)*(30+f2*14)}}return h});
 // Schlucht-Abschnitt (gestaltet, nicht zufällig): Streckenindex CAN_I0..CAN_I1 rund um den Wasserfall – hohe Felswände beidseitig
 const CAN_I0=370,CAN_I1=500;const canyonW=(x,z)=>{let bd=1e9,bi=0;for(let i=0;i<MS.length;i+=2){const q=MS[i].p;const d=(q.x-x)**2+(q.z-z)**2;if(d<bd){bd=d;bi=i}}const sm=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)};return sm(CAN_I0,CAN_I0+30,bi)*(1-sm(CAN_I1-30,CAN_I1,bi))};
 const gGeo=new T.PlaneGeometry(1400,1400,220,220);{const P=gGeo.attributes.position;const C=[];const G=WORLD.ground;const cG1=rgb(G.g1),cG2=rgb(G.g2),cY=rgb(G.y),cR=rgb(G.r),cR2=rgb(G.r2),cS=rgb(0xf0e2b0);
  for(let i=0;i<P.count;i++){const x=P.getX(i),z=-P.getY(i);const h=terrH(x,z);P.setZ(i,h);const n=rNoise.fbm(x/40,z/40),n2=rNoise.n2(x/9,z/9);let c=mixc(cG1,cG2,n);if(n2>.62)c=mixc(c,cY,(n2-.62)*2);const hh=h>8?Math.min(1,(h-8)/12):0;c=mixc(c,n>.5?cR2:cR,hh);if(WORLD.island){const rr=Math.hypot(x-2,z+58),dl=Math.hypot(x-LAG.x,z-LAG.z);const sand=Math.max(Math.min(1,Math.max(0,(rr-152)/26)),Math.min(1,Math.max(0,(30-dl)/10)));c=mixc(c,cS,sand)}C.push(c[0],c[1],c[2])}
  gGeo.setAttribute('color',new T.Float32BufferAttribute(C,3));gGeo.computeVertexNormals();
  // Splat-Gewichte je Vertex: x = trockenes Gras, y = Erde, z = Schotter (Rest = Gras)
  const SPL=[],SPLR=[];const N=gGeo.attributes.normal;for(let i=0;i<P.count;i++){const x=P.getX(i),z=-P.getY(i);const h=P.getZ(i);const d=distTrack(x,z);const n=rNoise.fbm(x/40,z/40),n2=rNoise.n2(x/9,z/9),n3=rNoise.fbm(x/17+5,z/17+2);const slope=1-Math.abs(N.getZ(i));
   let dry=Math.max(0,Math.min(1,(n-.42)*2.6))*.85+Math.max(0,(n2-.62)*2.5);let soil=Math.max(0,Math.min(1,(d<9?1-(d-2)/7:0)))*.9+Math.max(0,Math.min(1,slope*4-.6))*.9+Math.max(0,(h-8)/14)*.7;let grav=Math.max(0,Math.min(1,(d<4.5?1-(d-1.5)/3:0)))+Math.max(0,n3-.6)*1.5;
   if(WORLD.island){const rr=Math.hypot(x-2,z+58),dl=Math.hypot(x-LAG.x,z-LAG.z);const sand=Math.max(Math.min(1,Math.max(0,(rr-152)/26)),Math.min(1,Math.max(0,(30-dl)/10)));grav=Math.max(grav,sand);dry=Math.max(dry,sand*.4)}
   let rock=Math.max(0,Math.min(1,slope*3.2-.9))+(WORLD.canyon?canyonW(x,z)*Math.max(0,Math.min(1,(h-6)/10)):0);SPLR.push(Math.min(1,rock));
   SPL.push(Math.min(1,dry),Math.min(1,soil),Math.min(1,grav))}
  gGeo.setAttribute('splat',new T.Float32BufferAttribute(SPL,3));gGeo.setAttribute('splatR',new T.Float32BufferAttribute(SPLR,1))}
 const WT=(n,lin)=>{const t=RAssets.texture('world/tex/'+n+'.webp',{repeat:[1,1],linear:!!lin});t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=Q0.dens>=1?8:4;return t};
 const groundMat=new T.MeshStandardMaterial({map:WT('grass'),normalMap:WT('grass_n',1),normalScale:new T.Vector2(.9,.9),roughness:1,metalness:0,vertexColors:false,color:WORLD.island?0xf0f4e8:0xf4f6f0});
 groundMat.onBeforeCompile=sh=>{sh.uniforms.tDry={value:WT('dry_grass')};sh.uniforms.tSoil={value:WT('soil')};sh.uniforms.tGrav={value:WT('gravel')};sh.uniforms.nDry={value:WT('dry_grass_n',1)};sh.uniforms.nSoil={value:WT('soil_n',1)};sh.uniforms.nGrav={value:WT('gravel_n',1)};sh.uniforms.tRock={value:WT('rock')};sh.uniforms.nRock={value:WT('rock_n',1)};
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 splat;attribute float splatR;varying vec3 vSplat;varying float vSplatR;varying vec3 vWp;varying vec3 vWn;').replace('#include <begin_vertex>','#include <begin_vertex>\nvSplat=splat;vSplatR=splatR;vWp=(modelMatrix*vec4(position,1.)).xyz;vWn=normalize(mat3(modelMatrix)*normal);');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D tDry,tSoil,tGrav,nDry,nSoil,nGrav,tRock,nRock;varying vec3 vSplat;varying float vSplatR;varying vec3 vWp;varying vec3 vWn;\nvec4 triRock(sampler2D t,vec3 p,vec3 n){vec3 w=abs(n);w=w/(w.x+w.y+w.z+1e-4);return texture2D(t,p.zy/6.5)*w.x+texture2D(t,p.xz/6.5)*w.y+texture2D(t,p.xy/6.5)*w.z;}')
   .replace('#include <map_fragment>',`vec2 uvG=vWp.xz/2.6,uvD=vWp.xz/2.4+.37,uvS=vWp.xz/2.0+.11,uvV=vWp.xz/1.5+.71;
    float wg=max(0.,1.-vSplat.x-vSplat.y-vSplat.z);
    vec4 cG=texture2D(map,uvG),cD=texture2D(tDry,uvD),cS=texture2D(tSoil,uvS),cV=texture2D(tGrav,uvV),cR=triRock(tRock,vWp,vWn);
    // Höhen-Blend über Helligkeit: kräftigere Übergänge statt weicher Mischung
    float hG=wg*(.5+cG.g),hD=vSplat.x*(.5+cD.r),hS=vSplat.y*(.5+cS.r),hV=vSplat.z*(.5+cV.r);float mx=max(max(hG,hD),max(hS,hV));
    float bG=max(0.,hG-mx+.25),bD=max(0.,hD-mx+.25),bS=max(0.,hS-mx+.25),bV=max(0.,hV-mx+.25);float bs=bG+bD+bS+bV+1e-4;
    vec4 sampledDiffuseColor=mix((cG*bG+cD*bD+cS*bS+cV*bV)/bs,cR,smoothstep(.15,.6,vSplatR));
    // leichte Großflächen-Variation gegen Kachelmuster
    float macro=.94+.12*sin(vWp.x*.13+sin(vWp.z*.09))*cos(vWp.z*.11);sampledDiffuseColor.rgb*=macro;
    float strata=.91+.09*sin(vWp.y*3.1+sin(vWp.x*.12)*1.4+sin(vWp.z*.09));sampledDiffuseColor.rgb*=mix(1.,strata,smoothstep(.15,.6,vSplatR));
    diffuseColor*=sampledDiffuseColor;`)
   .replace('#include <normal_fragment_maps>',`vec2 uvG2=vWp.xz/2.6,uvD2=vWp.xz/2.4+.37,uvS2=vWp.xz/2.0+.11,uvV2=vWp.xz/1.5+.71;float wg2=max(0.,1.-vSplat.x-vSplat.y-vSplat.z);
    vec3 mapN=(texture2D(normalMap,uvG2).xyz*wg2+texture2D(nDry,uvD2).xyz*vSplat.x+texture2D(nSoil,uvS2).xyz*vSplat.y+texture2D(nGrav,uvV2).xyz*vSplat.z)/max(.001,wg2+vSplat.x+vSplat.y+vSplat.z)*2.0-1.0;mapN=mix(mapN,triRock(nRock,vWp,vWn).xyz*2.0-1.0,smoothstep(.15,.6,vSplatR));mapN.xy*=normalScale;
    // Tangentenrahmen für die Weltkoordinaten-UVs: x-Achse = Welt-X, y-Achse = Welt-Z (Fläche liegt in XZ)
    vec3 tW=normalize(vec3(1.,0.,0.)-normal*normal.x),bW=normalize(cross(normal,tW));normal=normalize(tW*mapN.x+bW*mapN.y+normal*mapN.z);`)};
 const ground=new T.Mesh(gGeo,groundMat);ground.rotation.x=-Math.PI/2;ground.position.y=-.03;ground.receiveShadow=true;scene.add(ground);
 // Fluss unter der Abkürzung
 const waterT=rtex('water.jpg',[2,5]);anims.push(now=>{waterT.offset.y=(now/6000)%1;waterT.offset.x=Math.sin(now/3000)*.05;return true});
 // PBR-Wasser (Normal-Map + Wellen-Shader, Umgebungsreflexion) für Meer, Fluss, Lagune, Becken
 const waterN=fSeaNormal(T);const mkWater=(color,opacity,tile,flow)=>{const m=new T.MeshPhysicalMaterial({color,roughness:.1,metalness:0,normalMap:waterN,normalScale:new T.Vector2(.45,.45),clearcoat:.4,clearcoatRoughness:.1,transparent:true,opacity,envMapIntensity:1.2});
  m.onBeforeCompile=sh=>{sh.uniforms.uT={value:0};sh.uniforms.uFlow={value:new T.Vector2(flow[0],flow[1])};m.userData.sh=sh;sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform float uT;').replace('#include <begin_vertex>','vec3 transformed=vec3(position);transformed.z+=.06*sin(transformed.x*.25+uT*1.1)+.04*sin(transformed.y*.37-uT*.9+transformed.x*.1);');
   sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform float uT;uniform vec2 uFlow;').replace('#include <normal_fragment_maps>','vec3 mapN=texture2D(normalMap,vNormalMapUv*'+tile.toFixed(1)+'+uFlow*uT+vec2(uT*.02,uT*.012)).xyz*2.0-1.0;vec3 mapN2=texture2D(normalMap,vNormalMapUv*'+(tile*1.7).toFixed(1)+'+uFlow*uT*1.3+vec2(-uT*.03,uT*.02)).xyz*2.0-1.0;mapN=normalize(mapN+mapN2*.7);mapN.xy*=normalScale;normal=normalize(tbn*mapN);')};
  anims.push(now=>{if(m.userData.sh)m.userData.sh.uniforms.uT.value=now/1000;return true});return m};
 if(WORLD.waterfall){const river=new T.Mesh(new T.PlaneGeometry(26,70,8,24),mkWater(0x2a6f86,.9,12,[0,-.08]));river.receiveShadow=true;{const rp0=scurve.getPointAt(.5),rt0=scurve.getTangentAt(.5);river.rotation.x=-Math.PI/2;river.rotation.z=-Math.atan2(rt0.x,rt0.z);river.position.set(rp0.x,-.01,rp0.z)}scene.add(river);}
 // Streckenbegrenzung: Leitplanke (W-Profil als vertikales Band, Metall) + instanzierte Pfosten; an Außenkurven Reifenstapel
 const railT=canvasTex(64,128,x=>{x.fillStyle='#c9ccd1';x.fillRect(0,0,64,128);const g=x.createLinearGradient(0,0,0,128);g.addColorStop(0,'rgba(255,255,255,.35)');g.addColorStop(.2,'rgba(0,0,0,.25)');g.addColorStop(.42,'rgba(255,255,255,.3)');g.addColorStop(.6,'rgba(0,0,0,.28)');g.addColorStop(.8,'rgba(255,255,255,.3)');g.addColorStop(1,'rgba(0,0,0,.3)');x.fillStyle=g;x.fillRect(0,0,64,128);for(let i=0;i<400;i++){x.fillStyle=`rgba(${60+Math.random()*60|0},${60+Math.random()*60|0},${70+Math.random()*60|0},.18)`;x.fillRect(Math.random()*64,Math.random()*128,2,1)}},[1,1]);
 const woodM=new T.MeshStandardMaterial({color:0x7a4f2a,roughness:.8});
 const railM=new T.MeshStandardMaterial({map:railT,color:0xdfe2e6,metalness:.55,roughness:.5,side:T.DoubleSide});
 const postG=new T.BoxGeometry(.1,.78,.14);const postM=new T.MeshStandardMaterial({color:0x6b7076,metalness:.7,roughness:.5});
 const tyreG=new T.TorusGeometry(.36,.16,8,16);const tyreMs=[0xe4322b,0xf2f2f2,0x1d1f22].map(c=>new T.MeshStandardMaterial({color:c,roughness:.85}));
 const fence=(S,off,ranges)=>{ranges.forEach(([a,b])=>{const pos=[],uv=[],idx=[];const posts=[];let n=0;const closed=b-a>=S.length;
   for(let i=a;i<=b;i+=3){const q=S[((i%S.length)+S.length)%S.length];const p=q.p.clone().addScaledVector(q.n,off);pos.push(p.x,.42,p.z,p.x,.74,p.z);uv.push(n*.75,0,n*.75,1);if(n%2===0)posts.push(p);n++}
   const m=closed?n:n-1;for(let i=0;i<m;i++){const A=i*2,B=((i+1)%n)*2;idx.push(A,B,A+1,A+1,B,B+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();const rail=new T.Mesh(g,railM);rail.castShadow=true;scene.add(rail);
   const inst=new T.InstancedMesh(postG,postM,posts.length);const M=new T.Matrix4();posts.forEach((p,i)=>{const q=S[((a+i*6)%S.length+S.length)%S.length];M.compose(new T.Vector3(p.x,.39,p.z),new T.Quaternion().setFromEuler(new T.Euler(0,Math.atan2(q.n.x,q.n.z),0)),new T.Vector3(1,1,1));inst.setMatrixAt(i,M)});inst.castShadow=true;scene.add(inst)})};
 fence(MS,ROADW/2+2.2,[[0,700]]);fence(MS,-ROADW/2-2.2,[[SC_I0+14,SC_I1-14],[SC_I1+14,700+SC_I0-14]]);
 // Reifenstapel an Außenkurven (deterministisch nach Krümmung), 3 Reifen hoch, rot/weiß/schwarz
 {const stacks=[];for(let i=0;i<MS.length;i+=6){const t1=MS[(i+10)%MS.length].tg,t0=MS[(i-10+MS.length)%MS.length].tg;const cross=t0.x*t1.z-t0.z*t1.x;if(Math.abs(cross)<.3)continue;const outer=cross>0?1:-1;if(outer<0&&(i>SC_I0-16&&i<SC_I0+16||i>SC_I1-16&&i<SC_I1+16))continue;const s=MS[i];for(let k=-1;k<=1;k++){const q=MS[(i+k*2+MS.length)%MS.length];stacks.push(q.p.clone().addScaledVector(q.n,outer*(ROADW/2+1.3)))}}
  if(stacks.length){const insts=tyreMs.map(m=>new T.InstancedMesh(tyreG,m,stacks.length));const M=new T.Matrix4();stacks.forEach((p,i)=>{for(let h=0;h<3;h++){M.compose(new T.Vector3(p.x,.16+h*.32,p.z),new T.Quaternion().setFromEuler(new T.Euler(Math.PI/2,0,0)),new T.Vector3(1,1,1));insts[(i+h)%3].setMatrixAt(i,M)}});insts.forEach(m=>{m.castShadow=true;m.count=stacks.length;scene.add(m)})}}
 // Deko: Bäume, Felsen, Berge – als verschmolzene, flach schattierte Geometrien mit Farbverläufen
 const vcM=new T.MeshStandardMaterial({vertexColors:true,roughness:.9,map:rtex('leaves.jpg',[1,1])});const rockTM=new T.MeshStandardMaterial({vertexColors:true,roughness:.95,map:(()=>{const t=RAssets.texture('world/tex/rock.webp',{repeat:[1,1]});t.wrapS=t.wrapT=T.RepeatWrapping;return t})(),normalMap:(()=>{const t=RAssets.texture('world/tex/rock_n.webp',{repeat:[1,1],linear:true});t.wrapS=t.wrapT=T.RepeatWrapping;return t})(),normalScale:new T.Vector2(1.1,1.1),color:0xd9d4cc});
 const PAL=WORLD.pal;
 const icoG=new T.IcosahedronGeometry(1,1),coneG=new T.ConeGeometry(1,1,9),trunkG=new T.CylinderGeometry(.6,1,1,7),ballG=new T.SphereGeometry(1,10,8),rockG=new T.IcosahedronGeometry(1,1),rockM=new T.MeshStandardMaterial({color:0x8a7f72,roughness:.95,flatShading:true});
 const M4=(x,y,z,sx,sy,sz,ry=0)=>new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(0,ry,0)),new T.Vector3(sx,sy,sz));
 const trunkC=[rgb(0x4a2e16),rgb(0x7a5230)];
 const icoG0=new T.IcosahedronGeometry(1,0);
 function makeTree(h,pal,low){const list=[];const dark=rgb(pal[0]),light=rgb(pal[1]);const IG=low?icoG0:icoG;
  list.push({g:trunkG,m:M4(0,h*.28,0,.26,h*.56,.26),c:v=>mixc(trunkC[0],trunkC[1],Math.min(1,v.y/h))});
  const pine=Math.random()<.35;
  if(pine){const n=3;for(let q=0;q<n;q++){const r=1.9-q*.45,y=h*.45+q*h*.28,hh=h*.55-q*h*.1;list.push({g:coneG,m:M4(0,y,0,r,hh,r,Math.random()),c:v=>mixc(dark,light,Math.min(1,(v.y-h*.3)/(h*1.1)))})}}
  else{const n=low?3:5+Math.floor(Math.random()*4);const top=h*.5+1.6;for(let q=0;q<n;q++){const r=(low?1.5:1.1)+Math.random()*1.1;const a=Math.random()*Math.PI*2,rr=q?.6+Math.random()*1.1:0;const y=top+(q?Math.random()*1.4-.5:.9);list.push({g:IG,m:M4(Math.cos(a)*rr,y,Math.sin(a)*rr,r*1.15,r*.95,r*1.15,Math.random()*3),c:v=>mixc(dark,light,Math.min(1,Math.max(0,(v.y-h*.45)/(h*.6+2.5))))})}}
  const geo=mergeGeos(T,list);{const P=geo.attributes.position,U=[];for(let i=0;i<P.count;i++)U.push((P.getX(i)+P.getZ(i))*.25,P.getY(i)*.25);geo.setAttribute('uv',new T.Float32BufferAttribute(U,2))}const m=new T.Mesh(geo,vcM);m.castShadow=true;m.receiveShadow=true;return m}
 function makeRock(sx,sy,sz){const seed=Math.random()*100;const base=rgb(0xc8c2b8),base2=rgb(0xf0ece4),moss=rgb(0x7aa850);
  const g=(icoG.index?icoG.toNonIndexed():icoG).clone();const P=g.attributes.position;const v=new T.Vector3();for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i);const d=1+(rNoise.fbm(v.x*1.7+seed,v.y*1.7+v.z*1.3)-.5)*.5;P.setXYZ(i,v.x*d*sx,v.y*d*sy,v.z*d*sz)}g.computeVertexNormals();
  const N=g.attributes.normal;const C=[];for(let i=0;i<P.count;i++){const ny=N.getY(i),y=P.getY(i)/sy;let c=mixc(base,base2,(y+1)/2*.8+rNoise.n2(i*.3+seed,seed)*.2);if(ny>.55)c=mixc(c,moss,(ny-.55)*1.6);C.push(c[0],c[1],c[2])}g.setAttribute('color',new T.Float32BufferAttribute(C,3));
  {const U=[];for(let i=0;i<P.count;i++)U.push(P.getX(i)*.12+P.getY(i)*.05,P.getZ(i)*.12+P.getY(i)*.1);g.setAttribute('uv',new T.Float32BufferAttribute(U,2))}const m=new T.Mesh(g,rockTM);m.castShadow=true;m.receiveShadow=true;return m}
 const nearSC=(x,z)=>SS.some(s=>(s.p.x-x)**2+(s.p.z-z)**2<64);
 const nearMain=(x,z,d)=>MS.some((s,i)=>i%3===0&&(s.p.x-x)**2+(s.p.z-z)**2<d*d);
 const grandstand=rBuildGrandstand(T,MS[10],ROADW,terrH,Q0.dens);scene.add(grandstand.group);
 const stadiumMasts=WORLD.stadium?rStadiumMasts(T,scene,MS,SS,terrH,grandstand):null;
 const scenery=rSceneryDetails(T,scene,MS,SS,WORLD,terrH,ROADW,grandstand,Q0.dens,LAG,WF);anims.push(now=>{scenery.update(now);return true});
 // Baum-Varianten als Instanzen mit zwei LOD-Stufen (nah: volle Krone, fern: reduzierte Krone); ein Draw-Call je Variante und Stufe
 const treeInst=[];const TREE_NEAR=lowfx?40:Q0.dens<1?60:85;for(let v=0;v<8;v++){const pal=PAL[v%PAL.length],h=3.2+(v%4)*.9;const lod0=makeTree(h,pal),lod1=makeTree(h,pal,true);treeInst.push(RInstancer(T,scene,[[{geo:lod0.geometry,mat:vcM}],[{geo:lod1.geometry,mat:vcM}]],[TREE_NEAR,230],600,2.6))}
 // Echte Bäume aus dem Naturstudio (assets/world/*.glb, Rinde/Laub-Texturen) als LOD0, sobald geladen; Low-Poly bleibt für die Ferne
 const WORLD_TREES=WORLD.trees;
 const prepWorld=(asset,targetH,byWidth)=>{const parts=[];const root=asset.scene;const box=new T.Box3().setFromObject(root);const size=box.getSize(new T.Vector3());const sc=targetH/(byWidth?Math.max(size.x,size.z):size.y);
  root.traverse(o=>{if(!o.isMesh)return;const g=o.geometry.clone();o.updateWorldMatrix(true,false);g.applyMatrix4(o.matrixWorld);g.scale(sc,sc,sc);if(byWidth)g.translate(0,-box.min.y*sc,0);const m=o.material.clone();if(m.alphaTest>0){m.side=T.DoubleSide;m.alphaTest=Math.max(.35,m.alphaTest);m.emissive=m.color.clone();m.emissiveMap=m.map;m.emissiveIntensity=.1;m.color.multiplyScalar(.92)}m.roughness=Math.min(1,(m.roughness||.8)+.05);if(m.map){m.map.anisotropy=Q0.dens>=1?8:4;m.map.colorSpace=T.SRGBColorSpace}parts.push({geo:g,mat:m})});return parts};
 const LOD1={eiche:'lod_eiche',fichte:'lod_fichte',ahorn:'lod_ahorn',kirsche:'lod_kirsche',palme:'palme'};const LOD0={ahorn:'baum_herbst',kirsche:'baum_birke'}; // Ahorn/Kirsche nah: Paket-Modelle (ruhigere Kronen als die V1-Blütenbäume)
 if(!lowfx)WORLD_TREES.forEach((n,si)=>{const h=3.2+si*.9;RAssets.gltf('world/'+(LOD0[n]||n)+'.glb').then(a=>{if(!alive||!a)return;const parts=prepWorld(a,h,false);[si,si+4].forEach(v=>treeInst[v].setLod(0,parts));RAssets.log('Welt-Baum geladen:',n);precompile()}).catch(e=>console.warn('Welt-Baum fehlt:',n,e));
  RAssets.gltf('world/'+LOD1[n]+'.glb').then(a=>{if(!alive||!a)return;const parts=prepWorld(a,h,false);[si,si+4].forEach(v=>treeInst[v].setLod(1,parts))}).catch(()=>{})});
 const placeTree=(x,y,z,scale,rot)=>{if(grandstand.contains(x,z))return;const inst=treeInst[Math.floor(Math.random()*treeInst.length)];const m=new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(0,rot,0)),new T.Vector3(scale,scale*(.9+Math.random()*.25),scale));inst.add(m)};
 for(let i=0;i<MS.length;i+=3){const s=MS[i];for(const side of[1,-1]){if(Math.random()>(WORLD.stadium?.22:.6)*Q0.dens)continue;const off=side*(ROADW/2+4.5+Math.random()*22);const p=s.p.clone().addScaledVector(s.n,off);if(nearSC(p.x,p.z)||nearMain(p.x,p.z,ROADW/2+3)||(Math.abs(p.x-WF.x)<14&&Math.abs(p.z-WF.z)<14)||(WORLD.island&&Math.hypot(p.x-LAG.x,p.z-LAG.z)<30))continue;
   placeTree(p.x,terrH(p.x,p.z)-.1,p.z,.9+Math.random()*.5,Math.random()*6)}}
 const sideRocks=[],rockPlace=[];for(let i=0;i<MS.length;i+=8){const s=MS[i];const side=Math.random()<.5?1:-1;const p=s.p.clone().addScaledVector(s.n,side*(ROADW/2+8+Math.random()*24));if(nearSC(p.x,p.z)||nearMain(p.x,p.z,ROADW/2+4)||(WORLD.island&&Math.hypot(p.x-LAG.x,p.z-LAG.z)<30))continue;if(grandstand.contains(p.x,p.z))continue;const w=1.5+Math.random()*3;const r=makeRock(w,1+Math.random()*2.2,w);r.position.set(p.x,terrH(p.x,p.z)-.3,p.z);r.rotation.y=Math.random()*6;scene.add(r);sideRocks.push(r);rockPlace.push({x:p.x,y:terrH(p.x,p.z)-.15,z:p.z,w,rot:r.rotation.y})}
 const WORLD_ROCKS=WORLD.rocks;const rockInst=[];
 if(!lowfx)Promise.all(WORLD_ROCKS.map(n=>RAssets.gltf('world/'+n+'.glb').catch(()=>null))).then(list=>{if(!alive)return;const ok=list.filter(Boolean);if(!ok.length)return;ok.forEach(a=>{const inst=RInstancer(T,scene,[prepWorld(a,1,true)],[420],200,0);rockInst.push(inst)});
  rockPlace.forEach((rp,i)=>{const inst=rockInst[i%rockInst.length];inst.add(new T.Matrix4().compose(new T.Vector3(rp.x,rp.y,rp.z),new T.Quaternion().setFromEuler(new T.Euler(0,rp.rot,0)),new T.Vector3(rp.w,rp.w*(.8+Math.random()*.4),rp.w)))});sideRocks.forEach(r=>scene.remove(r));RAssets.log('Welt-Felsen geladen:',ok.length);precompile()});
 // Canyonwände außen: große Felsen auf den Hügeln, dahinter blaue Bergkulisse
 if(WORLD.canyon)for(let a=0;a<Math.PI*2;a+=.12){const rr=175+Math.random()*35;const x=Math.cos(a)*rr+4,z=Math.sin(a)*rr-50;const r=makeRock(16+Math.random()*18,14+Math.random()*26,16+Math.random()*18);r.position.set(x,terrH(x,z)-4,z);r.rotation.y=Math.random()*6;scene.add(r);
  for(let q=0;q<3;q++){const rr2=rr-20-Math.random()*25;const tx=Math.cos(a+Math.random()*.12-.06)*rr2+4,tz=Math.sin(a+Math.random()*.12-.06)*rr2-50;placeTree(tx,terrH(tx,tz)-.2,tz,2.4+Math.random()*1.2,Math.random()*6)}}
 const mountInst=[];if(WORLD.canyon&&!lowfx)Promise.all(['bergkamm','klippe'].map(n=>RAssets.gltf('world/'+n+'.glb').catch(()=>null))).then(list=>{if(!alive)return;const ok=list.filter(Boolean);if(!ok.length)return;
  ok.forEach(a=>{const parts=[];a.scene.traverse(o=>{if(!o.isMesh)return;const g=o.geometry.clone();o.updateWorldMatrix(true,false);g.applyMatrix4(o.matrixWorld);const m=o.material.clone();m.roughness=1;parts.push({geo:g,mat:m})});mountInst.push(RInstancer(T,scene,[parts],[900],160,0))});
  for(let a=0;a<Math.PI*2;a+=.11){const rr=265+Math.random()*60;const x=Math.cos(a)*rr+4,z=Math.sin(a)*rr-50;const inst=mountInst[Math.random()<.7?0:mountInst.length-1];const sc=3.5+Math.random()*3;inst.add(new T.Matrix4().compose(new T.Vector3(x,6,z),new T.Quaternion().setFromEuler(new T.Euler(0,Math.random()*6,0)),new T.Vector3(sc,sc*(1.1+Math.random()*.6),sc)))}  // Schlucht-Wände: klippe (mountInst[last]) beidseitig alle 16 m, Bergkamm (mountInst[0]) als zweite Reihe dahinter
  const pr=i=>((i*9301+49297)%233280)/233280;const cliff=mountInst[mountInst.length-1],ridge=mountInst[0];
  for(let i=CAN_I0+8;i<CAN_I1-8;i+=16){const s=MS[i];for(const side of[1,-1]){const o=ROADW/2+15+pr(i*3+side)*3;const p=s.p.clone().addScaledVector(s.n,side*o);if(Math.hypot(p.x-WF.x,p.z-WF.z)<22)continue;const yaw=Math.atan2(s.n.x,s.n.z)+(side>0?Math.PI:0)+(pr(i+7)-.5)*.3;const sc=3.1+pr(i*5+side)*.6;
    cliff.add(new T.Matrix4().compose(new T.Vector3(p.x,terrH(p.x,p.z)-7,p.z),new T.Quaternion().setFromEuler(new T.Euler(0,yaw,0)),new T.Vector3(sc,sc*(1.15+pr(i*2)*.35),sc)));
    const p2=s.p.clone().addScaledVector(s.n,side*(o+26));ridge.add(new T.Matrix4().compose(new T.Vector3(p2.x,terrH(p2.x,p2.z)-6,p2.z),new T.Quaternion().setFromEuler(new T.Euler(0,yaw+(pr(i*11)-.5)*.6,0)),new T.Vector3(3.4,3.2+pr(i*13),3.4)))}}
  if(WORLD.waterfall){const s=MS[434];const d=s.n;const yaw=Math.atan2(d.x,d.z)+Math.PI;[[0,8,2.6,3.7],[-11,9,1.9,3.0],[11,9,1.9,2.8]].forEach(([t,o,sx,sy])=>{const p=WF.clone().addScaledVector(d,o).addScaledVector(s.tg,t);cliff.add(new T.Matrix4().compose(new T.Vector3(p.x,-1,p.z),new T.Quaternion().setFromEuler(new T.Euler(0,yaw,0)),new T.Vector3(sx,sy,sx)))})}
  RAssets.log('Bergkulisse geladen');precompile()});
 if(WORLD.sea){const lag=new T.Mesh(new T.CircleGeometry(24,40),mkWater(0x2b9db5,.85,10,[0,0]));lag.rotation.x=-Math.PI/2;lag.position.set(LAG.x,-.4,LAG.z);scene.add(lag)}
 if(WORLD.sea){const seaM=mkWater(WORLD.sea.color,.92,40,[0,0]);
  const seaMesh=new T.Mesh(new T.PlaneGeometry(1400,1400,120,120),seaM);seaMesh.rotation.x=-Math.PI/2;seaMesh.position.y=WORLD.sea.level;seaMesh.receiveShadow=true;scene.add(seaMesh);
  // Holzsteg am Strand + ferne Inseln
  const dockM=new T.MeshStandardMaterial({color:0x8a6a44,roughness:.85});for(let i=0;i<3;i++){const a=1.1+i*2.0;const x=Math.cos(a)*188+2,z=Math.sin(a)*188-58;const g=new T.Group();const deck=new T.Mesh(new T.BoxGeometry(3,.3,28),dockM);deck.position.y=.9;g.add(deck);for(let j=0;j<6;j++)for(const sx of[-1.2,1.2]){const p=new T.Mesh(new T.CylinderGeometry(.14,.16,2.6,7),dockM);p.position.set(sx,-.2,-12+j*4.8);g.add(p)}g.position.set(x,0,z);g.rotation.y=-a;g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});scene.add(g)}
  for(let i=0;i<7;i++){const a=i/7*Math.PI*2+.4;const rr=330+Math.random()*120;const isl=makeRock(30+Math.random()*40,8+Math.random()*10,30+Math.random()*40);isl.position.set(Math.cos(a)*rr+2,-3,Math.sin(a)*rr-58);scene.add(isl)}}
 // Wasserfall (außen bei u≈0,62): Felswand, fallendes Wasser mit laufender Textur, Becken, Gischt
 if(WORLD.waterfall){const s=MS[434];const dir=s.n.clone();const base=WF.clone();const rockA=makeRock(6,9,5),rockB=makeRock(8,22,6),rockC=makeRock(9,17,7);rockA.position.copy(base).addScaledVector(dir,7).add(new T.Vector3(0,1,0));rockB.position.copy(base).addScaledVector(dir,9).addScaledVector(s.tg,8).add(new T.Vector3(0,0,0));rockC.position.copy(base).addScaledVector(dir,9).addScaledVector(s.tg,-8);scene.add(rockA,rockB,rockC);
 // Wasserfall (RenderStudio): leicht gekrümmte, segmentierte Fläche mit fließendem PBR-Material + Alpha, Schaumring auf dem Becken, Nebel/Spritzwasser-Sprites am Aufprall
  const wfH=32,wfW=9;const wfG=new T.PlaneGeometry(wfW,wfH,12,24);{const P=wfG.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i);const t=(y+wfH/2)/wfH;P.setZ(i,-Math.pow(1-t,2)*2.2+Math.sin(x*1.3)*.12)}wfG.computeVertexNormals()}
  const wfMat=studio.waterfall({repeatY:4,opacity:.88});const water=new T.Mesh(wfG,wfMat);water.position.copy(base).addScaledVector(dir,3.2).add(new T.Vector3(0,wfH/2+.2,0));water.lookAt(base.clone().add(new T.Vector3(0,wfH/2+.2,0)));scene.add(water);
  const water2=new T.Mesh(new T.PlaneGeometry(wfW*.7,wfH,8,20),studio.waterfall({repeatY:3,opacity:.5}));water2.position.copy(base).addScaledVector(dir,2.6).add(new T.Vector3(0,wfH/2-1,0));water2.lookAt(base.clone().add(new T.Vector3(0,wfH/2-1,0)));scene.add(water2);
  const pool=new T.Mesh(new T.CircleGeometry(7,28),mkWater(0x3a8aa0,.88,6,[0,0]));pool.rotation.x=-Math.PI/2;pool.position.copy(base).add(new T.Vector3(0,.08,0));scene.add(pool);
  const foam=new T.Mesh(new T.RingGeometry(1.2,5.2,32),studio.foam({repeat:[3,2],opacity:.7}));foam.rotation.x=-Math.PI/2;foam.position.copy(base).addScaledVector(dir,2.2).add(new T.Vector3(0,.14,0));scene.add(foam);
  const mists=[];let mistT=0;anims.push(now=>{if(now-mistT<70)return true;mistT=now;if(cam.position.distanceToSquared(base)>130*130)return true; /* Nebel nur, wenn der Wasserfall in der Nähe ist (Partikelbudget) */const sp=base.clone().addScaledVector(dir,2.4+Math.random()*1.6).add(new T.Vector3((Math.random()-.5)*5,.3,(Math.random()-.5)*2));studio.spawn('mist',sp,{velocity:new T.Vector3((Math.random()-.5)*1.2,.9+Math.random()*.6,(Math.random()-.5)*1.2).addScaledVector(dir,-.8),life:1.6+Math.random(),size:2.2,growth:1.6,opacity:.42,rotation:Math.random()*6,spin:(Math.random()-.5)*.4});if(Math.random()<.6)studio.spawn('spray',sp.clone().add(new T.Vector3(0,.4,0)),{velocity:new T.Vector3((Math.random()-.5)*3,2.5+Math.random()*2,(Math.random()-.5)*3).addScaledVector(dir,-1.5),life:.7,size:.9,growth:1.2,opacity:.7,rotation:Math.random()*6});return true})}
 // Büsche und Blumen direkt am Straßenrand
 const bushes=[];
 // Kreuz-Billboard (3 Flächen) für Strauch und Farn: Cutout-Texturen aus dem ChatGPT-Paket, alphaTest, doppelseitig
 const crossG=(()=>{const g=new T.BufferGeometry();const pos=[],uv=[],nor=[];for(let k=0;k<3;k++){const a=k*Math.PI/3,c=Math.cos(a),sn=Math.sin(a);const q=[[-.5,0],[.5,0],[.5,1],[-.5,1]];const tri=[0,1,2,0,2,3];for(const i of tri){const [x,y]=q[i];pos.push(x*c,y,x*sn);uv.push(x+.5,y);nor.push(-sn,0,c)}}g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));return g})();
 const plantM=n=>{const t=RAssets.texture('world/tex/'+n+'.webp',{repeat:[1,1]});t.wrapS=t.wrapT=T.ClampToEdgeWrapping;const m=new T.MeshStandardMaterial({map:t,alphaTest:.45,side:T.DoubleSide,roughness:.95,color:0xe8f0e0});m.emissive=new T.Color(0x203018);m.emissiveMap=t;m.emissiveIntensity=.15;return m};
 const shrubM=plantM('shrub'),fernM=plantM('fern');
 const bushInst=[RInstancer(T,scene,[[{geo:crossG,mat:shrubM}]],[220],500,2.4)];const plantInst=[RInstancer(T,scene,[[{geo:crossG,mat:fernM}]],[140],700,1.6)];
 for(let i=0;i<MS.length;i+=5){const s=MS[i];for(const side of[1,-1]){if(Math.random()<.55)continue;if(side<0&&i>SC_I0-16&&i<SC_I0+16)continue;if(side<0&&i>SC_I1-16&&i<SC_I1+16)continue;const p=s.p.clone().addScaledVector(s.n,side*(ROADW/2+1+Math.random()*1.1));
   if(grandstand.contains(p.x,p.z)||WORLD.island&&Math.hypot(p.x-LAG.x,p.z-LAG.z)<30)continue;if(Math.random()<.55){const r=.9+Math.random()*.9;const m=new T.Matrix4().compose(new T.Vector3(p.x,terrH(p.x,p.z)-.05,p.z),new T.Quaternion().setFromEuler(new T.Euler(0,Math.random()*6,0)),new T.Vector3(r*1.5,r*1.25,r*1.5));bushInst[0].add(m);bushes.push({position:new T.Vector3(p.x,r*.6,p.z),r:r*.7})}
   else{const r=.7+Math.random()*.6;plantInst[0].add(new T.Matrix4().compose(new T.Vector3(p.x,terrH(p.x,p.z)-.03,p.z),new T.Quaternion().setFromEuler(new T.Euler(0,Math.random()*6,0)),new T.Vector3(r*1.4,r,r*1.4)))}}}
 // Farne und Sträucher auch unter den Bäumen (Unterholz)
 for(let i=0;i<MS.length;i+=4){const s=MS[i];for(const side of[1,-1]){if(Math.random()<.5)continue;const p=s.p.clone().addScaledVector(s.n,side*(ROADW/2+4+Math.random()*16));if(nearSC(p.x,p.z)||nearMain(p.x,p.z,ROADW/2+2)||(WORLD.island&&Math.hypot(p.x-LAG.x,p.z-LAG.z)<30))continue;if(grandstand.contains(p.x,p.z))continue;const r=.6+Math.random()*.9;const fern=Math.random()<.6;(fern?plantInst[0]:bushInst[0]).add(new T.Matrix4().compose(new T.Vector3(p.x,terrH(p.x,p.z)-.05,p.z),new T.Quaternion().setFromEuler(new T.Euler(0,Math.random()*6,0)),new T.Vector3(r*1.5,r*(fern?1:1.2),r*1.5)))}}
 // (Pilze entfernt)
 // Kristalle an der Abkürzung (RenderStudio V1): drei facettierte Formationen (small/medium/large) als Instanzen, gezielt gesetzt (pr(i)), kein Zufall pro Frame.
 // Nahe Formationen groß mit Punktlicht-Glow-Sprites, weiter außen kleinere; Material: Clearcoat + dezent emissiv (nicht alles leuchtet gleich).
 const crystalInst=[];const mergeCry=gs=>{const pos=[],nor=[];gs.forEach(g0=>{const g=g0.index?g0.toNonIndexed():g0;pos.push(...g.attributes.position.array);const nn=g.attributes.normal;if(nn)nor.push(...nn.array)});const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));if(nor.length===pos.length)g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));else g.computeVertexNormals();return g};
 if(!WORLD.island&&!WORLD.stadium&&!lowfx)setTimeout(()=>{const prc=i=>((i*7919+104729)%233280)/233280;const cryMats=[[0x1f8f88,0x0a4a44],[0x2d6fc0,0x0b2f5e],[0x6a3fb8,0x2a1458]].map(([c,e])=>{const m=studio.crystal({color:c,emissive:e,emissiveIntensity:.5});m.envMapIntensity=.55;m.roughness=.3;m.clearcoat=.35;m.clearcoatRoughness=.3;return m});
  Promise.all(['small','medium','large'].map(n=>RAssets.gltf('renderstudio/models/crystal_'+n+'.glb').catch(()=>null))).then(list=>{if(!alive)return;const ok=list.map((a,i)=>a&&{a,i}).filter(Boolean);if(!ok.length)return;
   ok.forEach(({a,i})=>{const geos=[];a.scene.traverse(o=>{if(!o.isMesh)return;const g=o.geometry.clone();o.updateWorldMatrix(true,false);g.applyMatrix4(o.matrixWorld);geos.push(g)});const merged=RAssets.mergeByMaterial?geos:geos;const parts=cryMats.map(m=>({geo:mergeCry(geos),mat:m}));
    // je Farbe ein Instancer (3 Größen × 3 Farben = 9 Draw Calls)
    parts.forEach((pt,ci)=>crystalInst.push({size:i,color:ci,inst:RInstancer(T,scene,[[pt]],[380],120,0)}))});
   let n=0;for(let i=14;i<SS.length-14;i+=7){const s=SS[i];for(const side of[1,-1]){n++;const r1=prc(n),r2=prc(n+500),r3=prc(n+900);const off=side*(SCW/2+1.4+r1*5.5);const p=s.p.clone().addScaledVector(s.n,off);const far=Math.abs(off)>SCW/2+4;const size=far?(r2<.5?0:1):(r2<.3?1:2);const color=r3<.6?0:r3<.85?1:2;const e=crystalInst.find(c=>c.size===size&&c.color===color)||crystalInst[0];if(!e)continue;const sc=(far?1.1+r2*1.2:1.8+r2*2.6);
    e.inst.add(new T.Matrix4().compose(new T.Vector3(p.x,terrH(p.x,p.z)-.25,p.z),new T.Quaternion().setFromEuler(new T.Euler((r1-.5)*.3,r3*6.28,(r2-.5)*.3)),new T.Vector3(sc,sc*(.9+r1*.5),sc)))}}
   RAssets.log('Kristalle gesetzt:',n);precompile()}).catch(e=>console.warn('Kristalle:',e))},0);
 // Rampe (auf der Abkürzung) + kaputte Planken
 const RAMP_S=.46;const rp=scurve.getPointAt(RAMP_S),rt=scurve.getTangentAt(RAMP_S);
 const ramp=new T.Mesh(new T.BoxGeometry(SCW+.6,.4,7),new T.MeshStandardMaterial({map:rtex('planks.jpg',[1,1]),roughness:.9}));ramp.position.set(rp.x,.9,rp.z);ramp.rotation.y=Math.atan2(rt.x,rt.z);ramp.rotation.x=-.22;ramp.castShadow=true;ramp.receiveShadow=true;scene.add(ramp);
 const chevM=new T.MeshStandardMaterial({color:0xffffff,emissive:0xffffff,emissiveIntensity:.2});for(let k=0;k<3;k++){const ch=new T.Mesh(new T.BoxGeometry(2.2,.05,.4),chevM);ch.position.set(0,.22,-2+k*1.6);ch.rotation.y=.6;ramp.add(ch);const ch2=ch.clone();ch2.rotation.y=-.6;ramp.add(ch2)}
 // Schild "ABKÜRZUNG +50"
 const signT=canvasTex(256,128,x=>{x.fillStyle='#7a4f2a';x.fillRect(0,0,256,128);x.fillStyle='#5a3a1a';x.fillRect(0,60,256,6);x.fillStyle='#ffe9a8';x.font='900 36px Nunito Sans,sans-serif';x.textAlign='center';x.fillText('ABKÜRZUNG',128,46);x.fillStyle='#ffd23a';x.font='900 40px Nunito Sans,sans-serif';x.fillText('+50 ★ →',128,108)});
 const sp0=MS[SC_I0-28];const sgp=sp0.p.clone().addScaledVector(sp0.n,-(ROADW/2+3.2));const sign=new T.Group();const sb=new T.Mesh(new T.BoxGeometry(4.4,2.0,.2),[woodM,woodM,woodM,woodM,new T.MeshStandardMaterial({map:rtex('sign.jpg')}),new T.MeshStandardMaterial({map:rtex('sign.jpg')})]);sb.position.y=3;sign.add(sb);const sp=new T.Mesh(new T.CylinderGeometry(.14,.16,3,8),woodM);sp.position.y=1.5;sign.add(sp);sign.position.copy(sgp);sign.lookAt(sp0.p.clone().addScaledVector(sp0.tg,-20));sign.traverse(o=>{if(o.isMesh)o.castShadow=true});scene.add(sign);
 // Start/Ziel-Bogen mit Karo-Banner und Flaggen
 const checker=canvasTex(128,64,x=>{for(let i=0;i<16;i++)for(let j=0;j<8;j++){x.fillStyle=(i+j)%2?'#111':'#fff';x.fillRect(i*8,j*8,8,8)}},[4,1]);
 const s0=MS[0];const arch=new T.Group();[-1,1].forEach(sd=>{const p=new T.Mesh(new T.CylinderGeometry(.38,.46,9,12),new T.MeshStandardMaterial({color:0xb8352b,roughness:.5}));p.position.set(sd*(ROADW/2+2.4),4.5,0);p.castShadow=true;arch.add(p)});
 const beam=new T.Mesh(new T.BoxGeometry(ROADW+6,2.2,.6),new T.MeshStandardMaterial({map:checker}));beam.position.y=8.4;arch.add(beam);
 const stripe=new T.Mesh(new T.PlaneGeometry(ROADW,2),new T.MeshStandardMaterial({map:checker.clone()}));stripe.material.map.repeat.set(6,1);stripe.rotation.x=-Math.PI/2;stripe.position.y=.06;arch.add(stripe);
 arch.position.copy(s0.p);arch.rotation.y=Math.atan2(s0.tg.x,s0.tg.z);scene.add(arch);
 // Rot-weiße Chevron-Banden an engen Kurven (Außenseite)
 const chevT=canvasTex(256,96,x=>{x.fillStyle='#d8302a';x.fillRect(0,0,256,96);x.fillStyle='#fff';for(let i=-1;i<5;i++){x.beginPath();x.moveTo(i*64,8);x.lineTo(i*64+28,48);x.lineTo(i*64,88);x.lineTo(i*64+22,88);x.lineTo(i*64+50,48);x.lineTo(i*64+22,8);x.closePath();x.fill()}x.fillStyle='rgba(0,0,0,.25)';x.fillRect(0,0,256,5);x.fillRect(0,91,256,5)});
 const chevBM=new T.MeshStandardMaterial({map:chevT,roughness:.6});
 for(let i=0;i<MS.length;i+=12){const a=MS[(i+12)%MS.length].tg,b=MS[(i-12+MS.length)%MS.length].tg;const cross=b.x*a.z-b.z*a.x;if(Math.abs(cross)<.32)continue;const s=MS[i];const outer=cross>0?1:-1;if(outer<0&&(i>SC_I0-16&&i<SC_I0+16||i>SC_I1-16&&i<SC_I1+16))continue;
  const p=s.p.clone().addScaledVector(s.n,outer*(ROADW/2+2.6));const g=new T.Group();const bd=new T.Mesh(new T.BoxGeometry(3.6,1.1,.12),chevBM);bd.position.y=1.0;g.add(bd);[-1.4,1.4].forEach(x=>{const po=new T.Mesh(new T.CylinderGeometry(.07,.07,1.1,6),woodM);po.position.set(x,.5,-.1);g.add(po)});
  g.position.copy(p);g.lookAt(p.clone().addScaledVector(s.n,-outer));if(cross>0)g.scale.x=-1; /* cross>0 = Linkskurve in Fahrtrichtung +tg → Pfeile nach links */g.traverse(o=>{if(o.isMesh)o.castShadow=true});scene.add(g)}
 // Rote Banner-Flaggen entlang der Strecke
 const flagM=new T.MeshStandardMaterial({map:rtex('redflag.png'),transparent:true,alphaTest:.3,roughness:.7,side:T.DoubleSide});
 for(let i=30;i<MS.length;i+=70){const s=MS[i];const p=s.p.clone().addScaledVector(s.n,ROADW/2+3.2);const g=new T.Group();const pole=new T.Mesh(new T.CylinderGeometry(.08,.1,5,8),woodM);pole.position.y=2.5;g.add(pole);const f=new T.Mesh(new T.PlaneGeometry(1.5,2.0),flagM);f.position.set(.8,3.9,0);g.add(f);g.position.copy(p);g.lookAt(p.clone().add(s.n));g.traverse(o=>{if(o.isMesh)o.castShadow=true});scene.add(g)}

 /* -- Sammelobjekte -- */
 const coinT=rtex('coin.png'),crateT=rtex('crate.png');
 const coins=[];const mkCoin=(x,z)=>{const g=new T.Sprite(new T.SpriteMaterial({map:coinT,transparent:true,alphaTest:.2}));g.scale.set(1.5,1.75,1);g.position.set(x,1.1,z);scene.add(g);coins.push({m:g,x,z,on:true,t:0,ph:Math.random()*6})};
 for(let i=25;i<MS.length;i+=38){const lane=(Math.floor(i/38)%3-1)*3.2;for(let k=0;k<4;k++){const s=MS[(i+k*4)%MS.length];const p=s.p.clone().addScaledVector(s.n,lane);mkCoin(p.x,p.z)}}
 for(let i=12;i<SS.length;i+=14){const s=SS[i];if(Math.abs(i/SS.length-RAMP_S)<.1)continue;mkCoin(s.p.x,s.p.z)}
 // Münzen im Sprungbogen über dem Fluss
 for(let k=1;k<=4;k++){const s=SS[Math.min(SS.length-1,Math.floor((RAMP_S+.03*k)*SS.length))];const c=coins.length;mkCoin(s.p.x,s.p.z);coins[c].m.position.y=1+Math.sin(k/5*Math.PI)*5;coins[c].y=coins[c].m.position.y}
 const crates=[];for(let i=60;i<MS.length;i+=140){const s=MS[i];for(const lane of[-3,3]){const p=s.p.clone().addScaledVector(s.n,lane);const g=new T.Sprite(new T.SpriteMaterial({map:crateT,transparent:true,alphaTest:.2}));g.scale.set(2.0,1.65,1);g.position.set(p.x,1.2,p.z);scene.add(g);crates.push({m:g,x:p.x,z:p.z,on:true,t:0})}}

 /* -- Fahrer -- */
 const karts=[];const KART_RECOLOR={};
 const attachFx=k=>{// Schild/Ulti-Effekte an das aktuelle Modell hängen
  if(k.sh){k.sh.parent&&k.sh.parent.remove(k.sh);k.m.add(k.sh);const ss=k.m.userData.sockets&&k.m.userData.sockets.ShieldSocket;k.sh.position.set(0,ss?.9:.9,0)}
  if(k.wave){k.wave.parent&&k.wave.parent.remove(k.wave);k.m.add(k.wave)}if(k.dome){k.dome.parent&&k.dome.parent.remove(k.dome);k.m.add(k.dome)}};
 const swapModel=(k,model)=>{const old=k.m;model.position.copy(old.position);model.rotation.copy(old.rotation);scene.remove(old);scene.add(model);k.m=model;attachFx(k)};
 // Fahrer-Charakter: eigenes geriggtes GLB (Manifest: characters.<id>) am DriverSeat, sonst der Driver-Knoten des Karts mit Ersatz-Clips
 // Manifest-Eintrag: Pfad oder {file, seat:[x,y,z] (Sitzpunkt im Fahrer-Raum → Kart-Knoten DriverSeat), recolor, scale}
 const attachCharacter=async k=>{const ud=k.m.userData;await RAssets.loadManifest();if(!alive)return;const ce=RAssets.entry('characters');let ent=ce&&ce[k.ch.id];if(typeof ent==='string')ent={file:ent};
  if(ent&&ent.file){try{const a=await RAssets.gltf(ent.file);if(!alive)return;const root=window.SkeletonUtils?SkeletonUtils.clone(a.scene):a.scene.clone(true); // geriggt: Skelett je Kart klonen
   RAssets.prepareMaterials(root);if(ent.recolor)RAssets.recolor(root,ent.recolor,/suit|lacquer|accent/);RAssets.mergeSkinned(root);
   const so=ent.seat||[0,0,0];root.position.set(-so[0],-so[1],-so[2]);if(ent.scale)root.scale.setScalar(ent.scale);
   if(ud.driver)ud.driver.visible=false;const anchor=ud.seat||ud.root;anchor.add(root);k.char=RCharacter(T,root,a.animations);k.charRoot=root;return}catch(e){console.warn('Charakter-GLB fehlt/fehlerhaft, nutze Kart-Fahrer:',e)}}
  if(ud.driver){ud.driver.visible=true}};
 const mkKart=(ch,isMe,grid)=>{const m=buildKart(T,ch,isMe);scene.add(m);
  loadKartGLB(KART_GLB[ch.id]||'blitz').then(asset=>{if(!alive)return;swapModel(k,prepareKart(T,asset,{...ch,recolor:KART_RECOLOR[ch.id]}));if(!isMe)k.lod=rKartLOD(T,k.m);return attachCharacter(k)}).then(()=>precompile()).catch(e=>{console.warn('Kart-GLB konnte nicht geladen werden, Platzhalter bleibt:',e);glbFailed=true});const s=MS[(MS.length-3-grid*4)%MS.length];const off=(grid%2?1:-1)*2.6;const p=s.p.clone().addScaledVector(s.n,off);
  const k={ch,me:isMe,m,x:p.x,z:p.z,y:0,vy:0,h:Math.atan2(s.tg.x,s.tg.z),v:0,steer:0,si:MS.length-3-grid*4,ss:0,track:'main',u:s.u,prog:0,lap:1,half:false,fin:0,pts:0,earned:0,
   cd:[0,0,0],ult:0,ultT:0,boost:0,shield:0,armor:0,spin:0,stun:0,dash:0,smoke:0,air:0,spinAcc:0,hitT:0,sc:{in:false,s:0},slot:0,unlocked:[false,false,false],bot:!isMe,botT:Math.random()*2,lane:off,wantSC:false,name:ch.name};
  m.position.set(k.x,0,k.z);m.rotation.y=k.h;return k};let glbFailed=false;
 const player=mkKart(me,true,0);karts.push(player);botChars.forEach((c,i)=>karts.push(mkKart(c,false,i+1)));
 // Schild-/Panzer-/Ulti-Optik
 const shieldG=new T.SphereGeometry(1.9,20,14);karts.forEach(k=>{k.sh=new T.Mesh(shieldG,new T.MeshBasicMaterial({color:0x3aa0ff,transparent:true,opacity:.28,depthWrite:false}));k.sh.position.y=.9;k.sh.visible=false;k.m.add(k.sh);k.sh.renderOrder=5;
  RAssets.loadManifest().then(()=>{const tryDome=()=>{if(!alive)return;const d=fxModel('shield',.95);if(!d){if(Object.keys(FX).length<5)setTimeout(tryDome,800);return}d.position.y=.55;d.visible=false;d.renderOrder=5;d.traverse(o=>{if(o.isMesh){o.material.depthWrite=false}});k.m.add(d);k.dome=d};setTimeout(tryDome,600)});
  k.wave=new T.Mesh(new T.ConeGeometry(2.6,7,18,1,true),new T.MeshBasicMaterial({color:0x66c4ff,transparent:true,opacity:.35,side:T.DoubleSide,depthWrite:false}));k.wave.rotation.x=Math.PI/2;k.wave.position.set(0,.8,-2.5);k.wave.visible=false;k.m.add(k.wave)});

 const skid=RSkidMarks(T,scene,1800);karts.forEach(k=>{k.blob=RBlobShadow(T,scene,3.2)});
 /* -- Projektile, Fallen, Partikel -- */
 const rockets=[],traps=[],parts=[],rings=[];
 const rocketG=new T.ConeGeometry(.25,1.1,10),rocketM=new T.MeshStandardMaterial({color:0xeeeeee,roughness:.3});const rNose=new T.MeshStandardMaterial({color:0xff5a3a,emissive:0xff2a1a,emissiveIntensity:1});
 const puffT=canvasTex(128,128,x=>{const g=x.createRadialGradient(64,64,4,64,64,60);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.45,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128)});puffT.wrapS=puffT.wrapT=T.ClampToEdgeWrapping;
 const puff=(x,y,z,c,n,sp,life,sz)=>{for(let i=0;i<n;i++){const m=new T.Sprite(new T.SpriteMaterial({map:puffT,color:c,transparent:true,opacity:.75,depthWrite:false}));m.position.set(x+(Math.random()-.5)*.4,y,z+(Math.random()-.5)*.4);const s0=(sz||1)*.9;m.scale.setScalar(s0);scene.add(m);parts.push({m,vx:(Math.random()-.5)*sp,vy:Math.random()*sp*.5+.4,vz:(Math.random()-.5)*sp,t:life||.8,T:life||.8,grow:s0*2.2})}};
 const ringFx=(x,z,c)=>{const m=new T.Mesh(new T.TorusGeometry(1,.09,8,40),new T.MeshBasicMaterial({color:c,transparent:true,opacity:.6,depthWrite:false}));m.rotation.x=Math.PI/2;m.position.set(x,.3,z);scene.add(m);rings.push({m,t:0})};
 const oilG=new T.CylinderGeometry(1.7,1.7,.04,18),oilM=new T.MeshStandardMaterial({color:0x111111,roughness:.15,metalness:.5});
 const mineG=new T.SphereGeometry(.45,12,10),mineM=new T.MeshStandardMaterial({color:0x333333,roughness:.5,metalness:.6}),mineLight=new T.MeshBasicMaterial({color:0xff3030});
 const smokeM=new T.MeshBasicMaterial({color:0xb8b8b8,transparent:true,opacity:.3,depthWrite:false});
 // Attacken-Modelle aus assets/effects (Manifest "effects", Rally Asset Pack V2). Fehlen sie, bleiben die eingebauten Formen. Nur Optik – Reichweiten/Dauern stehen oben.
 const FX={};RAssets.loadManifest().then(m=>{const fe=m.effects||{};['rocket','mine','oil','shield','smoke'].forEach(n=>{if(typeof fe[n]!=='string')return;RAssets.gltf(fe[n]).then(a=>{if(alive)FX[n]=a.scene}).catch(()=>{})})});
 const fxModel=(n,scale)=>{const t=FX[n];if(!t)return null;const g=t.clone(true);g.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.castShadow=false;o.receiveShadow=false}});if(scale)g.scale.setScalar(scale);return g};
 const fxOpacity=(g,v)=>g.traverse(o=>{if(o.isMesh){o.material.transparent=true;o.material.opacity=v;o.material.depthWrite=false}});

 /* -- Hilfen: nächster Streckenpunkt -- */
 const nearest=(S,i0,x,z,win)=>{let best=i0,bd=1e9;const n=S.length;for(let d=-win;d<=win;d++){const i=((i0+d)%n+n)%n;const s=S[i];const dd=(s.p.x-x)**2+(s.p.z-z)**2;if(dd<bd){bd=dd;best=i}}return[best,Math.sqrt(bd)]};
 const sideOf=(s,x,z)=>(x-s.p.x)*s.n.x+(z-s.p.z)*s.n.z;
 const uMain=k=>k.track==='sc'?SC_U0+(SC_U1-SC_U0)*k.ss/(SS.length-1):MS[k.si].u;

 /* -- Attacken -- */
const warp=(k,dist)=>{const S=k.track==='sc'?SS:MS;const n=S.length;let i=k.track==='sc'?k.ss:k.si,d=0;const uBefore=k.track==='sc'?0:MS[k.si].u;
  while(d<dist){const j=k.track==='sc'?Math.min(n-3,i+1):Math.min(n-1,i+1);if(j===i)break;d+=S[j].p.distanceTo(S[i].p);i=j}
  const s=S[i];const p=s.p.clone().addScaledVector(s.n,k.me?0:k.lane);ringFx(k.x,k.z,0xb07cff);puff(k.x,.9,k.z,0xb07cff,12,5,.6,.9);
  k.x=p.x;k.z=p.z;k.h=Math.atan2(s.tg.x,s.tg.z);if(k.track==='sc')k.ss=i;else{k.si=i;const u=MS[i].u;if(uBefore<.6&&u>=.45)k.half=true;k.u=u}k.m.position.set(k.x,k.y,k.z);k.m.rotation.y=k.h;k.hitT=.3;
  ringFx(k.x,k.z,0xe9d8ff);puff(k.x,.9,k.z,0xffd23a,10,5,.6,.8);if(k.me){flash('Portal!');camBob=.2}};
 const useAb=(k,i,target)=>{const a=k.ch.ab[i];if(!a||k.cd[i]>0||k.spin>0||k.stun>0||state==='count'||k.fin)return false;if(!k.unlocked[i])return false; /* gilt für Spieler UND Bots */
  k.cd[i]=a.cd;const fwd=new T.Vector3(Math.sin(k.h),0,Math.cos(k.h));const rs=k.m.userData.sockets&&k.m.userData.sockets.AttackSocket_Rear;const back=rs?rs.getWorldPosition(new T.Vector3()).addScaledVector(fwd,-.8):k.m.position.clone().addScaledVector(fwd,-2.2);back.y=0;
  switch(a.id){
   case'boost':k.boost=Math.max(k.boost,2.2);puff(k.x,.5,k.z,0x66c4ff,10,6,.6);break;
   case'oel':{const m=fxModel('oil',2.3)||new T.Mesh(oilG,oilM);m.position.set(back.x,.03,back.z);m.rotation.y=k.h;scene.add(m);traps.push({m,kind:'oel',x:back.x,z:back.z,r:2,owner:k,t:22});break}
   case'schild':k.shield=Math.max(k.shield,6);break;
   case'ramm':k.dash=.55;k.boost=Math.max(k.boost,.6);karts.forEach(o=>{if(o===k)return;const d=new T.Vector3(o.x-k.x,0,o.z-k.z);if(d.length()<4.5&&d.normalize().dot(fwd)>.5)hit(o,k,1.2,d)});puff(k.x+fwd.x*1.5,.6,k.z+fwd.z*1.5,0xff8a3a,8,5,.5);break;
   case'mine':{let g=fxModel('mine',1.7),blink=null;if(g){g.traverse(o=>{if(o.isMesh&&/alert/.test(o.material.name))blink=o});g.position.set(back.x,.02,back.z)}
    else{g=new T.Group();const b=new T.Mesh(mineG,mineM);g.add(b);for(let j=0;j<6;j++){const s=new T.Mesh(new T.CylinderGeometry(.06,.06,.5,6),mineM);const a=j/6*Math.PI*2;s.position.set(Math.cos(a)*.45,0,Math.sin(a)*.45);s.rotation.z=Math.PI/2;s.rotation.y=-a;g.add(s)}blink=new T.Mesh(new T.SphereGeometry(.12,8,6),mineLight);blink.position.y=.4;g.add(blink);g.position.set(back.x,.45,back.z)}
    scene.add(g);traps.push({m:g,kind:'mine',x:back.x,z:back.z,r:1.9,owner:k,t:30,arm:1,blink});break}
   case'panzer':k.armor=Math.max(k.armor,5);break;
   case'rakete':{let tg=target;if(!tg||tg===k){let bd=1e9;karts.forEach(o=>{if(o===k)return;const d=new T.Vector3(o.x-k.x,0,o.z-k.z);const L=d.length();if(L<70&&d.normalize().dot(fwd)>.2&&L<bd){bd=L;tg=o}})}
    const g=new T.Group();const rm=fxModel('rocket',1.7);if(rm){rm.rotation.y=Math.PI;/* V2-Rakete: Spitze bei −Z, im Spiel fliegt +Z */g.add(rm)}else{const b=new T.Mesh(rocketG,rocketM);b.rotation.x=Math.PI/2;g.add(b);const n=new T.Mesh(new T.ConeGeometry(.25,.4,10),rNose);n.rotation.x=Math.PI/2;n.position.z=.75;g.add(n)}const fl=new T.Mesh(new T.ConeGeometry(.2,.8,8,1,true),new T.MeshBasicMaterial({color:0xffa030,transparent:true,opacity:.8}));fl.rotation.x=-Math.PI/2;fl.position.z=-.9;g.add(fl);
    const fs=k.m.userData.sockets&&k.m.userData.sockets.AttackSocket_Front;const fp=fs?fs.getWorldPosition(new T.Vector3()):new T.Vector3(k.x+fwd.x*2,.9,k.z+fwd.z*2);g.position.set(fp.x,Math.max(.6,fp.y),fp.z);scene.add(g);rockets.push({m:g,x:g.position.x,z:g.position.z,h:k.h,v:38,tg,owner:k,t:5});break}
   case'rauch':{for(let j=0;j<3;j++){const m=fxModel('smoke',2.4)||new T.Mesh(new T.SphereGeometry(1.6,10,8),smokeM.clone());if(m.isGroup||m.children.length)m.rotation.y=Math.random()*6;const p=back.clone().addScaledVector(fwd,-j*2.5);m.position.set(p.x,m.isMesh?1.2:.2,p.z);scene.add(m);traps.push({m,kind:'rauch',x:p.x,z:p.z,r:2.6,owner:k,t:9})}break}
   case'sprung':if(k.y<.05){k.vy=9.5;k.boost=Math.max(k.boost,.8);k.air=0;k.spinAcc=0;puff(k.x,.3,k.z,0xffd23a,8,4,.5)}break;
   /* -- Hai -- */
   case'biss':{k.dash=.4;k.boost=Math.max(k.boost,.5);let tg=null,bd=1e9;karts.forEach(o=>{if(o===k)return;const d=new T.Vector3(o.x-k.x,0,o.z-k.z);const L=d.length();if(L<6&&d.normalize().dot(fwd)>.4&&L<bd){bd=L;tg=o}});
    if(tg){hit(tg,k,1.0,new T.Vector3(tg.x-k.x,0,tg.z-k.z).normalize());steal(tg,k,15)}puff(k.x+fwd.x*1.6,.7,k.z+fwd.z*1.6,0x4fa3ff,10,5,.45,.9);break}
   case'welle':{const g=new T.Mesh(new T.TorusGeometry(1,.14,8,36),new T.MeshBasicMaterial({color:0x66c4ff,transparent:true,opacity:.7,depthWrite:false}));g.rotation.x=Math.PI/2;const p=k.m.position.clone().addScaledVector(fwd,1.8);g.position.set(p.x,.4,p.z);scene.add(g);waves.push({m:g,x:p.x,z:p.z,h:k.h,t:0,owner:k,done:new Set()});puff(p.x,.6,p.z,0x9bd4ff,8,5,.5,.8);break}
   case'sog':{let tg=null,bd=1e9;karts.forEach(o=>{if(o===k)return;const d=new T.Vector3(o.x-k.x,0,o.z-k.z);const L=d.length();if(L<22&&d.normalize().dot(fwd)>.3&&L<bd){bd=L;tg=o}});
    if(tg){tg.sogT=3;tg.sogBy=k;k.boost=Math.max(k.boost,1.2);if(tg.me)flash(`${k.name}: Sog!`);if(k.me)flash(`Sog auf ${tg.name}`)}else{k.boost=Math.max(k.boost,.6)}puff(k.x,.6,k.z,0x4fa3ff,6,4,.5,.6);break}
   /* -- Mondzauber -- */
   case'stern':{const fs=k.m.userData.sockets&&k.m.userData.sockets.AttackSocket_Front;const fp=fs?fs.getWorldPosition(new T.Vector3()):new T.Vector3(k.x+fwd.x*2,.9,k.z+fwd.z*2);
    [-.2,0,.2].forEach(sp=>{const g=new T.Group();const b=new T.Mesh(starG,starM);g.add(b);const gl=new T.Sprite(new T.SpriteMaterial({map:puffT,color:0xffd23a,transparent:true,opacity:.8,depthWrite:false}));gl.scale.setScalar(1.3);g.add(gl);g.position.set(fp.x,Math.max(.7,fp.y),fp.z);scene.add(g);rockets.push({m:g,x:g.position.x,z:g.position.z,h:k.h+sp,v:34,tg:null,owner:k,t:1.3,kind:'stern'})});break}
   case'portal':warp(k,25);break;
   case'fluch':{let tg=null,bd=1e9;karts.forEach(o=>{if(o===k)return;const d=new T.Vector3(o.x-k.x,0,o.z-k.z);const L=d.length();if(L<30&&d.normalize().dot(fwd)>.3&&L<bd){bd=L;tg=o}});
    if(tg&&!(tg.shield>0)){tg.curse=3;if(tg.me){flash('Fluch! Lenkung verdreht');H('hko').style.opacity=1;setTimeout(()=>H('hko').style.opacity=0,500)}else if(k.me)flash(`Fluch auf ${tg.name}`);addPts(k,10,k.me?'+10 Fluch':null)}else if(tg&&tg.shield>0){tg.shield=0;puff(tg.x,1,tg.z,0x66c4ff,6,4,.4)}
    puff(k.x,1.2,k.z,0xb07cff,8,4,.5,.7);break}
  }if(k.char&&!['boost','schild','panzer','sprung'].includes(a.id))k.char.play('attack');return true};
 // Punkte klauen (Hai): nur was der Gegner hat; die Beute zählt beim Dieb wie erspielte Punkte
 const steal=(o,by,n)=>{n=Math.min(n,o.pts);if(n<=0)return;o.pts-=n;addPts(by,n,by.me?`+${n} geklaut`:null);if(o.me)flash(`-${n} Punkte (${by.name})`)};
 const waves=[];const starG=new T.OctahedronGeometry(.32,0),starM=new T.MeshStandardMaterial({color:0xffe28a,emissive:0xffb020,emissiveIntensity:1.6,roughness:.3});
 const useUlt=k=>{if(state==='count'||k.ultT>0||k.fin)return false;if(k.me){if(k.pts<RULT_COST)return false;if(k.ch.ult.id==='platztausch'&&[...karts].filter(x=>!x.fin).sort((a,b)=>b.prog-a.prog)[0]===k){flash('Du bist schon Erster!');return false}k.pts-=RULT_COST}else{if(k.pts<RULT_COST)return false;if(k.ch.ult.id==='platztausch'&&[...karts].filter(x=>!x.fin).sort((a,b)=>b.prog-a.prog)[0]===k)return false;k.pts-=RULT_COST}
  const u=k.ch.ult.id;k.ultT=u==='ueberschall'?5:u==='erdbeben'?3:u==='raubzug'?5:u==='finsternis'?4:u==='turbo'?6:u==='eiszeit'?4:1.2;if(k.char)k.char.play('ultimate');{const up=new T.Vector3(k.x,1,k.z);studio.spawn('shockwave',up,{life:.8,size:2,growth:9,opacity:.9});studio.spawn('glow',up,{life:.6,size:3,growth:1.5,opacity:.9});for(let i=0;i<10;i++)studio.spawn('spark',up,{velocity:new T.Vector3((Math.random()-.5)*10,2+Math.random()*5,(Math.random()-.5)*10),life:.7,size:.3,growth:.3,opacity:1})}
  if(u==='turbo'){k.boost=6;k.shield=Math.max(k.shield,6);k.wave.visible=true;if(k.me){banner('Turbo-Runde!');H('hflash').style.opacity=1;setTimeout(()=>H('hflash').style.opacity=0,900)}else flash(`${k.name}: Turbo-Runde!`)}
  if(u==='doppel'){const fwd=new T.Vector3(Math.sin(k.h),0,Math.cos(k.h));const fs=k.m.userData.sockets&&k.m.userData.sockets.AttackSocket_Front;const fp=fs?fs.getWorldPosition(new T.Vector3()):new T.Vector3(k.x+fwd.x*2,.9,k.z+fwd.z*2);
   [-.36,-.12,.12,.36].forEach(sp=>{const g=new T.Group();g.add(new T.Mesh(starG,starM));const gl=new T.Sprite(new T.SpriteMaterial({map:puffT,color:0xffd23a,transparent:true,opacity:.8,depthWrite:false}));gl.scale.setScalar(1.3);g.add(gl);g.position.set(fp.x,Math.max(.7,fp.y),fp.z);scene.add(g);rockets.push({m:g,x:g.position.x,z:g.position.z,h:k.h+sp,v:36,tg:null,owner:k,t:1.6,kind:'stern'})});k.boost=Math.max(k.boost,2.5);if(k.me)banner('Doppelzündung!');else flash(`${k.name}: Doppelzündung!`)}
  if(u==='eiszeit'){karts.forEach(o=>{if(o!==k&&!(o.shield>0))o.slowT=4});ringFx(k.x,k.z,0x9fe8ff);ringFx(k.x,k.z,0xffffff);if(k.me)banner('Eiszeit!');else flash(`${k.name}: Eiszeit!`)}
  if(u==='breitseite'){karts.forEach(o=>{if(o===k)return;const d=new T.Vector3(o.x-k.x,0,o.z-k.z);if(d.length()<6)hit(o,k,1.2,d.normalize())});for(let j=0;j<3;j++){const a=k.h+Math.PI+(j-1)*.9;const bx=k.x+Math.sin(a)*3,bz=k.z+Math.cos(a)*3;let g=fxModel('mine',1.7),blink=null;if(g){g.traverse(o=>{if(o.isMesh&&/alert/.test(o.material.name))blink=o});g.position.set(bx,.02,bz)}else{g=new T.Mesh(mineG,mineM);g.position.set(bx,.45,bz)}scene.add(g);traps.push({m:g,kind:'mine',x:bx,z:bz,r:1.9,owner:k,t:30,arm:1,blink})}shake=.6;ringFx(k.x,k.z,0xffc676);if(k.me)banner('Volle Breitseite!');else flash(`${k.name}: Breitseite!`)}
  if(u==='frosch'){warp(k,45);k.vy=7;k.boost=Math.max(k.boost,1.5);if(k.me)banner('Froschsprung!');else flash(`${k.name}: Froschsprung!`)}
  if(u==='raubzug'){k.frenzy=5;k.boost=Math.max(k.boost,5);if(k.me){banner('Raubzug!');H('hflash').style.opacity=1;setTimeout(()=>H('hflash').style.opacity=0,900)}else flash(`${k.name}: Raubzug!`)}
  if(u==='finsternis'){eclipse=4;karts.forEach(o=>{if(o!==k&&!(o.shield>0))o.slowT=4});ringFx(k.x,k.z,0xb07cff);ringFx(k.x,k.z,0x2a1a4a);if(k.me)banner('Mondfinsternis!');else flash(`${k.name}: Mondfinsternis!`)}
  if(u==='ueberschall'){k.boost=5.2;k.shield=Math.max(k.shield,5.2);k.wave.visible=true;if(k.me){banner('Überschall!');H('hflash').style.opacity=1;setTimeout(()=>H('hflash').style.opacity=0,900)}}
  if(u==='erdbeben'){karts.forEach(o=>{if(o!==k&&!(o.shield>0)){o.stun=3;o.v*=.2}});shake=1.2;ringFx(k.x,k.z,0xffb040);ringFx(k.x,k.z,0xff6a20);if(k.me)banner('Erdbeben!');else if(player.stun>0)flash(`${k.name}: Erdbeben!`)}
  if(u==='platztausch'){const lead=[...karts].filter(x=>!x.fin).sort((a,b)=>b.prog-a.prog)[0];if(lead&&lead!==k){const sw=['x','z','h','si','ss','track','u','lap','half','v','y','vy'];const tmp={};sw.forEach(p=>{tmp[p]=k[p]});sw.forEach(p=>{k[p]=lead[p]});sw.forEach(p=>{lead[p]=tmp[p]});k.m.position.set(k.x,k.y,k.z);lead.m.position.set(lead.x,lead.y,lead.z);ringFx(k.x,k.z,0xff5fa0);ringFx(lead.x,lead.z,0x9b6bff);if(k.me)banner('Platztausch!');else if(lead===player)flash(`${k.name} tauscht mit dir!`)}}
  return true};
 const hit=(o,by,spin,dir)=>{if(o.shield>0||o.armor>0||o.ultT>0&&o.ch.ult.id==='ueberschall'){puff(o.x,1,o.z,0x66c4ff,6,4,.4);for(let i=0;i<8;i++)studio.spawn('spark',new T.Vector3(o.x,1,o.z),{velocity:new T.Vector3((Math.random()-.5)*7,1+Math.random()*3,(Math.random()-.5)*7),life:.4,size:.22,growth:.2,opacity:1});studio.spawn('shockwave',new T.Vector3(o.x,.9,o.z),{life:.35,size:1,growth:3,opacity:.6});if(o.shield>0&&!(o.ultT>0))o.shield=0;return}
  o.spin=Math.max(o.spin,spin);o.v*=.35;o.hitT=.5;if(o.char)o.char.play('hit');if(dir){o.x+=dir.x*1.2;o.z+=dir.z*1.2}const hp=new T.Vector3(o.x,.9,o.z);studio.spawn('explosion',hp,{life:.45,size:1.6,growth:1.8,opacity:1});studio.spawn('shockwave',hp,{life:.5,size:1.2,growth:5,opacity:.8});for(let i=0;i<6;i++)studio.spawn('spark',hp,{velocity:new T.Vector3((Math.random()-.5)*8,2+Math.random()*4,(Math.random()-.5)*8),life:.5+Math.random()*.3,size:.25,growth:.3,opacity:1});for(let i=0;i<5;i++)studio.spawn('smoke',hp,{velocity:new T.Vector3((Math.random()-.5)*2,1.2+Math.random(),(Math.random()-.5)*2),life:1.2,size:.7,growth:2,opacity:.55,rotation:Math.random()*6,spin:(Math.random()-.5)});
  if(by&&by!==o){addPts(by,25,by.me?'+25 Treffer':null)}if(o.me){H('hko').style.opacity=1;setTimeout(()=>H('hko').style.opacity=0,500)}};

 /* -- Punkte / HUD -- */
 const addPts=(k,n,txt)=>{k.pts+=n;k.earned+=n;if(k.bot){for(let i=0;i<3;i++)if(!k.unlocked[i]&&k.earned>=RUNLOCK[i])k.unlocked[i]=true}if(k.me){for(let i=0;i<3;i++)if(!k.unlocked[i]&&k.earned>=RUNLOCK[i]){k.unlocked[i]=true;flash(`${k.ch.ab[i].n} freigeschaltet!`);const sl=$$('.slot')[i];sl.classList.remove('lock');const lk=sl.querySelector('.lk');lk&&lk.remove()}if(txt)flash(txt)}};
 let flashT=0;const flash=t=>{const d=document.createElement('div');d.className='fx';d.textContent=t;d.style.top=(36+((flashT++)%3)*6)+'%';H('rhud').append(d);setTimeout(()=>d.remove(),1700)};
 const banner=(t,gold)=>{const b=H('hban');b.textContent=t;b.className='ban'+(gold?' gold':'');void b.offsetWidth;b.classList.add('show')};
 const rank=k=>[...karts].sort((a,b)=>b.prog-a.prog).indexOf(k)+1;
 const mapC=H('hmap').getContext('2d');const mapPts=MS.filter((_,i)=>i%5===0).map(s=>s.p);const mapS=SS.filter((_,i)=>i%5===0).map(s=>s.p);
 let mx0=1e9,mx1=-1e9,mz0=1e9,mz1=-1e9;mapPts.forEach(p=>{mx0=Math.min(mx0,p.x);mx1=Math.max(mx1,p.x);mz0=Math.min(mz0,p.z);mz1=Math.max(mz1,p.z)});const mapSc=260/Math.max(mx1-mx0,mz1-mz0);const mp=(x,z)=>[20+(x-mx0)*mapSc,20+(z-mz0)*mapSc];
 function drawMap(){const c=mapC;c.clearRect(0,0,300,300);c.lineCap='round';c.lineJoin='round';c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=12;c.beginPath();mapPts.forEach((p,i)=>{const [x,y]=mp(p.x,p.z);i?c.lineTo(x,y):c.moveTo(x,y)});c.closePath();c.stroke();c.strokeStyle='#d9a560';c.lineWidth=7;c.beginPath();mapS.forEach((p,i)=>{const [x,y]=mp(p.x,p.z);i?c.lineTo(x,y):c.moveTo(x,y)});c.stroke();
  const [sx,sy]=mp(MS[0].p.x,MS[0].p.z);c.fillStyle='#111';c.fillRect(sx-6,sy-6,12,12);c.fillStyle='#fff';c.fillRect(sx-6,sy-6,6,6);c.fillRect(sx,sy,6,6);
  karts.forEach(k=>{const [x,y]=mp(k.x,k.z);c.beginPath();c.arc(x,y,k.me?11:8,0,7);c.fillStyle=k.ch.ui;c.fill();c.lineWidth=3;c.strokeStyle=k.me?'#fff':'#111';c.stroke()})}
 function hud(){const p=player;H('hpos').textContent=rank(p);H('hlap').textContent=Math.min(RLAPS,p.lap);const t=Math.max(0,raceT);H('htime').textContent=`${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')}.${Math.floor(t*10%10)}`;
  H('hpts').textContent=p.pts;const kmh=Math.round(Math.abs(p.v)*3.6*1.4);H('hspd').textContent=kmh;H('hgf').style.strokeDashoffset=151*(1-Math.min(1,kmh/190));H('hsfx').style.opacity=Math.max(0,(kmh-120)/90)*(p.boost>0?1:.5);
  $$('.slot').forEach((s,i)=>{s.classList.toggle('sel',p.slot===i);let cd=s.querySelector('.cd');if(p.cd[i]>0&&p.unlocked[i]){if(!cd){cd=document.createElement('span');cd.className='cd';s.append(cd)}cd.textContent=Math.ceil(p.cd[i])}else cd&&cd.remove()});
  const pct=Math.min(100,Math.round(p.pts/RULT_COST*100));const u=H('hult');u.style.setProperty('--p',pct);H('hultp').textContent=p.ultT>0?'AKTIV':pct>=100?'BEREIT':pct+'%';u.classList.toggle('ready',pct>=100&&p.ultT<=0);
  const order=[...karts].sort((a,b)=>b.prog-a.prog);H('hlist').innerHTML=order.map((k,i)=>`<div class="${k.me?'me':''}" style="--c:${k.ch.ui}"><b>${i+1}</b><img src="assets/r/${RPOR[k.ch.id]}.png" alt="">${k.me?'Du':k.name}<span>${k.fin?'Ziel':k.pts+' P'}</span></div>`).join('');drawMap()}

 /* -- Eingaben -- */
 const keys={};let mouse={x:innerWidth/2,y:innerHeight/2},mouseTarget=null;
 const onKey=e=>{if(tok!==gameToken)return;const k=e.key.toLowerCase();if(e.type==='keydown'){if(['1','2','3'].includes(k)){player.slot=+k-1;return}if(k==='4'){useUlt(player);return}if(k===' '&&player.y<.05&&state==='race'&&!e.repeat){player.vy=4.2;player.air=0;player.spinAcc=0;player.hop=.25}}
  if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright',' '].includes(k)){keys[k]=e.type==='keydown';e.preventDefault()}};
 addEventListener('keydown',onKey);addEventListener('keyup',onKey);
 const releaseKeys=()=>{Object.keys(keys).forEach(k=>keys[k]=false)};addEventListener('blur',releaseKeys);const touchVis=()=>{if(document.hidden)releaseKeys()};document.addEventListener('visibilitychange',touchVis);
 $$('.rtouch button').forEach(b=>{const k=b.dataset.rkey;const set=(down)=>onKey({key:k,type:down?'keydown':'keyup',repeat:false,preventDefault(){}});b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();b.setPointerCapture(e.pointerId);set(true)});['pointerup','pointercancel','lostpointercapture'].forEach(ev=>b.addEventListener(ev,e=>{e.stopPropagation();set(false)}))});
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
  if(k.me&&!k.fin){thr=(keys.w||keys.arrowup)?1:0;brk=(keys.s||keys.arrowdown)?1:0;st=((keys.a||keys.arrowleft)?1:0)-((keys.d||keys.arrowright)?1:0)}
  else{const S=k.track==='sc'?SS:MS;const ahead=Math.round(6+k.v*.35);let ti=k.track==='sc'?Math.min(SS.length-1,k.ss+ahead):(k.si+ahead)%MS.length;let tp=S[ti].p.clone().addScaledVector(S[ti].n,k.track==='sc'?0:k.lane);
   if(k.track==='sc'&&k.ss>=SS.length-4){const mi=Math.floor(SC_U1*MS.length)+6;tp=MS[mi].p.clone()}
   const dx=tp.x-k.x,dz=tp.z-k.z;let want=Math.atan2(dx,dz);let d=want-k.h;while(d>Math.PI)d-=Math.PI*2;while(d<-Math.PI)d+=Math.PI*2;st=Math.max(-1,Math.min(1,d*2.2));thr=1;if(Math.abs(d)>1.1&&k.v>12)brk=.5;
   // Gummiband + Fähigkeiten
   const gap=player.prog-k.prog;if(gap>.06)maxV*=1+Math.min(.18,gap*1.2)*DIFF.rb;else if(gap<-.08&&DIFF.sp<1)maxV*=.9;
   k.botT-=dt;if(k.botT<=0&&state!=='count'&&!k.fin){k.botT=1.2+Math.random()*2;if(Math.random()<DIFF.ab){const fwd=new T.Vector3(Math.sin(k.h),0,Math.cos(k.h));let aheadK=null,behindK=null;karts.forEach(o=>{if(o===k)return;const d=new T.Vector3(o.x-k.x,0,o.z-k.z);const L=d.length();const dot=d.normalize().dot(fwd);if(L<45&&dot>.4)aheadK=o;if(L<14&&dot<-.4)behindK=o});
     const ids=k.ch.ab.map(a=>a.id);const tryA=id=>{const i=ids.indexOf(id);return i>=0&&k.cd[i]<=0&&useAb(k,i,aheadK)};const aheadD=aheadK?Math.hypot(aheadK.x-k.x,aheadK.z-k.z):99;
     (aheadK&&(tryA('rakete')||tryA('ramm')||(aheadD<6&&tryA('biss'))||tryA('stern')||tryA('fluch')||(aheadD<14&&tryA('welle'))||tryA('sog')))||(behindK&&(tryA('oel')||tryA('mine')||tryA('rauch')))||(Math.random()<.5&&(tryA('boost')||tryA('sprung')||tryA('portal')))||(behindK&&(tryA('schild')||tryA('panzer')))}
    if(k.pts>=RULT_COST&&!k.fin&&Math.random()<DIFF.ab*.8)useUlt(k)}
   if(k.si>SC_I0-40&&k.si<SC_I0&&k.track==='main'&&!k.wantSC)k.wantSC=Math.random()<DIFF.ab*.6?1:-1;
   if(k.wantSC===1&&k.track==='main'&&k.si>=SC_I0-30&&k.si<SC_I0+30){const tp=SS[k.si<SC_I0-8?2:10].p;let want=Math.atan2(tp.x-k.x,tp.z-k.z);let d=want-k.h;while(d>Math.PI)d-=Math.PI*2;while(d<-Math.PI)d+=Math.PI*2;st=Math.max(-1,Math.min(1,d*2.2))}
   if(k.si>SC_I1+30&&k.track==='main')k.wantSC=false;
   // festgefahren? kurz rückwärts
   if(Math.abs(k.v)<1.5&&state!=='count'&&!k.fin&&k.stun<=0&&k.spin<=0)k.stuckT=(k.stuckT||0)+dt;else k.stuckT=0;
   if(k.stuckT>1.5){k.rev=1;k.stuckT=0}if(k.rev>0){k.rev-=dt;thr=0;brk=1;st=-st}}
  if(state==='count'){thr=0;brk=0}if(k.fin){thr=Math.min(thr,.4);maxV*=.55}
  if(k.stun>0){thr=0;brk=1;st=0}if(k.spin>0){thr=0;st=0}
  if(k.curse>0){st=-st;maxV*=.85;if(Math.random()<.5)puff(k.x+(Math.random()-.5),1.4+Math.random()*.6,k.z+(Math.random()-.5),0xb07cff,1,.8,.5,.3)} // Fluch: Lenkung verdreht
  if(k.sogT>0){maxV*=.7;if(Math.random()<.5)puff(k.x-Math.sin(k.h)*1.2,.6,k.z-Math.cos(k.h)*1.2,0x4fa3ff,1,1.2,.4,.4)} // Sog: wird gebremst
  if(k.slowT>0)maxV*=.6; // Mondfinsternis
  // Fahrphysik
  const onGround=k.y<=.001;const grip=k.ch.grip;
  const revOK=k.me?(brk&&k.v<=.5&&!k.fin&&k.stun<=0):(k.rev>0);let acc=thr*14-(k.v>0?brk*24:0)+(revOK?-6:0);
  if(k.boost>0)maxV*=k.boost>3?1.65:1.45;if(k.dash>0)maxV*=1.6;if(k.armor>0)maxV*=.85;
  // Untergrund
  let surf=1;
  if(k.track==='main'){const [i,d]=nearest(MS,k.si,k.x,k.z,k.hitT>0?60:24);k.si=i;const s=MS[i];const side=sideOf(s,k.x,k.z);const lim=ROADW/2+1.9;
   if(Math.abs(side)>ROADW/2+.5)surf=.55;
   const gate=(i>=SC_I0-6&&i<=SC_I0+16||i>=SC_I1-16&&i<=SC_I1+6)&&side<0;
   if(Math.abs(side)>lim&&!gate){const push=(Math.abs(side)-lim);k.x-=s.n.x*Math.sign(side)*push*.6;k.z-=s.n.z*Math.sign(side)*push*.6;k.v*=.96;if(push>.3&&Math.abs(k.v)>6){k.v*=.8;puff(k.x,.5,k.z,0xd9c39a,2,2,.4,.6);puff(k.x,.4,k.z,0xffe08a,6,7,.35,.18)}}
   // Übergang zur Abkürzung (erst wenn der Weg sich von der Straße gelöst hat)
   if(i>=SC_I0-6&&i<=SC_I0+40&&(k.me||k.wantSC===1)){const [j,dd]=nearest(SS,10,k.x,k.z,8);if(dd<SCW/2-.5&&j>=8&&j<=18){k.track='sc';k.ss=j;k.sc={in:true,s:j/SS.length}}}
   if(k.me){const fw=Math.sin(k.h)*s.tg.x+Math.cos(k.h)*s.tg.z;if(fw<-.35&&Math.abs(k.v)>3&&state==='race'){k.wrongT=(k.wrongT||0)+dt;if(k.wrongT>1&&(!k.wrongShown||k.wrongShown<raceT-2.4)){banner('Falsche Richtung!');k.wrongShown=raceT;H('rhud').classList.add('wrong')}}else{k.wrongT=0;if(k.wrongShown){k.wrongShown=0;H('rhud').classList.remove('wrong')}}}
   const u=s.u;if(k.half&&u<.1&&k.u>.9){k.lap++;k.half=false;if(k.me&&k.lap<=RLAPS)flash(`Runde ${k.lap}/${RLAPS}`);if(k.lap>RLAPS&&!k.fin){k.fin=raceT;if(k.me)finishRace()}}if(u>.45&&u<.6)k.half=true;k.u=u}
  else{const [j,d]=nearest(SS,k.ss,k.x,k.z,20);k.ss=j;const s=SS[j];const side=sideOf(s,k.x,k.z);const lim=SCW/2+1.2;surf=.92;
   if(j<24&&Math.abs(side)>SCW/2+.6){k.track='main';k.si=SC_I0+Math.round(j*.5);k.sc={in:false,s:0}} // wieder zurück auf die Straße
   else if(Math.abs(side)>lim&&k.y<.5){const push=Math.abs(side)-lim;k.x-=s.n.x*Math.sign(side)*push*.6;k.z-=s.n.z*Math.sign(side)*push*.6;k.v*=.95}
   const sN=j/(SS.length-1);
   if(sN>RAMP_S-.03&&sN<RAMP_S+.015&&k.y<.1&&k.v>6){k.vy=6.5+k.v*.28;k.air=0;k.spinAcc=0}
   if(j>=SS.length-3||(sN>.9&&d>SCW)){k.track='main';k.si=Math.floor(SC_U1*MS.length);if(k.sc.in&&k.sc.s<.35){addPts(k,50,k.me?'+50 Abkürzung':null);if(k.me)banner('+50 Abkürzung',true)}k.sc={in:false,s:0};k.u=SC_U1}}
  if(onGround)maxV*=surf;
  const dragC=.012;k.v+=acc*dt;k.v-=k.v*Math.abs(k.v)*dragC*dt*(k.v>maxV?6:1);if(thr===0&&brk===0)k.v-=Math.sign(k.v)*Math.min(Math.abs(k.v),3*dt);k.v=Math.max(-9,Math.min(k.v,Math.max(maxV,k.v-40*dt)));
  const steerF=Math.min(1,Math.abs(k.v)/9)*(1-.3*Math.min(1,Math.abs(k.v)/max))*grip;
  // Drift: Leertaste halten, lenken, Tempo > 12 → Kart stellt sich quer, Spuren + Rauch, nach 1,2 s / 2,4 s Funken; Loslassen = Mini-Turbo (0,5 s / 0,9 s)
  if(k.me&&onGround){const want=keys[' ']&&Math.abs(st)>.2&&Math.abs(k.v)>(k.drift?6:12)&&k.spin<=0&&k.stun<=0&&(k.hop||0)<=0;if(want){if(!k.drift){k.drift=.001;k.driftDir=Math.sign(st)}k.drift+=dt;st=k.driftDir*Math.max(.55,Math.abs(st));if(k.drift>2.4&&Math.random()<.5)puff(k.x-Math.sin(k.h)*1.2,.25,k.z-Math.cos(k.h)*1.2,0xff9a30,1,2.2,.3,.22);else if(k.drift>1.2&&Math.random()<.5)puff(k.x-Math.sin(k.h)*1.2,.25,k.z-Math.cos(k.h)*1.2,0x66c4ff,1,2.2,.3,.22)}
   else if(k.drift){const lvl=k.drift>2.4?2:k.drift>1.2?1:0;if(lvl){k.boost=Math.max(k.boost,lvl===2?.9:.5);if(k.me)flash(lvl===2?'Turbo!':'Mini-Turbo');if(k.char)k.char.play('boost')}k.drift=0}}
  if(k.hop>0)k.hop-=dt;
  if(onGround){k.h+=st*2.3*steerF*dt*Math.sign(k.v||1);k.steer+=(st-k.steer)*Math.min(1,dt*8)}else{k.spinAcc+=st*4.5*dt;k.h+=st*4.5*dt;k.air+=dt}
  if(k.spin>0){k.h+=dt*9;k.spin-=dt}
  k.x+=Math.sin(k.h)*k.v*dt;k.z+=Math.cos(k.h)*k.v*dt;
  // Sprung / Schwerkraft
  if(!onGround||k.vy>0){if(k.vy>3&&!k._jumpAnim){k._jumpAnim=true;if(k.char)k.char.play('jump')}k.vy-=22*dt;k.y+=k.vy*dt;if(k.y<=0){k.y=0;k._jumpAnim=false;if(k.air>.3&&k.char)k.char.play('land');if(k.me&&k.air>.5)camBob=.35;if(k.air>.5){puff(k.x,.3,k.z,0xd9c39a,6,3,.5);if(Math.abs(k.spinAcc)>4.2)addPts(k,20,k.me?'+20 Stunt':null);else if(k.air>.9&&k.me)flash('Sprung!')}k.vy=0;k.air=0;k.spinAcc=0}}
  { const skidOn=onGround&&Math.abs(k.v)>6&&(k.drift>0||(brk&&k.v>10)||k.spin>0);const sx=Math.cos(k.h),sz=-Math.sin(k.h);
    if(skidOn){const bx=k.x-Math.sin(k.h)*1.0,bz=k.z-Math.cos(k.h)*1.0;skid.add(k.name+'L',bx+sx*.8,bz+sz*.8,.28,k.drift>0?.9:.6);skid.add(k.name+'R',bx-sx*.8,bz-sz*.8,.28,k.drift>0?.9:.6)}else{skid.lift(k.name+'L');skid.lift(k.name+'R')}}
  // Charakter-Animation: Grundzustand, Lenken, Ereignisse
  if(k.char){k.char.setBase(Math.abs(k.v)>2?'drive':'idle');k.char.steer(k.drift?k.driftDir*1.2:k.steer);k.char.brake(brk&&k.v>4?1:0);if(k.boost>0&&!k._boostAnim){k._boostAnim=true;k.char.play('boost')}if(k.boost<=0)k._boostAnim=false}
  // Timer
  for(let i=0;i<3;i++)if(k.cd[i]>0)k.cd[i]-=dt;['boost','shield','armor','stun','dash','hitT','smoke','curse','sogT','frenzy','slowT'].forEach(p=>{if(k[p]>0)k[p]-=dt});if(k.ultT>0){k.ultT-=dt;if(k.ultT<=0)k.wave.visible=false}
  if(k.smoke>0)maxV*=.65;
  // Fortschritt
  {const um=uMain(k);k.prog=k.fin?100-k.fin*.001:k.lap+um-(k.lap===1&&!k.half&&um>.85?1:0)} // Startaufstellung (u≈.99 vor der Linie) zählt nicht als fast eine Runde
  // Fallen
  traps.forEach(tr=>{if(tr.owner===k&&tr.t>(tr.kind==='mine'?28:20))return;if(tr.arm>0)return;const dd=(tr.x-k.x)**2+(tr.z-k.z)**2;if(dd<tr.r*tr.r&&k.y<.6){if(tr.kind==='oel'){if(k.spin<=0&&k.hitT<=0&&tr.owner!==k)hit(k,tr.owner,1.1)}else if(tr.kind==='mine'){if(tr.owner!==k||tr.t<28){hit(k,tr.owner,1.4);tr.t=0;ringFx(tr.x,tr.z,0xff6a20);puff(tr.x,.8,tr.z,0xff8a30,16,8,.7,1.3)}}else if(tr.kind==='rauch'){if(tr.owner!==k)k.smoke=.4}}});
  // Münzen / Kisten
  if(!k.fin)coins.forEach(c=>{if(!c.on)return;if((c.x-k.x)**2+(c.z-k.z)**2<2.6&&Math.abs((c.y||1)-k.y-1)<2.2){c.on=false;c.t=9;c.m.visible=false;addPts(k,10,null);if(k.me){studio.spawn('glow',new T.Vector3(c.x,c.y||1,c.z),{life:.3,size:1.2,growth:1.2,opacity:.9});for(let i=0;i<3;i++)studio.spawn('spark',new T.Vector3(c.x,c.y||1,c.z),{velocity:new T.Vector3((Math.random()-.5)*4,2,(Math.random()-.5)*4),life:.35,size:.18,growth:.2,opacity:1})}}});
  if(!k.fin)crates.forEach(c=>{if(!c.on)return;if((c.x-k.x)**2+(c.z-k.z)**2<3.2&&k.y<1.5){c.on=false;c.t=12;c.m.visible=false;const bonus=Math.random()<.4;addPts(k,40,k.me?(bonus?'+40 Kiste · Boost!':'+40 Kiste'):null);if(bonus)k.boost=Math.max(k.boost,1.6);puff(c.x,1,c.z,0xb55cff,14,6,.7,.8);ringFx(c.x,c.z,0xb55cff)}});
  // Modell
  const m=k.m;m.position.set(k.x,k.y,k.z);k.driftVis=(k.driftVis||0)+(((k.drift>0?k.driftDir*.42:0))-(k.driftVis||0))*Math.min(1,dt*6);m.rotation.set(0,k.h+k.driftVis,0);m.rotation.z=-k.steer*.08*Math.min(1,k.v/10)-k.driftVis*.12;m.rotation.x=k.vy*.03;
  const ud=m.userData;const rollDir=ud.glb?-1:1;ud.wheels.forEach((w,i)=>{w.roll.rotation.x+=rollDir*k.v*dt/.4;if(i<2)w.steer.rotation.y=k.steer*.4});
  ud.flames.forEach(f=>{f.visible=false}); // gelbe Auspuffkegel aus – Nitro/Abgas als RenderStudio-Sprites vom echten Auspuff-Anschluss
  {k._flT=(k._flT||0)+dt;const rate=k.boost>0?1/28:thr&&Math.abs(k.v)>2?1/16:0;if(rate&&k._flT>=rate&&ud.flames.length){k._flT=0;const back=new T.Vector3(-Math.sin(k.h),0,-Math.cos(k.h));ud.flames.forEach(f=>{const wp=f.parent.getWorldPosition(new T.Vector3());if(k.boost>0){studio.spawn('flame_blue',wp,{velocity:back.clone().multiplyScalar(5+k.v*.2).add(new T.Vector3(0,.4,0)),life:.2,size:.42,growth:.6,opacity:.95,rotation:Math.atan2(back.x,back.z)});if(Math.random()<.5)studio.spawn('glow',wp,{life:.12,size:.5,growth:.2,opacity:.5})}else studio.spawn('flame_orange',wp,{velocity:back.clone().multiplyScalar(2.5).add(new T.Vector3(0,.6,0)),life:.14,size:.2,growth:.4,opacity:.7,rotation:(Math.random()-.5)*.6})})}}
  if(ud.scarf){ud.scarf.rotation.x=-.3+Math.sin(performance.now()/90)*.25*Math.min(1,k.v/10);ud.scarf2.rotation.x=-.5+Math.sin(performance.now()/90+1)*.4*Math.min(1,k.v/10)}
  const aura=k.shield>0||k.armor>0||k.frenzy>0;const col=k.frenzy>0?0xff4a4a:k.armor>0?0xaab0b8:0x3aa0ff;
  if(k.dome){k.sh.visible=false;k.dome.visible=aura;if(aura){k.dome.traverse(o=>{if(o.isMesh&&/shield/.test(o.material.name))o.material.color.set(col)});k.dome.scale.setScalar(.95*(1+Math.sin(performance.now()/120)*.04))}}
  else{k.sh.visible=aura;if(aura){k.sh.material.color.set(col);k.sh.scale.setScalar(1+Math.sin(performance.now()/120)*.04)}}
  if(k.wave.visible){k.wave.scale.setScalar(1+Math.sin(performance.now()/60)*.15);k.wave.material.opacity=.25+Math.random()*.2}
  // Nähe, Grafikprofil und Untergrund begrenzen den Sprite-Pool-Verbrauch.
  {const rate=R_TRAIL_RATE[qLevel]||R_TRAIL_RATE.hoch,range=qLevel==='niedrig'?34:72,near=k.me||((k.x-cam.position.x)**2+(k.z-cam.position.z)**2)<range*range;
   const trail=near&&onGround&&Math.abs(k.v)>8&&(surf<1||k.drift>0||k.spin>0);
   if(rTrailTick(k,'_trailT',dt,trail?rate[surf<1?0:1]:0)){const sx=Math.cos(k.h),sz=-Math.sin(k.h);k._trailSide=-(k._trailSide||1);const side=k._trailSide*.75;studio.spawn(surf<1?'dust':'smoke',new T.Vector3(k.x-Math.sin(k.h)*1.4+sx*side,.25,k.z-Math.cos(k.h)*1.4+sz*side),{velocity:new T.Vector3(-Math.sin(k.h)*k.v*.12+(Math.random()-.5),.7+Math.random()*.4,-Math.cos(k.h)*k.v*.12+(Math.random()-.5)),life:surf<1?1.1:.8,size:.45+Math.random()*.25,growth:surf<1?2.2:1.9,opacity:surf<1?.55:.5,rotation:Math.random()*6,spin:(Math.random()-.5)*1.5})}
   if(rTrailTick(k,'_driftSparkT',dt,near&&onGround&&k.drift>1.2?rate[2]:0)){const side=k.driftDir*.8,sx=Math.cos(k.h),sz=-Math.sin(k.h);studio.spawn('spark',new T.Vector3(k.x-Math.sin(k.h)*1.3+sx*side,.17,k.z-Math.cos(k.h)*1.3+sz*side),{velocity:new T.Vector3(-Math.sin(k.h)*2+sx*side,.6,-Math.cos(k.h)*2+sz*side),life:.28,size:.19,growth:.6,opacity:.75,fadeIn:false})}
  }
 }
 function stepRockets(dt){for(let i=rockets.length-1;i>=0;i--){const r=rockets[i];r.t-=dt;if(r.tg&&!r.tg.fin){let want=Math.atan2(r.tg.x-r.x,r.tg.z-r.z);let d=want-r.h;while(d>Math.PI)d-=Math.PI*2;while(d<-Math.PI)d+=Math.PI*2;r.h+=Math.max(-3*dt,Math.min(3*dt,d))}
   r.x+=Math.sin(r.h)*r.v*dt;r.z+=Math.cos(r.h)*r.v*dt;r.m.position.set(r.x,.9+Math.sin(r.t*20)*.05,r.z);r.m.rotation.y=r.h;if(r.kind==='stern'){r.m.children[0].rotation.y+=dt*9;r.m.children[0].rotation.x+=dt*5;if(Math.random()<.6)puff(r.x,.9,r.z,0xffd23a,1,.6,.35,.3)}else if(Math.random()<.7)puff(r.x,.9,r.z,0xdddddd,1,.8,.5,.35);
   let boom=false;karts.forEach(k=>{if(k===r.owner)return;if(r.kind==='stern'&&k.hitT>0)return;/* ein Treffer je Sternschnuppen-Fächer */if((k.x-r.x)**2+(k.z-r.z)**2<3.2){hit(k,r.owner,r.kind==='stern'?1.0:1.5);boom=true}});
   if(boom||r.t<=0){if(r.kind==='stern'){puff(r.x,1,r.z,0xffd23a,8,6,.5,.7);if(boom)ringFx(r.x,r.z,0xffd23a)}else{puff(r.x,1,r.z,0xff8a30,16,9,.7,1.3);puff(r.x,1,r.z,0xffd23a,8,6,.5,.8);ringFx(r.x,r.z,0xff6a20)}scene.remove(r.m);rockets.splice(i,1)}}
  // Welle (Hai): läuft 0,8 s nach vorn, wird breiter, wirbelt jeden Gegner einmal herum
  for(let i=waves.length-1;i>=0;i--){const w=waves[i];w.t+=dt;w.x+=Math.sin(w.h)*22*dt;w.z+=Math.cos(w.h)*22*dt;const r=1.5+w.t*3.2;w.m.position.set(w.x,.4,w.z);w.m.scale.setScalar(r);w.m.material.opacity=.7*(1-w.t/.8);
   karts.forEach(k=>{if(k===w.owner||w.done.has(k))return;if((k.x-w.x)**2+(k.z-w.z)**2<r*r&&k.y<1.2){w.done.add(k);hit(k,w.owner,1.0,new T.Vector3(Math.sin(w.h),0,Math.cos(w.h)))}});
   if(w.t>=.8){scene.remove(w.m);w.m.material.dispose();waves.splice(i,1)}}}
 function stepFx(dt){for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.t-=dt;p.m.position.x+=p.vx*dt;p.m.position.y+=p.vy*dt;p.m.position.z+=p.vz*dt;p.vy-=(p.smoke?-.6:3)*dt;p.vx*=1-dt;p.vz*=1-dt;const k=p.t/p.T;p.m.material.opacity=(p.smoke?.38:.75)*k*k*(p.smoke?Math.max(0,Math.min(1,(p.m.position.distanceTo(camPos)-2.2)/2.5)):1);if(p.smoke)p.m.material.rotation+=dt*p.rot;p.m.scale.setScalar(p.grow*(1.5-k));if(p.t<=0){scene.remove(p.m);p.m.material.dispose();parts.splice(i,1)}}
  for(let i=rings.length-1;i>=0;i--){const r=rings[i];r.t+=dt;r.m.scale.setScalar(1+r.t*5);r.m.material.opacity=Math.max(0,.6-r.t*1.5);if(r.t>.4){scene.remove(r.m);rings.splice(i,1)}}
  for(let i=traps.length-1;i>=0;i--){const t=traps[i];t.t-=dt;if(t.arm>0)t.arm-=dt;if(t.kind==='rauch'){const base=t.m.isMesh?1:2.4;t.m.scale.setScalar(base*(1+(9-t.t)*.06));const op=Math.min(.4,t.t*.15);if(t.m.isMesh)t.m.material.opacity=op;else fxOpacity(t.m,op);t.m.position.y=(t.m.isMesh?1.0:.2)+(9-t.t)*.08}if(t.kind==='mine'&&t.blink)t.blink.visible=Math.sin(performance.now()/150)>0;if(t.t<=0){scene.remove(t.m);traps.splice(i,1)}}
  const now=performance.now()/1000;coins.forEach(c=>{if(c.on){c.m.scale.x=1.5*(.12+.88*Math.abs(Math.cos(now*2.5+c.ph)));c.m.position.y=(c.y||1.1)+Math.sin(now*2+c.ph)*.08}else{c.t-=dt;if(c.t<=0){c.on=true;c.m.visible=true}}});crates.forEach(c=>{if(c.on){c.m.material.rotation=Math.sin(now*1.5)*.2;c.m.position.y=1.2+Math.sin(now*2)*.15}else{c.t-=dt;if(c.t<=0){c.on=true;c.m.visible=true}}});}
 function collide(){for(let i=0;i<karts.length;i++)for(let j=i+1;j<karts.length;j++){const a=karts[i],b=karts[j];if(Math.abs(a.y-b.y)>1.2)continue;const dx=b.x-a.x,dz=b.z-a.z;const d=Math.hypot(dx,dz);if(d<2.4&&d>0){const o=(2.4-d)/2;const nx=dx/d,nz=dz/d;let wa=a.ch.body==='buggy'?.6:1,wb=b.ch.body==='buggy'?.6:1;
   const aStill=a.stun>0||Math.abs(a.v)<2,bStill=b.stun>0||Math.abs(b.v)<2;
   if(aStill!==bStill){// ein stehendes Kart wird zur Seite geschoben, das fahrende rutscht vorbei
    const mv=aStill?b:a,st=aStill?a:b;const fx=Math.sin(mv.h),fz=Math.cos(mv.h);const sx=-fz,sz=fx;const sgn=((st.x-mv.x)*sx+(st.z-mv.z)*sz)>=0?1:-1;st.x+=sx*sgn*o*2.2;st.z+=sz*sgn*o*2.2;mv.x-=sx*sgn*o*.4;mv.z-=sz*sgn*o*.4;mv.v*=.985}
   else{a.x-=nx*o*wa;a.z-=nz*o*wa;b.x+=nx*o*wb;b.z+=nz*o*wb;const rel=(a.v-b.v)*.3;a.v-=rel;b.v+=rel}if(a.dash>0&&b.spin<=0)hit(b,a,1.2,new T.Vector3(nx,0,nz));if(b.dash>0&&a.spin<=0)hit(a,b,1.2,new T.Vector3(-nx,0,-nz));
   if(a.frenzy>0&&b.spin<=0&&b.hitT<=0){hit(b,a,1.2,new T.Vector3(nx,0,nz));steal(b,a,30)}if(b.frenzy>0&&a.spin<=0&&a.hitT<=0){hit(a,b,1.2,new T.Vector3(-nx,0,-nz));steal(a,b,30)}}}}
 /* -- Kamera -- */
 const camPos=new T.Vector3(),camLook=new T.Vector3();let camInit=false;
 let camBob=0;const CAMFX=store.get('r_camfx',1);const windStreaks=[];for(let i=0;i<14;i++){const w=new T.Sprite(new T.SpriteMaterial({map:puffT,color:0xffffff,transparent:true,opacity:0,depthWrite:false,depthTest:false}));w.t=Math.random();w.live=false;w.visible=false;w.renderOrder=5;scene.add(w);windStreaks.push(w)} // 0 = ruhige Kamera, 1 = volle Effekte
 function camera(dt){if(window.__camLock){const L=window.__camLock;cam.position.set(L.pos[0],L.pos[1],L.pos[2]);cam.lookAt(L.look[0],L.look[1],L.look[2]);cam.far=2000;cam.updateProjectionMatrix();return}const k=player;const fwd=new T.Vector3(Math.sin(k.h),0,Math.cos(k.h));const right=new T.Vector3(fwd.z,0,-fwd.x);const spd=Math.min(1,Math.abs(k.v)/27);
  const look=(k.drift?k.driftDir*.9:k.steer*.6)*spd*CAMFX; // vorausschauend in Kurven
  const tgt=new T.Vector3(k.x,0,k.z).addScaledVector(fwd,-(5.2-spd*.4*CAMFX)).addScaledVector(right,-look*.6).add(new T.Vector3(0,2.8-spd*.2*CAMFX+k.y*.6,0)); /* schnell = tiefer */const lk=new T.Vector3(k.x,.7+k.y*.8,k.z).addScaledVector(fwd,13).addScaledVector(right,look*2.2);
  if(camBob>0)camBob-=dt;
  if(!camInit){camPos.copy(tgt);camLook.copy(lk);camInit=true}const f=1-Math.pow(.001,dt);camPos.lerp(tgt,f*(k.spin>0?.4:1));camLook.lerp(lk,f);
  cam.position.copy(camPos);bills.forEach(b=>{b.rotation.y=Math.atan2(camPos.x-b.position.x,camPos.z-b.position.z)});karts.forEach(o=>{if(!o.me)o.m.visible=o.m.position.distanceToSquared(camPos)>5.5});if(shake>0){shake-=dt;cam.position.x+=(Math.random()-.5)*shake*.6*CAMFX;cam.position.y+=(Math.random()-.5)*shake*.4*CAMFX}if(camBob>0)cam.position.y-=Math.sin(camBob/.35*Math.PI)*.35*CAMFX;const nowS=performance.now()/1000;if(spd>.3){const vib=(spd-.3)*.02*CAMFX*(k.boost>0?2.2:1);cam.position.y+=Math.sin(nowS*41)*vib;cam.position.x+=Math.sin(nowS*53+1)*vib*.6} // Fahrt-Vibration
  cam.lookAt(camLook);cam.rotation.z+=(k.driftVis||0)*.12*CAMFX-k.steer*.025*spd*CAMFX;
  // Fahrtwind-Streifen: ziehen bei hohem Tempo an der Kamera vorbei (radial zum Fluchtpunkt)
  cam.updateMatrixWorld();{const on=Math.max(0,(spd-.55)/.45)*CAMFX+(k.boost>0?.6*CAMFX:0);windStreaks.forEach((w,i)=>{if(on<=0){w.visible=false;return}w.visible=true;w.t+=dt*(2.2+spd*1.6);if(w.t>1||!w.live){w.t=0;w.live=true;w.ox=(Math.random()-.5)*7;w.oy=Math.random()*3.2-.2;w.len=1.2+Math.random()*2}const z=14-w.t*18;w.position.copy(camPos).addScaledVector(fwd,z).addScaledVector(right,w.ox).add(new T.Vector3(0,w.oy,0));w.scale.set(.035,w.len*(.7+spd*.6),1);const v=w.position.clone().project(cam);w.material.rotation=Math.atan2(v.y,v.x)-Math.PI/2;w.material.opacity=on*.16*Math.sin(w.t*Math.PI)})}
  const fov=60+spd*12*CAMFX+(k.boost>0?7*CAMFX:0);cam.fov+=(fov-cam.fov)*Math.min(1,dt*4);cam.updateProjectionMatrix();skyCyl.position.x=cam.position.x;skyCyl.position.z=cam.position.z;
  sun.position.set(k.x+SUN.x*95,SUN.y*95,k.z+SUN.z*95);sun.target.position.set(k.x,0,k.z);sky.position.set(k.x,0,k.z);
  if(eclipse>0||eclipseVis>0){eclipse=Math.max(0,eclipse-dt);const want=eclipse>0?1:0;eclipseVis+=(want-eclipseVis)*Math.min(1,dt*3);sun.intensity=sunI0*(1-.72*eclipseVis);hemi.intensity=hemiI0*(1-.55*eclipseVis);const d=H('hdark');if(d)d.style.opacity=eclipseVis*.75;if(eclipseVis<.01&&eclipse<=0)eclipseVis=0}}
 let eclipse=0,eclipseVis=0;
 /* -- Ablauf -- */
 function finishRace(){if(finished)return;finished=true;state='done';const p=player;const pl=rank(p);if(p.char)p.char.play(pl===1?'win':'lose');banner(pl===1?'Sieg!':pl===2?'2. Platz!':pl===3?'3. Platz!':'Ziel!',true);
  const bonus=[300,200,120,60,30][pl-1]||0;p.pts+=bonus;
  setTimeout(()=>{if(tok!==gameToken)return;const order=[...karts].sort((a,b)=>b.prog-a.prog);
   modal(`<h2>${pl===1?'Gewonnen!':'Platz '+pl+' von 5'}</h2><p>Zeit: ${H('htime').textContent} · ${p.pts} Punkte (inkl. ${bonus} Platz-Bonus)</p><div class="rend">${order.map((k,i)=>`<div class="${k.me?'me':''}" style="--c:${k.ch.ui}"><b>${i+1}.</b><i></i>${k.me?'Du ('+k.ch.name+')':k.name}<span>${k.pts} P</span></div>`).join('')}</div><div class="row"><button class="btn ghost" style="color:var(--ink)" id="ev">Weiter zuschauen</button><button class="btn paper" id="el">Fahrer wechseln</button><button class="btn" id="ea">Nochmal</button></div>`,
    b=>{$('#ev',b).onclick=closeModal;$('#el',b).onclick=()=>{closeModal();rallye()};$('#ea',b).onclick=()=>{closeModal();startRennen(charId,diff)}})},2200)}
 function sim(dt){
  if(state==='count'){countT-=dt;const c=H('hcnt');const n=Math.ceil(countT);if(countT>0.4){c.textContent=n>3?'':n;c.className='cnt'}else{c.textContent='LOS!';c.className='cnt go';if(countT<=0){state='race';c.textContent='';raceT=0}}}
  if(state==='race'||state==='done'){raceT+=dt;karts.forEach(k=>stepKart(k,dt));collide();stepRockets(dt)}
  const nowA=performance.now();anims.forEach(f=>f(nowA));stepFx(dt);studio.update(dt);aim();camera(dt);treeInst.forEach(i=>i.update(cam,nowA));bushInst.forEach(i=>i.update(cam,nowA));rockInst.forEach(i=>i.update(cam,nowA));mountInst.forEach(i=>i.update(cam,nowA));crystalInst.forEach(c=>c.inst.update(cam,nowA));plantInst.forEach(i=>i.update(cam,nowA));karts.forEach(k=>{if(k.char)k.char.update(dt);if(k.blob)k.blob.set(k.x,k.y,k.z,k.h)});hudT+=dt;if(hudT>.1){hudT=0;hud()}}
 const post=makePost(T,renderer,scene,cam);let usePost=Q0.post;const draw=()=>{for(const k of karts)if(k.lod)k.lod.update(k.m.position.distanceTo(cam.position),qLevel);if(usePost)post.render();else renderer.render(scene,cam)};
 // Grafikprofil live anwenden (Pixelverhältnis, Nachbearbeitung, Schatten); Vegetationsdichte erst beim nächsten Start
 function applyQ(level){const q=RQUAL[level];if(!q)return;qLevel=level;renderer.setPixelRatio(Math.min(q.pr,devicePixelRatio||1));renderer.setSize(innerWidth,innerHeight,false);post.resize();usePost=q.post;
  const sh=q.shadow>0;if(renderer.shadowMap.enabled!==sh){renderer.shadowMap.enabled=sh;scene.traverse(o=>{if(o.isMesh&&o.material)o.material.needsUpdate=true})}
  if(sh&&sun.shadow.mapSize.x!==q.shadow){sun.shadow.mapSize.set(q.shadow,q.shadow);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}
  const f=H('hfps');if(f)f.dataset.q=level}
 let fpsN=0,fpsT=0,fpsNow=0,autoT=0;
 // FPS-Limiter (30/60/120/∞, Standard 60): Frames unterhalb des Intervalls werden übersprungen – spart GPU/Lüfter; Simulation läuft mit echter dt.
 const FPS_CAP=Number(store.get('r_fps','60'))||0;const frameMin=FPS_CAP?1000/FPS_CAP-1.5:0;let lastDraw=0;
 // Perf-Recorder: Frame-Zeiten, Draw Calls, Dreiecke, Spitzen mit Streckenposition (window.__perf.report())
 const perf={frames:[],spikes:[],on:false,start(){this.frames=[];this.spikes=[];this.on=true},report(){const f=this.frames;if(!f.length)return null;const srt=f.map(x=>x.ms).sort((a,b)=>a-b);const q=p=>srt[Math.min(srt.length-1,Math.floor(srt.length*p))];const avg=srt.reduce((a,b)=>a+b,0)/srt.length;return {frames:f.length,avgMs:+avg.toFixed(2),p50:+q(.5).toFixed(2),p95:+q(.95).toFixed(2),p99:+q(.99).toFixed(2),maxMs:+srt[srt.length-1].toFixed(1),avgCalls:Math.round(f.reduce((a,b)=>a+b.calls,0)/f.length),maxCalls:Math.max(...f.map(x=>x.calls)),avgTris:Math.round(f.reduce((a,b)=>a+b.tris,0)/f.length),spikes:this.spikes.slice(0,25)}}};
 renderer.info.autoReset=false;
 function loop(){if(!alive)return;requestAnimationFrame(loop);const now=performance.now();if(document.hidden){last=now;return}let dt=Math.min(.05,(now-last)/1000);last=now;sim(dt);
  if(frameMin&&now-lastDraw<frameMin)return; /* Frame auslassen (Limiter) */ const tDraw=performance.now();renderer.info.reset();draw();const ms=performance.now()-tDraw;lastDraw=now;drawAvg+=(ms-drawAvg)*.05;
  if(perf.on){const inf=renderer.info.render;const rec={ms:now-last0,draw:ms,calls:inf.calls,tris:inf.triangles,si:player.si,v:Math.round(player.v*3.6)};perf.frames.push(rec);if(now-last0>40&&perf.spikes.length<200)perf.spikes.push({t:+(raceT).toFixed(1),ms:+(now-last0).toFixed(1),draw:+ms.toFixed(1),si:player.si,calls:inf.calls,tris:inf.triangles,live:studio.live,parts:parts.length})}
  fpsN++;fpsT+=(now-last0);last0=now;if(fpsT>1000){fpsNow=Math.round(fpsN*1000/fpsT);fpsN=0;fpsT=0;const f=H('hfps');if(f)f.textContent=fpsNow+' fps · '+drawAvg.toFixed(1)+' ms · Grafik: '+qLevel+(qSel==='auto'?' (auto)':'');
   if(qSel==='auto'&&state==='race'){autoT++;const ix=RQ_ORDER.indexOf(qLevel);/* Auto-Grafik nach Render-Zeit (nicht fps, die der Limiter deckelt): >15 ms runter, <5,5 ms rauf */if((fpsNow<45||drawAvg>15)&&ix>0&&autoT>=2){applyQ(RQ_ORDER[ix-1]);autoT=0;toast('Grafik automatisch auf „'+qLevel+'“ gesetzt ('+drawAvg.toFixed(1)+' ms/Frame)')}else if(drawAvg<5.5&&ix<RQ_ORDER.length-1&&autoT>=6){applyQ(RQ_ORDER[ix+1]);autoT=0}}}}
 let last0=performance.now(),drawAvg=8;
 const onResize=()=>{renderer.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();post&&post.resize()};addEventListener('resize',onResize);
 const api={destroy(){if(!alive)return;alive=false;removeEventListener('keydown',onKey);removeEventListener('keyup',onKey);removeEventListener('blur',releaseKeys);document.removeEventListener('visibilitychange',touchVis);releaseKeys();removeEventListener('pointermove',onMove);removeEventListener('resize',onResize);post&&post.dispose();studio.dispose();skid.dispose();grandstand.dispose();scenery.dispose();stadiumMasts&&stadiumMasts.dispose();roadLines.forEach(m=>{scene.remove(m);m.geometry.dispose()});roadPaint.dispose();treeInst.forEach(i=>i.dispose());rockInst.forEach(i=>i.dispose());mountInst.forEach(i=>i.dispose());crystalInst.forEach(c=>c.inst.dispose());plantInst.forEach(i=>i.dispose());bushInst.forEach(i=>i.dispose());karts.forEach(k=>{k.lod&&k.lod.dispose();k.char&&k.char.dispose();k.blob&&k.blob.dispose()});renderer.dispose();el.remove();document.body.classList.remove('has3d','rallye-race');const i=SCENES.indexOf(api);i>=0&&SCENES.splice(i,1)}};SCENES.push(api);
 // Debug-Gruppen (Fehlersuche schwarze Rechtecke): window.__dbg.hide('sprites'), .show('sprites'), .list()
 const DBG_CLASSES={sprites:o=>o.isSprite,bills:o=>bills.includes(o),instanced:o=>o.isInstancedMesh,transparent:o=>o.isMesh&&!o.isInstancedMesh&&o.material&&o.material.transparent,alphatest:o=>o.isMesh&&o.material&&o.material.alphaTest>0,karts:o=>karts.some(k=>k.m===o),water:o=>o.isMesh&&o.material&&o.material.userData&&o.material.userData.sh,planes:o=>o.isMesh&&o.geometry&&o.geometry.type==='PlaneGeometry',basic:o=>o.isMesh&&o.material&&o.material.type==='MeshBasicMaterial',coins:o=>coins.some(c=>c.m===o),crates:o=>crates.some(c=>c.m===o),wind:o=>windStreaks.includes(o),smoke:o=>parts.some(q=>q.m===o)};
 const dbgHidden={};window.__dbg={classes:Object.keys(DBG_CLASSES),list(){const out={};scene.traverse(o=>{for(const [n,f] of Object.entries(DBG_CLASSES))if(f(o))out[n]=(out[n]||0)+1});return out},hide(n){const f=DBG_CLASSES[n];if(!f)return 'unknown';const arr=dbgHidden[n]=dbgHidden[n]||[];scene.traverse(o=>{if(f(o)&&o.visible){o.visible=false;arr.push(o)}});return arr.length},show(n){(dbgHidden[n]||[]).forEach(o=>o.visible=true);dbgHidden[n]=[]},showAll(){Object.keys(dbgHidden).forEach(n=>this.show(n))},shadows(b){renderer.shadowMap.enabled=b;scene.traverse(o=>{if(o.material)o.material.needsUpdate=true})},
  // Liste aller kameraausgerichteten/transparenten Objekte mit Materialdaten
  dump(){const out=[];scene.traverse(o=>{if(!(o.isSprite||o.isMesh))return;const m=o.material;if(!m)return;if(!(o.isSprite||m.transparent||m.alphaTest>0||bills.includes(o)))return;const img=m.map&&m.map.image;out.push({t:o.type,geo:o.geometry&&o.geometry.type,mat:m.type,map:m.map?(img?(img.width||img.naturalWidth)+'x'+(img.height||img.naturalHeight)+(img.src?' '+img.src.split('/').pop():' canvas'):'NOIMG'):'none',tr:m.transparent,at:m.alphaTest,dw:m.depthWrite,dt:m.depthTest,op:m.opacity,bl:m.blending,vis:o.visible,sc:o.scale.toArray().map(v=>+v.toFixed(2)),pos:o.getWorldPosition(new T.Vector3()).toArray().map(v=>+v.toFixed(1))})});return out}};
 window.__perf=perf;window.__rennen={karts,player,useAb,useUlt,skid,treeInst,bushInst,rockInst,terrH,WORLD,applyQ,MS,WF,renderer,get fps(){return fpsNow},get qLevel(){return qLevel},traps,rockets,scene,cam,canvas:el,get glbFailed(){return glbFailed},get state(){return state},keys,addPts,MS,SS,sim,render(){hud();draw()},renderOnly(){draw()},step(sec){for(let i=0;i<sec*60;i++)sim(1/60);hud();draw()}};
 addMsg(null,`Rennen gestartet: ${me.name} gegen ${botChars.map(c=>c.name).join(', ')}. 3 Runden – viel Glück!`,1);
 hud();loop();scrollTo(0,0)}
