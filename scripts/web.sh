#!/bin/bash
# Arma la app web instalable en dist/ (la ruta sale de experiments.baseUrl en app.json).
set -e
cd "$(dirname "$0")/.."
rm -rf dist
EXPO_OFFLINE=1 CI=1 npx expo export --platform web --output-dir dist >/dev/null
cp src/data/rutina.json dist/rutina.json
# Detector de postura (MediaPipe) para "Revisá tu técnica": se sirve desde la misma web, el video nunca sale del celu.
mkdir -p dist/mediapipe
cp node_modules/@mediapipe/tasks-vision/vision_bundle.mjs dist/mediapipe/
cp node_modules/@mediapipe/tasks-vision/wasm/vision_wasm_internal.js node_modules/@mediapipe/tasks-vision/wasm/vision_wasm_internal.wasm dist/mediapipe/
[ -s .cache/pose.task ] || { mkdir -p .cache && curl -sfL -o .cache/pose.task https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/latest/pose_landmarker_lite.task; }
cp .cache/pose.task dist/mediapipe/pose.task
python3 scripts/pwa.py
echo "listo: dist/"
