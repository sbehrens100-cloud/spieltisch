# ASSET-SPEC – Schnittstellen der Rallye-Rendering-Schicht

Gilt für alle neuen Assets (Fahrzeuge, Charaktere, Umgebung, Texturen, HDRI). Umsetzung: `src/39-assets.js` (`RAssets`, `RCharacter`, `RInstancer`, `RSkidMarks`, `RBlobShadow`), Einbau in `src/40-rennen.js`. Engine: three.js r160 (UMD) + `vendor/GLTFLoader.js` + `vendor/RGBELoader.js`.

## 1. Allgemein
- Format: **glTF 2.0 binär (.glb)**, Texturen eingebettet oder als JPG/PNG/WebP daneben. Draco/KTX2 **nicht** einsetzen (kein Decoder eingebunden).
- Einheiten: **Meter**, **Y nach oben**, Ursprung in der Bodenmitte des Objekts (Boden = Y 0).
- Materialien: **PBR MetallicRoughness** (baseColor, metallic, roughness, optional normalMap, occlusion, emissive). Transparenz nur wo nötig (`alphaMode: MASK` bevorzugt).
- Knotennamen sind Schnittstelle: **nicht umbenennen**. Zusätzliche Knoten sind erlaubt.
- Budget je Fahrzeug ≤ 40 k Dreiecke, je Charakter ≤ 20 k, Umgebungsobjekt LOD0 ≤ 8 k / LOD1 ≤ 2 k. Texturen 1024–2048 px.
- Ablage unter `assets/<typ>/`, Eintrag in `assets/manifest.json` (Pfade relativ zu `assets/`). Die Seite lädt Assets zuerst lokal, dann von `https://sbehrens100-cloud.github.io/spieltisch/assets/`.

## 2. Fahrzeuge (`assets/karts/<id>.glb`)
Vollständig in `assets/karts/README.md`. Kurzfassung:
- Front **−Z**, Radachsen lokal **X**, Länge ≈ 3,2 m.
- Wurzel `KartRoot`. Räder `Wheel_FL`, `Wheel_FR`, `Wheel_RL`, `Wheel_RR` mit Ursprung an der Achse (das Spiel setzt darüber Lenk-Pivots: vorn lenken, alle rollen).
- Sockets (leere Knoten): `ExhaustSocket_L/R` (Boost-Flammen), `AttackSocket_Front` (Raketenstart), `AttackSocket_Rear` (Öl, Minen, Rauch), `AttackSocket_L/R` (reserviert), `ShieldSocket`, `UltimateSocket`, `CameraTarget`, `DriverSeat` (Anker für den Charakter).
- `Driver` (optional): statischer Fahrer; wird ausgeblendet, sobald ein Charakter-GLB zugeordnet ist.
- Materialnamen mit `lacquer` werden für Bot-Farbvarianten umgefärbt (Rosa, Kobalt).
- Zusätzliche Karts aus der Turbo-Tails-Garage: `hai.glb`, `mondzauber.glb` (erzeugt mit `konzept/garage_to_glb.py` aus dem Garage-Export; Maßstab 0,72, Räder als Gruppen mit Achse X, Sockets gesetzt, Materialien `lacquer_/metal_/frame_/tyre_/lamp_/glass_<hex>`).
- Eintrag: `"karts": {"<id>": "karts/<id>.glb"}`; Code-Zuordnung in `KART_GLB` (`src/40-rennen.js`).

## 3. Charaktere (`assets/characters/<id>.glb`) – geriggt
- Skelett + SkinnedMesh, Ursprung zwischen den Füßen, **sitzende Pose** passend zum Kart (Hüfte ≈ 0,4 m über dem Ursprung); Blick −Z. Das Modell wird am Knoten **`DriverSeat`** des Karts befestigt.
- **Animationsclips (Namen exakt, Kleinschreibung):**

| Clip | Art | Auslöser im Spiel |
|---|---|---|
| `idle` | Loop | Stillstand |
| `drive` | Loop | Fahrt (> 2 m/s) |
| `steer_left` / `steer_right` | Loop oder Pose (additiv, Gewicht = Lenkeinschlag) | Lenken, Drift |
| `boost` | einmalig | Boost, Mini-Turbo, Überschall |
| `jump` | einmalig | Absprung (Rampe, Sprung-Fähigkeit, Hüpfen) |
| `land` | einmalig | Landung |
| `hit` | einmalig | Treffer durch Rakete/Mine/Öl/Rammstoß/Erdbeben |
| `win` | einmalig | Zieleinlauf als Erster |
| `lose` | einmalig | Zieleinlauf nicht als Erster |

