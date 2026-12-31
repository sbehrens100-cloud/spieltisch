
/* ===== Online-Räume (Phase 1) =====
   Server: eigenes Railway-Projekt „spieltisch-server“ (Ordner server/), getrennt von EDGE-DAY.
   Lockstep: Beide Browser führen dasselbe Spiel; der Server verteilt die Züge in Reihenfolge und hebt sie für den Wiedereinstieg auf.
   Test gegen lokalen Server: index.html?server=ws://localhost:8787 */
const NET_URL=new URLSearchParams(location.search).get('server')||'wss://spieltisch-server-production.up.railway.app';
const ONLINE_GAMES=['ttt','vier','schach','muehle'];
const AVATARS=['🦊','🐻','🐼','🐸','🦁','🐯','🐨','🐙','🦄','🐧','🐢','🦉','🚀','⭐','🎲','👑'];
const PCOLORS=['#b8352b','#2d5f9e','#3f8a52','#c8961c','#8a4fb0','#d2691e','#1f8a8a','#c2477a'];
const net={ws:null,pid:store.get('pid',null),state:'off',want:false,tries:0,queue:[],room:null,list:null,game:null,view:null,listT:0};
if(!net.pid){net.pid=Array.from(crypto.getRandomValues(new Uint8Array(12)),b=>'abcdefghijklmnopqrstuvwxyz0123456789'[b%36]).join('');store.set('pid',net.pid)}
const profile=()=>({name:me.name==='Du'?'Gast':me.name,color:me.color,avatar:me.avatar||''});

function netConnect(){net.want=true;if(net.ws&&net.ws.readyState<2)return;
 let ws;try{ws=new WebSocket(NET_URL)}catch(e){net.state='off';netUI();return}
 net.ws=ws;net.state='connecting';netUI();
 ws.onopen=()=>{net.tries=0;net.state='on';ws.send(JSON.stringify({t:'hello',pid:net.pid,profile:profile()}));const q=net.queue;net.queue=[];q.forEach(m=>ws.send(JSON.stringify(m)));netUI();if($('#olist'))net.send({t:'list'})};
 ws.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch(x){return}netOn(m)};
 ws.onclose=()=>{if(net.ws!==ws)return;net.state='off';netUI();
  if(net.want){const d=Math.min(10000,800*2**net.tries++);setTimeout(()=>{if(net.state==='off')netConnect()},d)}};
}
net.send=m=>{if(net.ws&&net.ws.readyState===1)net.ws.send(JSON.stringify(m));else{if(m.t!=='list')net.queue.push(m);netConnect()}};
function netUI(){const s=$('#netState');if(s)s.textContent=net.state==='on'?'Verbunden – Räume im selben WLAN stehen oben.':net.state==='connecting'?'Verbinde mit dem Server…':'Server gerade nicht erreichbar – neuer Versuch läuft. Offline gegen Bots geht immer.';
 const b=$('#netBanner');if(b)b.classList.toggle('hidden',net.state==='on')}

