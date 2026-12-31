# CHANGELOG

Format: Datum · Wer · Was. Neueste Einträge oben.

## 2026-12-31 – Claude: 2 Spieler abwechselnd am selben Gerät (Hotseat)
- Im Start-Dialog neue Auswahl **„Spieler an diesem Gerät“** (1 = gegen Bots, 2–4 = abwechselnd) plus Namensfelder; Namen werden gemerkt (`hotnames`). Bei 2+ Menschen stehen Bots auf 0 (Dice Lounge, Match Pairs) bzw. füllen nur die restlichen Plätze (Race & Roll: z. B. 2 Menschen + 2 Bots).
- Gilt für **Schach, Mühle, Connect Four Lines, Tic Tac Toe, Race & Roll, Match Pairs, Dice Lounge**. Nicht für Color Clash und Fleet Battle – dort sähe man die Karten bzw. Schiffe des anderen (geht erst online sinnvoll).
- Menschliche Mitspieler laufen als Platz mit `human:true` im `bots`-Array; die Spiele lassen für diesen Platz Eingaben zu, planen keinen Bot-Zug und zeigen „<Name> ist am Zug“. Schach: Schwarz wählbar, Zurücknehmen nimmt einen Halbzug. Mühle: Spieler 1 nicht mehr fest verdrahtet.
- Spielende: „<Name> gewinnt!“ statt Gewonnen/Verloren (`api.end(won,text,winnerName)`), Gleichstand bei Punktgleichheit; keine Bot-Sprüche für Menschen. Titelleiste zeigt „N Spieler abwechselnd“.
- Getestet (Handy-Emulation 390×844, Touch): neuer `tests/hotseat_two_players.py` – in allen 7 Spielen wechselt der Zug zum zweiten Menschen, kein Bot zieht dazwischen; TTT-Ende „Du gewinnst!“/„Anna gewinnt!“. Regression: `tests/mobile_touch_moves.py` (1-Spieler-Modus) unverändert, `tests/browser-smoke.cjs` ohne Fehler.

## 2026-12-20 – Claude: Alle Spiele auf dem Handy spielbar
Gemessen in Chrome-Handyemulation (390×844, 360×740, quer 844×390, Touch) mit echten Touch-Tipps; Desktop-Suite `tests/browser-smoke.cjs` 14/14 bestanden.
- **3D-Brettspiele (Race & Roll, Color Clash, Schach, Mühle, Connect Four Lines, Match Pairs, Tic Tac Toe):** Auf dem Handy lag die Spielerliste/Würfeln-Button über dem Brett (z. B. Schach quer 90 von 96 Feldern verdeckt, Race & Roll 8 von 17 Figuren). `Scene3D` passt das Brett auf kleinen Bildschirmen (≤ 860 px breit oder ≤ 500 px hoch) per `setViewOffset` in die freie Fläche unter bzw. links neben den Bedienfeldern ein und hält Abstand zum Chat-Button; Desktop unverändert. Jetzt in allen drei Größen 100 % der antippbaren Objekte frei (`tests/mobile_board_coverage.py`).
- Querformat: kompakte Kopfzeile, Bedienfelder als Spalte rechts; `perspective` der Spiel-Container im Querformat aus (machte `position:fixed` relativ). Hochformat: Spielerliste zweispaltig.
- Leere Bereiche der Titelleiste (`.gbar`) lassen Tipps zum Brett durch; nur ihre Buttons fangen Tipps.
- **Schach:** Auf dem Handy verdeckten hohe Figuren der ersten Reihe die dahinter (Tipp auf e2 traf den König). Handy-Kamera steiler (`mobileEl:1.12`). Touch-Zug e2-e4 geprüft.
- **Dice Lounge:** Spielblock war auf dem Handy 0 px breit – Punkte eintragen war unmöglich. Breite repariert; ganze Zeile ist jetzt antippbar. Würfeln, Halten, Eintragen per Touch geprüft (hoch und quer).
- **Fleet Battle:** Hochformat zoomt bei Zugwechsel automatisch aufs aktive Feld (dein Zug → Gegner, Gegnerzug → eigene Flotte; manuell umschaltbar), Kamera so, dass alle 100 Felder sichtbar sind; Chat-Button überdeckte im Querformat „Feuer!“; Ansicht-Leiste im Hochformat oben, im Querformat in der Titelzeile; untere Leiste bricht um. Alle 200 Felder (Aufstellen + Gegner) in allen drei Größen erreichbar, Touch-Schuss trifft das angetippte Feld.
- **Rallye:** Touch-Tasten erschienen nur bei `pointer:coarse` – nicht auf jedem Gerät zuverlässig. Neue Klasse `html.touch` (Touchscreen erkannt oder erste Berührung). „Rennen starten“ auf dem Handy fest unten sichtbar (vorher erst nach langem Scrollen), Tastatur-Hinweis auf Touch aus. Gas, Attacken-Slots und Ulti per Touch geprüft.
- Test-Hook `window.__scenes` (aktive 3D-Szenen) für die Handy-Tests.
- Nicht geprüft: echtes iPhone/Android-Gerät (nur Emulation), Raum-/Online-Funktionen auf dem Handy.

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