- Fehlende Clips werden ignoriert; fehlen **alle**, erzeugt `RCharacter` Ersatzbewegungen (lehnen, ducken, jubeln) auf dem Wurzelknoten.
- Eintrag: `"characters": {"<id>": "characters/<id>.glb"}` oder `{"file": …, "seat": [x,y,z], "recolor": "#rrggbb", "scale": 1}`. `seat` = Sitzpunkt im Fahrer-Raum, der auf den Kart-Knoten `DriverSeat` gelegt wird (V2-Fahrer: `[0,.82,.38]`, weil sie im Kart-Raum vorpositioniert sind). `recolor` färbt Materialien mit `suit`/`lacquer`/`accent` im Namen.
- **Clip-Aliasse** (Groß-/Kleinschreibung egal): drive ← Accelerate · steer_left/right ← SteerLeft/Right · drift_left/right ← DriftLeft/Right · brake ← Brake · attack ← Attack · ultimate ← Ultimate · win ← Victory · lose ← Brake (Ersatz). Zusätzliche Ereignisse: `attack` (jede Attacke außer Boost/Schild/Panzer/Sprung), `ultimate`, Drift (Lenkgewicht > 1), Bremsen.
- Geriggte Fahrer werden mit `vendor/SkeletonUtils.js` je Kart geklont; Teil-Meshes gleichen Materials und gleicher bindMatrix werden zu einem SkinnedMesh verschmolzen – Materialien sinnvoll teilen (≤ 10 je Fahrer).
- Technik: `THREE.AnimationMixer`, Überblendung 8/s, Einmal-Clips mit `LoopOnce` + `clampWhenFinished`.

## 3b. Attacken-Modelle (`assets/effects/<name>.glb`)
- Wurzel `EffectRoot`, Ursprung = Boden-/Mittelpunkt, Maße in Metern (Skalierung setzt das Spiel). Genutzt: `rocket` (Spitze −Z; das Spiel dreht um 180°), `mine` (Mesh mit Material `alert*` blinkt), `oil` (flach, 1,5 m → ×2,3), `smoke` (Wolkengruppe, Opazität wird animiert), `shield` (Kuppel; Material `shield*` wird eingefärbt: blau Schild, grau Panzerung, rot Raubzug). Eintrag: `"effects": {"rocket": "effects/rocket.glb", …}`. Fehlt ein Eintrag/eine Datei → eingebaute Formen. Reichweiten, Dauern, Treffer stehen im Code, nicht im Asset.

## 4. Umgebungsobjekte (Bäume, Felsen, Requisiten) – Instancing + LOD
- Je Objekt eine Datei mit Knoten **`LOD0`**, **`LOD1`** (optional **`LOD2`**) als Kinder der Wurzel, jeweils ein Mesh je Material. Gleiche Materialien über LODs hinweg wiederverwenden.
- Das Spiel rendert jede LOD-Stufe als `InstancedMesh` (ein Draw-Call je Material und Stufe); Umschaltung nach Kameradistanz, Standard `[80, 230]` m, weiter weg = nicht gezeichnet. Instanzen näher als 2,5 m an der Kamera werden ausgeblendet.
- Vertex-Farben werden unterstützt (Material `vertexColors`). Wind-Animation: noch nicht (geplant per Shader-Verschiebung, Attribut `_wind` 0..1 je Vertex reservieren).
- Eintrag: `"props": {"<name>": {"file": "props/<name>.glb", "dist": [80,230], "scale": 1}}`. Platzierung übernimmt das Spiel (Streckenränder) oder eine Punktliste `assets/tracks/<strecke>/props.json` (`[{name,x,z,rot,scale}]`) – Format reserviert.

## 5. Texturen (Strecke)
- Sets in `assets/textures/`, kachelbar, 1024–2048 px: `map` (sRGB), `normalMap` (OpenGL-Y+, linear), `roughnessMap`, `metalnessMap`, `aoMap` (linear).
- Eintrag: `"textures": {"road": {"map": "textures/asphalt_c.jpg", "normalMap": "textures/asphalt_n.jpg", "roughnessMap": "…"}, "dirt": {…}, "ground": {…}, "rock": {…}}`.
- Anisotropie 8, Wiederholung wird vom Spiel gesetzt (Straße entlang der Fahrtrichtung, Boden 110×110).

## 6. Umgebungslicht (HDRI)
- `assets/env/<name>.hdr` (equirektangular, RGBE, 2k empfohlen). Eintrag: `"env": {"hdr": "env/<name>.hdr", "background": false}`.
- `background: true` ersetzt zusätzlich den prozeduralen Himmel. Ohne HDRI: PMREM aus dem prozeduralen Himmel.

## 7. Rendering-Konventionen im Spiel
- Schatten: eine Sonne (`DirectionalLight`, PCFSoft, Radius 7, Auflösung je Grafikprofil 1024–4096, Frustum ±48 m um den Spieler) + weicher **Kontaktschatten** (Blob) unter jedem Fahrzeug.
- Nachbearbeitung: HDR → Bloom (Schwelle 0,9) → ACES → Sättigung/Kontrast → Vignette. Emission > 1 leuchtet.
- Kamera: Verfolger (4,4–5,5 m hinter, 1,85 m hoch), vorausschauend in Kurven, Drift-Neigung, Landungs-Bob, Treffer-Schütteln, FOV 63–80°. `localStorage spieltisch.r_camfx = 0` schaltet die Effekte aus.
- Effekte: Reifenspuren (`RSkidMarks`, ein Mesh, 1800 Segmente), Drift-Rauch/Funken (Sprites), Boost-Flammen an den Exhaust-Sockets, Speedlines im HUD.
- Grafikprofile (`RQUAL`): niedrig/mittel/hoch/ultra/auto.

## 8. Test
- `python3 -m http.server 8765` im Repo, dann `http://localhost:8765/#rallye` (GLB-Laden braucht http, kein file://).
- Haken `window.__rennen`: `karts[i].m.userData.{wheels,flames,sockets,glb,driver,seat}`, `karts[i].char` (RCharacter: `play(name)`, `clips`, `procedural`), `treeInst`/`bushInst` (RInstancer: `count`, `lods`), `skid`, `step(sek)`, `render()`.
