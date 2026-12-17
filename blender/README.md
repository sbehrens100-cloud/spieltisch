# Blender-Pipeline (Spieltisch)

Blender ist nur Entwicklungswerkzeug. Spieler brauchen nichts davon – die Website lädt weiterhin nur GLB/WebP aus `assets/`.

## Stand 17.12.2026
- In Claudes Umgebung läuft Blender **5.3.1 headless als Python-Modul (`pip install bpy`)**: GLB-Import, Modifier, Cycles (CPU) und Eevee (Software-GL, langsam) funktionieren; Export als GLB funktioniert (ohne Draco – Kompression danach per `gltfpack`).
- Geprüft mit `assets/karts/rallye-27.glb`: Import 0,1 s, 38.597 Dreiecke, Cycles 480×300 @16 Samples in 1,9 s, Eevee 24 s.
- Auf Sebis Windows-PC: normales Blender 4.x/5.x installieren, dann `blender -b -P blender/scripts/<skript>.py -- <argumente>` – die Skripte laufen in beiden Umgebungen.

## Ordner
- `blender/src/*.blend` – bearbeitbare Quelldateien (nie direkt vom Spiel geladen).
- `blender/scripts/*.py` – reproduzierbare Pipeline (Import → Bearbeitung → Export → gltfpack).
- `assets/**` – optimierte Browser-Assets (Ergebnis der Pipeline). Originale bleiben als `*.orig.glb`-Rückfall bzw. in `konzept/alt/`.

## Regeln
- Vorhandene GLBs zuerst importieren und verbessern; neu modellieren nur, wenn die Geometrie nicht ausreicht.
- Texturen/Normal-Maps der vorhandenen Pakete (Rally V2, Naturstudio, Mountain Studio, RenderStudio V1) weiterverwenden.
- Export: glTF 2.0 Binary, +Y up, Materialien als PBR (Base Color, Normal, Roughness/Metallic, Emissive), Texturen WebP ≤ 1024/2048, danach `gltfpack -si` wo sinnvoll.
- Jeder Export wird im Spiel geprüft (Headless-Screenshot + Live), nicht nur im Blender-Render.