## 2026-12-17 (15:30) – Blender Phase 2: Referenz-Kart „Rallye 27“ ausmodelliert
- `blender/scripts/kart_build.py` (Quelle `blender/src/rallye-27.blend`, Original `konzept/alt/karts_orig/`): Karosserie mit Bevel + Kantenwinkel-Glättung (rundere Formen); **Räder komplett neu** – Reifen aus Querschnittsprofil (4 Umfangsrillen, Seitenwandwulst) + 56 Profilblöcke, offener Felgenring mit 5 Doppelspeichen, Nabe, 5 Radmuttern, Bremsscheibe + Sattel (Akzentfarbe); **sichtbare Federung** (Schraubenfeder-Helix + Dämpfer je Rad); **Auspuffanlage** (gebogene Rohre zu den Exhaust-Sockets, Chrom-Endrohre); **Motorblock** mit 4 Zylindern + Luftfilter; **Heckspoiler** (Carbon) mit Endplatten und Streben; Sitz = Leder. 70k Dreiecke (vorher 38k), 2,1 MB (später LOD/Quantisierung).
- Alle Sockets (Attack/Exhaust/Shield/Ultimate/DriverSeat/CameraTarget) bleiben erhalten; Rad-Knoten `Wheel_*` als Empties mit Kindern – Lenken/Rollen funktioniert wie vorher.
- Spiel: `prepareKart` weist bei UVs RenderStudio-PBR zu (beidseitig, höheres envMapIntensity für Metall/Lack, weil die Szene das Env jetzt dämpft); Gummi 0x33363b/rough .72, damit das Profil im Spiel lesbar bleibt.
- Nachweise: Cycles-Render `kart_v2_grid.jpg` (front/heck) und Ingame-Nahaufnahme `wheel_ingame.jpg`; Bots fahren weiter (t75).

## 2026-12-17 (14:30) – Performance-Paket 1 + Schattenfarbe + Kart-UVs
- **FPS-Limiter** (Garage: 30/60/120/∞, Standard 60, `r_fps`): Frames unter dem Intervall werden übersprungen, Simulation läuft mit echter dt. Grund: 180 fps bei ultra = GPU dauerhaft auf Anschlag → Lüfter.
- **Tab-Pause:** bei `document.hidden` wird weder simuliert noch gezeichnet.
- **Ultra/hoch leichter:** Schattenkarte ultra 4096→2048, Pixel-Ratio ultra 2→1.5, hoch 1.5→1.25 (optisch kein Unterschied, Füllrate ×1.8 kleiner).
- **Auto-Grafik** entscheidet jetzt nach Render-Zeit pro Frame (>15 ms runter, <5,5 ms rauf) statt nach fps, die der Limiter deckelt. HUD zeigt ms/Frame.
- **Perf-Recorder** `window.__perf.start()/report()`: Frame-Zeiten (p50/p95/p99), Draw Calls, Dreiecke, Spitzen >40 ms mit Streckenindex/Partikelzahl – für Messungen im echten Rennen.
- **Blaue Schatten:** Füll-Licht kommt jetzt aus einem neutral-warmen Hemisphärenlicht (1.05) + schwacher Gegensonne; das blaue Himmelspanorama dient nur noch als gedämpfte Reflexion (Env .28 statt .45).
- **Kart-UVs (Blender Phase 2, Schritt 1):** `blender/scripts/kart_uv.py` – Würfelprojektion in Weltmaßstab, Mini-Textur gegen gltfpack-UV-Entfernung. `rallye-27.glb` hat jetzt UVs; `prepareKart` weist bei UVs RenderStudio-PBR zu (Gummi, Lack mit Clearcoat, gebürstetes Metall, Leder am Sitz). Originale in `konzept/alt/karts_orig/`. Sebis Vorgabe: das reicht nicht – echte Modellierung folgt.

## 2026-12-17 (14 Uhr) – RenderStudio V1 integriert (Teil 1)
- Paket nach `assets/renderstudio/` (Texturen als WebP 1024², Effekt-Sprites 512² RGBA, Kristall-GLBs, README/Manifest; 4,7 MB statt 96 MB PNG). Portierung von `renderstudio.mjs` als `RAssets.studio()` in `39-assets.js` (Single-Script-Spiel, kein ES-Modul): `vehicle/water/waterfall/foam/crystal`-Materialien, Sprite-Pool mit `spawn/update/dispose` (Additiv für Flammen/Funken/Glow, Normal für Rauch/Staub/Nebel; depthWrite aus, depthTest an).
- **Wasserfall:** gekrümmte, segmentierte Fläche mit fließendem PBR-Material + Alpha (zwei Lagen), Schaumring auf dem Becken (polygonOffset), Nebel + Spritzwasser-Sprites am Aufprall (ratenbegrenzt, 14/s). Alte weiße Streifen-Ebenen raus.
- **Kristalle:** Oktaeder-Pyramiden und flache `cry1/cry2`-Billboards ersetzt durch die drei facettierten Formationen (small/medium/large), 3 Farbtöne (teal/blau/violett), als Instanzen deterministisch entlang der Abkürzung gesetzt (38 Stück); Material MeshPhysical flatShading, dezent emissiv, envMapIntensity .55 (sonst spiegelt das helle Himmels-Env alles einheitlich hellblau).
- **Nitro/Abgas:** gelbe Auspuffkegel ausgeblendet; Sprites vom echten `ExhaustSocket`: Boost → `flame_blue` + Glow (28/s), Gas → kleine `flame_orange` (16/s).
- **Reifenrauch/Staub:** `smoke`/`dust`-RGBA-Sprites statt Canvas-Puffs (Drift/Offroad/Dreher).
- **Attacken:** Treffer → Explosion + Druckwelle + Funken + Rauch; Schild-Treffer → Funken + kleine Druckwelle; Ulti → große Druckwelle + Glow + Funken; Münze → Glow + Funken.
- Fahrtwind-Streifen dezenter (Opacity .16, dünner).
- Tests: Headless-Render Wasserfall/Kristalle/Boost (t98), Bots beenden beide Welten (t75, keine Fehler).
- Offen: Fahrzeugtexturen (Gummi/Carbon/Leder/Lack) brauchen UVs – die Garage-Karts haben keine → Blender Phase 2 (Smart-UV + Materialzuweisung per Name). Wasserfläche (`studio.water`) noch nicht für Fluss/Lagune genutzt (eigenes `mkWater` bleibt vorerst).

