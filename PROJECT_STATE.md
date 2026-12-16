# PROJECT_STATE – Spieltisch

Stand: 2026-12-16, Branch `main`, Commit siehe `git log -1`.

## Was läuft
| Spiel | Status | Darstellung | Bots |
|---|---|---|---|
| Dice Lounge | spielbar, 1–3 Bots | CSS-3D-Würfel aus dem Lederbecher, Foto-Kulisse (Tisch, Klemmbrett, Becher, Lampe, Snacks) | leicht / mittel / schwer (schwer: Monte-Carlo-Halten) |
| Race & Roll | spielbar, 3 Bots | WebGL: Holzkegel, 3D-Würfel, Hüpf-Animation, Rauswurf-Overlay | 3 Stufen |
| Color Clash | spielbar, 1–3 Bots | WebGL: Filzmatte, Stapel, Handfächer, Gegnerkarten verdeckt | 3 Stufen |
| Schach | spielbar | WebGL: Staunton-Figuren, Schatten, Zug-Animation, Kamera drehbar | Minimax + Quiescence (Tiefe 1/2/3) |
| Mühle | spielbar | WebGL: Holzsteine, Rillenbrett | Alpha-Beta (Tiefe 2 / 4–5) |
| Fleet Battle | spielbar | WebGL: zwei Meere, Schiffsmodelle, Treffer-Flammen, Aufdecken am Ende | Zufall / Parität+Jagd / Wahrscheinlichkeitskarte |
| Connect Four Lines | spielbar | WebGL: stehender Rahmen mit Löchern, fallende Scheiben | Alpha-Beta (Tiefe 3 / 7) |
| Match Pairs | spielbar, 1–3 Bots | WebGL: Karten drehen sich | Gedächtnis 25 % / 60 % / 95 % |
| Tic Tac Toe | spielbar | WebGL: Holzbrett, X/O | Zufall / Block / Minimax (perfekt) |

## Rahmen
- Lobby mit Spielkacheln, „Kommt bald“ (Property Empire, Word Masters, Dame, Backgammon, Rommé & Skat, Sternhalma) und Rallye-Konzept.
- Räume: Vorschau ohne Server (Beispielräume, Raum erstellen, Bots auf freie Plätze).
- Chat als Symbol unten rechts; Sprachchat und Kamera nur als Oberfläche.
- Login: nur Spielername (localStorage).
- Spielende-Dialog mit „Brett ansehen“, „Zur Lobby“, „Nochmal“.

## Technik
- Ein Script-Block aus `src/*.js`, Styles aus `src/*.html`, zusammengebaut von `build.sh` zu `index.html`.
- three.js r160 in `vendor/`; jede WebGL-Szene über `Scene3D()` in `src/31-3d-basis.js`. Im Vollbildmodus (`full`, Standard) ist der Canvas fixed hinter der UI und der Tisch Teil der Szene; `clearScenes()` räumt beim Spielwechsel auf.
- Kein Server, kein Build-Tool außer `build.sh`.

## Bekannte Einschränkungen
- Schach-Springer ist ein extrudierter Umriss, noch kantig.
- 3D-Szenen sind im Headless-Test nur bis zu den ersten Zügen geprüft; vollständige Partien wurden über die DOM-Variante automatisch gespielt (alle 8 Spiele, ohne Fehler).
- Labels (A–J, 1–10) fehlen in der 3D-Ansicht von Fleet Battle.
- Mobile: 3D-Canvas skaliert mit, Requisiten der Dice Lounge werden unter 900 px ausgeblendet.