/* ---- Nachrichten vom Server ---- */
function netOn(m){
 if(m.t==='welcome'){net.pid=m.pid;store.set('pid',m.pid);return}
 if(m.t==='rooms'){net.list=m.list;renderOList();return}
 if(m.t==='error'){toast(m.text);return}
 if(m.t==='joined'){net.room=m.room;clearChat();(m.chat||[]).forEach(chatIn);location.hash='raum='+m.room.code;
  if(m.moves)onlineGame(m.room,m.moves);else onlineRoom();return}
 if(m.t==='room'){net.room=m.room;if(net.view==='room')onlineRoom();else if(net.view==='game')setChatPlayers(others());return}
 if(m.t==='start'){net.room=m.room;closeModal();onlineGame(m.room,[]);return}
 if(m.t==='move'){const G=net.game;if(!G)return;
  if(m.n<G.n)return; // schon bekannt (eigener Zug oder Wiederholung)
  if(m.n>G.n){net.send({t:'join',code:net.room.code});return} // Lücke → Zuglog neu holen
  G.n++;if(m.seat!==G.seat&&G.handler){try{G.handler(m.m)}catch(e){console.warn('Online-Zug',e)}}return}
 if(m.t==='resync'){if(net.room)net.send({t:'join',code:net.room.code});return}
 if(m.t==='chat'){chatIn(m);return}
 if(m.t==='away'){toast(`${m.name} hat die Verbindung verloren – wir warten ${Math.round(m.ms/60000)||1} Min.`);return}
 if(m.t==='abandoned'){if(net.view==='game')modal(`<h2>Partie abgebrochen</h2><p>${esc(m.name)} ist nicht mehr da.</p><div class="row"><button class="btn paper" id="al">Zur Lobby</button><button class="btn" id="ar">Zum Raum</button></div>`,b=>{$('#al',b).onclick=()=>{closeModal();onlineLeave()};$('#ar',b).onclick=()=>{closeModal();onlineRoom()}});return}
 if(m.t==='rematchWanted'){if(m.pid!==net.pid)toast(`${m.name} will eine Revanche!`);else toast('Warte auf den anderen…');return}
 if(m.t==='left'){net.room=null;return}
}
function clearChat(){$('#msgs').innerHTML=''}
function chatIn(m){if(m.sys){addMsg(null,m.text,1);return}addMsg(m.pid===net.pid?me:{...m.from},m.text)}
const others=()=>net.room?net.room.players.filter(p=>p.pid!==net.pid).map(p=>({name:p.name,color:p.color,avatar:p.avatar,human:true})):[];

/* ---- Lobby-Teil ---- */
function netLobby(){net.view='lobby';netUI();netConnect();net.send({t:'list'});renderOList();
 clearInterval(net.listT);net.listT=setInterval(()=>{if(!$('#olist')){clearInterval(net.listT);return}net.send({t:'list'})},5000)}
function renderOList(){const el=$('#olist');if(!el)return;const L=net.list;
 if(!L){el.innerHTML='';return}
 if(!L.length){el.innerHTML='<p class="note">Gerade kein offener Raum. Erstell einen und schick deinen Freunden den Code!</p>';return}
 el.innerHTML=L.map(r=>{const full=r.players.length>=r.max;const mine=r.players.some(p=>p.pid===net.pid);
  return `<div class="room"><div class="i"><b>${esc(r.name)}</b><small>${gname(r.game)} · ${r.players.length}/${r.max} Spieler${r.started?' · läuft':''}${r.sameNet?' · <span class="lan">gleiches WLAN</span>':''}</small></div><span class="avs">${r.players.map(p=>av(p)).join('')}</span><button class="btn sm ${full&&!mine?'ghost':''}" data-oc="${r.code}" ${full&&!mine?'disabled':''}>${mine?'Zurück':full?'Voll':'Beitreten'}</button></div>`}).join('');
 $$('[data-oc]',el).forEach(b=>b.onclick=()=>net.send({t:'join',code:b.dataset.oc}))}
function onlineCreate(){let game=store.get('onlineGame','ttt'),vis='public';if(!ONLINE_GAMES.includes(game))game='ttt';
 modal(`<h2>Online-Raum erstellen</h2><label for="rn">Raumname</label><input id="rn" maxlength="24" value="${esc(me.name==='Du'?'Mein':me.name+'s')} Spieltisch">
 <label for="rg">Spiel</label><select id="rg">${ONLINE_GAMES.map(id=>`<option value="${id}">${gname(id)} (2 Spieler)</option>`).join('')}</select>
 <p class="note" style="margin:4px 0 0">Online gibt es zuerst die 2-Spieler-Brettspiele. Die anderen folgen.</p>
 <label>Sichtbarkeit</label><div class="seg" id="rv"><button data-v="public" class="on">Öffentlich</button><button data-v="private">Nur mit Code</button></div>
 ${me.name==='Du'?`<label for="rp">Dein Spielername</label><input id="rp" maxlength="14" placeholder="z. B. Sebi">`:''}
 <div class="row"><button class="btn paper" id="rc">Abbrechen</button><button class="btn" id="ro">Raum öffnen</button></div>`,b=>{
  $('#rg',b).value=game;$$('#rv button',b).forEach(x=>x.onclick=()=>{vis=x.dataset.v;$$('#rv button',b).forEach(y=>y.classList.toggle('on',y===x))});
  $('#rc',b).onclick=closeModal;$('#ro',b).onclick=()=>{const rp=$('#rp',b);if(rp&&rp.value.trim())saveProfile({name:rp.value.trim()});
   game=$('#rg',b).value;store.set('onlineGame',game);closeModal();net.send({t:'create',game,name:$('#rn',b).value.trim(),private:vis==='private'})}})}