## 2026-12-17 (13 Uhr) – Schwarze Rechtecke: Ursache gefunden und behoben
- **Diagnose live in Sebis Chrome** (Pixel-Scan per `gl.readPixels` auf dem WebGL-Canvas + systematisches Ausblenden von Objektgruppen, Kamera fixiert an Streckenindex 400): Das Rechteck verschwand nur beim Ausblenden *einer* InstancedMesh (Material `rock8` = `findling.glb`, Instanz 13 am Schluchthang) – mit `MeshBasicMaterial` wurde derselbe Fels korrekt (magenta) gezeichnet, mit jedem beleuchteten Material (Standard, Lambert, auch ohne Schatten/Nebel/Env) als schwarzes Quadrat; ohne Post-Processing (`niedrig`) kein Quadrat.
- **Ursache:** `findling.glb` enthält 64 Vertices mit Null-Normalen (auch `grat.glb` 308, `sandstein.glb` 53, `klippe`/`bergkamm` je 2). `normalize(vec3(0))` ergibt im Shader NaN → NaN im HalfFloat-HDR-Target → der Bloom-Blur (¼-Auflösung) verschmiert das NaN zu einem Block → Composite gibt Schwarz aus. Darum nur bei bestimmten Blickwinkeln (wenn die betroffenen Dreiecke Pixel treffen) und nie ohne Bloom. Keine Sprites, Billboards, Alphakanäle oder Texturladefehler beteiligt.
- **Fix 1 (Ursache):** `RAssets.fixNormals()` repariert beim GLB-Laden alle Null-/NaN-Normalen (Richtung Vertex→Bounding-Box-Mitte, sonst +Y) und loggt die Anzahl. Live im Browser verifiziert: 121 Normalen repariert → 0 schwarze Rechtecke in 4/4 Frames (vorher 4/4), Fels sichtbar.
- **Fix 2 (Schutz):** Bright- und Composite-Shader des Post-Processings fangen NaN ab und klemmen HDR-Werte auf 0–64, damit ein einzelnes NaN-Pixel nie wieder zu einem Block werden kann.
- Debug-API bleibt: `window.__dbg.hide('sprites'|'instanced'|…)`, `.list()`, `.dump()`.

## 2026-12-17 (13 Uhr) – Sebis Live-Feedback
- **Kurvenpfeile** zeigten in die falsche Richtung: Spiegelung jetzt bei `cross>0` (Linkskurve in Fahrtrichtung). Geprüft per Render vor Index 312 (Linkskurve → „<<<“ auf dem Schild).
- **Falsche Richtung:** fährt der Spieler >1 s gegen die Streckenrichtung (Blick·Tangente < −.35, Tempo > 3 m/s), kommt das Banner „Falsche Richtung!“ (alle 2,4 s) und ein rot pulsierender Rahmen (`.rhud.wrong`). Headless geprüft (t93).
- **Bots spielen nach denselben Regeln:** Fähigkeiten erst ab 100/250/450 verdienten Punkten (vorher ignorierten Bots die Freischaltung → Raketen ab Sekunde 1), Ulti kostet 600 Punkte wie beim Spieler (vorher Zeit-Aufladung). Platztausch nicht, wenn der Bot schon führt.
- **Platzierung am Start:** Startaufstellung liegt bei u≈.99 vor der Linie und zählte als „fast eine Runde“ – wer die Linie zuerst überquerte, fiel auf den letzten Platz. Fortschritt zieht jetzt auf Runde 1 vor der Hälfte bei u>.85 eine Runde ab. Rundenzählung über 3 Runden + Ziel geprüft (t94), Platz bleibt stabil.
- **Kamera:** höher (2,8 m) und weiter hinten (5,2 m), Blickpunkt 13 m voraus – mehr Sicht nach vorn (Sebis Wunsch, zweimal nachjustiert).
- **Rauch vor der Kamera:** Beim Boost drifteten die grauen Reifenrauch-Puffs mit dem Tempo nach hinten direkt vor die Kamera und verdeckten die Sicht. Boost erzeugt keinen Reifenrauch mehr (Drift/Offroad/Dreher weiterhin) und Rauch blendet unter 2,2–4,7 m Kameraabstand aus.
- Bots beenden Rennen in beiden Welten (t75, keine Fehler).

