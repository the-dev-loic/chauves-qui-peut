#!/bin/sh
# Build + test fumée + zip du jeu seul + commit et push de la branche courante.
# Usage : sh tools/deploy.sh "message de commit"   (ZIP=chemin pour changer la destination du zip)
set -e
MSG="$1"; [ -n "$MSG" ] || { echo 'usage : sh tools/deploy.sh "message"'; exit 1; }
cd "$(dirname "$0")/.."
python3 tools/build.py
node tools/smoke.js
python3 tools/zip.py ${ZIP:+"$ZIP"}
git add -A
git commit -qm "$MSG"
git push -u origin "$(git rev-parse --abbrev-ref HEAD)"
echo deployed
