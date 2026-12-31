# PROJECT_STATE – Spieltisch

## 2026-12-31 – Claude: Online-Räume Phase 1 live
- Server: `server/index.js`, Railway-Projekt `spieltisch-server` (ID 9f9744dc…, Service 714170b2…), Root `/server`, Watch `/server/**` (Seiten-Änderungen lösen keinen Server-Deploy aus). URL im Frontend: `NET_URL` in `src/11-online.js`.
- Neues Online-Spiel einbauen: im Spiel `api.online` nutzen (`ON.seat`, `ON.send(zug)`, `ON.on(fn)`), Eingabe nur für `ON.seat`, Zug lokal ausführen + senden, Gegnerzug über `ON.on` mit `remote=true` ausführen; Sieger: `api.end(eigenerSieg,text,name)`. Dann Spiel in `GAMES` (Server) und `ONLINE_GAMES` (Frontend) eintragen.
- Profile nur lokal (localStorage `name/color/avatar/pid`). Konten = Phase 3.

## 2026-12-31 – Claude: Hotseat (mehrere Spieler an einem Gerät)
- Setup-Dialog (`setup()` in `10-basis-lobby-raeume.js`): `HOTSEAT`-Liste der Spiele, menschliche Plätze als `{name,color,human:true}` im `bots`-Array. Neue Spiele: für `human`-Plätze keine Bot-Züge, Eingabe zulassen, Sieger-Namen als 3. Parameter an `api.end` geben. Helfer `amZug/hatW/gewinntW` (Grammatik bei Name „Du“).
- Online-Räume weiter offen (Plan `ONLINE-PLAN.md`, wartet auf Sebis Entscheidung).

## 2026-12-20 – Claude: Handy-Spielbarkeit aller Spiele
- Alle 10 Spiele per Touch spielbar (Emulation 390×844, 360×740, 844×390). Kern: `Scene3D.mobileFrame()` in `src/31-3d-basis.js` passt 3D-Bretter auf kleinen Bildschirmen in die freie Fläche neben den Bedienfeldern (Selektorliste `BLOCK`; neue Panels dort eintragen oder `data-block3d` setzen). Desktop-Pfad unverändert.
- Neue Handy-Tests: `tests/mobile_board_coverage.py` (Freiheit + Raycast jedes antippbaren Objekts), `tests/mobile_touch_moves.py` (echte Touch-Züge). Touch-Erkennung `html.touch` in `10-basis-lobby-raeume.js`.
- Offen: Test auf echtem Gerät durch Sebi.

## 2026-12-17 – ChatGPT: Notfall-Rollback des neuen Fleet-Wassers
- Live-Fehler von Sebi: Browser hängt / lädt nicht mehr nach Veröffentlichung 37361c1. Ursache noch nicht reproduziert; der teurere Wasser-Shader ist ein Verdacht, keine bestätigte Diagnose. CI 50083462426 hatte den Kurztest bestanden, aber keine reale Hardware-Performance abgesichert.
- Laufzeitdateien, Build, Tests und Workflow werden exakt auf den zuvor veröffentlichten Stand 61832611 zurückgesetzt; der bestandene Fleet-Treffermarkertest (50080833758) und alle früheren Grafikverbesserungen bleiben erhalten. Keine Änderung der Spielregeln. Neue Wasserentwicklung bleibt im Git-Verlauf erhalten. Branch fix/fleet-water-rollback. Rückrollentscheidung wegen Live-Störung; erneute Live-Bestätigung durch Sebi erforderlich. Vor erneuter Wasserfreigabe günstiger Shader, messbare Framezeit und echter Gerätevergleich.

## 2026-12-17 – ChatGPT: Fleet Battle – neues offenes Meer
- Sebis visuelle Rückmeldung: Wasser dunkel und künstlich. Alte wiederholte Normal-Textur und getrennten Horizontring durch eine durchgehende Wasserfläche mit sieben gerichteten Wellen, analytischen Normalen, blaugrüner Eigenfarbe, Fresnel-Himmelsreflexion, Sonnenlicht, weichen Schaumkämmen und Dunst ersetzt. Detaillierte Wellen werden nach Pixelgröße ausgeblendet; niedriges Profil reduziert Gitter und Details. Ringwellen an echten Schüssen, Kontaktwasser nur an sichtbaren Schiffen; keine Offenlegung ungetroffener Gegner. Permanente Treffer-/Sinkmarker und Regeln bleiben erhalten. Wasser bleibt absichtlich undurchsichtig; Reflexionen sind analytisch, keine zusätzliche Spiegelkamera. Shader erhält keine echten gerichteten Schatten, stattdessen lokales Kontaktwasser.
- Browser-QA erweitert um tatsächlichen Pixelreadback des animierten Wasser-Shaders, Ringwellen und Screenshots; bestehender Treffermarkertest bleibt. Syntax bestanden; Browserprüfung, visuelle Abnahme, Hardware-FPS offen. Branch `feat/fleet-realistic-water`. Lagunenwasser noch nicht verändert.