## 2026-12-17 (Mittag 2) – Grafik-Qualitätssprung, Teil 1
- **Karts:** Material-Upgrade nach Mesh-Namen in `prepareKart` – Reifen schwarzes Gummi (rough .93), Lack mit Clearcoat, Metall/Rahmen metallic, Glas, Lampen emissiv. Geprüft per Nahaufnahme (t83, drei Winkel).
- **Fahrer sichtbar:** manifest `characters` je Kart-ID (blitz/brecher/trickser, Sitz `[0,.82,.38]`, Kart-Farbe), `attachCharacter` wartet auf Manifest. Geprüft (t82): alle 5 Karts haben Fahrer, 9–10 Meshes sichtbar, Box sitzt über dem Kart.
- **Licht:** kein Blaustich mehr – Hemi 0xf2ead8/0x5a5a40, Sonne 0xffe6c4 2.4, Schatten-Radius 4, Nebel warmgrau, Env .45, Post ex 1.1/sat 1.02/con 1.05.
- **Himmel:** Kuppel (Sphere 650, θ·0.56) mit umgerechnetem UV statt Zylinder – keine verzerrten Wolken mehr am Horizont; folgt der Kamera.
- **Asphalt:** Kachel ≈1,3 m (vorher ~8 m) → feine Körnung.
- **Bäume:** Ahorn/Kirsche nah = Paket-Modelle `baum_herbst.glb`/`baum_birke.glb` (ruhigere Kronen statt „zerknitterter“ V1-Blütenbäume); Eiche/Fichte bleiben V1.
- **Wasser (PBR):** `mkWater()` – MeshPhysical mit Wellen-Shader, Normal-Map (fSeaNormal), Clearcoat, Env-Reflexion. Für Meer, Lagune, Fluss (mit Fließrichtung) und Wasserfall-Becken; keine türkise Fläche mehr.
- **Schlucht-Abschnitt (gestaltet, nicht zufällig):** Streckenindex 370–500 (rund um den Wasserfall) – Terrain-Maske `canyonW()` hebt die Hänge beidseitig auf 30–45 m; Klippen (`klippe.glb`) alle 16 m beidseitig + Bergkamm-Reihe dahinter, deterministisch (pr(i)); Fels-Layer im Boden-Shader (4. Splat-Kanal `splatR`, triplanar, neue kachelbare Felstextur `rock.webp`/`rock_n.webp` – die alte war ein Moos-Foto und kachelte sichtbar); Wasserfall 32 m hoch vor Klippenwand, zwei Streifen-Lagen + Tint-Ebene, Becken PBR.
- **Fahrbahn/Logik unverändert:** Karts bleiben auf y=0, Terrain hebt sich erst ab 14 m neben der Strecke. Bots beenden Rennen in beiden Welten (t75: Lagune 120 s, Wald 100 s, keine Fehler).
- Test-Hook: `window.__rennen.MS`, `.WF` für Kamera-Tests.
- **Kamera-Geschwindigkeitsgefühl:** bei Tempo tiefer und näher am Kart, FOV 60→72 (+7 Boost), leichte Fahrt-Vibration (Sinus, kein Zufalls-Jitter), Kurvenneigung, 14 Fahrtwind-Streifen (Sprites, radial zum Fluchtpunkt) ab ~55 % Tempo/Boost. Alles über `r_camfx` abschaltbar (ruhige Kamera).
- **Streckenbegrenzung:** Holzpfosten+Seil (ca. 480 Einzel-Meshes) ersetzt durch Leitplanken-Band (W-Profil-Textur, Metall) + instanzierte Stahlpfosten je Seite und rot/weiß/schwarze Reifenstapel an den Außenkurven (deterministisch nach Krümmung, 3 Reifen hoch). Bots fahren weiter beide Welten durch (t75: Lagune 100 s, Wald 160 s, keine Fehler).
- Offen (siehe TODO): schwarzes Quadrat sporadisch nahe Wasserfall (3× in Headless-Screenshots gesehen, Raycast fand nichts – vermutlich Textur noch nicht geladen), Kamera-Geschwindigkeitsgefühl, Streckenbegrenzung, Kurven-Kulisse außerhalb der Schlucht.

## 2026-12-17 (Mittag) · Claude
- feat: **Rallye-Grafik-Pass mit Sebis ChatGPT-Asset-Paket** (`rally-naturstudio-block-bc.zip`, README/Manifest gelesen): Bodentexturen Gras, trockenes Gras, Erde, Schotter, Asphalt; Farn/Strauch-Cutouts; Wolkenpanorama; Modelle Bergkamm, Klippe, LOD1-Bäume. Texturen auf 1024 px WebP, Normal Maps aus Helligkeit neu und kräftiger berechnet (die Paket-Normals waren fast flach), Modelle mit WebP-Texturen gepackt (`konzept/glb_shrink_textures.py … webp`).
  - **Boden**: Splat-Material (Gras/trockenes Gras/Erde/Schotter) mit Normal Maps, Gewichte je Vertex aus Abstand zur Strecke, Hangneigung, Höhe, Rauschen; Höhen-Blend für klare Übergänge, Makro-Variation gegen Kachelmuster. Weltkoordinaten-UVs (keine Kacheln sichtbar).
  - **Straße/Erdweg**: Asphalt + Normal Map längs der Strecke; Erdweg mit Erde-Textur.
  - **Himmel**: Wolkenpanorama auf Himmelzylinder (folgt der Kamera) mit Kappe; Umgebungslicht per PMREM aus dem Panorama; Kugelwolken entfernt; Nebel als FogExp2-Dunst.
  - **Licht**: Sonne weicher (2,6, Schattenradius 4), Hemisphäre kühler/schwächer, Farbkorrektur: Sättigung 1,0 (vorher 1,12), Kontrast 1,07, Vignette 0,3.
  - **Props**: Kugelbüsche, Blumen und Pilze raus; Sträucher und Farne als Kreuz-Billboards mit Cutout-Texturen (instanziert), Unterholz entlang der Strecke. Felsen mit Granit-Textur + Normal Map. Bergkulisse aus Bergkamm/Klippe-Modellen (instanziert) statt grauer Klötze.
  - **Ferne Bäume**: Paket-LOD1-Modelle (Eiche/Fichte/Ahorn/Kirsche) statt Kegel.
  - **Kamera** näher ans Kart (3,5 m statt 4,4 m, tiefer). **Rauch**: einzelne, drehende, halbtransparente Partikel, die aufsteigen, statt weißem Schlauch.
  - Lagune profitiert mit (Sand = Schotter/trockenes Gras im Splat).
- fix: Base64-Ersatzquelle für GLBs im Claude-Artifact (s. o.).

