// Schnelltest: zwei Clients, Raum erstellen/beitreten, Start, Züge, Chat, Abbruch + Wiedereinstieg.
// Aufruf: node test.js  (startet den Server selbst auf Port 8799)
'use strict';
process.env.PORT = 8799; process.env.RECONNECT_MS = 1500;
require('./index.js');
const WebSocket = require('ws');
const URL = 'ws://localhost:8799';
const wait = ms => new Promise(r => setTimeout(r, ms));
function client(pid, name) {
  const c = { inbox: [], ws: null };
  c.open = () => new Promise(res => { c.ws = new WebSocket(URL); c.ws.on('open', () => { c.send({ t: 'hello', pid, profile: { name, color: '#123456', avatar: '🦊' } }); res() }); c.ws.on('message', d => c.inbox.push(JSON.parse(d))) });
  c.send = m => c.ws.send(JSON.stringify(m));
  c.last = t => [...c.inbox].reverse().find(m => m.t === t);
  return c;
}
let fail = 0; const ok = (cond, what) => { console.log((cond ? 'OK  ' : 'FEHLER ') + what); if (!cond) fail++ };
(async () => {
  await wait(300);
  const a = client('aaaaaaaaaaaa1', 'Sebi'), b = client('bbbbbbbbbbbb2', 'Alex');
  await a.open(); await b.open(); await wait(200);
  ok(a.last('welcome') && b.last('welcome'), 'beide verbunden');
  a.send({ t: 'create', game: 'ttt', name: 'Testtisch' }); await wait(200);
  const code = a.last('joined').room.code; ok(/^[A-Z2-9]{5}$/.test(code), 'Raum erstellt, Code ' + code);
  b.send({ t: 'list' }); await wait(200);
  ok(b.last('rooms').list.some(r => r.code === code && r.sameNet), 'Raum in Liste, gleiches Netz erkannt');
  b.send({ t: 'join', code }); await wait(200);
  ok(a.last('room').room.players.length === 2, 'zweiter Spieler drin');
  b.send({ t: 'start' }); await wait(150); ok(!a.last('start'), 'nur Gastgeber darf starten');
  a.send({ t: 'start' }); await wait(200);
  ok(a.last('start') && b.last('start'), 'Spiel gestartet');
  a.send({ t: 'move', n: 0, m: { i: 4 } }); await wait(150);
  ok(b.last('move') && b.last('move').m.i === 4 && b.last('move').seat === 0, 'Zug kommt beim Gegner an');
  b.send({ t: 'move', n: 0, m: { i: 0 } }); await wait(150);
  ok(b.last('resync'), 'falsche Zugnummer → resync');
  b.send({ t: 'chat', text: 'Hallo <b>du</b>' }); await wait(150);
  ok(a.last('chat') && a.last('chat').text === 'Hallo bdu/b', 'Chat kommt an und ist bereinigt');
  b.ws.terminate(); await wait(200);
  ok(a.last('away') && a.last('away').name === 'Alex', 'Abbruch wird gemeldet');
  const b2 = client('bbbbbbbbbbbb2', 'Alex'); await b2.open(); await wait(250);
  ok(b2.last('joined') && b2.last('joined').moves.length === 1, 'Wiedereinstieg mit Zuglog');
  a.send({ t: 'rematch' }); b2.send({ t: 'rematch' }); await wait(200);
  ok(a.last('start').room.round === 2 && a.last('start').room.players[0].name === 'Alex', 'Revanche mit getauschten Plätzen');
  b2.ws.terminate(); await wait(2000);
  ok(a.last('abandoned'), 'nach Wartezeit: Partie abgebrochen');
  ok(a.last('room').room.players.length === 1, 'Platz wieder frei');
  console.log(fail ? fail + ' Fehler' : 'alle Tests bestanden'); process.exit(fail ? 1 : 0);
})();
