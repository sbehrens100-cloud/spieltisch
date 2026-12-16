# Spieltisch Rally – 3D-Kart-Assets

Drei eigenständig modellierte GLB-Fahrzeuge auf Basis der Designreferenz, inklusive stilisierter Helmfahrer. Keine externen Modelle oder Higgsfield verwendet. Die Modelle sind manuelle/prozedurale Annäherungen, keine fotogrammetrische oder pixelgenaue Rekonstruktion.

## Fahrzeuge und vorhandene Fähigkeiten

| Datei | Fahrerklasse | Fähigkeiten aus der bisherigen Designvorlage |
|---|---|---|
| blitz.glb | Blitz – gelb/schwarzer Formel-Racer | Boost, Ölspur, Schild, Überschall |
| brecher.glb | Brecher – olivgrüner Offroad-Kart | Rammstoß, Minen, Panzerung, Erdbeben |
| trickser.glb | Trickser – violetter Sportkart | Rakete, Rauch, Sprung, Platztausch |

Die Attacken sind nicht in den Meshes programmiert; die vorhandene Spiellogik soll unverändert bleiben. Die Anschlusspunkte dienen zur Positionierung der vorhandenen Effekte und Fähigkeiten. Fahrer sind optional sichtbare, nicht geriggte Modelle; keine Skelettanimationen enthalten.

## Integration

- GLB/glTF 2.0, Y nach oben, Fahrzeugfront -Z, Radachsen lokal X.
- Bodenhöhe ca. Y=0, Maße in nominellen Metern, Ursprung in der Fahrzeugmitte auf Bodenhöhe. Skalierung an die bestehende Spiellogik anpassen.
- PBR-Materialien mit Materialfarben, Metallwerten, Rauigkeit und Emission. Keine externen Texturen erforderlich.
- `KartRoot`: Fahrzeugmodell. `Driver`: optionaler Fahrer. `DriverSeat`: Sitzanker.
- `Wheel_FL`, `Wheel_FR`, `Wheel_RL`, `Wheel_RR`: getrennte Räder mit Ursprung an der jeweiligen Achse. Bei Frontlenkung einen zusätzlichen Pivot oberhalb des Radknotens verwenden.
- `AttackSocket_Front`, `AttackSocket_Rear`, `AttackSocket_L`, `AttackSocket_R`: Effekt-/Projektilanker. `ShieldSocket`, `UltimateSocket`: Effektanker. `ExhaustSocket_L`, `ExhaustSocket_R`: Boostflammen. `CameraTarget`: Kameraziel.

## Auftrag an Claude

Lies AGENTS.md und die bestehende Fahrzeuglogik. Importiere die drei GLB-Dateien mit dem GLTFLoader der bestehenden Engine (wenn Three.js verwendet wird). Ersetze ausschließlich die Renderobjekte der drei Fahrerklassen, nicht die Fahrphysik, Kollisionskörper, Attacken, Cooldowns oder Balancing. Nutze die benannten Radknoten für Lenkung und Rotation, die Socket-Knoten für vorhandene Effekte. Kopiere Weltposition und Ausrichtung vom bestehenden Fahrzeugcontroller; prüfe die Frontachse (-Z), Größe, Bodenabstand und Schatten. Das Mesh soll die bisherige Kollisionsgeometrie nicht ersetzen. Setze passende Umgebungsreflexionen und Beleuchtung. Teste alle drei Fahrzeuge in der echten Rennszene, prüfe alle Fähigkeiten und erstelle Browser-Screenshots und FPS-Messungen. Optimiere bei Bedarf Meshes und Materialien; entferne den bisherigen Platzhalter erst, wenn der neue Import funktioniert.

## Prüfstand

Alle drei GLB-Dateien wurden erneut eingelesen und auf erforderliche Knoten geprüft. Keine Laufzeitprüfung im bestehenden Spiel möglich, da dessen Quellcode nicht vorliegt. Die Modelle enthalten ungefähr 35.000–38.000 Dreiecke pro Fahrzeug. Keine garantierte Ziel-FPS oder finaler Produktionsdetailgrad.