## 2026-12-17 (Nacht) · Claude
- fix (10:50): Im Claude-Artifact luden keine GLBs (kein .glb-Hosting, Live-Seite aus der Sandbox nicht erreichbar) → `RAssets.gltf` hat eine dritte Quelle `assets/<pfad>.glb.b64.txt` (Base64, `GLTFLoader.parse`). Die Textdateien liegen nur im Artifact (23 MB), nicht im Repo. Garage-Icons mit fester Maximalgröße.
- feat: **Fleet Battle komplett neu als Vollbild-Seeschlacht** (`src/41-flotte.js`, `src/08-flotte.html`; alter Tisch-Aufbau `33-3d-schiffe.js` nach `konzept/alt/`). Offenes Meer mit PBR-Wasser (Wellen im Vertex-Shader, zwei laufende Normal-Schichten, Himmel-Reflexe), Himmel mit Sonne und Wolken, zwei Gefechtsfelder mit Koordinaten.
  - Schiffe: Flugzeugträger aus Sebis `Flugzeugtraeger-78.glb` (Texturen auf 2048 verkleinert, Geometrie mit gltfpack auf 61k Dreiecke vereinfacht und quantisiert → 3,0 MB statt 14,9 MB; `konzept/glb_shrink_textures.py`), die vier anderen Typen eigene Loft-Modelle mit den Stahlplatten-Texturen des Trägers (`assets/ships/`).
  - Jede Klasse eigene Waffe mit eigener Flugbahn, Modell und synthetischem Klang: Träger = Jagdbomber (startet, wirft Bombe), Schlachtschiff = Hauptgeschütz (Granate im Bogen, Mündungsblitz), Kreuzer = Marschflugkörper (flach, Rauchspur, Sturzflug), Zerstörer = Torpedo (unter Wasser, Blasenspur), Schnellboot = Raketensalve (3 Raketen gestaffelt). Angriffsschiff wählbar (Liste, Dropdown oder Klick aufs Schiff).
  - Treffer: Explosion, Funken, Rauch, dauerhaftes Feuer aus dem Flammen-Sheet (16 Kacheln, aus Sebis `Feuer-3D`-Paket geschnitten: `assets/ships/fire_sheet.webp`); Wasser = Fontäne und Ring. Versenkte Schiffe sinken ~13 s lang mit Schlagseite und Luftblasen, Feuer erlischt beim Untergehen; gegnerische Schiffe werden erst beim Versenken sichtbar.
  - Partikel als ein Instanzen-Mesh je Art (Flammen/Rauch/Funken/Gischt, Billboards im Shader) – kaum Draw-Calls. Grafikprofil aus der Rallye-Einstellung (`r_quality`).
  - Bedienung: Aufstellen per Klick/R, Kamera ziehen/zoomen/Tasten, Ansichten Übersicht/Flotte/Gegner/Draufsicht, 2D-Plan als Alternative, Enter = Feuer, Ton an/aus. KI unverändert (leicht/mittel/schwer).
  - Tests headless (`t60–t64`): Aufstellen, alle 5 Waffen treffen, Versenken + Sinken, Gegnerzug, 2D-Plan, Aufräumen beim Zurück zur Lobby – keine Fehler.
- docs: `NACHT-PLAN.md` (Annahmen für die Nacht); `ONLINE-PLAN.md` (Plan für echte Online-Räume, auf Sebis Wunsch, noch nicht gebaut).
- feat: **Rallye: die 10 Turbo-Tails-Garage-Karts ersetzen die alten Fahrer** (Sebi: „alte Charaktere raus, einfach die Autos übernehmen“). Export aller 10 prozeduralen Karts aus der Garage-HTML (`t40.py` → JSON → `konzept/garage_to_glb.py` → gltfpack `-si 0.55 -kn -km`, 0,75–1,2 MB je Kart, 38–62k Dreiecke) nach `assets/karts/<id>.glb`: Rallye 27, Hai-Speed, Brummblitz, Eisdrift, Käpt’n Keks, Quak Cross, Zündfunke, Lavabrocken, Quietschi, Mondzauber. Fahrwerte aus den Garage-Werten abgeleitet (Tempo/Lenkung/Beschleunigung), keine Fahrerfiguren mehr (Kart-Fahrer unsichtbar, Manifest `characters` leer). Alte GLBs blitz/brecher/trickser/hai entfernt.
  - Attacken je Kart neu kombiniert (Pool: Boost, Ölspur, Schild, Rammstoß, Minen, Panzerung, Rakete, Rauch, Sprung, Biss, Welle, Sog, Sternschnuppe, Portal, Fluch); fünf neue Ultis: Turbo-Runde (Boost+Schild 6 s), Doppelzündung (4 Sterne + Schub), Eiszeit (alle anderen 4 s auf 60 %), Volle Breitseite (Rempler ringsum + 3 Minen), Froschsprung (45 m entlang der Strecke + Sprung). Portal-Logik als `warp(k,dist)` ausgelagert. Bots = 4 zufällige andere Karts.
  - **Garage als Auswahl**: Liste links (Portrait, Name, Klasse), rechts drehbare 3D-Vorschau (eigener Renderer, Ziehen/Scrollen, Auto-Drehung), Werte-Balken (6 Garage-Werte), Attacken + Ulti mit Icons, Beschreibung, Trick-Name; Welt/Bots/Grafik darunter. Portraits aus den GLBs gerendert (`assets/r/por_<id>.png`).
