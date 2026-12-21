#!/bin/bash
# Arma la app web instalable en dist/ (la ruta sale de experiments.baseUrl en app.json).
set -e
cd "$(dirname "$0")/.."
rm -rf dist
EXPO_OFFLINE=1 CI=1 npx expo export --platform web --output-dir dist >/dev/null
cp src/data/rutina.json dist/rutina.json
python3 scripts/pwa.py
echo "listo: dist/"
