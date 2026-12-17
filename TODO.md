# TODO

## Wer macht was
| Aufgabe | Wer | Status |
|---|---|---|
| (hier eintragen, bevor man anfängt) | | |

## Offen (nach Priorität)
1. Dice Lounge: Gesamtspieldauer einstellbar, Zugzeit = Dauer / (Spieler × 13), Anzeige vor Spielstart, Mindestzugzeit 10 s, unbegrenzt optional (AGENTS.md §7)
2. Dice Lounge: Würfelanimation partieweit abschaltbar
3. Dice Lounge ebenfalls in WebGL (zurückgestellt auf Wunsch von Sebi)
4. Schach: Springer als richtiges Pferdekopf-Modell
5. Fleet Battle: eigene GLB-Modelle für Schlachtschiff/Kreuzer/Zerstörer/Schnellboot im Stil des Trägers (heute prozedural); Wrack bleibt als Silhouette unter Wasser sichtbar; Schadensbild (Rußspuren) am Rumpf
6. Name „Connect Four Lines“ markenrechtlich prüfen (Vorschlag: „Four Lines“ oder „Drop Four“)
7. Property Empire (eigenes Brett, eigene Straßennamen)
8. Word Masters (deutsche Wortliste nötig)
9. Echte Konten (Login) und Online-Räume mit Server (WebSocket), serverseitige Würfel
10. Sprachchat / Webcam über WebRTC
11. Monetarisierung: dezente Werbung, Premium ohne Werbung, Kosmetik (Würfel- und Tisch-Designs)
12. Rallye: Touch-Steuerung (Lenk-/Gas-Buttons, Attacke per Tipp)
13. Rallye: Sound (Motor, Münzen, Treffer, Ulti)
14. Rallye: offen aus dem Master-Auftrag: Steinbrücke, Wind-Shader für Vegetation, Props-Platzierung aus `assets/tracks/<strecke>/props.json`, 3D-Garage mit den GLB-Karts (Vorbild: Orbit/Zoom-Viewer der Turbo-Tails-Garage), Draco/KTX2-Decoder, Sound. Wartet auf Assets von ChatGPT: Umgebungs-GLBs mit LOD0/LOD1, Textursets mit Normal-Maps, HDRI; optional eigene Fahrer-Modelle für Hai und Mondzauber (heute umgefärbte V2-Fahrer) und ein V2-Kart-Umstieg (71–90k Dreiecke) nach FPS-Messung
16. Rallye: Fahrer-LOD (Fahrer ab ~40 m ausblenden) und Profil „niedrig“ ohne Fahrer-Animation prüfen – live 103–129 fps bei ultra/hoch auf Sebis Rechner, auf schwächeren Rechnern noch nicht gemessen
14b. Rallye: weitere Strecken aus dem Master-Auftrag – Küste (Bild 2), Stadion (Bild 3), Kristallhöhle (Bild 5)
15. Rallye: zweite Strecke, Zeitfahren, Online-Rennen (braucht Server)

## Bekannte Fehler
- keine offenen bekannten Fehler (Stand 2026-12-16)

## Ideen-Parkplatz
- Weitere Klassiker: Dame, Backgammon, Rommé, Skat, Doppelkopf, Sternhalma, Stadt-Land-Fluss, Solitär
