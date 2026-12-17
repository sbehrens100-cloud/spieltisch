# SPIELTISCH – AI DEVELOPMENT RULES

Gilt für ChatGPT, Claude und jede andere KI, die an diesem Repo arbeitet. Das GitHub-Repository mit dieser Dokumentation ist das gemeinsame Projektgedächtnis, nicht der jeweilige Chat.

## 1. Projekt
- Projektname: Spieltisch (Arbeitstitel; Spiele heißen Dice Lounge, Race & Roll, Color Clash, Schach, Mühle, Fleet Battle, Connect Four Lines, Match Pairs, Tic Tac Toe)
- Projektinhaber: Sebi; Mitentwickler: Alexander (arbeitet mit ChatGPT)
- Typ: Browserbasierte Brett-, Karten- und Würfelspiele, gegen Bots, später online
- Technik: HTML5, CSS3, Vanilla JavaScript, three.js (r160, `vendor/`) für 3D. Genehmigt von Sebi am 16.12.2026. Keine weiteren Bibliotheken ohne Zustimmung.

## 2. Gemeinsamer Entwicklungsstand
- Vor jeder Änderung: `git pull`, dann AGENTS.md, PROJECT_STATE.md, CHANGELOG.md und TODO.md lesen.
- Nie auf Grundlage einer veralteten Version arbeiten. Nichts überschreiben, was der andere gebaut hat.
- Keine parallele Bearbeitung derselben Datei ohne Absprache (TODO.md: „Wer macht was“).

## 3. Aufbau des Codes
- Der Code liegt in Teilen in `src/`. `./build.sh` fügt sie zu `index.html` zusammen. Reihenfolge steht in `build.sh`.
- Nur `src/` ändern, dann bauen, dann `index.html` mit committen. `index.html` nie von Hand bearbeiten.
- Alle Teile laufen in einem gemeinsamen Script-Block (`{ … }`), der in `10-basis-lobby-raeume.js` beginnt und in `25-…-router.js` endet. Neue Dateien in `build.sh` dazwischen einhängen.
- Jedes Spiel: eine Funktion `GAMEFN.<id>(root,{diff,bots},api)`. Spiellogik und DOM-Darstellung dort; 3D-Darstellung in `src/3x-3d-*.js`, aufgerufen nach jedem `render()`.
- Neue Rallye-Assets (Fahrzeuge, Charaktere, Umgebung, Texturen, HDRI) nach `ASSET-SPEC.md` erstellen und in `assets/manifest.json` eintragen; Rendering-Code dafür liegt in `src/39-assets.js`, Spiellogik bleibt in `src/40-rennen.js`.
- Rallye-Fahrzeuge sind GLB-Dateien in `assets/karts/` (Knotennamen siehe `assets/karts/README.md`). Neue Fahrzeuge: gleiche Knotennamen (Wheel_*, *Socket*, Driver) verwenden, dann genügt ein Eintrag in `KART_GLB`.
- Ausnahme Rallye (`src/40-rennen.js`): eigenes Echtzeit-Rennspiel mit eigener Szene und eigenem HUD (`#rallye` → `rallye()` = Fahrerwahl → `startRennen()`). Änderungen dort immer mit dem Test-Haken `window.__rennen` headless prüfen (siehe PROJECT_STATE).
- Spiellogik von Darstellung trennen (Multiplayer-Vorbereitung): Zustände serialisierbar halten, Spieler/Züge eindeutig zuordnen, keine Singleplayer-Abhängigkeiten in gemeinsam nutzbarer Logik. Keine Server- oder Datenbank-Architektur ohne ausdrücklichen Auftrag.

## 4. Änderungen am Quellcode
- Nur die ausdrücklich angeforderte Änderung umsetzen. Funktionierendes nicht ohne Grund neu schreiben.
- Keine eigenmächtigen Design- oder Regeländerungen.
- Keine Platzhalter, unfertigen Funktionen oder simulierten Erfolgsanzeigen.
- Refactoring und neue Funktionen in getrennten Commits.

## 5. Grafische Gestaltung (verbindlich)
- Realistischer Holztisch (Foto in `assets/tisch.jpg`), warme Farben, Papieroptik, grüne Buttons.
- Dice Lounge: grünes Filz-Würfelfeld, Leder-Würfelbecher, physisch wirkende 3D-Würfel, Spielblock (Klemmbrett) links, Ablage für gehaltene Würfel.
- Bretter stehen oder liegen echt in 3D auf dem Tisch (three.js). Figuren, Steine, Scheiben, Schiffe sind 3D-Modelle.
- Responsive: Desktop und Smartphone. Ohne WebGL greift automatisch die flache DOM-Variante.
- Grafische Änderungen nur auf ausdrücklichen Wunsch.