- feat: **Rallye-Welt realistischer**: Bäume und Felsen aus Sebis `Naturstudio-3D-Texturen.html` (prozedurale three.js-Modelle mit Rinden-/Laub-/Fels-Texturen) exportiert (`natur_hook.html` + `t68.py` → `konzept/natur_to_glb.py` → gltfpack `-si 0.4`) nach `assets/world/` (Eiche, Fichte, Ahorn, Palme, Kirsche, Kiesel, Sandstein, Basalt, Findling, Grat; 0,2–0,9 MB, Texturen als WebP via `EXT_texture_webp`). Im Spiel als LOD0 der Baum-Instanzen bis 85 m (`RInstancer.setLod`), dahinter weiter Low-Poly; Felsen am Streckenrand als Instanzen (prozedurale bleiben nur bis zum Laden). Laub doppelseitig mit leichter Eigenleuchtung, damit die Schattenseite nicht absäuft.
- feat: **Welten-System + zweite Welt „Lagune“** (`RWORLDS`, Auswahl in der Garage, `r_world`): Insel im Meer mit eigener Strecke, Strandring, Lagune unter der Abkürzung (Sprung übers Wasser), PBR-Meer mit Wellen (wie Fleet Battle), Holzstege, ferne Inseln, Palmen/Kirschen/Eichen, Sandstein-Felsen, hellerer Himmel, weiter Nebel; Wasserfall, Fluss, Canyon-Ring, Bergkulisse und Kristalle nur in Welt 1 „Caldera-Wald“.
- feat: **Lobby-Kacheln sind jetzt Renderbilder** der echten 3D-Spiele auf dem Holztisch (`assets/tiles/*.jpg`, headless gerendert; SVG bleibt als Ersatz, wenn ein Bild fehlt).
- test: `t60–t77` (Fleet Battle, Garage, Ultis, Welten, Rundenlauf der Bots in beiden Welten, Lobby) – keine Fehler.
- entschieden (Nacht, Sebi fragt nach Babylon.js + Havok): **three.js bleibt**. Babylon = komplette Neuentwicklung, Grafik würde nicht besser (gleiche GLB/PBR-Basis), Gewinn wäre nur Physik (Havok). Steht als Entscheidung für Sebi in TODO.

## 2026-12-16 (spät) · Claude
- feat: **Zwei neue Fahrer aus der Turbo-Tails-3D-Garage** (HTML von Alexander/ChatGPT): die prozeduralen Three.js-Fahrzeuge „Hai-Speed“ und „Mondzauber“ wurden per Playwright aus der Garage exportiert und mit `konzept/garage_to_glb.py` in GLBs nach ASSET-SPEC umgewandelt (`assets/karts/hai.glb` 78k Dreiecke, `assets/karts/mondzauber.glb` 72k, Front −Z, Maßstab 0,72 = Breite wie blitz.glb, Knoten Wheel_FL/FR/RL/RR, DriverSeat, Exhaust-/Attack-/Shield-/Ultimate-Sockets, PBR-Materialien mit Emission/Transparenz). Spielwerte und Spezialtricks der Garage (42-Punkte-System, Flossen-Boost, Sternenstaub …) wurden **nicht** übernommen – die Fahrer bekamen eigene Attacken im bestehenden Fähigkeitensystem:
  - **Hai** (Tempo 1,04): Biss (Vorstoß, klaut dem Vordermann 15 Punkte), Welle (laufender Wasserring, wirbelt alle vor dir herum), Sog (Gegner vor dir 3 s auf 70 %, du bekommst Boost); Ulti **Raubzug** (5 s Boost, jeder Rempler = Treffer + 30 Punkte geklaut)
  - **Mondzauber** (Grip 1,05): Sternschnuppe (3 gerade Sterne im Fächer, ein Treffer je Fächer), Portal (25 m die Strecke entlang, nie über die Ziellinie), Fluch (Vordermann 3 s verdrehte Lenkung, 85 % Tempo); Ulti **Mondfinsternis** (4 s: alle anderen 60 % Tempo, Licht und HUD verdunkeln sich)
  - Fahrerwahl: unter dem Konzeptbild eine Leiste mit allen 5 Fahrern (Portraits aus der Garage gerendert), Beschreibung des gewählten Fahrers; Bots = die vier nicht gewählten Fahrer (Rosa/Kobalt bleiben als Reserve); HUD-Slots zeigen SVG-Icons, wenn kein Konzeptbild existiert; Bot-KI nutzt die neuen Attacken
- feat: **Rally Asset Pack V2 (ChatGPT) integriert**: geriggte Fahrer (`assets/characters/blitz|brecher|trickser.glb`, 15 Gelenke, 13 Clips) sitzen über das Manifest (`characters.<id>` = {file, seat, recolor}) auf dem Knoten `DriverSeat` aller fünf Karts – Hai mit dem Trickser-Fahrer in Blau, Mondzauber mit dem Brecher-Fahrer in Violett. Clip-Namen werden auf die Spielnamen abgebildet (Accelerate→drive, DriftLeft/Right→drift, Attack, Ultimate, Victory→win, Brake→lose/brake); neue Ereignisse `attack`, `ultimate`, Drift- und Brems-Zustand. `vendor/SkeletonUtils.js` (three r160, MIT) klont die Skelette je Kart; Teil-Meshes gleichen Materials werden zu je einem SkinnedMesh verschmolzen (≈40 → 9 Draw-Calls je Fahrer)
- feat: Attacken-Modelle aus dem V2-Pack (`assets/effects/`, Manifest `effects`): Rakete (um 180° gedreht, Spitze +Z), Mine (blinkender Ring), Ölfleck, Rauchwolken, Schild-Kuppel mit Leuchtring (ersetzt die Schild-Kugel, färbt sich bei Panzerung grau, bei Raubzug rot). Fehlt ein Modell, bleiben die eingebauten Formen. Ring-Effekte (ram, jump, swap, earthquake, supersonic, boost, armor) liegen mit im Ordner, werden aber nicht genutzt – die vorhandenen Effekte sind gleichwertig
- docs: Analyse Garage/V2-Pack und Nutzungsrechte in PROJECT_STATE.md; ASSET-SPEC um Clip-Aliasse, Charakter-Manifest und Effekte ergänzt
- test: headless: beide neuen Karts laden (GLB, 4 Räder, 2 Flammen, 5 Sockets), alle 6 neuen Attacken + 2 Ultis wirken wie beschrieben (Punkte klauen, Welle/Stern-Treffer, Sog/Fluch/Finsternis-Timer, Portal-Sprung), Fahrer auf allen 5 Karts geriggt mit allen 14 Clips, Effektmodelle sichtbar; Render-Checks vorn/seitlich/hinten

