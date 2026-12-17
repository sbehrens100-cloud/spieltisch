# Nachtschicht 17.12.2026 – Plan und Annahmen

Auftrag von Sebi (00:17, vor dem Schlafen), Antworten auf Rückfragen blieben offen → Annahmen unten. Status wird hier gepflegt; Doku-Pflicht (CHANGELOG, PROJECT_STATE, TODO) bleibt.

## Entscheidungen / Annahmen
- **Engine:** three.js bleibt. Babylon.js + Havok = Komplett-Neubau, Grafik wird dadurch nicht besser, nur Physik. Steht als TODO, Entscheidung Sebi morgen.
- **Reihenfolge:** 1 Fleet Battle → 2 Rallye (Autos + Welt) → 3 zweite Welt → 4 Spieleabend-Bilder (nur nach Freigabe, Higgsfield-Regel).
- **Rallye-Roster:** alle 10 Garage-Autos (Turbo-Tails), **ohne Fahrerfiguren** (Sebi: „alte Charaktere raus, einfach die Autos übernehmen“). Attacken je Auto neu zugeordnet, Werte bleiben unsere.
- **Fleet Battle:** Träger-GLB (`Flugzeugtraeger-78.glb`, 193k Tris, 15 MB) wird reduziert (Dreiecke + Texturen) eingebaut; die 4 anderen Typen baue ich selbst im Stil des Trägers (eigene GLBs). Regeln/HUD aus `fleet-battle-v3.html` übernehmen (Angriffsschiff wählen, Raketenflug, 2D-Plan), eigene Grafik mit three.js im bestehenden Spieltisch-Rahmen.
- **Wasser:** kleinere Fläche, bessere Shader (Normalen, Fresnel, Schaum), weniger Lag.
- **Naturstudio-Texturen:** Baumrinde, Granit mit Moos, Moos usw. (WebP, 5 Stufen) für die Rallye-Welt; Herkunft laut Sebi wie Garage (ChatGPT-Erzeugung).

## Eingangsdateien (Kopien in /home/claude/in3)
- carrier.glb, fb3.html, natur.html, Turbo-Tails-3D-Garage.html (Export-Pipeline existiert: konzept/garage_to_glb.py)

## Status
- [x] 1 Fleet Battle neu (01:50)
- [x] 2 Rallye: 10 Garage-Autos, Auswahl im Garage-Stil, Welt realistisch (03:05)
- [x] 3 Zweite Welt „Lagune“ (03:10)
- [~] 4 Startseiten-Kacheln als Renderbilder der 3D-Spiele (03:25); Higgsfield-Bilder weiter nur nach Freigabe
- [ ] Babylon.js/Havok-Entscheidung → TODO 0 (Sebi)

## Abschluss (07:30)
- Alles gepusht, letzter Commit `243d295`. Live: https://sbehrens100-cloud.github.io/spieltisch/ (Cache: Strg+Shift+R). Artifact aktualisiert.
- Nicht gemacht (bewusst): Babylon-Umbau (Entscheidung Sebi, TODO 0), Higgsfield-Bilder (Freigabe-Regel).
- Nicht live getestet (nur headless/Swiftshader): echte FPS und Look des Meeres/der Bäume auf Sebis GPU → TODO 0b.
