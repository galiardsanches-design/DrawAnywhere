#!/bin/bash
# Исходники движков и модели для APK. fetch.sh <цель rust…>
set -eo pipefail
cd "$(dirname "$0")"; mkdir -p third_party app/src/main/assets/m; cd third_party
[ -d whisper ] || git clone -q --depth 1 -b v1.9.6 https://github.com/ggml-org/whisper.cpp whisper
python3 ../app/src/main/cpp/patch_whisper.py whisper
[ -d tinyasr ] || { git clone -q https://github.com/dkaraush/tinyasr tinyasr; git -C tinyasr checkout -q 39021c5372df3d311c9968583c60331e03ab097b; }
python3 ../app/src/main/cpp/patch_tiny.py tinyasr
[ -d transcribe ] || { git clone -q https://github.com/handy-computer/transcribe.cpp transcribe; git -C transcribe checkout -q fcdf11ce393741db1bf7a84c9d3b6d74c6684866; }
python3 ../app/src/main/cpp/patch_giga.py transcribe
[ -d llama ] || { git clone -q --filter=blob:none https://github.com/ggml-org/llama.cpp llama; git -C llama checkout -q 4ce0974e706b419540b3b3e94d08210963761654; }
A=../app/src/main/assets/m
for f in en-ru-uk.tzf kk-ky.tzf silero_vad.onnx tinylid.bin; do cp tinyasr/models/$f.gz $A/$f.z; done
curl -sSfL https://huggingface.co/ggml-org/whisper-vad/resolve/main/ggml-silero-v6.2.0.bin | gzip -9n > $A/vad.bin.z
for t in "$@"; do rustup target add $t > /dev/null 2>&1; (cd tinyasr && cargo build --release --features c-api --target $t 2>&1 | tail -1); done
ls -l $A