function onlineCodeJoin(pre){modal(`<h2>Mit Code beitreten</h2><label for="jc">Raumcode</label><input id="jc" maxlength="5" autocapitalize="characters" autocomplete="off" style="text-transform:uppercase;letter-spacing:4px;font-size:22px" value="${esc(typeof pre==='string'?pre:'')}" placeholder="ABC23">
 ${me.name==='Du'?`<label for="jp">Dein Spielername</label><input id="jp" maxlength="14" placeholder="z. B. Alex">`:''}
 <div class="row"><button class="btn paper" id="jx">Abbrechen</button><button class="btn" id="jo">Beitreten</button></div>`,b=>{
  $('#jx',b).onclick=closeModal;const go=()=>{const c=$('#jc',b).value.trim().toUpperCase();if(c.length<5){toast('Der Code hat 5 Zeichen.');return}const jp=$('#jp',b);if(jp&&jp.value.trim())saveProfile({name:jp.value.trim()});closeModal();net.send({t:'join',code:c})};
  $('#jo',b).onclick=go;$('#jc',b).onkeydown=e=>{if(e.key==='Enter')go()}})}

/* ---- Warteraum ---- */
function onlineRoom(){const r=net.room;if(!r)return lobby();net.view='room';net.game=null;gameToken++;clearScenes();
 const g=GAMES.find(x=>x.id===r.game),host=r.host===net.pid,full=r.players.length>=r.max;setChatPlayers(others());
 const link=location.origin+location.pathname+'#raum='+r.code;
 app.innerHTML=`<div class="wrap"><div class="gbar"><button class="btn ghost sm" id="back">← Verlassen</button><h2>${esc(r.name)}</h2><span class="tag">${g.name}</span><span class="tag">Code: ${r.code}</span>${r.private?'<span class="tag">Nur mit Code</span>':''}</div>
 <p class="banner hidden" id="netBanner">Verbindung zum Server unterbrochen – wird wiederhergestellt…</p>
 <div class="wait"><section><div class="seats">${Array.from({length:r.max},(_,i)=>{const p=r.players[i];return p?`<div class="seat">${av(p)}<b>${esc(p.name)}${p.pid===net.pid?' (du)':''}</b><small>${p.pid===r.host?'Gastgeber':'Mitspieler'} · ${p.online?'online ✓':'Verbindung weg…'}</small></div>`:`<div class="seat empty"><b>Freier Platz</b><small>Warte auf Mitspieler…</small></div>`}).join('')}</div>
  <div class="invite"><div class="code">${r.code}</div><div><b>Freunde einladen</b><small>Code im Spiel unter „Mit Code beitreten“ eingeben – oder den Link schicken. Klappt im selben WLAN und übers Internet.</small></div><button class="btn sm" id="share">Link teilen</button></div>
  ${host?`<button class="btn" id="go" ${full?'':'disabled'}>Spiel starten</button> <span class="note">${full?'Alle da – los geht’s!':'Sobald dein Mitspieler da ist, kannst du starten.'}</span>`:`<p class="note">${full?'Warte, bis der Gastgeber startet…':'Warte auf weitere Spieler…'}</p>`}</section>
  <aside class="panel" style="padding:16px"><h3 style="font-size:20px;margin-bottom:6px">So geht’s</h3><ol style="margin:0;padding-left:18px;color:var(--muted);font-size:14px"><li>Code oder Link an deinen Mitspieler schicken</li><li>Er tritt bei – im selben WLAN steht der Raum bei ihm ganz oben</li><li>Gastgeber startet, im Chat könnt ihr schreiben</li><li>Fliegt jemand raus, hält der Platz 2 Minuten</li><li>Nach dem Spiel: Revanche – dann fängt der andere an</li></ol></aside></div></div>`;
 netUI();
 $('#back').onclick=onlineLeave;
 $('#share').onclick=async()=>{try{if(navigator.share){await navigator.share({title:'Spieltisch',text:`Spiel mit mir ${g.name}! Code: ${r.code}`,url:link});return}}catch(e){if(e&&e.name==='AbortError')return}
  try{await navigator.clipboard.writeText(link);toast('Link kopiert')}catch(e){toast('Code: '+r.code)}};
 const go=$('#go');if(go)go.onclick=()=>net.send({t:'start'})}