## 2026-12-17 – ChatGPT: Dauerhafte Fleet-Battle-Treffermarker
- Sebis Live-Test: getroffene und versenkte Schiffsfelder waren nach Feuer/Sinkanimation nicht mehr erkennbar. Ursache: 3D-Markierung zeigte ausschließlich Wasserfehlschüsse. Beide Spielfelder erhalten dauerhafte Symbole aus dem Schusszustand: weißer Ring (Wasser), rotes X (Treffer), rote Kachel mit Raute (versenkt). Sichtbar unabhängig von Modellen, Wasserwellen und Partikeln; unbeschossene Gegnerfelder bleiben verborgen. Sinkanimation und Spielregeln unverändert. Gemeinsame Geometrien/Materialien beim Szenenende freigeben. Browserprüfung prüft Treffer, Wasser, verborgene Felder und Marker nach 20 Sekunden Sinkanimation beider Seiten; gezielter Workflow läuft für `fix/fleet-hit-markers`. Syntaxprüfung bestanden, Browserabnahme noch offen.

## 2026-12-17 – ChatGPT: Fleet-GLBs, Tischgrafik und Partikelbudget
- Commit a7817fc: vier neue Schiffs-GLBs mit feineren Rumpfquerschnitten, geschlossenen Endkappen, bündigem Deck, UVs und je Material zusammengefassten Primitiven. Größen 103–193 KB, 1.030–1.946 Dreiecke pro Modell. Reproduzierbar mit `node konzept/export_fleet.cjs`, ohne Blender. Manifest ergänzt. Asset-Wechsel im gleichen Gruppenobjekt erhält Treffer und Sinkzustand; Fallback-Geometrien werden freigegeben. GLB-Header, Puffergrenzen und endliche Geometriedaten geprüft.
- Commit d09e2d2: abgerundete Holzbrettkanten, prozedurale Holz- und Filz-Bumptexturen, sichtbarer Würfelfokus; mobiles Schattenbudget 2048 statt 4096 und begrenzte Pixelratio. Sechs Brettabmessungen und Texturen mit Three.js technisch geprüft.
- Staub und Drift-Funken zeitbasiert und profilabhängig begrenzt; entfernte Bots erzeugen weniger Effekte (keine Physikänderung). 12 Raten bei 30/60/120 Simulationsschritten pro Sekunde geprüft. Browser-QA erweitert: alle zehn Garage-Karts einzeln laden; Fleet wartet auf alle fünf Schiffs-GLBs. Syntax bestanden; CI-Ergebnis, vollständige visuelle Abnahme, reale FPS, komplette Spielregressionen weiterhin offen. Nicht live.

## 2026-12-17 – ChatGPT: Browser-QA Runde 2 und mobile Steuerung
- CI-Lauf 50068496716: HTML-Build und Syntax erfolgreich; 9 von 13 Browser-Kurztests erfolgreich (sieben Tischspiele und Rallye Lagune/Apex Desktop). Mühle SVG-Klick und Fleet-Battle Sichtbarkeitsprüfung waren Testfehler; Caldera Screenshot überschritt das Zeitbudget. Mobile Gas-Taste wurde vom Chat-Button überdeckt (echter UI-Fehler).
- Chat-FAB ausschließlich während mobiler Rallye aus dem Touch-Bereich verschoben; Safe-Area für Tasten. Testskript korrigiert: DOM-Anbindung statt Sichtbarkeit beim Fleet-HUD, SVG-kompatibler Klick mit Mühle-Setzprüfung, längeres Screenshot-Zeitbudget und pausierte Render-Schleife nach Rennsimulation für reproduzierbare Screenshots. Syntax geprüft; neuer Browserlauf erforderlich. Keine Live-Veröffentlichung.

## 2026-12-17 – ChatGPT: Schach-Springer und Fleet Battle Details (Entwurf)
- Springer als vollplastischer geschlossener Loft-Körper mit gekrümmtem Hals, Maul, Augen, Ohren und Mähne statt flach extrudierter Silhouette. Vier prozedurale Fleet-Battle-Schiffe mit zusätzlichen Brückenfenstern, Relingpfosten, Lüftern, Booten und Radar-Details; späte Träger-Assetladung baut Schiffe nur noch in der Aufstellungsphase neu auf, damit laufende Treffer/Sinkanimationen nicht zurückgesetzt werden. Spielregeln unverändert.
- JS-Parser, Springer-Topologie und Volumen sowie Modellabmessungen/Dreieckszahlen aller fünf Schiffstypen mit Three.js r160 geprüft. Separate Schiffs-GLBs, übrige Brettspielgrafik, visuelle Abnahme, Regression und FPS offen. Branch `feat/board-fleet-polish`.