## 6. Verbindliche Würfelmechanik (Dice Lounge)
- Jeder Würfel hat eine eigene Flugbahn und Rotation, rollt natürlich aus.
- Nach dem Stillstand werden Augen und Orientierung nicht mehr verändert. Die sichtbare Augenzahl ist das Ergebnis. Keine nachträgliche Manipulation.
- Gehaltene Würfel liegen links in der „Gehalten“-Zone; freie Würfel dringen dort nicht ein.
- Beim Freigeben gehaltener Würfel werden freie Würfel nicht verschoben.
- Während eines Wurfs sind die Symbole der freien Würfel unter dem Feld ohne Augen; gehaltene behalten ihre Augenzahl.

## 7. Spielregeln Dice Lounge
- Fünf Würfel, maximal drei Würfe pro Zug, 13 Züge pro Spieler, jede Kategorie einmal.
- Fünf Gleiche 50 Punkte, Bonus 35 ab 63 im oberen Block.
- Geplant (siehe TODO): einstellbare Gesamtspieldauer → Zugzeit = Dauer / (Spieler × Züge), Mindestzugzeit 10 s, unbegrenzt bleibt möglich; Würfelanimation partieweit abschaltbar; partieweite Einstellungen gelten für alle Spieler.

## 8. Namen (Markenrecht)
Keine geschützten Namen oder Logos: nicht Kniffel, UNO, Monopoly, Mensch ärgere dich nicht, Scrabble, Memory, Vier gewinnt, Connect 4, Schiffe versenken als Produktname. Gültige Namen stehen in PLAN.md.

## 9. Bots
- Jedes Spiel hat leicht / mittel / schwer. Schwer darf die Seite nicht einfrieren (≤ ca. 1 s pro Zug).

## 10. Qualitätssicherung
Vor Abschluss prüfen: JavaScript-Syntax (`node --check`), geänderte Komponente, bestehende Spielfunktionen, Browser-Konsole, Punkteberechnung, Würfelzustände, Rundenwechsel, Spielabschluss, Desktop und Smartphone.
Nur tatsächlich durchgeführte Tests als erfolgreich bezeichnen. Nicht durchgeführte oder fehlgeschlagene Tests ausdrücklich nennen.

## 11. Git
- Pro Aufgabe ein eigener Branch (`feat/…`, `fix/…`), kleine Commits, Nachricht nach dem Muster `feat: …`, `fix: …`, `style: …`, `docs: …`.
- Keine Force-Pushes, keine Löschungen wichtiger Dateien ohne Zustimmung.
- Zusammenführen in `main` erst nach erfolgreicher Prüfung (Pull Request, der andere schaut drüber).

## 12. Dokumentation nach jeder Aufgabe
1. CHANGELOG.md ergänzen (Datum, Wer, Was).
2. PROJECT_STATE.md aktualisieren.
3. TODO.md aktualisieren.
4. Geänderte Dateien, durchgeführte Tests, bekannte Fehler und nächste Schritte nennen.
5. Branch und Commit angeben.
Die jeweils andere KI muss anhand dieser Dokumentation ohne erneute Erklärung durch Sebi weiterarbeiten können.

## 13. Kommunikation
- Deutsch, technisch präzise, verständlich. Keine erfundenen Testergebnisse. Nichts als fertig bezeichnen, was nicht implementiert ist.
- Bei größeren Architekturänderungen vorher Rücksprache mit Sebi.

## 14. Aufgabenverteilung (Vorschlag, beide können alles)
- ChatGPT: UI/UX, Grafik, Würfelanimation, neue Spielfunktionen, Prototypen, Fehlerbehebung, Reviews.
- Claude: Architektur, Backend, Multiplayer, Optimierung, automatisierte Tests, Sicherheit, Reviews.

## 15. Oberste Priorität
Stabilität und Qualität des bestehenden Spiels. Neue Funktionen dürfen Bestehendes nicht beschädigen. Beide KIs arbeiten wie Mitglieder desselben Teams.

## Standard-Prompt für jede Aufgabe
```
Arbeite am bestehenden Spieltisch-Projekt (Repo sbehrens100-cloud/spieltisch).
Lies vor Beginn AGENTS.md, PROJECT_STATE.md, CHANGELOG.md und TODO.md.
Prüfe den aktuellen Quellcode und berücksichtige alle bisherigen Änderungen von ChatGPT und Claude.
Implementiere ausschließlich die nachfolgend angeforderte Änderung. Erhalte alle bestehenden Funktionen und das Design.
Teste die Änderung und prüfe auf Regressionen.
Aktualisiere danach die Projektdokumentation, damit die andere KI nahtlos weiterarbeiten kann.

Meine aktuelle Aufgabe:
```

## Blender-Pipeline (ab 17.12.2026)
- Blender ist Entwicklungswerkzeug, nie Laufzeit-Abhängigkeit. Quellen in `blender/src/*.blend`, Skripte in `blender/scripts/`, Ergebnis-GLBs in `assets/`. Vorhandene Modelle importieren und verbessern; Originale als Rückfall behalten. Nie behaupten, Blender genutzt zu haben, wenn es nicht lief (Logs/Render beilegen).
