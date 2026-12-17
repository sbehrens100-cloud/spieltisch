# Spieltisch Rally – RenderStudio V1

Vier lokale Asset-Sets für Claude: Water, Crystal, Effects, Vehicle Materials. Keine externe Generierung, kein Higgsfield, keine CDN-Abhängigkeit. Die PNGs sind prozedural bei nativer Auflösung erzeugt, keine Fotografien. Normals aus synthetischen Höhenfeldern, nicht aus gescannten Materialien. Keine Änderung des bestehenden Rennspiels in diesem Paket.

## Inhalt
- Water: Wasseroberfläche (Base Color, Normal A/B, Roughness), Wasserfall (Base Color, Normal, Roughness, Alpha), Schaum (Base Color, Alpha). 2048².
- Crystal: Base Color, Normal, Roughness, Emissive (2048²) und drei facettierte GLB-Gruppen (small, medium, large). Die GLBs haben eigene PBR-Materialien und keine UVs. Nutze bei ihnen das untexturierte Crystal-Material; Texturset nur auf UV-geeignete Modelle anwenden.
- Effects: 10 echte RGBA-Sprites (512²) für Smoke, Dust, Mist, Spray, Flame Blue/Orange, Explosion, Spark, Shockwave, Glow. Alpha ist eingebettet, geradlinig (straight), keine schwarze Hintergrundfläche. Bei den Flammen liegt die Basis unten im Bild.
- Vehicle: 5 PBR-Sets (2048²) für Gummi, Leder, Carbon, gebürstetes Metall und neutralen Fahrzeuglack (einfärbbar).
- `src/renderstudio.mjs`: eigenständige Three.js-Hilfsfunktionen; nutzt die im Spiel schon vorhandene Engine.
- `src/generate.py`: reproduzierbare Erzeugung (Python, NumPy, OpenCV, Pillow, trimesh).
- `manifest.json`: vollständige Dateiliste mit Größen, Formaten, Prüfsummen und technischen Metadaten.

## Einbau
Kopiere den gesamten Ordner z.B. nach `assets/renderstudio/`. Nicht aus dem ZIP im Browser laden. Ordnerstruktur beibehalten. Kein zweites Three.js laden. Moderne Three.js-Version mit `TextureLoader.loadAsync`, `SRGBColorSpace`, `NoColorSpace` und `MeshPhysicalMaterial` vorausgesetzt. Bei älteren Versionen die vorhandene Color-Space-API adaptieren. Das Modul lädt lokale Dateien über den bestehenden Webserver; `file://` ist nicht als Testmodus gedacht.

```js
import { createRenderStudio } from './assets/renderstudio/src/renderstudio.mjs';
const studio = await createRenderStudio(THREE, {renderer, scene, maxParticles: 120});
// Nur auf entsprechende Meshes anwenden, nicht das ganze Auto umfärben.
const tireMat = await studio.vehicle('rubber', {repeat:[2,1]});
const paintMat = await studio.vehicle('paint', {color:0x168dbe});
const metalMat = await studio.vehicle('brushed_metal');
// UVs der vorhandenen Geometrien prüfen. Gummi-Map ist Mikrostruktur; Profil benötigt Geometrie.
const poolMat = await studio.water({repeat:[3,3]});
const fallMat = await studio.waterfall({repeatY:3});
const foamMat = await studio.foam({repeat:[2,2]});
const crystalMat = await studio.crystal({textured:false,transmission:false});
// GLTFLoader der bestehenden Engine verwenden, z.B.:
// const {scene: crystals} = await gltfLoader.loadAsync('./assets/renderstudio/models/crystal_medium.glb');
// crystals.traverse(o=>{if(o.isMesh)o.material=crystalMat;});
// scene.add(crystals); danach auf Gelände skalieren und positionieren.
// Im vorhandenen Renderloop genau einmal, dt in Sekunden:
studio.update(dt);
// Bei echtem Drift-Ereignis, Rate begrenzen (z.B. 12–20 pro Sekunde je Hinterrad):
studio.spawn('smoke', wheelWorldPosition, {
  velocity: new THREE.Vector3(0,0.6,0), life:0.8, size:0.32, growth:1.9, opacity:0.7
});
// Bei echtem Boost-Ereignis, Emission vom tatsächlichen Auspuff-Anschluss:
studio.spawn('flame_blue', exhaustWorldPosition, {
  velocity: exhaustDirection.clone().multiplyScalar(5), life:0.18, size:0.38, growth:0.5
});
// Beim Verlassen des Rennens, erst verwendende Meshes aus der Szene entfernen:
// studio.dispose();
```

