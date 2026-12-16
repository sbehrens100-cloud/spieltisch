# Spieltisch

**Spielen:** https://sbehrens100-cloud.github.io/spieltisch/

Online-Klassiker am Holztisch: Brett- und Kartenspiele gegen Bots (leicht / mittel / schwer), später auch online gegeneinander.

## Starten

`index.html` im Browser öffnen. Das ist alles, es braucht keinen Server und keine Installation.

## Spiele

| Spiel | Vorbild | Status |
|---|---|---|
| Dice Lounge | Würfelpoker | spielbar, 1–3 Bots |
| Race & Roll | Ludo | spielbar, 3 Bots, Rauswurf-Animation |
| Color Clash | Mau-Mau | spielbar, 1–3 Bots |
| Schach | Schach | spielbar, 1 Bot |
| Mühle | Mühle | spielbar, 1 Bot |
| Fleet Battle | Schiffe versenken | spielbar, Treffer/Versenkt-Animation |
| Connect Four Lines | Vier in einer Reihe | spielbar, 1 Bot |
| Match Pairs | Paare suchen | spielbar, 1–3 Bots |
| Property Empire | Handelsspiel | geplant |
| Word Masters | Wortlegespiel | geplant |
| Dame, Backgammon, Rommé & Skat, Sternhalma | – | geplant |
| Spieltisch Rallye | Kart-Rennen | Konzept (Phase 2) |

## Aufbau

Der Code liegt in Teilen in `src/`. Nach jeder Änderung `./build.sh` ausführen, das baut daraus die `index.html`.

| Datei | Inhalt |
|---|---|
| `src/01-kopf-und-chat.html` | Kopf, Navigation, Chat-Fenster, Dialoge |
| `src/02-styles.html` | Design aller Seiten und Spiele |
| `src/03-animationen.html` | Animationen (Rauswurf, Treffer, Versenkt, Connect Four, Match Pairs) |
| `src/04-dice-lounge-3d.html` | Dice Lounge: Klemmbrett, Filzbrett, 3D-Würfel, Requisiten |
| `src/05-3d-szene.html` | 3D-Szene: Bretter liegen geneigt auf dem Tisch, Connect Four steht, Figuren stehen aufrecht |
| `src/30-3d-schach.js` | Echtes 3D-Schach mit three.js (WebGL): Lathe-Figuren, Licht, Schatten, Klick per Raycast, Ziehen dreht die Kamera |
| `src/31-3d-basis.js` | Gemeinsame 3D-Basis: Szene, Licht, Kamera, Klick (Raycast), Tweens, Würfel, Spielkegel |
| `src/32-3d-ludo.js`, `33-3d-schiffe.js`, `34-3d-muehle.js`, `35-3d-vier-memory.js` | 3D-Darstellung von Race & Roll, Fleet Battle (Schiffsmodelle), Mühle, Connect Four Lines, Match Pairs |
| `vendor/three.min.js` | three.js r160 (UMD) |
| `assets/` | Generierte Fotos (Holztisch, Klemmbrett, Becher, Lampe, Snacks) – nur Kulisse, alles Bewegliche ist Code |
| `src/06-figuren.js` | Gedrechselte Schachfiguren als SVG (eigene Silhouetten, Holz-Look) |
| `src/10-basis-lobby-raeume.js` | Hilfsfunktionen, Chat, Login, Lobby, Raum-Vorschau, Regeln |
| `src/20-…` bis `src/25-…` | je ein oder zwei Spiele mit ihren Bots |

Die letzte Datei (`25-…`) enthält am Ende den Router und die schließende Klammer des Skripts.

## Zusammenarbeiten

Das Repo ist das gemeinsame Projektgedächtnis für Sebi, Alexander, ChatGPT und Claude:
- [AGENTS.md](AGENTS.md): verbindliche Entwicklungsregeln und Standard-Prompt
- [PROJECT_STATE.md](PROJECT_STATE.md): aktueller Stand
- [CHANGELOG.md](CHANGELOG.md): alle Änderungen
- [TODO.md](TODO.md): offene Aufgaben, Wer-macht-was, bekannte Fehler
- [PLAN.md](PLAN.md): Namen der Spiele
