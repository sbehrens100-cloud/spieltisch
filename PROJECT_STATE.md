# PROJECT_STATE – Spieltisch

Stand: 2026-12-16, Branch `main`, Commit siehe `git log -1`.

**Live:** https://sbehrens100-cloud.github.io/spieltisch/ (GitHub Pages aus `main`, Ordner `/`; Repo ist seit 16.12.2026 öffentlich). Jeder Push auf `main` geht nach ca. 1 Minute live.

## Was läuft
| Spiel | Status | Darstellung | Bots |
|---|---|---|---|
| Dice Lounge | spielbar, 1–3 Bots | CSS-3D-Würfel aus dem Lederbecher, Foto-Kulisse (Tisch, Klemmbrett, Becher, Lampe, Snacks) | leicht / mittel / schwer (schwer: Monte-Carlo-Halten) |
| Race & Roll | spielbar, 3 Bots | WebGL: Holzkegel, 3D-Würfel, Hüpf-Animation, Rauswurf-Overlay | 3 Stufen |
| Color Clash | spielbar, 1–3 Bots | WebGL: Filzmatte, Stapel, Handfächer, Gegnerkarten verdeckt | 3 Stufen |
| Schach | spielbar | WebGL: Staunton-Figuren, Schatten, Zug-Animation, Kamera fest | Minimax + Quiescence (Tiefe 1/2/3) |
| Mühle | spielbar | WebGL: Holzsteine, Rillenbrett | Alpha-Beta (Tiefe 2 / 4–5) |
| Fleet Battle | spielbar | WebGL: zwei Meere, Schiffsmodelle, Treffer-Flammen, Aufdecken am Ende | Zufall / Parität+Jagd / Wahrscheinlichkeitskarte |
| Connect Four Lines | spielbar | WebGL: stehender Rahmen mit Löchern, fallende Scheiben | Alpha-Beta (Tiefe 3 / 7) |
| Match Pairs | spielbar, 1–3 Bots | WebGL: Karten drehen sich | Gedächtnis 25 % / 60 % / 95 % |
| Tic Tac Toe | spielbar | WebGL: Holzbrett, X/O | Zufall / Block / Minimax (perfekt) |
| **Spieltisch Rallye** (Kart-Rennen) | spielbar, 4 Bots, 3 Runden | WebGL-Rennspiel: Verfolgerkamera, Rundkurs mit Abkürzung/Rampe, Münzen, Kisten, 3 Fahrer mit je 3 Attacken + Ulti, Fahrerwahl-Screen, HUD mit Minimap | 3 Stufen (Tempo, Attacken-Häufigkeit, Gummiband) |

## Rahmen
- Lobby mit Spielkacheln, „Kommt bald“ (Property Empire, Word Masters, Dame, Backgammon, Rommé & Skat, Sternhalma) und Rallye (Reiter oben rechts, `#rallye`).
- Räume: Vorschau ohne Server (Beispielräume, Raum erstellen, Bots auf freie Plätze).
- Chat als Symbol unten rechts; Sprachchat und Kamera nur als Oberfläche.
- Login: nur Spielername (localStorage).
- Spielende-Dialog mit „Brett ansehen“, „Zur Lobby“, „Nochmal“.

## Spieltisch Rallye (Details)
- Datei `src/40-rennen.js` (eigene Szene, nicht `Scene3D`), Styles `src/07-rennen.html`. Konzeptbilder (Higgsfield, 16.12.2026) in `konzept/rennen1-5.png` – das ist der Ziel-Look. Daraus ausgeschnittene Assets liegen in `assets/r/` (Sprites via rembg freigestellt, Texturen gespiegelt gekachelt, HUD-Icons, Portraits, `select.jpg` = Fahrerwahl).
- Steuerung: W/A/S/D fahren, Leertaste hüpfen (in der Luft A/D = Stunt-Drehung), 1/2/3 Attacke wählen, linke Maustaste feuert (Maus zielt bei Raketen, Fadenkreuz rastet ein), 4 / Rechtsklick / Klick auf den Ring = Ulti.
- Punkte: Münze 10, Kiste 40 (40 % Chance auf Boost), Stunt 20, Abkürzung 50, Treffer 25, Platz-Bonus im Ziel 300/200/120/60/30. Attacken 1/2/3 ab 100/250/450 verdienten Punkten; Ulti kostet 600 Punkte (werden abgezogen).
- Fahrer (spielbar): Blitz (Boost, Ölspur, Schild · Ulti Überschall), Brecher (Rammstoß, Minen, Panzerung · Ulti Erdbeben = alle anderen 3 s gelähmt), Trickser (Rakete, Rauch, Sprung · Ulti Platztausch mit dem Führenden). Bots zusätzlich Rosa und Kobalt.
- Strecke: geschlossener Catmull-Rom-Rundkurs (ca. 480 m), Abkürzung innen (Schotter, Kristalle, Holzrampe über den Fluss, +50 Punkte), Zaun mit Lücken an Ein-/Ausfahrt, Start-Ziel-Bogen, Bäume/Büsche/Felsen/Pilze/Flaggen, zwei Bergringe.
- Bots folgen der Streckenlinie mit Spur-Versatz, nehmen je nach Stufe die Abkürzung, setzen Attacken situativ (Rakete/Rammstoß nach vorn, Öl/Minen/Rauch nach hinten), Gummiband zum Spieler, Rückwärts-Befreiung bei Blockade.
- Test-Haken: `window.__rennen` (`sim(dt)`, `step(sek)`, `render()`, `karts`, `useAb`, `useUlt`, `addPts`) – damit laufen Headless-Tests ohne Echtzeit. `window.__lowfx=true` vor dem Start schaltet Schatten/AA ab (auch `store r_lowfx`).

## Technik
- Ein Script-Block aus `src/*.js`, Styles aus `src/*.html`, zusammengebaut von `build.sh` zu `index.html`.
- three.js r160 in `vendor/`; jede WebGL-Szene über `Scene3D()` in `src/31-3d-basis.js`. Im Vollbildmodus (`full`, Standard) ist der Canvas fixed hinter der UI und der Tisch Teil der Szene; `clearScenes()` räumt beim Spielwechsel auf.
- Kein Server, kein Build-Tool außer `build.sh`.

## Bekannte Einschränkungen
- Rallye: Grafik ist stilisiertes Low-Poly mit Nachbearbeitung (Bloom, Grading), nicht die Render-Detailtiefe der Konzeptbilder; kein Sound; keine Touch-Steuerung (Tastatur + Maus nötig); nur eine Strecke; Steinbrücke aus Bild 1 fehlt noch. `window.__lowfx` schaltet Nachbearbeitung und Schatten ab.
- Schach-Springer ist ein extrudierter Umriss, noch kantig.
- 3D-Szenen sind im Headless-Test nur bis zu den ersten Zügen geprüft; vollständige Partien wurden über die DOM-Variante automatisch gespielt (alle 8 Spiele, ohne Fehler).
- Labels (A–J, 1–10) fehlen in der 3D-Ansicht von Fleet Battle.
- Mobile: 3D-Canvas skaliert mit, Requisiten der Dice Lounge werden unter 900 px ausgeblendet.
