#!/usr/bin/env bash
# One-time setup: Python deps + the Kokoro voice model (from GitHub releases).
set -e
cd "$(dirname "$0")"
pip install -q --break-system-packages kokoro-onnx soundfile numpy pillow
mkdir -p .tts
for f in kokoro-v1.0.int8.onnx voices-v1.0.bin; do
  [ -f ".tts/$f" ] || curl -sL -o ".tts/$f" "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/$f"
done
echo "ready"
