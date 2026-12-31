#!/bin/sh
# Baut index.html aus den Teilen in src/ (Reihenfolge ist wichtig).
cd "$(dirname "$0")"
{ cat src/01-kopf-und-chat.html src/02-styles.html src/03-animationen.html src/04-dice-lounge-3d.html src/05-3d-szene.html src/07-rennen.html src/08-flotte.html
  echo '<script src="vendor/three.min.js"></script>'
  echo '<script src="vendor/GLTFLoader.js"></script>'
  echo '<script src="vendor/RGBELoader.js"></script>'
  echo '<script src="vendor/SkeletonUtils.js"></script>'
  echo '<script>'
  cat src/10-basis-lobby-raeume.js src/11-online.js src/06-figuren.js src/31-3d-basis.js src/30-3d-schach.js src/32-3d-ludo.js src/34-3d-muehle.js src/35-3d-vier-memory.js src/36-3d-color-clash.js src/39-assets.js src/40-rennen.js src/41-flotte.js src/20-dice-lounge.js src/21-race-and-roll.js src/22-color-clash.js src/23-schach.js src/24-connect-four-und-match-pairs.js src/26-tic-tac-toe.js src/25-muehle-fleet-battle-rallye-router.js
  echo '</script>'
  echo '</body></html>'
} > index.html
echo "index.html gebaut ($(wc -c < index.html) Bytes)"