## 2026-12-17 – ChatGPT: Apex-Stadion, Fahrbahn, Garage und Touch (Entwurf)
- Dritte Welt mit eigenem 595-m-Rundkurs, 90-m-Abkürzung, Starttribüne, Flutlichtmasten und reduzierter Vegetation; Fahrbahnrandmarkierungen in allen Welten. Lagunenlicht etwas neutraler; Garage mit Kamera-Reset und Drehung an/aus. Touch-Tasten für Gas, Bremse, Lenkung und Sprung/Drift; Tastenfreigabe bei Pointer-Cancel, Fokusverlust und Tabwechsel. Kein Eingriff in Fahrphysik.
- JS-Parser für Quellcode und gebaute Skripte; Streckenlängen, Mast-Geometrie und Ressourcenfreigabe mit Three.js r160 geprüft. WebGL, vollständige Rennen, Touch-HUD und FPS offen; nicht live. Branch `feat/rallye-stadium-mobile`.

## 2026-12-17 – ChatGPT: Naturdetails und Lagunen-Ufer (Entwurf)
- Gezielte Grasgruppen mit sieben gebogenen Halmen, Wind-Vertexshader, Herbstlaub, geschichtete Gesteinsbänke an ausgewählten Canyon-Abschnitten und animierte Uferschaumsegmente entlang der Lagunen-Höhenlinie. Sanfte kontinuierliche Bodenvariation statt harter Kachelsprünge; Gesteinsstrata im Terrainshader. Tribünen-Fußabdruck auch bei straßennahen Pflanzen ausgespart. Keine Fahrphysikänderungen.
- JS-Parser und Three.js-Geometrie-/Ressourcentest mit echten Streckenkurven, synthetischem Terrain und vier Dichteprofilen bestanden. WebGL-Shaderkompilierung, tatsächliche Terrainanpassung, visuelle Abnahme/FPS und Spielregressionen offen. Branch `feat/rallye-scenery` auf `feat/rallye-kart-lod`.

## 2026-12-17 – ChatGPT: Fahrzeug-LOD (Entwurf)
- Gegner-Karts behalten Nahgeometrie, in der Ferne werden ausschließlich geeignete statische Mesh-Geometrien durch vereinfachte Varianten ersetzt (Vertex-Clustering mit Normalen-/UV-Bins). Räder/Pivots, Sockets, Materialien, Fahrer, transparente Effekte und Spielphysik bleiben unverändert. Spieler-Kart und Garage bleiben in voller Detailstufe. Profilabhängige Distanz 22/34/48/65 m mit 17 % Hysterese; eigene LOD-Geometrien werden beim Verlassen freigegeben.
- Prüfung: JS-Parser für Quellcode und gebaute Skripte; echte Rallye-27-GLB-Primitivdaten (vor Laufzeit-Meshmerge) 66625 → 55927 Dreiecke (16 % weniger), 10 vereinfachte Primitiv-Instanzen. Indexgrenzen, endliche Bounding-Spheres, Umschaltung/Hysterese aller vier Profile, Freigabe getestet. Tatsächliche GPU-FPS, Darstellung nach Meshmerge, sämtliche anderen Karts und Browserfahrt nicht gemessen. Keine neuen GLB-Dateien; Laufzeit-LOD. Branch `feat/rallye-kart-lod` auf `feat/rallye-grandstand`, nicht live.

## 2026-12-17 – ChatGPT: Start/Ziel-Tribüne (Grafikentwurf)
- Ersetzt die bisherige Vier-Stufen-Tribüne durch sechs Betonränge, Sitzschalen, Treppen, Stahlgeländer und geneigtes Dach; stilisierte sitzende 3D-Zuschauer statt Kugeln. Fünf InstancedMesh-Gruppen, Schatten auf Baukörpern, Zuschauerzahl nach Start-Grafikprofil; deterministische Positionen. Bäume, große Felsen und Unterholz werden aus dem Grundriss ausgeschlossen. Keine Änderungen an Strecke, Fahrphysik oder Spielregeln.
- Prüfung: JS-Parser für Quellcode und gebaute HTML-Skripte, Three.js r160 Geometrie-/Abstands-/Dispose-Test in beiden Welten und vier Dichteprofilen bestanden. Kein WebGL-Render, keine Testfahrt und keine FPS-Messung möglich; vor Merge offen. Stacked Branch `feat/rallye-grandstand` auf `feat/rallye27-body-chatgpt` (nicht live).

