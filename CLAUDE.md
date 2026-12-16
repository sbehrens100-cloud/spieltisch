# Regeln für KI-Assistenten (Claude, ChatGPT, …)

Zwei Leute arbeiten an diesem Repo, jeder mit seiner eigenen KI. Lies diese Datei und `PLAN.md`, bevor du etwas änderst.

## Arbeitsweise
- Code nur in `src/` ändern, danach `./build.sh` ausführen und die neue `index.html` mit committen.
- Kleine, klare Commits mit deutscher Nachricht, z. B. „Color Clash: Ass = nochmal legen“.
- Vor dem Arbeiten `git pull`, danach direkt pushen. So gibt es kaum Konflikte.
- Größere Änderungen auf einem eigenen Branch und als Pull Request, damit der andere drüberschauen kann.
- Erledigtes und neue Ideen in `PLAN.md` eintragen.

## Design
- Look: warmer Holztisch, Filz, cremefarbenes Papier, grüne Buttons. Classic, aber modern, nicht überladen.
- Schriften: Great Vibes (Logo), Playfair Display (Titel), Nunito Sans (Text).
- Animationen kurz halten (ca. 1–2 Sekunden), keine langen Videos.
- Muss auch auf dem Handy gut aussehen.

## Namen (Markenrecht)
Keine geschützten Namen oder Logos verwenden: nicht Kniffel, UNO, Monopoly, Mensch ärgere dich nicht, Scrabble, Memory, Vier gewinnt, Connect 4, Schiffe versenken als Produktname. Es gelten die eigenen Namen aus `PLAN.md`.

## Würfel (Fehler, die schon mal passiert sind)
- Würfel rollen flüssig aus und werden am Ende **nicht** mehr gedreht oder verschoben.
- Die Augenzahl steht ab dem Wurf fest: Was man sieht, wird gezählt.
- Die Ablage unter dem Würfelfeld ist am Zugbeginn leer, gehaltene Würfel behalten ihre Augen.

## 3D
- Schach, Race & Roll, Fleet Battle, Mühle, Connect Four Lines und Match Pairs laufen in echtem 3D (three.js, `src/3x-3d-*.js`). Das DOM-Brett bleibt jeweils als Fallback ohne WebGL und trägt weiter die Spiellogik.
- Muster: Spiel ruft nach jedem `render()` `xxx3d.update(...)` auf; Klicks kommen per Raycast zurück in die bestehende Klick-Funktion.
- Dice Lounge (CSS-3D-Würfel) und Color Clash (Karten) sind noch nicht in WebGL.

## Bots
- Jedes Spiel hat drei Stufen: leicht, mittel, schwer.
- Bots dürfen die Seite nicht einfrieren (schwer ≤ ca. 1 s pro Zug).

## Grenzen der aktuellen Version
- Kein Server: Räume und Mitspieler sind eine Vorschau, Bots füllen die Plätze.
- Sprachchat und Webcam sind nur Oberfläche. Echt geht das erst mit Server (WebRTC).