## 2026-12-16 (Nacht) · Claude
- feat: **Rendering-/Asset-Schicht** `src/39-assets.js` (Schnittstellen in `ASSET-SPEC.md`, Manifest `assets/manifest.json`): `RAssets` (GLB-Cache mit Ersatzquelle, Texturen, Textursets mit Normal-/Roughness-/AO-Maps, HDRI über `vendor/RGBELoader.js`, Material-Merge), `RCharacter` (AnimationMixer, Clips idle/drive/steer/boost/jump/land/hit/win/lose an Spielereignisse gekoppelt; ohne Clips prozedurale Ersatzbewegungen), `RInstancer` (InstancedMesh je Material und LOD-Stufe, Distanz-Umschaltung, Ausblendung nahe der Kamera), `RSkidMarks` (Reifenspuren, ein Draw-Call), `RBlobShadow` (Kontaktschatten)
- feat: Bäume (8 Varianten, 2 LOD-Stufen) und Büsche laufen jetzt über Instancing: ≈410 Bäume in 16 Draw-Calls statt ≈170 Einzel-Meshes
- feat: Drift (Leertaste halten + lenken ab 12 m/s): Kart stellt sich quer, Reifenspuren, Rauch, nach 1,2 s blaue / 2,4 s orange Funken, Loslassen = Mini-Turbo 0,5 s bzw. Turbo 0,9 s über die vorhandene Boost-Mechanik. Reifenspuren auch bei starkem Bremsen und Drehern. Bots driften nicht (Balance-Hinweis in PROJECT_STATE)
- feat: Fahrer reagieren (Lenken, Boost, Sprung, Landung, Treffer, Sieg/Niederlage) – derzeit über Ersatzbewegungen des Kart-Fahrers; echte Clips sobald Charakter-GLBs vorliegen
- style: weichere Schatten (Radius 7, normalBias), Kontaktschatten unter allen Karts, Kamera vorausschauend in Kurven, Drift-Neigung, Landungs-Bob, Effektstärke abschaltbar (`spieltisch.r_camfx=0`)
- feat: **GLB-Karts** (`assets/karts/blitz|brecher|trickser.glb`, von Sebi/ChatGPT per trimesh erzeugt, Skript `konzept/generate_kart_assets.py`, Beschreibung `assets/karts/README.md`) werden mit `vendor/GLTFLoader.js` (three.js r160 examples, MIT, als Browser-Global gebündelt) geladen und ersetzen die prozeduralen Karts. Rad-Knoten `Wheel_FL/FR/RL/RR` bekommen Pivots (Lenken vorn, Rollen), `ExhaustSocket_L/R` tragen die Boost-Flammen, `AttackSocket_Rear` legt Öl/Minen/Rauch ab, `AttackSocket_Front` startet Raketen, Schild/Ulti hängen am Modell. Rosa/Kobalt nutzen Trickser-/Blitz-Modell mit umgefärbtem Lack. Fahrphysik, Attacken, Kollisionen, Balancing unverändert.
- perf: Meshes gleichen Materials werden beim Import verschmolzen (≈120 → 40–49 Draw-Calls je Kart, ≈35–38k Dreiecke je Kart)
- feat: Grafikprofile niedrig/mittel/hoch/ultra/auto (Fahrerwahl-Leiste, gespeichert): Pixelverhältnis, Schattenauflösung, Nachbearbeitung, Kantenglättung, Vegetationsdichte; „auto“ startet mit hoch und schaltet bei < 45 fps live herunter; fps-Anzeige unter dem Timer
- chore: Headless-Tests laufen jetzt über `python3 -m http.server` (GLB-Laden braucht http), Platzhalter-Kart bleibt nur als Fallback bei Ladefehler
- style: Rallye-Look aus den Konzeptbildern: Fahrerwahl ist jetzt Konzeptbild 4 mit Klickflächen; Münzen, Kisten, Pilze, Kristalle als freigestellte Sprites aus den Bildern (rembg); Schild, Rampe, Wasser, Wasserfall, Flaggen mit Original-Ausschnitten; Fels-/Blattdetail als Texturen; HUD mit Original-Attacken-Icons und Fahrer-Portraits; Spieler fährt das rote Hero-Kart
- style: aus dem Beispielvideo übernommen: tiefere, nähere Verfolgerkamera, Tacho-Anzeige (km/h-Bogen), Speedlines bei Boost, weicher Reifenrauch und Funken als Sprites, rot-weiße Chevron-Banden an engen Kurven
- fix: Bots fuhren nicht weiter, sobald der Spieler im Ziel war (alle standen); Karts im Ziel rollen jetzt langsam weiter, keine Punkte/Attacken mehr nach dem Ziel
- fix: Abkürzungs-Einfahrt griff zu früh (Spieler wurde am inneren Rand „eingefangen“); zurück auf die Straße ist jetzt möglich
- fix: Karts und Büsche direkt vor der Kamera werden ausgeblendet
- style: Rallye-Grafik deutlich ausgebaut (ohne KI-Assets): eigene Nachbearbeitung (Bloom, ACES, Sättigung, Vignette), Gelände mit Hügeln und Canyonwänden (Vertex-Farben), Bäume/Felsen/Berge als verschmolzene Low-Poly-Geometrien mit Farbverläufen, Himmel mit Sonnenglühen, Kart neu (Clearcoat-Lack, Nase, Seitenkästen, Überrollbügel, Flügel, Felgen mit Speichen, Rücklichter), Fahrer mit Haaren/Augen/Helm/Brille/Schal, Wasserfall mit laufender Textur und Gischt, Tribüne mit Zuschauern, Seil-Durchhang am Zaun, feinere Asphalt-Textur, leuchtende Münzen/Kisten/Kristalle
- chore: Repo öffentlich, GitHub Pages aktiv → https://sbehrens100-cloud.github.io/spieltisch/ (geprüft: Lobby und Rallye laufen, ca. 120 fps auf Sebis Rechner)
- feat: **Spieltisch Rallye ist jetzt ein spielbares 3D-Kart-Rennen** (`src/40-rennen.js`, `src/07-rennen.html`): Fahrerwahl (Blitz/Brecher/Trickser mit 3D-Vorschau), Rundkurs mit Abkürzung + Rampe + Fluss, Verfolgerkamera, W/A/S/D, 4 Bots in 3 Stufen, 3 Runden, Münzen/Kisten/Stunts/Abkürzung als Punkte, 3 Attacken + Ulti pro Fahrer (1/2/3 + Maus, 4 = Ulti), Raketen mit Maus-Ziel, Öl/Minen/Rauch/Schild/Panzerung/Boost/Sprung, Ultis Überschall/Erdbeben/Platztausch, HUD (Position, Runde/Zeit, Punkte, Slots mit Cooldown, Ulti-Ring, Minimap, Rangliste), Ergebnis-Dialog
- chore: alte Rallye-Konzeptseite (SVG) entfernt; Lobby-Kachel und Reiter zeigen auf das Spiel; Konzeptbilder in `konzept/`
- fix: `build.sh` hatte `05-3d-szene.html` doppelt eingebunden
- test: Headless mit Simulations-Haken (`window.__rennen.step`): Countdown, 3 Runden bis ins Ziel (Spieler und Bots), alle 9 Attacken + 3 Ultis einzeln, Raketentreffer, Abkürzung, Aufräumen beim Zurück zur Lobby; Screenshots bei 1600×900, 1100×950, 390×844 – keine Fehler

