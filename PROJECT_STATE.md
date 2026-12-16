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
- Phasen des Master-Auftrags: 1 Analyse ✔ · 2 Fahrzeug (GLB) ✔, Fahrercharaktere ✗ (nur Helmfahrer, nicht geriggt) · 3 Kamera/Material/Licht ✔ · 4 repräsentativer Abschnitt ✔ (ganze Wald/Canyon-Strecke) · 5 Vegetation/Fels/Wasser ✔ (Low-Poly) · 6 Effekte ✔ (Drift, Reifenspuren, Boost, Treffer, Sprung) · 7 vollständige Streckenüberarbeitung ✔ nur diese Strecke · 8 weitere Strecken ✗ · 9 Fahrerwahl (Bild 4 als Screen) ✔ / 3D-Garage ✗, HUD ✔ · 10 Profile + Messung ✔.

## Spieltisch Rallye (Details)
- Datei `src/40-rennen.js` (eigene Szene, nicht `Scene3D`), Styles `src/07-rennen.html`. Konzeptbilder (Higgsfield, 16.12.2026) in `konzept/rennen1-5.png` – das ist der Ziel-Look. Daraus ausgeschnittene Assets liegen in `assets/r/` (Sprites via rembg freigestellt, Texturen gespiegelt gekachelt, HUD-Icons, Portraits, `select.jpg` = Fahrerwahl).
- Steuerung: W/A/S/D fahren, Leertaste hüpfen (in der Luft A/D = Stunt-Drehung), 1/2/3 Attacke wählen, linke Maustaste feuert (Maus zielt bei Raketen, Fadenkreuz rastet ein), 4 / Rechtsklick / Klick auf den Ring = Ulti.
- Punkte: Münze 10, Kiste 40 (40 % Chance auf Boost), Stunt 20, Abkürzung 50, Treffer 25, Platz-Bonus im Ziel 300/200/120/60/30. Attacken 1/2/3 ab 100/250/450 verdienten Punkten; Ulti kostet 600 Punkte (werden abgezogen).
- Fahrer (spielbar): Blitz (Boost, Ölspur, Schild · Ulti Überschall), Brecher (Rammstoß, Minen, Panzerung · Ulti Erdbeben = alle anderen 3 s gelähmt), Trickser (Rakete, Rauch, Sprung · Ulti Platztausch mit dem Führenden). Bots zusätzlich Rosa und Kobalt.
- Strecke: geschlossener Catmull-Rom-Rundkurs (ca. 480 m), Abkürzung innen (Schotter, Kristalle, Holzrampe über den Fluss, +50 Punkte), Zaun mit Lücken an Ein-/Ausfahrt, Start-Ziel-Bogen, Bäume/Büsche/Felsen/Pilze/Flaggen, zwei Bergringe.
- Bots folgen der Streckenlinie mit Spur-Versatz, nehmen je nach Stufe die Abkürzung, setzen Attacken situativ (Rakete/Rammstoß nach vorn, Öl/Minen/Rauch nach hinten), Gummiband zum Spieler, Rückwärts-Befreiung bei Blockade.
- **Fahrzeuge:** GLB-Modelle in `assets/karts/` (Blitz Formel-Racer, Brecher Offroad-Truck, Trickser Sportkart; Front −Z, Y hoch, Ursprung Bodenmitte, ≈3,2 m lang). Loader: `vendor/GLTFLoader.js` (three r160, MIT). `prepareKart()` dreht Front auf +Z, baut Rad-Pivots, verschmilzt Meshes je Material, hängt Flammen an `ExhaustSocket_L/R`, nutzt `AttackSocket_Rear/Front`, `ShieldSocket`, `UltimateSocket`. Bots Rosa/Kobalt = umgefärbtes Trickser-/Blitz-Modell. `buildKart()` ist nur noch Fallback bei Ladefehler. Fahrer sind nicht geriggt (keine Animationen); Charaktere aus Bild 4 existieren nicht als 3D-Modelle.
- **Grafikprofile** (`RQUAL` in `src/40-rennen.js`): niedrig (0,6× Pixel, keine Schatten/Post), mittel (1×, 1024er Schatten), hoch (1,5×, 2048), ultra (2×, 4096). „auto“ = hoch mit Live-Abstufung unter 45 fps. Live umschaltbar: Pixelverhältnis, Post, Schatten; Vegetationsdichte nur beim Start.
- **Asset-/Rendering-Schicht** (`src/39-assets.js`, Spezifikation `ASSET-SPEC.md`, `assets/manifest.json`): GLB-Manager mit Cache, Charaktere mit AnimationMixer und Ereignis-Zuordnung, Texturen/Normal-Maps per Manifest, HDRI-Umgebungslicht per Manifest, Instancing + LOD (Bäume/Büsche heute, Props aus GLB morgen), Reifenspuren, Kontaktschatten. Noch nicht: SkeletonUtils (geriggte Modelle werden nicht geklont – ein Charakter-GLB je Fahrer-Instanz), Wind-Shader, Draco/KTX2.
- **Drift:** Leertaste halten + lenken; Mini-Turbo 0,5 s / Turbo 0,9 s (Boost-Faktor 1,45 wie Fähigkeit Boost). Bots driften nicht – kleiner Vorteil für den Spieler, bei Bedarf über `DIFF.sp` ausgleichen.
- Test-Haken: `window.__rennen` (`sim(dt)`, `step(sek)`, `render()`, `karts`, `useAb`, `useUlt`, `addPts`) – damit laufen Headless-Tests ohne Echtzeit. `window.__lowfx=true` vor dem Start schaltet Schatten/AA ab (auch `store r_lowfx`).

## Technik
- Ein Script-Block aus `src/*.js`, Styles aus `src/*.html`, zusammengebaut von `build.sh` zu `index.html`.
- three.js r160 in `vendor/`; jede WebGL-Szene über `Scene3D()` in `src/31-3d-basis.js`. Im Vollbildmodus (`full`, Standard) ist der Canvas fixed hinter der UI und der Tisch Teil der Szene; `clearScenes()` räumt beim Spielwechsel auf.
- Kein Server, kein Build-Tool außer `build.sh`.

## Bekannte Einschränkungen
- Rallye: Umgebung ist stilisiertes Low-Poly mit Sprites/Texturen aus den Konzeptbildern und Nachbearbeitung; nicht die Render-Detailtiefe der Konzeptbilder. Kein Sound, keine Touch-Steuerung, nur die Wald/Canyon-Strecke (Küste, Stadion, Kristallhöhle als eigene Strecken fehlen), Steinbrücke fehlt, keine Wind-Animation, Fahrer nur mit Ersatzbewegungen (keine geriggten Modelle vorhanden), Fahrerwahl = Konzeptbild 4 mit Klickflächen (keine 3D-Garage). `window.__lowfx=true` = Profil niedrig.
- Performance (gemessen): Sebis Rechner (Windows, Chrome, Desktop-GPU) 120–160 fps bei Profil hoch mit 5 GLB-Karts; Headless-Software-Rendering 3–6 fps (nur für Funktionstests, über `__rennen.step`).
- Schach-Springer ist ein extrudierter Umriss, noch kantig.
- 3D-Szenen sind im Headless-Test nur bis zu den ersten Zügen geprüft; vollständige Partien wurden über die DOM-Variante automatisch gespielt (alle 8 Spiele, ohne Fehler).
- Labels (A–J, 1–10) fehlen in der 3D-Ansicht von Fleet Battle.
- Mobile: 3D-Canvas skaliert mit, Requisiten der Dice Lounge werden unter 900 px ausgeblendet.
