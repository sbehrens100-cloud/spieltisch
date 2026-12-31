// Spieltisch-Server: Online-Räume per WebSocket (Phase 1).
// Eigenes Railway-Projekt „spieltisch-server“ – strikt getrennt von EDGE-DAY.
// Prinzip: Der Server vermittelt Räume, Chat und Züge (in Reihenfolge, mit Zuglog für Wiedereinstieg).
// Die Spielregeln prüfen beide Browser mit derselben Logik (Lockstep); ungültige Züge ignorieren sie.
'use strict';
const http = require('http');
const crypto = require('crypto');
const { WebSocketServer } = require('ws');

const PORT = +process.env.PORT || 8787;
const MAX_MSG = 4096;            // Byte pro Nachricht
const RECONNECT_MS = +process.env.RECONNECT_MS || 120000; // so lange bleibt ein Platz nach Abbruch frei
const ROOM_IDLE_MS = 6 * 3600e3; // leere/inaktive Räume weg
const MAX_ROOMS = 500;
const GAMES = { ttt: 2, vier: 2, schach: 2, muehle: 2 }; // Phase 1: 2-Spieler-Brettspiele
const COLORS = /^#[0-9a-f]{6}$/i;
const AVATARS = ['🦊','🐻','🐼','🐸','🦁','🐯','🐨','🐙','🦄','🐧','🐢','🦉','🚀','⭐','🎲','👑'];

const rooms = new Map();   // code -> room
const clients = new Map(); // pid -> {ws, profile, code, ipKey}

const clean = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f<>]/g, '').trim().slice(0, n);
const code5 = () => { const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let c; do { c = ''; for (let i = 0; i < 5; i++) c += A[crypto.randomInt(A.length)] } while (rooms.has(c)); return c };
const ipKey = req => { const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim(); return crypto.createHash('sha256').update('st:' + ip).digest('hex').slice(0, 16) };

function profileOf(p) {
  return { name: clean(p && p.name, 14) || 'Gast', color: COLORS.test(p && p.color) ? p.color : '#b8352b', avatar: AVATARS.includes(p && p.avatar) ? p.avatar : '' };
}
function send(ws, msg) { if (ws && ws.readyState === 1) ws.send(JSON.stringify(msg)) }
function roomView(r) {
  return { code: r.code, name: r.name, game: r.game, max: r.max, private: r.private, host: r.host, started: r.started, round: r.round,
    players: r.players.map(p => ({ pid: p.pid, name: p.name, color: p.color, avatar: p.avatar, seat: p.seat, online: p.online })) };
}
function broadcast(r, msg, except) { r.players.forEach(p => { if (p.pid !== except) { const c = clients.get(p.pid); c && c.code === r.code && send(c.ws, msg) } }) }
function pushRoom(r) { broadcast(r, { t: 'room', room: roomView(r) }) }
function sysChat(r, text) { const m = { t: 'chat', sys: true, text, at: Date.now() }; r.chat.push(m); r.chat = r.chat.slice(-50); broadcast(r, m) }

function startRound(r) {
  // Plätze: Runde 1 in Beitrittsreihenfolge, jede weitere Runde getauscht (wer anfängt, wechselt)
  const order = r.players.slice().sort((a, b) => a.joined - b.joined);
  if (r.round % 2 === 1) order.reverse();
  order.forEach((p, i) => p.seat = i);
  r.players.sort((a, b) => a.seat - b.seat);
  r.started = true; r.moves = []; r.rematch = new Set(); r.round++; r.seed = crypto.randomInt(2 ** 31);
  r.touched = Date.now();
  broadcast(r, { t: 'start', room: roomView(r), seed: r.seed });
  sysChat(r, `Runde ${r.round} beginnt.`);
}

function leaveRoom(pid, why) {
  const c = clients.get(pid); if (!c || !c.code) return;
  const r = rooms.get(c.code); c.code = null; if (!r) return;
  const p = r.players.find(x => x.pid === pid); if (!p) return;
  r.players = r.players.filter(x => x !== p); clearTimeout(p.timer);
  if (!r.players.length) { rooms.delete(r.code); return }
  if (r.host === pid) r.host = r.players[0].pid;
  if (r.started) { r.started = false; broadcast(r, { t: 'abandoned', name: p.name }) }
  sysChat(r, `${p.name} hat den Raum verlassen${why ? ' (' + why + ')' : ''}.`);
  pushRoom(r);
}