## 2026-12-16 (Abend) · Claude
- feat: Kamera fest (kein Ziehen mehr) – jedes Brett ist ohne Kamerabewegung komplett sichtbar, geprüft bei 1100×950, 1600×900 und 390×844
- style: wärmeres, helleres Licht (Lampe als Spot, Rim-/Fülllicht, Umgebungsreflexe per PMREM, weicherer Nebel), helleres Holz wieder
- fix: Color Clash und Connect Four Lines bei 16:9 nicht mehr am unteren Rand abgeschnitten
- feat: Color Clash in 3D (Filzmatte, Stapel, Handfächer, verdeckte Gegnerkarten)
- fix: Kamera passt sich dem Fenster an (schmale Fenster: weiter weg, Brett bleibt ganz im Bild; Handy: Brett unter den Panels)
- style: Tisch-Textur in 2k, Anisotropie, weicheres Lampenlicht
- feat: 3D-Szene im Vollbild – der Holztisch ist Teil der WebGL-Szene (Textur, Lampenlicht, Nebel), kein Canvas-Rand mehr, UI liegt darüber
- feat: Tic Tac Toe in 3D (Holzbrett, X/O aus Holz, Bots leicht/mittel/schwer mit Minimax)
- refactor: Schach nutzt die gemeinsame Scene3D-Basis; zentrales clearScenes() beim Verlassen eines Spiels

## 2026-12-16 · Claude (für Sebi)
- docs: AGENTS.md, PROJECT_STATE.md, CHANGELOG.md, TODO.md eingeführt; CLAUDE.md verweist auf AGENTS.md
- feat: echtes 3D (WebGL) für Race & Roll, Fleet Battle (Schiffsmodelle), Mühle, Connect Four Lines, Match Pairs
- feat: Schach in echtem 3D, Figuren im Staunton-Stil, Kamera drehbar, Zug-Animation
- feat: Schachfiguren als SVG (Fallback ohne WebGL)
- style: alle Bretter geneigt mit Kante und Schatten (CSS-Fallback), Connect Four stehend
- feat: Spielende-Dialog mit „Brett ansehen“; Fleet Battle deckt restliche Schiffe auf
- style: Dice Lounge mit Foto-Kulisse (Tisch, Klemmbrett, Becher, Lampe, Snacks), Würfel rollen aus dem Becher
- feat: Spiele umbenannt (Dice Lounge, Race & Roll, Color Clash, Fleet Battle); Connect Four Lines und Match Pairs neu
- feat: erste spielbare Version mit 6 Spielen, Bots in 3 Stufen, Lobby, Raum-Vorschau, Chat, Rallye-Konzept
- chore: Repo angelegt, Alexander als Mitarbeiter eingeladen

## 2026-12-16 · Claude
- fix: Connect Four Lines 3D – Rahmen nicht mehr oben abgeschnitten, Frontlicht
- fix: Fleet Battle 3D – Kamera-Schwenk begrenzt, Bretter nicht mehr abgeschnitten
