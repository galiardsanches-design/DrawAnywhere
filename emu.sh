#!/bin/bash
# Проверка на виртуальном телефоне: 1080×2400, Android 14
set -o pipefail
echo 'KERNEL=="kvm", GROUP="kvm", MODE="0666", OPTIONS+="static_node=kvm"' | sudo tee /etc/udev/rules.d/99-kvm.rules > /dev/null; sudo udevadm control --reload-rules; sudo udevadm trigger --name-match=kvm
S=$ANDROID_HOME/cmdline-tools/latest/bin; IMG='system-images;android-34;default;x86_64'; (yes || true) | $S/sdkmanager --install emulator platform-tools "$IMG" > /dev/null
export ANDROID_AVD_HOME=$HOME/.android/avd; mkdir -p $ANDROID_AVD_HOME shots; echo no | $S/avdmanager create avd -n t -k "$IMG" -d pixel_5 > /dev/null
printf 'hw.lcd.width=1080\nhw.lcd.height=2400\nhw.lcd.density=440\ndisk.dataPartition.size=9G\n' >> $ANDROID_AVD_HOME/t.avd/config.ini
export PATH=$ANDROID_HOME/platform-tools:$PATH
$ANDROID_HOME/emulator/emulator -avd t -no-window -no-audio -no-boot-anim -no-snapshot -gpu swiftshader_indirect -memory 4096 -cores 4 > /tmp/emu.log 2>&1 &
timeout 300 adb wait-for-device shell 'while [ "$(getprop sys.boot_completed)" != 1 ]; do sleep 2; done' || { cat /tmp/emu.log; exit 1; }
adb shell settings put secure immersive_mode_confirmations confirmed; adb shell locale 2>/dev/null; adb logcat -G 16M; sleep 15
O=app/build/outputs/apk
adb install -g -t $O/check/app-check.apk && adb install -g -t $(find $O/androidTest -name '*.apk') || exit 1
P=$(curl -sSfL https://huggingface.co/ggerganov/whisper.cpp/raw/main/ggml-base-q8_0.bin); SHA=$(echo "$P" | grep -oP 'sha256:\K\w+'); SZ=$(echo "$P" | grep -oP '^size \K\d+')
T=app.soz.FlowTest; [ -s only ] && T=$(tr " " "\n" < only | sed "s/^/app.soz.FlowTest#/" | paste -sd,); timeout 2700 adb shell am instrument -w -r -e class $T -e url https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-base-q8_0.bin -e size $SZ -e sha $SHA app.soz.test/androidx.test.runner.AndroidJUnitRunner > /tmp/ins.txt 2>&1
adb logcat -d -v raw -s SOZTEST | tee shots/log.txt
grep -aE "INSTRUMENTATION_STATUS: (test|stack)=|STATUS_CODE: (0|-)|^OK|FAILURES|FlowTest.kt" /tmp/ins.txt | sed 's/INSTRUMENTATION_STATUS//' | uniq | head -80 | tee shots/result.txt
adb logcat -d | grep -aE "AndroidRuntime|FATAL|DEBUG  |libsoz|SIG" | tail -60 > shots/crash.txt
adb pull /sdcard/Android/data/app.soz/files /tmp/s > /dev/null 2>&1; for f in /tmp/s/*.png; do ffmpeg -v error -y -i $f -vf scale=540:-1 shots/$(basename $f) 2>/dev/null || cp $f shots/; done
# Та же программа, но сжатая сборка, как в готовом файле
adb uninstall app.soz > /dev/null; K=/tmp/t.jks; keytool -genkeypair -keystore $K -storepass android -keypass android -alias t -keyalg RSA -dname CN=test -validity 30 2>/dev/null; BT=$(ls -d $ANDROID_HOME/build-tools/* | grep -E '/[0-9.]+$' | sort -V | tail -1)
$BT/apksigner sign --ks $K --ks-pass pass:android --out /tmp/rel.apk $O/release/app-release-unsigned.apk && adb install -g /tmp/rel.apk; adb logcat -c
adb shell am force-stop app.soz.test; adb shell am start -W -f 0x10008000 -n app.soz.test/app.soz.FieldActivity --es share 0/PTT-mix.ogg; sleep 25; adb exec-out screencap -p > /tmp/r1.png
adb shell input keyevent 4; sleep 2; adb exec-out screencap -p > /tmp/r2.png; adb shell input tap 540 2160; sleep 6; adb exec-out screencap -p > /tmp/r3.png; adb shell input tap 540 2090; sleep 5; adb exec-out screencap -p > /tmp/r4.png
for i in 1 2 3 4; do ffmpeg -v error -y -i /tmp/r$i.png -vf scale=540:-1 shots/r$i.png 2>/dev/null || cp /tmp/r$i.png shots/; done
adb logcat -d | grep -aE "AndroidRuntime|FATAL|SIGSEGV|SIGABRT" | tail -40 | tee shots/crash-release.txt; adb shell pidof app.soz && echo "сжатая сборка жива" | tee -a shots/result.txt
grep -q "^OK" /tmp/ins.txt
