#!/usr/bin/env bash
set -euo pipefail

DESTINO="$(cd "$(dirname "$0")/.." && pwd)/modelo"
REPO="AIPorDefinir/ai-model-tutsipink"
ARCHIVO="models/modelo5_bcs.keras"
SEGMENTADOR="mask_rcnn_inception_resnet_v2_1024x1024_coco17_gpu-8"
URL_SEGMENTADOR="https://storage.googleapis.com/download.tensorflow.org/models/object_detection/tf2/20200711/${SEGMENTADOR}.tar.gz"

mkdir -p "$DESTINO"

if [ ! -f "$DESTINO/modelo5_bcs.keras" ]; then
  puntero="$(gh api "repos/$REPO/contents/$ARCHIVO" --jq .content | base64 -d)"
  oid="$(printf '%s\n' "$puntero" | awk '/^oid/ {sub("sha256:", "", $2); print $2}')"
  tamano="$(printf '%s\n' "$puntero" | awk '/^size/ {print $2}')"
  enlace="$(curl -fsS -X POST -u "x:$(gh auth token)" \
    -H 'Accept: application/vnd.git-lfs+json' -H 'Content-Type: application/vnd.git-lfs+json' \
    "https://github.com/$REPO.git/info/lfs/objects/batch" \
    -d "{\"operation\":\"download\",\"transfers\":[\"basic\"],\"objects\":[{\"oid\":\"$oid\",\"size\":$tamano}]}" \
    | python3 -c 'import json,sys; print(json.load(sys.stdin)["objects"][0]["actions"]["download"]["href"])')"
  curl -fsSL -o "$DESTINO/modelo5_bcs.keras" "$enlace"
  echo "$oid  $DESTINO/modelo5_bcs.keras" | shasum -a 256 -c -
fi

if [ ! -f "$DESTINO/$SEGMENTADOR/saved_model/saved_model.pb" ]; then
  curl -fsSL "$URL_SEGMENTADOR" | tar -xz -C "$DESTINO"
fi

ls "$DESTINO"