function onlineLeave(){net.send({t:'leave'});net.room=null;net.game=null;net.view=null;clearChat();location.hash='lobby';lobby()}

/* ---- Spiel starten / nach Wiedereinstieg nachspielen ---- */
function onlineGame(r,moves){net.view='game';const P=r.players.slice().sort((a,b)=>a.seat-b.seat);const meP=P.find(p=>p.pid===net.pid);if(!meP)return onlineRoom();
 const G={seat:meP.seat,n:0,handler:null};net.game=G;
 const prof=p=>({name:p.pid===net.pid?me.name:p.name,color:p.color,avatar:p.avatar});
 const p1=prof(P[0]),opp={...prof(P[1]),human:true};
 const ON={code:r.code,seat:G.seat,players:P.map(prof),
  send:m=>{net.send({t:'move',n:G.n,m});G.n++},
  on:fn=>{G.handler=fn},over:()=>net.send({t:'over'}),rematch:()=>net.send({t:'rematch'})};
 startGame(r.game,'medium',[opp],r.name,{online:ON,p1});setChatPlayers(others());
 if(moves.length){for(const mv of moves){G.n++;if(G.handler)try{G.handler(mv.m)}catch(e){console.warn(e)}}}}
// Eigene Züge spielt das Spiel sofort; die Server-Bestätigung (kleinere Zugnummer) wird übersprungen.
// Beim Nachspielen laufen alle Züge (auch die eigenen) über den Handler – der sendet nicht erneut.

/* ---- Profil ---- */
function saveProfile(p){if(p.name!=null){me.name=String(p.name).trim().slice(0,14)||'Du';store.set('name',me.name)}if(p.color){me.color=p.color;store.set('color',p.color)}if(p.avatar!=null){me.avatar=p.avatar;store.set('avatar',p.avatar)}
 renderLogin();if(net.state==='on')net.send({t:'profile',profile:profile()})}
function profileModal(){let col=me.color,ava=me.avatar||'';
 modal(`<h2>Dein Profil</h2><p class="note" style="margin-top:0">So sehen dich deine Mitspieler online. Gespeichert auf diesem Gerät – Konten über mehrere Geräte kommen später.</p>
 <form id="lf"><label for="ln">Spielername</label><input id="ln" maxlength="14" value="${esc(me.name==='Du'?'':me.name)}" placeholder="z. B. Sebi">
 <label>Bild</label><div class="pick" id="pa"><button type="button" data-a="" class="${ava?'':'on'}">Aa</button>${AVATARS.map(a=>`<button type="button" data-a="${a}" class="${a===ava?'on':''}">${a}</button>`).join('')}</div>
 <label>Farbe</label><div class="pick" id="pc">${PCOLORS.map(c=>`<button type="button" data-c="${c}" class="${c===col?'on':''}" style="background:${c}" aria-label="Farbe ${c}"></button>`).join('')}</div>
 <div class="row"><button type="button" class="btn ghost" style="color:var(--ink)" id="lc">Abbrechen</button><button class="btn">Speichern</button></div></form>`,
 b=>{$('#lc',b).onclick=closeModal;
  $$('#pa button',b).forEach(x=>x.onclick=()=>{ava=x.dataset.a;$$('#pa button',b).forEach(y=>y.classList.toggle('on',y===x))});
  $$('#pc button',b).forEach(x=>x.onclick=()=>{col=x.dataset.c;$$('#pc button',b).forEach(y=>y.classList.toggle('on',y===x))});
  $('#lf',b).onsubmit=e=>{e.preventDefault();saveProfile({name:$('#ln',b).value,color:col,avatar:ava});closeModal();toast('Profil gespeichert')}})}
