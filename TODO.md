# TODO

## Wer macht was
| Aufgabe | Wer | Status |
|---|---|---|
| Rallye 27 Karosserie, Branch feat/rallye27-body-chatgpt | ChatGPT | GLB-Entwurf erstellt; Blender-Import, visuelle Browserabnahme und Bot-LOD offen |

| Start/Ziel-Tribüne, Branch feat/rallye-grandstand | ChatGPT | Geometrie und JS-Parser geprüft; Browserabnahme/FPS offen |

| Fahrzeug-LOD, Branch feat/rallye-kart-lod | ChatGPT | Laufzeit-LOD implementiert; reale GLB-Primitivdaten und Umschaltung geprüft, Browserabnahme/FPS offen |

| Naturdetails und Ufer, Branch feat/rallye-scenery | ChatGPT | Geometrie implementiert; Shader-/Browserabnahme offen |

| Apex-Stadion, Garage, Touch, Branch feat/rallye-stadium-mobile | ChatGPT | Implementiert; Browser-/Touch-/FPS-Prüfung offen |

| Schach-Springer und Fleet-Details, Branch feat/board-fleet-polish | ChatGPT | Geometrie implementiert; Browserabnahme und separate Schiffs-GLBs offen |

| Browser-QA und mobile Gas-Taste | ChatGPT | 9/13 im ersten vollständigen Lauf; 4 Korrekturen implementiert, erneuter Test offen |

| Fleet-GLBs, Tischgrafik, Partikelbudget, alle 10 Karts | ChatGPT | Implementiert; Browser-/FPS-/visuelle Abnahme offen |

| Fleet Battle: neues offenes Meer | ChatGPT | Nach Live-Hänger zurückgerollt; Ursache / Hardware-Performance klären |

## Offen (nach Priorität)
0. **Entscheidung Sebi: Babylon.js + Havok?** Claude-Empfehlung: bei three.js bleiben (gleiche Grafikbasis, Gewinn nur Physik, Umstieg = Neubau aller 3D-Teile). Wenn doch gewünscht: eigenes Projekt/Branch, Rallye zuerst, mehrere Sitzungen.
0a. Rallye-Grafik: Live-Look von Sebi abnehmen (Boden-Blend, Laubfarbe, Himmelhelligkeit), dann Lagune-Strand feinschleifen; Gras-Büschel als Billboards; Laub am Boden; Lichtstrahlen (Block C-Rest)
0b. Rallye/Fleet Battle: **Live-FPS auf Sebis Rechner messen** (Naturstudio-Bäume LOD0 bis 85 m, Meer in der Lagune, Partikel) – Profile ggf. nachziehen (Baum-Distanz je Profil in `TREE_NEAR`).
0e. Grafik-Sprung Teil 2 (Sebis Liste 17.12. 11:18): Kulisse an den übrigen Kurven (gezielt gesetzt, nicht zufällig), Lagune nachziehen, Fahrer-Animation prüfen (live).
0c. Spieleabend-Bilder (Higgsfield) für Startseite/Marketing: Storyboard + Kosten vorlegen, erst nach Freigabe generieren. Lobby nutzt bis dahin die Renderbilder.
1. Dice Lounge: Gesamtspieldauer einstellbar, Zugzeit = Dauer / (Spieler × 13), Anzeige vor Spielstart, Mindestzugzeit 10 s, unbegrenzt optional (AGENTS.md §7)
2. Dice Lounge: Würfelanimation partieweit abschaltbar
3. Dice Lounge ebenfalls in WebGL (zurückgestellt auf Wunsch von Sebi)
4. Schach: Springer als richtiges Pferdekopf-Modell
5. Fleet Battle: eigene GLB-Modelle für Schlachtschiff/Kreuzer/Zerstörer/Schnellboot im Stil des Trägers (heute prozedural); Wrack bleibt als Silhouette unter Wasser sichtbar; Schadensbild (Rußspuren) am Rumpf
6. Name „Connect Four Lines“ markenrechtlich prüfen (Vorschlag: „Four Lines“ oder „Drop Four“)
7. Property Empire (eigenes Brett, eigene Straßennamen)
8. Word Masters (deutsche Wortliste nötig)
9. **Online-Räume:** Phase 1 live seit 31.12. (TTT, Vier, Schach, Mühle; Räume, Code, Chat, Profile lokal). Offen: Test auf zwei echten Geräten (Sebi + Alexander); Phase 2b Dice Lounge, Race & Roll, Color Clash, Match Pairs, Fleet Battle (Würfel/Karten/Schiffe serverseitig); Phase 3 Konten über Geräte; Bot übernimmt bei Abbruch
10. Sprachchat / Webcam über WebRTC
11. Monetarisierung: dezente Werbung, Premium ohne Werbung, Kosmetik (Würfel- und Tisch-Designs)
12. Rallye: Touch-Steuerung (Lenk-/Gas-Buttons, Attacke per Tipp)
13. Rallye: Sound (Motor, Münzen, Treffer, Ulti)
14. Rallye: offen aus dem Master-Auftrag: Steinbrücke, Wind-Shader für Vegetation, Props-Platzierung aus `assets/tracks/<strecke>/props.json`, 3D-Garage mit den GLB-Karts (Vorbild: Orbit/Zoom-Viewer der Turbo-Tails-Garage), Draco/KTX2-Decoder, Sound. Wartet auf Assets von ChatGPT: Umgebungs-GLBs mit LOD0/LOD1, Textursets mit Normal-Maps, HDRI; optional eigene Fahrer-Modelle für Hai und Mondzauber (heute umgefärbte V2-Fahrer) und ein V2-Kart-Umstieg (71–90k Dreiecke) nach FPS-Messung
16. Rallye: eigene Fahrerfiguren sind seit 17.12. aus (Sebis Wunsch); falls wieder gewünscht: Manifest `characters` befüllen (V2-Fahrer liegen in `assets/characters/`), Fahrer-LOD dann nötig
17. Rallye Lagune: Strecke feinschleifen (Kurvenradien, Abkürzungs-Sprung über die Lagune mit Münzen), Strand-Props (Boote, Sonnenschirme), Wellen-Schaum am Ufer, Unterwasser-Sicht wenn Kart ins Wasser fällt
19. ~~2 Spieler abwechselnd an einem Gerät~~ erledigt 31.12. (Claude) – Color Clash/Fleet Battle bewusst ausgenommen (verdeckte Infos)
18. ~~Fleet Battle: Mobile-Layout prüfen~~ erledigt 20.12. (Claude) – echte Geräteprüfung durch Sebi offen
14b. Rallye: weitere Strecken aus dem Master-Auftrag – Küste (Bild 2), Stadion (Bild 3), Kristallhöhle (Bild 5)
15. Rallye: zweite Strecke, Zeitfahren, Online-Rennen (braucht Server)

## Bekannte Fehler
- keine offenen bekannten Fehler (Stand 2026-12-16)

## Ideen-Parkplatz
- Weitere Klassiker: Dame, Backgammon, Rommé, Skat, Doppelkopf, Sternhalma, Stadt-Land-Fluss, Solitär