## 2026-12-17 – ChatGPT: Rallye 27 Karosserie (Entwurf)
- Neue organische Karosserie als echtes GLB: 24 geschlossene Loft-Formen für Nase, Seitenkästen, Splitter, Diffusor, Lufteinlassrippen und Leuchten. Bestehende Räder, Motor, Cockpit, Rahmen, 64 Knoten und 14 Anker bleiben erhalten.
- Reproduzierbar mit `node blender/scripts/rallye27_body.cjs INPUT.glb OUTPUT.glb` (Node 18+, keine Abhängigkeiten). Ausgangsdatei: Rallye 27 aus add6c59. In dieser Umgebung kein Blender/bpy und kein direkter Browserzugriff; GLB direkt aus Geometrie erzeugt, keine neue .blend-Datei, kein Ingame-Test. Geprüft: neue Flächen nicht degeneriert, positive Volumina, endliche Einheitsnormalen, UVs, GLB-Header und Pufferlängen. 66.625 Dreiecke (inkl. instanzierter Radknoten), 2.694.828 Bytes. Noch über 40k Zielbudget; visuelle Abnahme, LOD und Blender-Import offen.
- Arbeitsbranch `feat/rallye27-body-chatgpt`, nicht live. Original bleibt in main unverändert.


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
| Fleet Battle | spielbar, **neu 17.12.** | Vollbild-Seeschlacht (`41-flotte.js`): offenes Meer (PBR-Wasser), Flugzeugträger-GLB + 4 eigene Schiffe, je Klasse eigene Waffe/Flugbahn/Klang, Feuer aus Sebis Feuer-Paket, langsames Sinken, 2D-Plan | Zufall / Parität+Jagd / Wahrscheinlichkeitskarte |
| Connect Four Lines | spielbar | WebGL: stehender Rahmen mit Löchern, fallende Scheiben | Alpha-Beta (Tiefe 3 / 7) |
| Match Pairs | spielbar, 1–3 Bots | WebGL: Karten drehen sich | Gedächtnis 25 % / 60 % / 95 % |
| Tic Tac Toe | spielbar | WebGL: Holzbrett, X/O | Zufall / Block / Minimax (perfekt) |
| **Spieltisch Rallye** (Kart-Rennen) | spielbar, 4 Bots, 3 Runden, **2 Welten** | WebGL-Rennspiel: Verfolgerkamera, Rundkurs mit Abkürzung/Rampe, Münzen, Kisten, **10 Garage-Karts** mit je 3 Attacken + Ulti, Garage-Auswahl mit 3D-Vorschau, Welten „Caldera-Wald“ und „Lagune“, Naturstudio-Bäume/Felsen, HUD mit Minimap | 3 Stufen (Tempo, Attacken-Häufigkeit, Gummiband) |

## Blender-Pipeline (Phase 1 erledigt, Phase 2 begonnen – 17.12.2026)
- Phase 2: `kart_build.py` erzeugt das Referenz-Kart (Rallye 27) mit echten Rädern, Federung, Auspuff, Motor, Spoiler; `decimate_glb.py` reduziert Naturstudio-Felsen/Klippen; `kart_uv.py` nur UVs. Nächste Schritte: Karosserie selbst neu modellieren (Sebis Anspruch), LOD-Stufen, dann Canyon-Landschaft in Blender.
- Blender 5.3.1 läuft in Claudes Umgebung headless als Python-Modul (`bpy`): GLB-Import, Modifier, Cycles-CPU-Render (480×300@16 in 1,9 s), Eevee (24 s, Software-GL), GLB-Export (ohne Draco → `gltfpack` danach). Ordner `blender/` (README, `scripts/common.py`, `scripts/inspect_glb.py`); `.blend`-Quellen kommen nach `blender/src/`, Browser-Assets bleiben in `assets/`, Originale als Rückfall.
- Sebis Vorgabe (17.12.): kein Neustart – vorhandene GLBs importieren und verbessern, neu modellieren nur bei unzureichender Geometrie; Spiel bleibt HTML5/three.js.
- Schwarze Rechtecke: Ursache Null-Normalen in Naturstudio-GLBs + NaN im Bloom (siehe CHANGELOG 13 Uhr), behoben.

