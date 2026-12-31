{
/* ===== Basis ===== */
// Touch-Erkennung: html.touch auf Geräten mit Touchscreen oder ab der ersten Berührung (pointer:coarse allein ist nicht zuverlässig, z. B. Tablets mit Stift/Tastatur)
(()=>{const on=()=>document.documentElement.classList.add('touch');try{if(matchMedia('(pointer:coarse)').matches||matchMedia('(hover:none)').matches||navigator.maxTouchPoints>0||'ontouchstart' in window)on()}catch(e){}addEventListener('pointerdown',e=>{if(e.pointerType==='touch')on()},{capture:true,passive:true})})();
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const rnd=n=>Math.floor(Math.random()*n), pick=a=>a[rnd(a.length)];
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store={get(k,d){try{const v=localStorage.getItem('spieltisch.'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('spieltisch.'+k,JSON.stringify(v))}catch(e){}}};
const app=$('#app');
let me={name:store.get('name','Du'),color:'#b8352b'};
const BOTS=[{name:'Lena',color:'#2d5f9e'},{name:'Max',color:'#3f8a52'},{name:'Tom',color:'#c8961c'}];
const DIFF={easy:'Leicht',medium:'Mittel',hard:'Schwer'};
const av=(p,sz)=>`<span class="av" style="background:${p.color};${sz?`width:${sz}px;height:${sz}px`:''}">${esc(p.name[0]).toUpperCase()}</span>`;
let gameToken=0; // erhöht sich bei jedem Spielwechsel, alte Bot-Schleifen hören dann auf

/* ===== Modal / Toast / Effekte ===== */
function modal(html,bind){$('#modalBox').innerHTML=html;$('#modal').classList.remove('hidden');bind&&bind($('#modalBox'));const f=$('#modalBox input,#modalBox button');f&&f.focus()}
function closeModal(){$('#modal').classList.add('hidden')}
$('#modal').addEventListener('click',e=>{if(e.target.id==='modal'&&!$('#modal').dataset.lock)closeModal()});
let toastT;function toast(t){let el=$('#toast');if(!el){el=document.createElement('div');el.id='toast';document.body.append(el)}el.textContent=t;el.classList.remove('hidden');clearTimeout(toastT);toastT=setTimeout(()=>el.classList.add('hidden'),2600)}
function stamp(t){const d=document.createElement('div');d.className='stamp';d.textContent=t;document.body.append(d);setTimeout(()=>d.remove(),1150)}
function pawnSVG(c){return `<svg viewBox="0 0 40 52"><ellipse cx="20" cy="48" rx="15" ry="4" fill="rgba(0,0,0,.25)"/><path d="M8 47c0-9 5-15 8-19-3-2-5-5-5-9a9 9 0 0 1 18 0c0 4-2 7-5 9 3 4 8 10 8 19z" fill="${c}"/><path d="M8 47c0-9 5-15 8-19-3-2-5-5-5-9a9 9 0 0 1 18 0c0 4-2 7-5 9 3 4 8 10 8 19z" fill="url(#gl)" /><defs><radialGradient id="gl" cx=".35" cy=".25" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></radialGradient></defs></svg>`}
function fxShow(inner,ms){return new Promise(res=>{const d=document.createElement('div');d.id='fx';d.innerHTML=`<div class="stage">${inner}</div>`;document.body.append(d);setTimeout(()=>{d.style.transition='opacity .2s';d.style.opacity=0;setTimeout(()=>{d.remove();res()},200)},ms)})}
function fxKick(att,vic,victimName){
  return fxShow(`<div style="position:absolute;inset:0;background:radial-gradient(ellipse at 50% 30%,#f1e2bf,#cdb184)"></div>
  <div style="position:absolute;left:0;right:0;top:58%;height:22%;display:flex;justify-content:center;gap:4%">${'<i style="width:16%;aspect-ratio:1;border-radius:50%;background:#fffaf0;box-shadow:inset 0 -3px 4px rgba(0,0,0,.25),0 0 0 3px #6b4a2a"></i>'.repeat(5)}</div>
  <div class="kv" style="position:absolute;width:24%;left:52%;top:26%">${pawnSVG(vic)}</div>
  <div class="ka" style="position:absolute;width:24%;left:-30%;top:26%">${pawnSVG(att)}</div>
  <div class="cap">Rausgeworfen!</div>`,1700)}
function fxHit(){return fxShow(`<div style="position:absolute;inset:0;background:linear-gradient(#5b8db3,#1d4f73)"></div>
  <svg viewBox="0 0 400 300" style="position:absolute;inset:0;width:100%;height:100%" class="shake"><path d="M60 170h280l-30 40H95z" fill="#59636a"/><rect x="150" y="135" width="90" height="35" rx="4" fill="#7b868d"/><rect x="185" y="105" width="20" height="32" fill="#6a747a"/>
  <path d="M0 205q25-12 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0v95H0z" fill="#1d4f73" opacity=".9"/>
  <g class="boom"><circle r="60" fill="#ffd36b"/><circle r="40" fill="#ff8a3d"/><circle r="22" fill="#fff3c4"/></g>
  <g class="smoke"><circle cx="230" cy="110" r="22" fill="#555"/><circle cx="255" cy="95" r="16" fill="#666"/></g></svg>
  <div class="cap">Treffer!</div>`,1150)}
function fxSunk(name){return fxShow(`<div style="position:absolute;inset:0;background:linear-gradient(#4f7fa5,#163f5e)"></div>
  <svg viewBox="0 0 400 300" style="position:absolute;inset:0;width:100%;height:100%"><g class="sink"><path d="M60 170h280l-30 40H95z" fill="#4c555b"/><rect x="150" y="135" width="90" height="35" rx="4" fill="#687379"/><rect x="185" y="105" width="20" height="32" fill="#5c656b"/><circle cx="260" cy="150" r="14" fill="#ff8a3d" class="burn"/></g>
  <g class="bub" fill="none" stroke="#d6ecff" stroke-width="2"><circle cx="180" cy="250" r="5"/><circle cx="210" cy="265" r="7"/><circle cx="240" cy="255" r="4"/></g>
  <path d="M0 200q25-12 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0v100H0z" fill="#163f5e"/></svg>
  <div class="cap">Versenkt!<div style="font:700 16px 'Nunito Sans'">${esc(name)}</div></div>`,1900)}

/* ===== Chat, Sprache, Kamera ===== */
const chat={open:false,unread:0,voice:false,cam:false,players:[]};
const LINES={
 greet:['Hi! Viel Glück 🍀','Hallo zusammen!','Na, bereit?','Auf geht’s!'],
 kicked:['Nein! 😤','Das gibt Rache!','Ernsthaft?!','Na warte…','Ich war fast im Ziel!'],
 kicks:['Sorry, nicht sorry 😄','Tschüss!','Ab nach Hause!','Hehe.'],
 reply:['😄','Gleich bist du dran!','Konzentrier dich lieber aufs Spiel 😉','Haha','Stimmt!','Mal sehen…'],
 win:['GG! Gut gespielt.','Hehe, gewonnen!'],lose:['Glückwunsch!','Revanche?','Nächstes Mal krieg ich dich.'],
 hit:['Treffer! 🎯','Volltreffer!'],sunkMine:['Mein Schiff! 😭','Nicht der!','Autsch.'],
 mill:['Mühle! 😏','Zack, Mühle.'],millMine:['Hey, meine Steine!','Gemein!'],check:['Schach!','Pass auf deinen König auf.'],
 good:['Nicht schlecht!','Starker Wurf!','Wow.'],mau:['Mau!'],maumau:['Clash! 🎉 Alle weg!']};
function addMsg(p,text,sys){const m=document.createElement('div');if(sys){m.className='msg sys';m.textContent=text}else{m.className='msg'+(p===me?' me':'');m.innerHTML=`${av(p)}<div class="b"><b>${esc(p.name)}</b>${esc(text)}</div>`}
 $('#msgs').append(m);$('#msgs').scrollTop=1e6;if(!chat.open&&!sys){chat.unread++;$('#chatBadge').textContent=chat.unread;$('#chatBadge').classList.remove('hidden')}}
function say(p,kind,prob=1){if(!p||p===me||p.human||Math.random()>prob)return;setTimeout(()=>addMsg(p,pick(LINES[kind])),300+rnd(700))}
function setChatPlayers(ps){chat.players=ps;renderVoice();renderCams()}
$('#chatFab').onclick=()=>{chat.open=!chat.open;$('#chat').classList.toggle('hidden',!chat.open);if(chat.open){chat.unread=0;$('#chatBadge').classList.add('hidden');$('#chatIn').focus()}};
$('#chatClose').onclick=()=>$('#chatFab').click();
$('#chatForm').onsubmit=e=>{e.preventDefault();const t=$('#chatIn').value.trim();if(!t)return;addMsg(me,t);$('#chatIn').value='';const bots=chat.players.filter(p=>p!==me);if(bots.length)say(pick(bots),'reply',.8)};
function renderVoice(){const b=$('#voiceBar');$('#micBtn').classList.toggle('on',chat.voice);b.classList.toggle('hidden',!chat.voice);if(!chat.voice)return;
 const ps=[me,...chat.players.filter(p=>p!==me)];
 b.innerHTML=`<b>Sprachchat</b> · Vorschau<div class="ppl">${ps.map((p,i)=>`<span title="${esc(p.name)}" class="vp" data-i="${i}">${av(p)}</span>`).join('')}</div><small>So sieht es aus, wenn ihr redet: Wer spricht, leuchtet grün. Echtes Mikrofon und Kamera laufen später über den Server (WebRTC). In dieser Vorschau sind sie gesperrt.</small>`}
setInterval(()=>{if(!chat.voice)return;$$('#voiceBar .vp .av').forEach((a,i)=>a.classList.toggle('spk',i>0&&Math.random()<.3))},1200);
$('#micBtn').onclick=()=>{chat.voice=!chat.voice;renderVoice();if(chat.voice)addMsg(null,'Du bist dem Sprachchat beigetreten (Vorschau).',1)};
function renderCams(){const c=$('#cams');$('#camBtn').classList.toggle('on',chat.cam);c.classList.toggle('hidden',!chat.cam);if(!chat.cam)return;
 c.innerHTML=[me,...chat.players.filter(p=>p!==me)].map(p=>`<div class="cam">${av(p,44)}<span>${esc(p.name)}</span></div>`).join('')}
$('#camBtn').onclick=()=>{chat.cam=!chat.cam;renderCams();if(chat.cam)toast('Kamera-Vorschau: Hier erscheinen später die Webcam-Bilder.')};

/* ===== Login ===== */
function renderLogin(){$('#loginBtn').textContent=me.name==='Du'?'Anmelden':me.name}
$('#loginBtn').onclick=()=>modal(`<h2>Anmelden</h2><p>Vorschau: Hier kommt später das echte Konto mit E-Mail und Passwort hin. Für jetzt reicht dein Spielername.</p>
 <form id="lf"><label for="ln">Spielername</label><input id="ln" maxlength="14" value="${esc(me.name==='Du'?'':me.name)}" placeholder="z. B. Sebi"><div class="row"><button type="button" class="btn ghost" style="color:var(--ink)" id="lc">Abbrechen</button><button class="btn">Speichern</button></div></form>`,
 b=>{$('#lc',b).onclick=closeModal;$('#lf',b).onsubmit=e=>{e.preventDefault();const v=$('#ln',b).value.trim().slice(0,14);me.name=v||'Du';store.set('name',me.name);renderLogin();closeModal();toast('Hallo '+me.name+'!')}});
renderLogin();

/* ===== Spiele-Katalog ===== */
const felt=c=>`<rect width="200" height="120" fill="${c||'#1f4d32'}"/>`;
const dieSVG=(x,y,r,n)=>{const P={1:[[0,0]],2:[[-1,-1],[1,1]],3:[[-1,-1],[0,0],[1,1]],4:[[-1,-1],[1,-1],[-1,1],[1,1]],5:[[-1,-1],[1,-1],[0,0],[-1,1],[1,1]],6:[[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]]};return `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-17" y="-17" width="34" height="34" rx="7" fill="#fbf6ea"/>${P[n].map(([a,b])=>`<circle cx="${a*9}" cy="${b*9}" r="3.4" fill="#222"/>`).join('')}</g>`};
const ART={
 wuerfel:`<svg viewBox="0 0 200 120">${felt()}${dieSVG(62,60,-14,5)}${dieSVG(105,45,10,3)}${dieSVG(140,78,-4,6)}</svg>`,
 ludo:`<svg viewBox="0 0 200 120">${felt('#d9c49a')}<g transform="translate(55 5)">${[[0,0,'#b8352b'],[70,0,'#2d5f9e'],[70,70,'#3f8a52'],[0,70,'#d9a520']].map(([x,y,c])=>`<rect x="${x}" y="${y}" width="40" height="40" rx="8" fill="${c}" opacity=".85"/>`).join('')}<rect x="40" y="0" width="30" height="110" fill="#fffaf0"/><rect x="0" y="40" width="110" height="30" fill="#fffaf0"/><circle cx="55" cy="55" r="9" fill="#6b4a2a"/></g></svg>`,
 maumau:`<svg viewBox="0 0 200 120">${felt()}${[[-24,'♥','#b8352b','7'],[-8,'♠','#222','B'],[8,'♦','#b8352b','A'],[24,'♣','#222','8']].map(([r,s,c,t])=>`<g transform="translate(100 120) rotate(${r}) translate(-24 -100)"><rect width="48" height="68" rx="6" fill="#fffaf0" stroke="#0003"/><text x="6" y="17" font-size="14" font-weight="700" fill="${c}">${t}</text><text x="24" y="48" font-size="26" text-anchor="middle" fill="${c}">${s}</text></g>`).join('')}</svg>`,
 schach:`<svg viewBox="0 0 200 120">${felt('#5a3a22')}<g transform="translate(40 0)">${Array.from({length:24},(_,i)=>`<rect x="${(i%6)*20}" y="${Math.floor(i/6)*30}" width="20" height="30" fill="${(i%6+Math.floor(i/6))%2?'#a97a4f':'#ecd8b2'}"/>`).join('')}</g><text x="100" y="92" font-size="78" text-anchor="middle" fill="#fbf4e4" stroke="#000" stroke-width="1.5" font-family="DejaVu Sans,Segoe UI Symbol,serif">♞&#xFE0E;</text></svg>`,
 muehle:`<svg viewBox="0 0 200 120">${felt('#d8b98a')}<g fill="none" stroke="#3b2414" stroke-width="2.5"><rect x="45" y="8" width="110" height="104"/><rect x="65" y="27" width="70" height="66"/><rect x="85" y="45" width="30" height="30"/><path d="M100 8v37M100 75v37M45 60h40M115 60h40"/></g><circle cx="45" cy="8" r="8" fill="#f3ead6" stroke="#0004"/><circle cx="100" cy="8" r="8" fill="#f3ead6" stroke="#0004"/><circle cx="155" cy="8" r="8" fill="#f3ead6" stroke="#0004"/><circle cx="65" cy="93" r="8" fill="#2a1a10"/><circle cx="135" cy="27" r="8" fill="#2a1a10"/></svg>`,
 schiffe:`<svg viewBox="0 0 200 120">${felt('#1f5172')}<g stroke="#ffffff22">${Array.from({length:11},(_,i)=>`<path d="M${i*20} 0v120M0 ${i*12}h200"/>`).join('')}</g><path d="M40 70h110l-14 18H52z" fill="#7b868d"/><rect x="80" y="55" width="40" height="15" fill="#8e989f"/><circle cx="150" cy="40" r="14" fill="#ff8a3d"/><circle cx="150" cy="40" r="7" fill="#ffd36b"/></svg>`,
 rallye:`<svg viewBox="0 0 200 120">${felt('#6b4526')}<path d="M10 90C40 20 90 110 120 50S190 30 190 90" fill="none" stroke="#efe3c8" stroke-width="18" stroke-linecap="round" opacity=".9"/><g transform="translate(95 62) rotate(-30)"><rect x="-14" y="-8" width="28" height="16" rx="5" fill="#b8352b"/><rect x="-4" y="-6" width="9" height="12" rx="2" fill="#fff8"/></g></svg>`,
 vier:`<svg viewBox="0 0 200 120">${felt('#2d5f9e')}${Array.from({length:18},(_,i)=>`<circle cx="${40+(i%6)*24}" cy="${25+Math.floor(i/6)*32}" r="9" fill="${[2,7,8,13,14,15].includes(i)?(i%2?'#d9a520':'#b8352b'):'#163f5e'}"/>`).join('')}</svg>`,
 ttt:`<svg viewBox="0 0 200 120">${felt('#e0c9a0')}<g stroke="#3b2414" stroke-width="5"><path d="M78 15v90M122 15v90M45 45h110M45 75h110"/></g><g stroke="#b8352b" stroke-width="8" stroke-linecap="round"><path d="M52 22l16 16M68 22l-16 16M96 52l16 16M112 52l-16 16M140 82l16 16M156 82l-16 16"/></g><circle cx="144" cy="30" r="9" fill="none" stroke="#2d5f9e" stroke-width="7"/><circle cx="60" cy="90" r="9" fill="none" stroke="#2d5f9e" stroke-width="7"/></svg>`,
 dame:`<svg viewBox="0 0 200 120">${felt('#5a3a22')}${[[60,40,'#b8352b'],[100,40,'#b8352b'],[80,80,'#222'],[140,80,'#222']].map(([x,y,c])=>`<circle cx="${x}" cy="${y}" r="16" fill="${c}" stroke="#fff6" stroke-width="3"/>`).join('')}</svg>`,
 backgammon:`<svg viewBox="0 0 200 120">${felt('#c9a878')}${Array.from({length:8},(_,i)=>`<path d="M${20+i*22} 0l11 50 11-50z" fill="${i%2?'#6b4a2a':'#efe3c8'}"/><path d="M${20+i*22} 120l11-50 11 50z" fill="${i%2?'#efe3c8':'#6b4a2a'}"/>`).join('')}</svg>`,
 handel:`<svg viewBox="0 0 200 120">${felt('#d9c49a')}<rect x="30" y="15" width="140" height="90" fill="none" stroke="#6b4a2a" stroke-width="10"/><path d="M85 75v-22l15-12 15 12v22z" fill="#3f8a52"/><path d="M120 75v-15l9-8 9 8v15z" fill="#b8352b"/></svg>`,
 word:`<svg viewBox="0 0 200 120">${felt('#d9c49a')}${['W','O','R','D'].map((l,i)=>`<g transform="translate(${38+i*32} ${40+(i%2)*8})"><rect width="28" height="28" rx="4" fill="#f3ead6" stroke="#6b4a2a"/><text x="14" y="20" text-anchor="middle" font-size="17" font-weight="700" fill="#2b1d12">${l}</text></g>`).join('')}</svg>`,
 halma:`<svg viewBox="0 0 200 120">${felt('#5a3a22')}<path d="M100 8l22 38h44l-22 38 22 38h-44l-22 38-22-38H34l22-38-22-38h44z" transform="scale(1 .58) translate(0 30)" fill="#e9d9b4"/>${[[100,30,'#b8352b'],[80,60,'#2d5f9e'],[120,60,'#3f8a52'],[100,88,'#d9a520']].map(([x,y,c])=>`<circle cx="${x}" cy="${y}" r="7" fill="${c}"/>`).join('')}</svg>`,
 memory:`<svg viewBox="0 0 200 120">${felt()}${[[30,'🎲'],[75,''],[120,'🎲'],[165,'']].map(([x,s])=>`<g transform="translate(${x-18} 30)"><rect width="36" height="50" rx="5" fill="${s?'#fffaf0':'#2f6b3f'}" stroke="#f3ead6" stroke-width="2"/><text x="18" y="33" text-anchor="middle" font-size="20">${s}</text></g>`).join('')}</svg>`,
 karten:`<svg viewBox="0 0 200 120">${felt()}<text x="100" y="80" text-anchor="middle" font-size="54" fill="#f3ead6">♠ ♥</text></svg>`};
const GAMES=[
 {id:'wuerfel',name:'Dice Lounge',d:'Fünf Würfel, drei Würfe, 13 Kategorien.',max:4},
 {id:'ludo',name:'Race & Roll',d:'Alle Figuren ins Ziel – und andere rauswerfen.',max:4,fixed:4},
 {id:'maumau',name:'Color Clash',d:'Farbe auf Farbe, Bild auf Bild. 7, 8 und Bube.',max:4},
 {id:'schach',name:'Schach',d:'Der Klassiker. Du spielst Weiß.',max:2,fixed:2},
 {id:'muehle',name:'Mühle',d:'Setzen, ziehen, springen – drei in einer Reihe.',max:2,fixed:2},
 {id:'schiffe',name:'Fleet Battle',d:'Finde die Flotte, bevor sie deine findet.',max:2,fixed:2},
 {id:'vier',name:'Connect Four Lines',d:'Steine einwerfen, vier in eine Reihe bringen.',max:2,fixed:2},
 {id:'memory',name:'Match Pairs',d:'Karten aufdecken, Paare finden, gut merken.',max:4},
 {id:'ttt',name:'Tic Tac Toe',d:'Drei in einer Reihe – schnell und klassisch.',max:2,fixed:2}];
const SOON=[['handel','Property Empire'],['word','Word Masters'],['dame','Dame'],['backgammon','Backgammon'],['karten','Rommé & Skat'],['halma','Sternhalma']];
const gname=id=>GAMES.find(g=>g.id===id).name;

/* ===== Lobby ===== */
let ROOMS=[
 {id:'r1',name:'Feierabend-Runde',game:'ludo',host:{name:'Jana',color:'#8a4fb0'},players:[{name:'Jana',color:'#8a4fb0'},{name:'Kai',color:'#2d5f9e'}],max:4},
 {id:'r2',name:'Schach am Abend',game:'schach',host:{name:'Ole',color:'#3f8a52'},players:[{name:'Ole',color:'#3f8a52'}],max:2},
 {id:'r3',name:'Familien-Clash',game:'maumau',host:{name:'Mia',color:'#c8961c'},players:[{name:'Mia',color:'#c8961c'},{name:'Paul',color:'#2d5f9e'},{name:'Lea',color:'#b8352b'}],max:4},
 {id:'r4',name:'Würfelrunde',game:'wuerfel',host:{name:'Ben',color:'#2d5f9e'},players:[{name:'Ben',color:'#2d5f9e'},{name:'Ida',color:'#3f8a52'},{name:'Tim',color:'#c8961c'},{name:'Zoe',color:'#8a4fb0'}],max:4}];
function lobby(scrollRooms){
 gameToken++;clearScenes();setChatPlayers([]);
 app.innerHTML=`<div class="wrap">
 <section class="hero"><h1>Spielabend am Holztisch</h1><p>Such dir ein Spiel aus und spiel gegen Bots – leicht, mittel oder schwer. Oder schau dir an, wie Online-Räume später aussehen.</p></section>
 <div class="lob">
  <section><div class="tiles">${GAMES.map(g=>`<button class="tile" data-g="${g.id}"><div class="art"><img src="assets/tiles/${g.id}.jpg" alt="" loading="lazy" onerror="this.remove()">${ART[g.id]}</div><h3>${g.name}</h3><p>${g.d}</p></button>`).join('')}</div></section>
  <aside class="panel rooms" id="raeume"><h2>Offene Räume</h2><p class="note" style="margin:2px 0 8px">Beispielräume – so sieht es mit Server aus.</p>
   ${ROOMS.map(r=>`<div class="room"><div class="i"><b>${esc(r.name)}</b><small>${gname(r.game)} · ${r.players.length}/${r.max} Spieler</small></div><span class="avs">${r.players.map(p=>av(p)).join('')}</span><button class="btn sm ${r.players.length>=r.max?'ghost':''}" data-r="${r.id}" ${r.players.length>=r.max?'disabled':''}>${r.players.length>=r.max?'Voll':'Beitreten'}</button></div>`).join('')}
   <button class="btn" id="newRoom" style="width:100%;margin-top:14px">Raum erstellen</button></aside>
 </div>
 <section class="sec"><h2>Bald auf dem Tisch</h2><div class="tiles">${SOON.map(([id,n])=>`<div class="tile soon"><div class="art">${ART[id]}</div><h3>${n}</h3><span class="tag">Kommt bald</span></div>`).join('')}
  <a class="tile" href="#rallye" style="text-decoration:none"><div class="art"><img src="assets/tiles/rallye.jpg" alt="" loading="lazy" onerror="this.remove()">${ART.rallye}</div><h3>Spieltisch Rallye</h3><p>3D-Kart-Rennen gegen 4 Bots: Attacken, Kisten, Abkürzungen, Ulti.</p><span class="tag">Neu · Spielen</span></a></div></section>
 </div>`;
 $$('.tile[data-g]').forEach(b=>b.onclick=()=>setup(b.dataset.g));
 $$('[data-r]').forEach(b=>b.onclick=()=>{const r=ROOMS.find(x=>x.id===b.dataset.r);waitRoom(r,false)});
 $('#newRoom').onclick=createRoom;
 if(scrollRooms)setTimeout(()=>$('#raeume').scrollIntoView({behavior:'smooth'}),50);else scrollTo(0,0);
}

/* ===== Setup (Bot-Stärke) ===== */
// Spiele, die man am selben Gerät abwechselnd zu zweit (oder mehr) spielen kann – ohne verdeckte Karten/Schiffe
const HOTSEAT=new Set(['wuerfel','ludo','schach','muehle','vier','memory','ttt']);
const hatW=n=>n==='Du'?'Du hast':esc(n)+' hat',gewinntW=n=>n==='Du'?'Du gewinnst':esc(n)+' gewinnt';
const amZug=n=>n==='Du'?'Du bist am Zug':`${n} ist am Zug`;
const HOT_COLORS=['#2d5f9e','#3f8a52','#c8961c'];
function setup(id,preset){const g=GAMES.find(x=>x.id===id);let diff=store.get('diff','medium'),n=g.fixed?g.fixed-1:Math.min(3,store.get('bots_'+id,g.id==='wuerfel'?1:2));
 const hotOK=HOTSEAT.has(id);let h=hotOK?Math.min(g.max,store.get('humans_'+id,1)):1;const names=store.get('hotnames',['Spieler 2','Spieler 3','Spieler 4']);
 const botOpts=()=>g.fixed?[]:Array.from({length:g.max-h+1},(_,k)=>k).filter(k=>h+k>=2&&k<=3);
 modal(`<h2>${g.name}</h2><p>${g.d}</p>
 ${hotOK?`<label>Spieler an diesem Gerät</label><div class="seg" id="sh">${Array.from({length:g.max},(_,k)=>k+1).map(k=>`<button data-v="${k}" class="${k===h?'on':''}">${k===1?'1 (gegen Bots)':k+' abwechselnd'}</button>`).join('')}</div>
  <div id="snames"></div>`:''}
 <div id="sbots"></div>
 <div class="row"><button class="btn paper" id="sc">Zurück</button><button class="btn" id="sg">Spiel starten</button></div>`,b=>{
  function drawOpts(){const nm=$('#snames',b);if(nm)nm.innerHTML=h>1?`<label>Namen</label><div class="hotnames">${Array.from({length:h-1},(_,k)=>`<input data-k="${k}" maxlength="16" value="${esc(names[k]||'Spieler '+(k+2))}" aria-label="Name Spieler ${k+2}">`).join('')}</div><p class="note" style="margin:4px 0 0">Ihr spielt abwechselnd auf diesem Gerät – das Spiel zeigt an, wer dran ist.</p>`:'';
   $$('.hotnames input',b).forEach(x=>x.oninput=()=>{names[+x.dataset.k]=x.value});
   const bo=botOpts();if(!g.fixed&&!bo.includes(n))n=bo.includes(1)?1:bo[0];const needBots=g.fixed?g.fixed-h>0:bo.some(k=>k>0);
   $('#sbots',b).innerHTML=needBots?`<label>Bot-Stärke</label><div class="seg" id="sd">${Object.entries(DIFF).map(([k,v])=>`<button data-v="${k}" class="${k===diff?'on':''}">${v}</button>`).join('')}</div>
    ${g.fixed?'':`<label>Anzahl Bots</label><div class="seg" id="sn">${bo.map(k=>`<button data-v="${k}" class="${k===n?'on':''}">${k}</button>`).join('')}</div>`}`:'';
   $$('#sd button',b).forEach(x=>x.onclick=()=>{diff=x.dataset.v;$$('#sd button',b).forEach(y=>y.classList.toggle('on',y===x))});
   $$('#sn button',b).forEach(x=>x.onclick=()=>{n=+x.dataset.v;$$('#sn button',b).forEach(y=>y.classList.toggle('on',y===x))})}
  $$('#sh button',b).forEach(x=>x.onclick=()=>{h=+x.dataset.v;if(!g.fixed)n=h>1?0:Math.max(1,n);$$('#sh button',b).forEach(y=>y.classList.toggle('on',y===x));drawOpts()});drawOpts();
  $('#sc',b).onclick=closeModal;$('#sg',b).onclick=()=>{store.set('diff',diff);store.set('bots_'+id,n);if(hotOK)store.set('humans_'+id,h);
   const humans=Array.from({length:h-1},(_,k)=>({name:(names[k]||'').trim()||'Spieler '+(k+2),color:HOT_COLORS[k],human:true}));if(h>1)store.set('hotnames',names.map(x=>(x||'').trim()).slice(0,3));
   const nb=g.fixed?g.fixed-h:n;const bots=BOTS.filter(x=>!humans.some(u=>u.name===x.name)).slice(0,nb).map(x=>({...x}));
   closeModal();startGame(id,diff,[...humans,...bots])}})}

/* ===== Räume (Vorschau) ===== */
function createRoom(){let game='ludo',vis='public';
 modal(`<h2>Raum erstellen</h2><label for="rn">Raumname</label><input id="rn" maxlength="24" value="${esc(me.name==='Du'?'Mein':me.name+'s')} Spieltisch">
 <label for="rg">Spiel</label><select id="rg">${GAMES.map(g=>`<option value="${g.id}">${g.name}</option>`).join('')}</select>
 <label>Sichtbarkeit</label><div class="seg" id="rv"><button data-v="public" class="on">Öffentlich</button><button data-v="private">Privat mit Code</button></div>
 <div class="row"><button class="btn paper" id="rc">Abbrechen</button><button class="btn" id="ro">Raum öffnen</button></div>`,b=>{
  $('#rg',b).value=game;$$('#rv button',b).forEach(x=>x.onclick=()=>{vis=x.dataset.v;$$('#rv button',b).forEach(y=>y.classList.toggle('on',y===x))});
  $('#rc',b).onclick=closeModal;$('#ro',b).onclick=()=>{const g=GAMES.find(x=>x.id===$('#rg',b).value);closeModal();
   waitRoom({id:'mine',name:$('#rn',b).value.trim()||'Mein Spieltisch',game:g.id,host:me,players:[],max:g.max,private:vis==='private'},true)}})}
function waitRoom(r,host){gameToken++;clearScenes();const g=GAMES.find(x=>x.id===r.game);
 const seats=[...(host?[]:r.players.map(p=>({...p,demo:true}))),{...me,you:true}];let diff=store.get('diff','medium');
 const code=Math.random().toString(36).slice(2,6).toUpperCase();
 function draw(){setChatPlayers(seats.map(s=>s.you?me:s));
  app.innerHTML=`<div class="wrap"><div class="gbar"><button class="btn ghost sm" id="back">← Lobby</button><h2>${esc(r.name)}</h2><span class="tag">${g.name}</span>${r.private?`<span class="tag">Code: ${code}</span>`:''}</div>
  <p class="banner">Vorschau: So sieht ein Online-Raum aus. Solange es keinen Server gibt, übernehmen Bots die Plätze der anderen Spieler.</p>
  <div class="wait"><section><div class="seats">${Array.from({length:r.max},(_,i)=>{const s=seats[i];return s?`<div class="seat">${av(s)}<b>${esc(s.name)}${s.you?' (du)':''}</b><small>${s.you?(host?'Gastgeber':'Bereit'):s.bot?'Bot · '+DIFF[s.bot]:'Bereit ✓'}</small>${s.bot?`<button class="btn sm paper" data-kick="${i}">Entfernen</button>`:''}</div>`:`<div class="seat empty"><b>Freier Platz</b><small>Warte auf Spieler…</small><button class="btn sm" data-add>+ Bot hinzufügen</button></div>`}).join('')}</div>
   <label style="font-weight:800">Stärke neuer Bots</label><div class="seg" id="wd" style="max-width:420px;margin:6px 0 16px">${Object.entries(DIFF).map(([k,v])=>`<button data-v="${k}" class="${k===diff?'on':''}" style="background:${k===diff?'':'rgba(255,255,255,.08)'};color:${k===diff?'':'var(--cream)'};border-color:rgba(255,255,255,.2)">${v}</button>`).join('')}</div>
   <button class="btn" id="go" ${seats.length<2?'disabled':''}>Spiel starten</button> <span class="note">${seats.length<2?'Mindestens 2 Spieler nötig – füge einen Bot hinzu.':''}</span></section>
   <aside class="panel" style="padding:16px"><h3 style="font-size:20px;margin-bottom:6px">So funktioniert’s</h3><ol style="margin:0;padding-left:18px;color:var(--muted);font-size:14px"><li>Raum erstellen oder beitreten</li><li>Freunde per Code einladen</li><li>Leere Plätze mit Bots füllen</li><li>Im Chat schreiben, reden oder Kamera an</li><li>Spiel starten</li></ol></aside></div></div>`;
  $('#back').onclick=()=>{location.hash='lobby';lobby()};
  $$('[data-add]').forEach(b=>b.onclick=()=>{const used=seats.map(s=>s.name);const bt=[...BOTS,{name:'Nora',color:'#8a4fb0'}].find(x=>!used.includes(x.name));seats.push({...bt,bot:diff});draw();say(seats[seats.length-1],'greet')});
  $$('[data-kick]').forEach(b=>b.onclick=()=>{seats.splice(+b.dataset.kick,1);draw()});
  $$('#wd button').forEach(x=>x.onclick=()=>{diff=x.dataset.v;draw()});
  $('#go').onclick=()=>{const others=seats.filter(s=>!s.you).slice(0,(g.fixed||g.max)-1).map(s=>({name:s.name,color:s.color}));
   while(g.fixed&&others.length<g.fixed-1){const bt=BOTS.find(x=>!others.some(o=>o.name===x.name));others.push({...bt})}
   startGame(r.game,diff,others,r.name)}}
 draw();if(!host)setTimeout(()=>say(seats[0],'greet'),500);addMsg(null,'Du hast „'+r.name+'“ betreten.',1)}

/* ===== Spiel-Rahmen ===== */
const GAMEFN={};
function startGame(id,diff,bots,roomName){gameToken++;clearScenes();const tok=gameToken;
 const g=GAMES.find(x=>x.id===id);
 app.innerHTML=`<div class="wrap"><div class="gbar"><button class="btn ghost sm" id="back">← Lobby</button><h2>${g.name}</h2>${bots.some(b=>b.human)?`<span class="tag">${bots.filter(b=>b.human).length+1} Spieler abwechselnd</span>`:''}${bots.some(b=>!b.human)?`<span class="tag">Bots: ${DIFF[diff]}</span>`:''}${roomName?`<span class="tag">${esc(roomName)}</span>`:''}<button class="btn ghost sm" id="rules">Regeln</button><button class="btn ghost sm" id="again">Neu starten</button></div><div id="game"></div></div>`;
 $('#back').onclick=()=>{location.hash='lobby';lobby()};
 $('#again').onclick=()=>startGame(id,diff,bots,roomName);
 $('#rules').onclick=()=>modal(`<h2>Regeln: ${g.name}</h2>${RULES[id]}<div class="row"><button class="btn" id="rk">Verstanden</button></div>`,b=>$('#rk',b).onclick=closeModal);
 setChatPlayers(bots);addMsg(null,`Neues Spiel: ${g.name} – ${[me,...bots].map(b=>b.name).join(', ')}.`,1);say(pick(bots),'greet',.8);scrollTo(0,0);
 // hot: mehrere Menschen am Gerät. winner: Name des Siegers (Titel „Name gewinnt!“ statt Gewonnen/Verloren)
 const hot=bots.some(b=>b.human);
 const api={alive:()=>tok===gameToken,hot,
  end:(won,text,winner)=>{if(tok!==gameToken)return;setTimeout(()=>{if(tok!==gameToken)return;bots.forEach(b=>Math.random()<.6&&say(b,won?'lose':'win'));
   const title=won===null?'Unentschieden':hot&&winner?(winner==='Du'?'Du gewinnst!':`${esc(winner)} gewinnt!`):won?'Gewonnen!':'Verloren';if(hot&&winner&&!won)stamp(winner+' gewinnt!');
   modal(`<h2>${title}</h2><p>${text}</p><div class="row"><button class="btn ghost" style="color:var(--ink)" id="ev">Brett ansehen</button><button class="btn paper" id="el">Zur Lobby</button><button class="btn" id="ea">Nochmal</button></div>`,b=>{$('#ev',b).onclick=closeModal;$('#el',b).onclick=()=>{closeModal();location.hash='lobby';lobby()};$('#ea',b).onclick=()=>{closeModal();startGame(id,diff,bots,roomName)}});if(won)stamp('Gewonnen!')},700)}};
 GAMEFN[id]($('#game'),{diff,bots},api);
}
const RULES={
 wuerfel:`<p>Dice Lounge: Du hast pro Zug bis zu drei Würfe. Tippe Würfel an, um sie zu halten – sie wandern in die Ablage. Danach trägst du das Ergebnis in eine freie Zeile ein (auch 0 ist möglich).</p><ul><li>Einser–Sechser: Summe der jeweiligen Augen. Ab 63 Punkten oben gibt es 35 Bonus.</li><li>Dreier-/Viererpasch: Summe aller Augen.</li><li>Full House 25, Kleine Straße (4 in Folge) 30, Große Straße (5 in Folge) 40, Fünf Gleiche 50, Chance: Summe.</li></ul>`,
 ludo:`<ul><li>Mit einer 6 kommt eine Figur raus. Hast du keine Figur auf dem Feld, hast du drei Versuche.</li><li>Nach einer 6 darfst du nochmal würfeln.</li><li>Landest du auf einer fremden Figur, fliegt sie raus.</li><li>Rauskommen geht vor, und das Startfeld muss frei gemacht werden.</li><li>Wer zuerst alle vier Figuren im Ziel hat, gewinnt.</li></ul>`,
 maumau:`<ul><li>Lege eine Karte gleicher Farbe oder gleichen Werts.</li><li>7: Der Nächste zieht 2 Karten (eine weitere 7 gibt weiter).</li><li>8: Der Nächste setzt aus.</li><li>Bube: Darf auf alles (außer Bube) – du wünschst dir eine Farbe.</li><li>Kannst du nicht, ziehst du eine Karte. Bei der vorletzten Karte „Mau!“ sagen, sonst gibt es eine Strafkarte.</li></ul>`,
 schach:`<p>Normale Schachregeln mit Rochade, en passant und Umwandlung. Du spielst Weiß und beginnst. Tippe eine Figur an und dann das Zielfeld.</p>`,
 muehle:`<ul><li>Erst setzt jeder abwechselnd 9 Steine.</li><li>Dann zieht man Steine auf ein benachbartes freies Feld.</li><li>Drei in einer Reihe = Mühle: Du nimmst einen gegnerischen Stein (nicht aus einer Mühle, solange es andere gibt).</li><li>Mit nur 3 Steinen darfst du springen. Wer weniger als 3 Steine hat oder nicht ziehen kann, verliert.</li></ul>`,
 vier:`<ul><li>Werft abwechselnd einen Stein in eine Spalte – er fällt nach unten.</li><li>Wer zuerst vier eigene Steine waagerecht, senkrecht oder diagonal in einer Reihe hat, gewinnt.</li><li>Ist das Brett voll, ist es unentschieden.</li></ul>`,
 memory:`<ul><li>Decke zwei Karten auf. Sind sie gleich, bekommst du das Paar und darfst weitermachen.</li><li>Sonst werden sie wieder umgedreht und der Nächste ist dran.</li><li>Bots merken sich Karten: leicht vergisst viel, schwer fast nichts.</li><li>Wer am Ende die meisten Paare hat, gewinnt.</li></ul>`,
 ttt:`<ul><li>Du setzt X, der Bot setzt O, abwechselnd auf ein freies Feld.</li><li>Wer zuerst drei in einer Reihe hat (waagerecht, senkrecht, diagonal), gewinnt.</li><li>Sind alle Felder voll, ist es unentschieden. Der schwere Bot spielt perfekt – gegen ihn ist Remis das Beste.</li></ul>`,
 schiffe:`<ul><li>Jede Flotte: Flugzeugträger (5), Schlachtschiff (4), Kreuzer (3), Zerstörer (3), Schnellboot (2).</li><li>Aufstellen: Schiff wählen, Feld anklicken, <b>R</b> oder „Drehen“ dreht. Berühren erlaubt, Überlappen nicht.</li><li>Jedes Schiff hat eine eigene Waffe: Jagdbomber, Hauptgeschütz, Marschflugkörper, Torpedo, Raketensalve. Vor dem Schuss das Angriffsschiff wählen.</li><li>Treffer = du darfst nochmal. Getroffene Schiffe brennen, versenkte sinken langsam.</li><li>Wer zuerst alle fünf Schiffe versenkt, gewinnt. Kamera: ziehen drehen, Mausrad zoomen, „2D-Plan“ als Alternative.</li></ul>`};
