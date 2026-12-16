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