## Stand 17.12.2026 Mittag (Grafik-Sprung Teil 1, Claude)
- Karts mit PBR-Materialien (Gummi/Clearcoat/Metall) und sichtbaren Fahrern (manifest `characters` je Kart); warmes Licht ohne Blaustich; Himmelskuppel; Asphalt 1,3-m-Kachel.
- Wasser überall PBR (`mkWater()` in `40-rennen.js`: Wellen-Shader + Normal-Map + Clearcoat + Env).
- **Schlucht-Abschnitt** Index 370–500 der Hauptstrecke (um den Wasserfall): `canyonW()`-Maske im Terrain, Klippen/Bergkamm deterministisch gesetzt, Fels-Layer im Boden-Shader (`splatR`, triplanar, `tex/rock.webp` ist jetzt prozedural kachelbar). Wasserfall 32 m vor Klippenwand. Sebis Vorgabe: keine weiteren zufällig verteilten Objekte – neue Kulisse nur gezielt setzen.
- Headless-Kameratests: `window.__rennen.MS/WF` + `window.__camLock`; Skripte t82–t90 in /home/claude (außerhalb des Repos).

## Stand nach der Nachtschicht 17.12.2026 (Claude)
- **Fleet Battle neu** (`src/41-flotte.js`, `src/08-flotte.html`): Schiffstypen `FTYPES` (Träger 5, Schlachtschiff 4, Kreuzer 3, Zerstörer 3, Schnellboot 2), Waffen `FWEAP` (jet/kanone/marschflug/torpedo/salve) mit `launch()`-Flugbahnen, Partikel `fParticles` (Instanzen-Billboards: Flammen-Sheet 4×4 `assets/ships/fire_sheet.webp`, Rauch, Funken, Gischt), Sinken in `tick()` (13 s, Schlagseite, Blasen), Klang `fAudio` (WebAudio-Synthese). Träger: `assets/ships/traeger.glb` (3,0 MB, aus Sebis 14,9-MB-GLB: Texturen 2048, gltfpack `-si 0.32`, quantisiert). Stahl-Texturen `plate.jpg/plateN.jpg` aus dem Träger für die eigenen Loft-Schiffe (`fShipModel`). Testhaken `window.__flotte` (`step(sec)`, `setTarget`, `fire`, …). Spielfluss unverändert (Treffer = nochmal, KI 3 Stufen).
- **Rallye-Roster** = 10 Garage-Karts (`RCHARS`, Felder `klasse`, `gstats` (6 Garage-Werte), `trick`, `acc`, `weight`); `KART_GLB`/`RPOR` aus den IDs abgeleitet; keine Fahrerfiguren (Sebis Wunsch), `attachCharacter` blendet den Kart-Fahrer aus. Garage-Screen `rallye()` mit eigenem Renderer (`window.__garage`).
- **Welten** `RWORLDS` (wald, lagune): Strecke `main`, Abkürzung `scRel` (u, Versatz) oder absolute Punkte, Himmel/Nebel, Flags `waterfall/canyon/island/sea`, `trees`/`rocks` (Dateien in `assets/world/`), Palette, Bodenfarben. Insel-Gelände: flach an der Strecke, Abfall ab 150 m Radius unter den Meeresspiegel (−0,7), Lagune (−3,4) um die Mitte der Abkürzung, Sandring ab 152 m.
- **Welt-Assets** (`assets/world/`): Naturstudio-Modelle als GLB mit WebP-Texturen (`EXT_texture_webp`, three r160 liest das; gltfpack behält es). `prepWorld()` skaliert auf Zielhöhe (Bäume 3,2–5,9 m) bzw. Breite 1 (Felsen) und klont Materialien.
- **Artifact-Auslieferung**: kann keine .glb hosten und erreicht die Live-Seite nicht → GLBs liegen dort als `*.glb.b64.txt` (Erzeugung: `base64 -w0`, Ordner /home/claude/art_b64 in Claudes Workspace; bei neuen/geänderten GLBs neu hochladen). Live-Seite (GitHub Pages) nutzt weiter die .glb-Dateien.
- **Lobby-Kacheln**: `assets/tiles/<id>.jpg` (640×360) aus den laufenden Spielen gerendert; `onerror` entfernt das Bild → SVG-Ersatz.
- **Entscheidung three.js vs. Babylon.js + Havok**: three.js bleibt (siehe CHANGELOG/TODO). Sebi wollte Babylon „weil es Spiele enorm verbessern soll“ – geprüft: gleiche Render-Basis, Gewinn nur Physik; Umstieg = Neubau aller 3D-Teile.
- **Offen nach der Nacht**: Live-Messung (fps) mit den Naturstudio-Bäumen auf Sebis Rechner; Spieleabend-Bilder per Higgsfield (nur nach Freigabe, Storyboard liegt nicht vor – Kacheln sind stattdessen echte Renderbilder); Fleet-Battle-Schiffe 2–5 als „echte“ GLBs; Babylon-Entscheidung.

