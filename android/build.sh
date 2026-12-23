#!/usr/bin/env bash
# Собирает неподписанный APK: android/build.sh [папка]. Нужны JDK 17+ и Android SDK (ANDROID_HOME).
set -euo pipefail
cd "$(dirname "$0")/.."
OUT=${1:-build}
BT=$(ls -d "$ANDROID_HOME"/build-tools/* | grep -E '/[0-9.]+$' | sort -V | tail -1)
JAR=$(ls "$ANDROID_HOME"/platforms/android-*/android.jar | grep -E 'android-[0-9]+/' | sort -V | tail -1)
read -r CODE NAME < android/version.txt
mkdir -p "$OUT/gen" "$OUT/classes" "$OUT/dex" "$OUT/assets/www"
cp -r index.html css js content fonts vendor "$OUT/assets/www/"
"$BT/aapt2" compile --dir android/res -o "$OUT/res.zip"
"$BT/aapt2" link -o "$OUT/app.apk" -I "$JAR" --manifest android/AndroidManifest.xml --java "$OUT/gen" -A "$OUT/assets" \
  --min-sdk-version 26 --target-sdk-version 34 --version-code "$CODE" --version-name "$NAME" "$OUT/res.zip"
javac -encoding UTF-8 --release 11 -cp "$JAR" -d "$OUT/classes" $(find android/java "$OUT/gen" -name '*.java')
"$BT/d8" --release --min-api 26 --lib "$JAR" --output "$OUT/dex" $(find "$OUT/classes" -name '*.class')
(cd "$OUT/dex" && zip -q ../app.apk classes.dex)
"$BT/zipalign" -f -p 4 "$OUT/app.apk" "$OUT/matematika-unsigned.apk"
"$BT/aapt2" dump badging "$OUT/matematika-unsigned.apk" | head -8
