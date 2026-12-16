# CHANGELOG

Format: Datum · Wer · Was. Neueste Einträge oben.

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