## Rahmen
- Lobby mit Spielkacheln, „Kommt bald“ (Property Empire, Word Masters, Dame, Backgammon, Rommé & Skat, Sternhalma) und Rallye (Reiter oben rechts, `#rallye`).
- Räume: Vorschau ohne Server (Beispielräume, Raum erstellen, Bots auf freie Plätze). Echte Online-Räume sind geplant: `ONLINE-PLAN.md` (17.12.).
- Chat als Symbol unten rechts; Sprachchat und Kamera nur als Oberfläche.
- Login: nur Spielername (localStorage).
- Spielende-Dialog mit „Brett ansehen“, „Zur Lobby“, „Nochmal“.

## Spieltisch Rallye – Grafikarchitektur (Stand 16.12.2026, Antwort auf den Master-Auftrag)
- Engine: three.js r160 (UMD, `vendor/three.min.js`), kein Bundler. Eigene Nachbearbeitung (`makePost`: HDR-Rendertarget, Bloom 2×Blur auf 1/4, ACES, Sättigung/Kontrast, Vignette). PBR über `MeshStandard/PhysicalMaterial`, Umgebungsreflexe per PMREM aus dem prozeduralen Himmel (kein HDRI-Bild).
- Asset-Pipeline: GLB/glTF 2.0 für Fahrzeuge (`assets/karts/`, erzeugt mit `konzept/generate_kart_assets.py`, eigene Modelle, keine Fremd-Assets). Umgebung prozedural (Gelände-Heightmap mit Vertexfarben, verschmolzene Low-Poly-Bäume/Felsen) plus Sprites/Texturen aus den eigenen Konzeptbildern (`assets/r/`). Keine Normal-/Roughness-Maps, kein KTX2/Draco (Dateien sind klein: 3 Karts ≈ 0,8 MB).
- Ursachen des Abstands zu den Konzeptbildern: die Bilder sind KI-Renderings mit beliebiger Detailtiefe; im Browser fehlen vor allem hochwertige Texturen (Rinde, Fels, Gras) und modellierte Charaktere. Beides ist mit prozeduralen Mitteln nicht zu erreichen und braucht erstellte Assets (Texturen/Modelle).
- Phasen des Master-Auftrags: 1 Analyse ✔ · 2 Fahrzeug (GLB) ✔, Fahrercharaktere ✔ (V2, geriggt, 13 Clips) · 3 Kamera/Material/Licht ✔ · 4 repräsentativer Abschnitt ✔ (ganze Wald/Canyon-Strecke) · 5 Vegetation/Fels/Wasser ✔ (Low-Poly) · 6 Effekte ✔ (Drift, Reifenspuren, Boost, Treffer, Sprung) · 7 vollständige Streckenüberarbeitung ✔ nur diese Strecke · 8 weitere Strecken ✗ · 9 Fahrerwahl (Bild 4 als Screen) ✔ / 3D-Garage ✗, HUD ✔ · 10 Profile + Messung ✔.

