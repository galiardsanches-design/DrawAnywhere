#!/bin/bash
# build.sh TINY|GIGA|WHISPER — собирает ./eng теми же ключами, что и для телефона
set -eo pipefail
F="-DCMAKE_BUILD_TYPE=Release -DBUILD_SHARED_LIBS=OFF -DGGML_NATIVE=OFF -DGGML_OPENMP=OFF -DGGML_CPU_KLEIDIAI=${KLEIDI:-ON} -DGGML_CPU_ARM_ARCH=armv8.2-a+dotprod+fp16"
[ "$(uname -m)" = aarch64 ] || F="-DCMAKE_BUILD_TYPE=Release -DBUILD_SHARED_LIBS=OFF -DGGML_OPENMP=OFF"
case $1 in
TINY) git clone -q https://github.com/dkaraush/tinyasr t && git -C t checkout -q 39021c5372df3d311c9968583c60331e03ab097b && python3 cpp/patch_tiny.py t && (cd t && cargo build --release --features c-api 2>&1 | tail -1); mkdir -p m; for f in t/models/{en-ru-uk.tzf,kk-ky.tzf,silero_vad.onnx,tinylid.bin}.gz; do gzip -dc $f > m/$(basename $f .gz); done; g++ -O2 -std=c++17 -DTINY -It/include bench/eng.cpp t/target/release/libtinyasr.a -lpthread -ldl -lm -o eng;;
GIGA) git clone -q https://github.com/handy-computer/transcribe.cpp t && git -C t checkout -q fcdf11ce && python3 cpp/patch_giga.py t && cmake -S t -B b $F -DTRANSCRIBE_BUILD_TESTS=OFF -DTRANSCRIBE_BUILD_EXAMPLES=OFF > /dev/null && cmake --build b -j4 2>&1 | grep -E "error|Built target transcribe"; g++ -O2 -std=c++17 -DGIGA -It/include bench/eng.cpp -Wl,--start-group $(find b -name 'lib*.a') -Wl,--end-group -lpthread -ldl -lm -o eng;;
WHISPER) git clone -q --depth 1 -b v1.9.6 https://github.com/ggml-org/whisper.cpp t && python3 cpp/patch_whisper.py t && cmake -S t -B b $F -DWHISPER_BUILD_TESTS=OFF -DWHISPER_BUILD_EXAMPLES=OFF > /dev/null && cmake --build b -j4 --target whisper 2>&1 | grep -E "error|Built target whisper"; g++ -O2 -std=c++17 -DWHISPER -It/include -It/ggml/include -Icpp bench/eng.cpp cpp/engine.cpp -Wl,--start-group $(find b -name 'lib*.a') -Wl,--end-group -lpthread -ldl -lm -o eng;;
esac; ls -l eng
