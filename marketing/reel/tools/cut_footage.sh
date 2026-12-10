#!/usr/bin/env bash
# Usage: tools/cut_footage.sh <pexels_id> <start_s> <dur_s> <slot>   → public/doc/<slot>.mp4
# Downloads the free Pexels clip, cuts it, crops to 1080×1920 30fps, warm "documentary" grade.
set -euo pipefail
id=$1; ss=$2; d=$3; slot=$4; mkdir -p .footage public/doc
[ -f .footage/$id.mp4 ] || curl -sL -o .footage/$id.mp4 "https://www.pexels.com/download/video/$id/"
ffmpeg -v error -y -ss "$ss" -i .footage/$id.mp4 -t "$d" -an \
  -vf "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30,eq=contrast=1.06:saturation=1.08:gamma=0.97,colorbalance=rs=0.04:bs=-0.04" \
  -c:v libx264 -crf 18 -preset veryfast -pix_fmt yuv420p public/doc/$slot.mp4
echo "public/doc/$slot.mp4"