## Spieltisch Rallye (Details)
- Datei `src/40-rennen.js` (eigene Szene, nicht `Scene3D`), Styles `src/07-rennen.html`. Konzeptbilder (Higgsfield, 16.12.2026) in `konzept/rennen1-5.png` – das ist der Ziel-Look. Daraus ausgeschnittene Assets liegen in `assets/r/` (Sprites via rembg freigestellt, Texturen gespiegelt gekachelt, HUD-Icons, Portraits, `select.jpg` = Fahrerwahl).
- Steuerung: W/A/S/D fahren, Leertaste hüpfen (in der Luft A/D = Stunt-Drehung), 1/2/3 Attacke wählen, linke Maustaste feuert (Maus zielt bei Raketen, Fadenkreuz rastet ein), 4 / Rechtsklick / Klick auf den Ring = Ulti.
- Punkte: Münze 10, Kiste 40 (40 % Chance auf Boost), Stunt 20, Abkürzung 50, Treffer 25, Platz-Bonus im Ziel 300/200/120/60/30. Attacken 1/2/3 ab 100/250/450 verdienten Punkten; Ulti kostet 600 Punkte (werden abgezogen).
- Fahrer (spielbar): Blitz (Boost, Ölspur, Schild · Ulti Überschall), Brecher (Rammstoß, Minen, Panzerung · Ulti Erdbeben = alle anderen 3 s gelähmt), Trickser (Rakete, Rauch, Sprung · Ulti Platztausch mit dem Führenden), **Hai** (Biss = Vorstoß + 15 Punkte klauen, Welle = laufender Ring wirbelt alle vor dir herum, Sog = Gegner vor dir 3 s langsam + eigener Boost · Ulti Raubzug 5 s: Boost, jeder Rempler klaut 30 Punkte), **Mondzauber** (Sternschnuppe = 3 gerade Sterne, Portal = 25 m vorwärts entlang der Strecke, Fluch = Vordermann 3 s verdrehte Lenkung · Ulti Mondfinsternis 4 s: alle anderen 60 % Tempo, Dunkelheit). Bots = die vier nicht gewählten Fahrer; Rosa/Kobalt bleiben nur als Reserve definiert.
- **Turbo-Tails-3D-Garage (Analyse 16.12.):** eigenständige HTML (8,6 MB) mit gebündeltem three.js (r17x, MIT), Barlow-Font (SIL OFL), zwei eingebetteten PNG-Sprites (2D-Hero-Bilder, Herkunft nicht belegt – nicht übernommen) und einem prozeduralen Fahrzeug-Generator `zh(i)` für 10 Karts (Lathe-/Extrude-/Tube-Geometrien, je Material verschmolzen, Gruppen Chassis/Cockpit/Front_L/R/Rear_L/R, Material-Typen Lack/Metall/Gummi/Lampe/Glas, RoomEnvironment-PMREM, 4 Punktlichter, Garage-UI mit Orbit/Zoom/Vergleichstabelle, 42-Punkte-Werte und Spezialtricks). Übernommen: die Fahrzeuggeometrie von Kart 2 (Hai-Speed) und 10 (Mondzauber) als GLB (`konzept/garage_to_glb.py`, Export-JSON per Playwright aus der Garage), Materialwerte 1:1. Nicht übernommen: Fahrwerte, Spezialtricks, Environment/Lichtsetup (unsere Szene hat Sonne + PMREM-Himmel + eigene Nachbearbeitung), Garage-UI (3D-Fahrerwahl bleibt offen, TODO 14). Rechte: three.js MIT, Font OFL, Fahrzeuggeometrie laut Alexander/ChatGPT selbst erzeugt – keine externen Modelle gefunden; die Sprite-PNGs sind nicht lizenziert belegt und bleiben draußen.
- **Rally Asset Pack V2 (ChatGPT, Analyse 16.12.):** README: ausschließlich selbst erzeugte Geometrie, keine externen Modelle/Texturen, keine LOD, keine gemessenen FPS. Inhalt: `blitz|brecher|trickser.glb` (Kart + Fahrer kombiniert, 105–121k Dreiecke), `*_kart.glb` (71–90k, mehr Detail als unsere V1-Karts mit 35k; Zusatzknoten Steer_FL/FR, Suspension_RL/RR, Sockets Rocket/Mine/Oil/Smoke/Ram/GroundEffect/Swap), `*_driver.glb` (30–41k, 15 Gelenke, 13 Clips, im Kart-Raum vorpositioniert), 12 Effekt-GLBs, `integration.mjs` (Adapter mit Beispielwerten – nicht übernommen). Genutzt: die drei Fahrer auf allen fünf Karts (Manifest `characters`), Effektmodelle Rakete/Mine/Öl/Rauch/Schild. Nicht genutzt: V2-Karts (V1 bleibt, 2× günstiger; Umstieg = Dateien nach `assets/karts/` und Manifest), Ring-Effekte, Adapter-Werte.
- Strecke: geschlossener Catmull-Rom-Rundkurs (ca. 480 m), Abkürzung innen (Schotter, Kristalle, Holzrampe über den Fluss, +50 Punkte), Zaun mit Lücken an Ein-/Ausfahrt, Start-Ziel-Bogen, Bäume/Büsche/Felsen/Pilze/Flaggen, zwei Bergringe.
- Bots folgen der Streckenlinie mit Spur-Versatz, nehmen je nach Stufe die Abkürzung, setzen Attacken situativ (Rakete/Rammstoß nach vorn, Öl/Minen/Rauch nach hinten), Gummiband zum Spieler, Rückwärts-Befreiung bei Blockade.
- **Fahrzeuge:** GLB-Modelle in `assets/karts/` (Blitz Formel-Racer, Brecher Offroad-Truck, Trickser Sportkart; Front −Z, Y hoch, Ursprung Bodenmitte, ≈3,2 m lang). Loader: `vendor/GLTFLoader.js` (three r160, MIT). `prepareKart()` dreht Front auf +Z, baut Rad-Pivots, verschmilzt Meshes je Material, hängt Flammen an `ExhaustSocket_L/R`, nutzt `AttackSocket_Rear/Front`, `ShieldSocket`, `UltimateSocket`. Bots Rosa/Kobalt = umgefärbtes Trickser-/Blitz-Modell. `buildKart()` ist nur noch Fallback bei Ladefehler. Fahrer: geriggte V2-Charaktere (s. u.); die Figuren aus Bild 4 existieren nicht als eigene 3D-Modelle (Hai/Mondzauber nutzen umgefärbte V2-Fahrer).
- **Grafikprofile** (`RQUAL` in `src/40-rennen.js`): niedrig (0,6× Pixel, keine Schatten/Post), mittel (1×, 1024er Schatten), hoch (1,5×, 2048), ultra (2×, 4096). „auto“ = hoch mit Live-Abstufung unter 45 fps. Live umschaltbar: Pixelverhältnis, Post, Schatten; Vegetationsdichte nur beim Start.
- **Asset-/Rendering-Schicht** (`src/39-assets.js`, Spezifikation `ASSET-SPEC.md`, `assets/manifest.json`): GLB-Manager mit Cache, Charaktere mit AnimationMixer und Ereignis-Zuordnung (Clip-Aliasse, Drift/Brems-Zustände, attack/ultimate), `vendor/SkeletonUtils.js` zum Klonen geriggter Fahrer, Verschmelzen geriggter Teil-Meshes, Umfärben per Materialname, Texturen/Normal-Maps per Manifest, HDRI-Umgebungslicht per Manifest, Instancing + LOD (Bäume/Büsche heute, Props aus GLB morgen), Reifenspuren, Kontaktschatten, Effektmodelle per Manifest. Noch nicht: Wind-Shader, Draco/KTX2.
- **Drift:** Leertaste halten + lenken; Mini-Turbo 0,5 s / Turbo 0,9 s (Boost-Faktor 1,45 wie Fähigkeit Boost). Bots driften nicht – kleiner Vorteil für den Spieler, bei Bedarf über `DIFF.sp` ausgleichen.
- Test-Haken: `window.__rennen` (`sim(dt)`, `step(sek)`, `render()`, `karts`, `useAb`, `useUlt`, `addPts`) – damit laufen Headless-Tests ohne Echtzeit. `window.__lowfx=true` vor dem Start schaltet Schatten/AA ab (auch `store r_lowfx`).

