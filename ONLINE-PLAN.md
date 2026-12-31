# Online-Räume: Plan (Stand 31.12.2026 – Phase 1 gebaut und live, siehe CHANGELOG)

> Umsetzung 31.12.: Server-Code im Repo unter `server/` (Entscheidung 1), Railway-Projekt `spieltisch-server` in Sebis Konto (Entscheidung 2, läuft im Pro-Plan mit). Abweichung vom Plan: Phase 1 nutzt Lockstep (Züge verteilen, Regeln im Browser) statt Regeln auf dem Server; Bot-Übernahme bei Abbruch noch nicht – stattdessen hält der Platz 2 Minuten.

Ziel: Echte Räume, in denen 2–4 Leute an verschiedenen Rechnern/Handys zusammen spielen, mit Chat, Bots auf freien Plätzen und serverseitigen Würfeln. Heute ist „Raum erstellen“ nur eine lokale Vorschau.

## 1. Architektur
- **Frontend** bleibt auf GitHub Pages (statisch, `index.html` aus `src/`). Kein Umbau der Spiele-Engine.
- **Server**: eigenes Node-Projekt `spieltisch-server` (eigenes Repo oder Ordner `server/` hier, deployt als **eigenes Railway-Projekt** – strikt getrennt von EDGE-DAY, keine gemeinsamen Variablen, keine gemeinsame Datenbank).
  - `ws` (WebSocket) + kleiner HTTP-Teil (Health, Raumliste).
  - Zustand im Arbeitsspeicher (Räume leben, solange jemand drin ist); später optional Redis/Postgres für Konten und Statistik.
  - Würfel, Kartenmischen, Schiffsaufstellung des Gegners: **nur serverseitig** (Anti-Cheat).
- **Protokoll** (JSON über WebSocket): `join{room,name}`, `create{game,diff,maxPlayers}`, `state{…}`, `move{…}`, `chat{text}`, `leave`, `ping`. Der Server ist die einzige Wahrheit: Clients schicken Züge, der Server prüft sie mit **derselben Regellogik** wie heute (die Spielregeln aus `src/2x-*.js` werden in ein gemeinsames Modul `shared/rules-<spiel>.js` gezogen, das Browser und Server beide laden).
- **Verbindungsabbruch**: 60 s Wiedereinstieg mit Raumcode + Token, danach übernimmt ein Bot den Platz (so bleibt die Partie spielbar).
- **Sicherheit**: Raumcodes 6 Zeichen, Rate-Limit je Verbindung, Chat-Längenbegrenzung, keine Mail/Passwort in Phase 1.

## 2. Login
- Phase 1: Spielername + Raumcode (wie heute, nur serverseitig vergeben). Kein Passwort.
- Phase 3: Konten (Mail + Passwort oder Magic-Link), Statistik, Freundesliste. Erst wenn die Räume laufen.

## 3. Phasen und Reihenfolge
| Phase | Inhalt | Aufwand (Claude-Nächte) |
|---|---|---|
| 1 | Server-Grundgerüst, Lobby (Raum erstellen/beitreten/Liste), Chat, Bots auf freien Plätzen, Wiedereinstieg | 1 |
| 2a | Zugbasierte 2-Spieler-Spiele: **Tic Tac Toe, Vier gewinnt, Schach, Mühle, Fleet Battle** (Regeln in `shared/`) | 1–2 |
| 2b | Zugbasierte 2–4-Spieler-Spiele: **Dice Lounge, Race & Roll, Color Clash, Match Pairs** (Würfel/Karten serverseitig) | 1–2 |
| 3 | Konten, Statistik, Rangliste; Räume mit Passwort; Zuschauer | 1 |
| 4 | **Rallye online** (Echtzeit: Positionen 20×/s, Interpolation, Lag-Ausgleich, Attacken serverbestätigt) – eigene Planung, erst nach Phase 2 | 3+ |

## 4. Kosten
- Railway Hobby: ca. 5 $/Monat Grundgebühr, der Server braucht wenig (ein kleiner Node-Prozess). Keine Datenbank in Phase 1.
- GitHub Pages bleibt kostenlos.

## 5. Offene Entscheidungen (Sebi)
1. Server-Code hier im Repo (`server/`) oder eigenes Repo `spieltisch-server`? Vorschlag: eigenes Repo, damit Pages-Deploys und Server-Deploys sich nicht in die Quere kommen.
2. Railway-Projektname und Domain (z. B. `spieltisch-server.up.railway.app`) – Claude legt es an, Sebi bestätigt die Kosten.
3. Reihenfolge der Spiele in Phase 2a (Vorschlag oben) – oder zuerst Dice Lounge, weil Sebis Familie das spielt?
4. Soll Alexander am Server mitbauen (ChatGPT)? Dann vorher Protokoll in `ONLINE-PROTOKOLL.md` festschreiben, damit beide gegen dieselbe Schnittstelle arbeiten.

## 6. Was sich im Frontend ändert
- `src/10-basis-lobby-raeume.js`: Räume-Panel spricht mit dem Server (Liste, Erstellen, Beitreten), Fallback „Offline gegen Bots“ bleibt.
- Jedes Spiel bekommt einen „Online-Modus“: statt `api.end`/Bot-Zügen kommen Zustand und Züge vom Server; die 3D-Darstellung bleibt unverändert.
- Chat (`addMsg`) wird echt: Nachrichten gehen durch den Server an alle im Raum.

## 7. Tests
- Headless: zwei Browser-Seiten (Playwright) im selben Raum, komplette Partie Tic Tac Toe/Vier gewinnt durchspielen, Abbruch + Wiedereinstieg, Bot-Übernahme.
- Live: Sebi + Alexander von zwei Rechnern; Handy über Mobilfunk (NAT).

Start erst nach Sebis Go zu den offenen Entscheidungen.