function handle(c, pid, m) {
  const r = c.code ? rooms.get(c.code) : null;
  switch (m.t) {
    case 'profile': {
      c.profile = profileOf(m.profile);
      if (r) { const p = r.players.find(x => x.pid === pid); Object.assign(p, c.profile); pushRoom(r) }
      return;
    }
    case 'list': {
      const list = [...rooms.values()].filter(x => !x.private || x.ipKey === c.ipKey)
        .map(x => ({ ...roomView(x), sameNet: x.ipKey === c.ipKey }))
        .sort((a, b) => (b.sameNet - a.sameNet) || (a.started - b.started)).slice(0, 40);
      return send(c.ws, { t: 'rooms', list });
    }
    case 'create': {
      if (!GAMES[m.game]) return send(c.ws, { t: 'error', text: 'Dieses Spiel gibt es online noch nicht.' });
      if (rooms.size >= MAX_ROOMS) return send(c.ws, { t: 'error', text: 'Gerade sind zu viele Räume offen. Bitte später nochmal.' });
      if (r) leaveRoom(pid);
      const code = code5();
      const room = { code, name: clean(m.name, 24) || c.profile.name + 's Spieltisch', game: m.game, max: GAMES[m.game], private: !!m.private,
        host: pid, players: [], started: false, moves: [], chat: [], round: 0, rematch: new Set(), ipKey: c.ipKey, touched: Date.now() };
      rooms.set(code, room);
      return join(c, pid, room);
    }
    case 'join': {
      const room = rooms.get(clean(m.code, 8).toUpperCase());
      if (!room) return send(c.ws, { t: 'error', text: 'Raum nicht gefunden. Stimmt der Code?' });
      if (room.players.some(p => p.pid === pid)) return join(c, pid, room);
      if (room.players.length >= room.max) return send(c.ws, { t: 'error', text: 'Der Raum ist schon voll.' });
      if (r && r !== room) leaveRoom(pid);
      return join(c, pid, room);
    }
    case 'leave': return leaveRoom(pid), send(c.ws, { t: 'left' });
    case 'start': {
      if (!r || r.host !== pid) return;
      if (r.players.length < r.max) return send(c.ws, { t: 'error', text: 'Es fehlt noch ein Mitspieler.' });
      return startRound(r);
    }
    case 'rematch': {
      if (!r || r.players.length < r.max) return;
      r.rematch.add(pid);
      if (r.players.every(p => r.rematch.has(p.pid))) return startRound(r);
      const p = r.players.find(x => x.pid === pid);
      return broadcast(r, { t: 'rematchWanted', name: p.name, pid });
    }
    case 'move': {
      if (!r || !r.started) return;
      const p = r.players.find(x => x.pid === pid);
      if (!p || m.n !== r.moves.length) return send(c.ws, { t: 'resync', moves: r.moves, round: r.round });
      const mv = { n: r.moves.length, seat: p.seat, m: m.m };
      if (JSON.stringify(mv).length > 600) return;
      r.moves.push(mv); r.touched = Date.now();
      if (r.moves.length > 2000) { r.started = false; return broadcast(r, { t: 'abandoned', name: 'Zuglimit' }) }
      return broadcast(r, { t: 'move', ...mv });
    }
    case 'over': { if (r && r.started) { r.started = false; pushRoom(r) } return }
    case 'chat': {
      if (!r) return;
      const text = clean(m.text, 300); if (!text) return;
      const msg = { t: 'chat', from: { name: c.profile.name, color: c.profile.color, avatar: c.profile.avatar }, pid, text, at: Date.now() };
      r.chat.push(msg); r.chat = r.chat.slice(-50); return broadcast(r, msg);
    }
    case 'ping': return send(c.ws, { t: 'pong' });
  }
}

function join(c, pid, room) {
  let p = room.players.find(x => x.pid === pid);
  if (!p) { p = { pid, ...c.profile, seat: room.players.length, joined: Date.now(), online: true }; room.players.push(p); sysChat(room, `${p.name} ist dabei.`) }
  clearTimeout(p.timer); p.online = true; c.code = room.code; room.touched = Date.now();
  send(c.ws, { t: 'joined', room: roomView(room), you: pid, chat: room.chat, moves: room.started ? room.moves : null, seed: room.seed });
  pushRoom(room);
}

const server = http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  if (req.url === '/health') { res.writeHead(200, { 'Content-Type': 'application/json' }); return res.end(JSON.stringify({ ok: true, rooms: rooms.size, clients: clients.size })) }
  res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end('Spieltisch-Server läuft. Spielen: https://sbehrens100-cloud.github.io/spieltisch/');
});
const wss = new WebSocketServer({ server, maxPayload: MAX_MSG });

wss.on('connection', (ws, req) => {
  let pid = null, tokens = 30, last = Date.now();
  ws.isAlive = true; ws.on('pong', () => ws.isAlive = true);
  const ik = ipKey(req);
  ws.on('message', raw => {
    const now = Date.now(); tokens = Math.min(30, tokens + (now - last) / 100); last = now; // ~10 Nachrichten/s
    if (tokens < 1) return; tokens--;
    let m; try { m = JSON.parse(raw) } catch (e) { return }
    if (!m || typeof m.t !== 'string') return;
    if (!pid) {
      if (m.t !== 'hello') return;
      pid = /^[a-z0-9]{12,32}$/.test(m.pid) ? m.pid : crypto.randomBytes(9).toString('hex');
      const old = clients.get(pid);
      if (old && old.ws !== ws) { try { old.ws.close(4000, 'neu verbunden') } catch (e) {} }
      const c = { ws, profile: profileOf(m.profile), code: old ? old.code : null, ipKey: ik };
      clients.set(pid, c);
      send(ws, { t: 'welcome', pid });
      const r = c.code && rooms.get(c.code);
      if (r && r.players.some(p => p.pid === pid)) join(c, pid, r); else c.code = null;
      return;
    }
    const c = clients.get(pid); if (!c || c.ws !== ws) return;
    handle(c, pid, m);
  });
  ws.on('close', () => {
    if (!pid) return; const c = clients.get(pid); if (!c || c.ws !== ws) return;
    const r = c.code && rooms.get(c.code);
    if (!r) { clients.delete(pid); return }
    const p = r.players.find(x => x.pid === pid); if (!p) return;
    p.online = false; pushRoom(r);
    if (r.started) broadcast(r, { t: 'away', name: p.name, ms: RECONNECT_MS });
    p.timer = setTimeout(() => { if (!p.online) { leaveRoom(pid, 'Verbindung weg'); clients.delete(pid) } }, RECONNECT_MS);
  });
});

setInterval(() => { wss.clients.forEach(ws => { if (!ws.isAlive) return ws.terminate(); ws.isAlive = false; try { ws.ping() } catch (e) {} }) }, 25000);
setInterval(() => { const now = Date.now(); for (const r of rooms.values()) if (now - r.touched > ROOM_IDLE_MS) rooms.delete(r.code) }, 600000);

server.listen(PORT, () => console.log('Spieltisch-Server auf Port ' + PORT));