## Technik
- Ein Script-Block aus `src/*.js`, Styles aus `src/*.html`, zusammengebaut von `build.sh` zu `index.html`.
- three.js r160 in `vendor/`; jede WebGL-Szene über `Scene3D()` in `src/31-3d-basis.js`. Im Vollbildmodus (`full`, Standard) ist der Canvas fixed hinter der UI und der Tisch Teil der Szene; `clearScenes()` räumt beim Spielwechsel auf.
- Kein Server, kein Build-Tool außer `build.sh`.

## Bekannte Einschränkungen
- Rallye: Umgebung ist stilisiertes Low-Poly mit Sprites/Texturen aus den Konzeptbildern und Nachbearbeitung; nicht die Render-Detailtiefe der Konzeptbilder. Kein Sound, keine Touch-Steuerung, nur die Wald/Canyon-Strecke (Küste, Stadion, Kristallhöhle als eigene Strecken fehlen), Steinbrücke fehlt, keine Wind-Animation, Fahrer-Animationen sind die einfachen V2-Clips (15 Gelenke, keine Gesichtsanimation), Fahrerwahl = Konzeptbild 4 mit Klickflächen (keine 3D-Garage). `window.__lowfx=true` = Profil niedrig.
- Performance (gemessen): Sebis Rechner (Windows, Chrome, Desktop-GPU) 120–160 fps bei Profil hoch mit 5 GLB-Karts (vor den geriggten Fahrern); nach Einbau der V2-Fahrer und der Garage-Karts (Hai/Mondzauber 72–78k Dreiecke) am 16.12. live gemessen: 103–129 fps bei ultra, 114–128 fps bei hoch (GitHub-Pages-Build bdd4a3b); Headless-Software-Rendering 3–6 fps (nur für Funktionstests, über `__rennen.step`).
- Schach-Springer ist ein extrudierter Umriss, noch kantig.
- 3D-Szenen sind im Headless-Test nur bis zu den ersten Zügen geprüft; vollständige Partien wurden über die DOM-Variante automatisch gespielt (alle 8 Spiele, ohne Fehler).
- Labels (A–J, 1–10) fehlen in der 3D-Ansicht von Fleet Battle.
- Mobile: 3D-Canvas skaliert mit, Requisiten der Dice Lounge werden unter 900 px ausgeblendet.