Alle Materialfunktionen sind asynchron; vor dem Rennen laden. Texturen werden gecacht. Das Modul nutzt geklonte Texturtransforms für unabhängige Flows. `baseURL` optional, muss auf den Paketordner mit abschließendem Slash zeigen. Sprite-Pool begrenzt aktive Sprites; keine neuen Partikel pro Frame ohne Rate-Limit. Nicht pro Fahrzeug ein ganzes Studio anlegen.

## Wasser und Effekte richtig einsetzen
- Wasserfall als gekrümmte oder leicht segmentierte vertikale Fläche mit U über Breite und V nach oben; `repeatY` an Höhe anpassen. Alpha weich an Seiten, scrollt vertikal. Nicht als weiße opake Wand rendern. Wasserfall in ein Wasserbecken münden lassen, Schaumfläche knapp über Wasser, Mist/Spray am Aufprall. Die Wasseroberfläche ist eine animierte PBR-Näherung; echte Szenenreflexion/Refraction muss die bestehende Engine liefern. Normal B ist eine zusätzliche Map für einen optionalen zweiten Normal-Layer; das Basis-Modul benutzt Normal A.
- Sprite-Texturen: map = RGBA-PNG, transparent=true, depthWrite=false, depthTest=true. Kein schwarzer Farb-Key. Rauch/Staub/Nebel NormalBlending; Licht/Sparks/Boost AdditiveBlending. Bei Vegetationskarten alphaTest statt transparentem Sortieren erwägen; schwarze Kästen im bestehenden Spiel separat diagnostizieren, z.B. PNG-Alphakanal und Materialimport. Dieses Paket ändert keine bestehenden Materialien automatisch.
- Kristalle: nicht überall voll emissiv. Material auf Facetten anwenden; dezentes Bloom nur bei hellen Highlights. Transmission optional und auf wenige nahe Objekte begrenzen, da zusätzlicher Renderpass. GLBs haben bewusst einfache facettierte Form, keine fotorealistischen Edelsteinscans.

## Fahrzeugmaterialien und Beleuchtung
Base Color / Emissive sRGB; Normal, Roughness und Alpha linear (NoColorSpace). Tangent-Space Normal Maps im OpenGL-/+Y-Format, kein doppeltes Invertieren. Roughness Map wird mit Materialwert multipliziert, Metallness ist konstant pro Material. Kein blaues Umgebungslicht auf schwarzem Gummi; neutrale Umgebung plus warme Sonne. Prüfe Fahrzeugmaterialnamen, UVs, Farbmanagement, Schatten und envMapIntensity. Keine globalen Farb-Overrides. HDRI/PMREM ist nicht enthalten; das Spiel muss eine geeignete eigene Umgebung verwenden. Lack benötigt Reflexionen. Für Tiefenwirkung erst Licht und Kamera kalibrieren, dann Effekte.

## Performance & Abnahme
2048² RGBA-Textur kann unkomprimiert mit Mipmaps ca. 21,3 MiB GPU-Speicher beanspruchen. Lade nur benötigte Materialsets, Teile die Texturen, für Mittel/Niedrig auf 1024/512 herunterrechnen oder KTX2/Basis verwenden (nicht enthalten). Viele Sprites erzeugen Draw Calls; bei Bedarf auf instanzierte Quads umsteigen. Ziel: stabil 60 FPS auf vereinbarter Zielhardware; vorher/nachher gleiche Kamera, Auflösung und Strecke. Keine FPS-Garantie.

1. Bestehenden Code, AGENTS.md und Projektstatus lesen, laufende Änderungen nicht überschreiben.
2. Einen Canyon-Streckenabschnitt ausarbeiten: Wasserfall, Schaum, Nebel, Kristalle, Reifen/Lack, Boost/Drift.
3. Schwarze Rechtecke, zu blaue Schatten, gestreckte Fels-UVs, schwebende Vegetation und Auspuffdreiecke konkret untersuchen und beseitigen. Keine Gameplay-/Balancing-Änderungen.
4. Screenshots im tatsächlichen Spiel, Console, Performance und Grafikprofile prüfen; Ergebnisse dokumentieren. Nicht die Texturvorschau als Ingame-Nachweis verwenden.
5. PROJECT_STATE.md und CHANGELOG.md aktualisieren.

Die Paketdateien wurden lokal strukturell geprüft. Keine Live-Integration in Sebis aktuellen Code und kein WebGL-Rendertest. Der beigefügte Modultest verwendet Test-Doubles, keine echte GPU.
