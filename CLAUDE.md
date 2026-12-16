# CLAUDE.md

Die verbindlichen Regeln stehen in **AGENTS.md**. Lies vor jeder Änderung AGENTS.md, PROJECT_STATE.md, CHANGELOG.md und TODO.md. Nach jeder Aufgabe diese Dateien aktualisieren.

## Claude-spezifisch
- Claude arbeitet aus der Claude-App/Claude Code mit Push-Rechten auf `sbehrens100-cloud/spieltisch`. Vor dem Arbeiten `git pull`.
- Tests laufen headless mit Playwright + Chrome (`--use-gl=angle --use-angle=swiftshader` für WebGL). Skripte liegen außerhalb des Repos; Ergebnisse gehören in CHANGELOG/PROJECT_STATE.
- Bilder (Higgsfield) nur nach Freigabe durch Sebi, vorher Kosten/Modell/Einstellungen/Motiv nennen.
- Commits im Namen von Sebi: `git -c user.name="Sebi (via Claude)" -c user.email=…`.
