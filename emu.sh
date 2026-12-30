#!/bin/bash
# Проверка на виртуальном телефоне: 1080×2400, Android 14
set -o pipefail
echo 'KERNEL=="kvm", GROUP="kvm", MODE="0666", OPTIONS+="static_node=kvm"' | sudo tee /etc/udev/rules.d/99-kvm.rules > /dev/null; sudo udevadm control --reload-rules; sudo udevadm trigger --name-match=kvm
S=$ANDROID_HOME/cmdline-tools/latest/bin; IMG="system-images;android-${API:-34};default;x86_64"; (yes || true) | $S/sdkmanager --install emulator platform-tools "$IMG" > /tmp/sdk.log 2>&1; tail -3 /tmp/sdk.log
export ANDROID_AVD_HOME=$HOME/.android/avd; mkdir -p $ANDROID_AVD_HOME shots; echo no | $S/avdmanager create avd -n t -k "$IMG" -d pixel_5 > /dev/null
printf 'hw.lcd.width=1080\nhw.lcd.height=2400\nhw.lcd.density=440\ndisk.dataPartition.size=9G\nhw.audioInput=yes\nhw.audioOutput=yes\n' >> $ANDROID_AVD_HOME/t.avd/config.ini
export PATH=$ANDROID_HOME/platform-tools:$PATH
sudo apt-get update -q > /dev/null; sudo apt-get install -y -q pulseaudio pulseaudio-utils > /dev/null; pulseaudio --start --exit-idle-time=-1; for n in mic out; do pactl load-module module-null-sink sink_name=$n; done; pactl set-default-sink out; pactl set-default-source mic.monitor
pactl load-module module-native-protocol-tcp auth-ip-acl=127.0.0.1 auth-anonymous=1; ldconfig -p | grep libpulse; export PULSE_SERVER=tcp:127.0.0.1 QEMU_AUDIO_DRV=pa QEMU_PA_SOURCE=mic.monitor; $ANDROID_HOME/emulator/emulator -avd t -no-window -audio pa -allow-host-audio -no-boot-anim -no-snapshot -gpu swiftshader_indirect -memory 4096 -cores 4 > /tmp/emu.log 2>&1 &
timeout 300 adb wait-for-device shell 'while [ "$(getprop sys.boot_completed)" != 1 ]; do sleep 2; done' || { cat /tmp/emu.log; exit 1; }
adb shell settings put secure immersive_mode_confirmations confirmed; adb shell locale 2>/dev/null; adb logcat -G 16M; sleep 15; adb emu avd hostmicon; grep -iE "audio|pulse|mic" /tmp/emu.log | head -20; $ANDROID_HOME/emulator/emulator -help-audio 2>&1 | tail -12; pactl list short clients
O=app/build/outputs/apk
adb install -g -t $O/check/app-check.apk && adb install -g -t $(find $O/androidTest -name '*.apk') && adb install probe/build/outputs/apk/debug/probe-debug.apk || exit 1
P=$(curl -sSfL https://huggingface.co/ggerganov/whisper.cpp/raw/main/ggml-base-q8_0.bin); SHA=$(echo "$P" | grep -oP 'sha256:\K\w+'); SZ=$(echo "$P" | grep -oP '^size \K\d+')
[ "${API:-34}" = 34 ] || echo a_first > only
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
# Обновление 1.2 → новая и голос для чужой клавиатуры (probe) на сжатой сборке. Микрофон виртуального телефона слышит то, что играет paplay
{
A() { adb shell "$@"; }; cnt() { adb logcat -d -v raw -s PROBE | wc -l; }; tell() { echo "== $*"; A am broadcast -a probe -p app.probe "$@" > /dev/null; }
# Печатает новое в журнале; ждёт строку с $1 не дольше $2 секунд
till() { for i in $(seq $(($2 * 4))); do adb logcat -d -v raw -s PROBE | tail -n +$((L + 1)) | grep -qE "$1" && break; sleep .25; done; adb logcat -d -v raw -s PROBE | tail -n +$((L + 1)) | cut -c1-420; L=$(cnt); }
adb uninstall app.soz; $BT/apksigner sign --ks $K --ks-pass pass:android --out /tmp/old-s.apk /tmp/old.apk && adb install --no-incremental -g /tmp/old-s.apk
A am start -W -f 0x10008000 -n app.soz.test/app.soz.FieldActivity --es share 0/PTT-mix.ogg > /dev/null; sleep 25
adb root; sleep 4; adb wait-for-device; D=/data/data/app.soz; md() { A "cd $D; find files shared_prefs -type f | sort | xargs md5sum"; }
A am force-stop app.soz; md > /tmp/before; echo "до: $(A dumpsys package app.soz | grep -m1 versionName), файлов $(wc -l < /tmp/before)"
adb install --no-incremental -r -g /tmp/rel.apk; md > /tmp/after; echo "после: $(A dumpsys package app.soz | grep -m1 versionName)"; diff /tmp/before /tmp/after > /dev/null && echo "записи и файлы после обновления те же" || { echo "ФАЙЛЫ ИЗМЕНИЛИСЬ"; diff /tmp/before /tmp/after; }
A pm grant app.probe android.permission.RECORD_AUDIO; A ime enable app.probe/.Keys; A ime set app.probe/.Keys; sleep 2; A settings get secure voice_recognition_service
A am start -W -f 0x10008000 -n app.soz.test/app.soz.FieldActivity > /dev/null; sleep 4; L=$(cnt)
echo "«Сөз» запущена: $(A pidof app.soz || echo нет)"
W=app/src/androidTest/assets/mix.wav; play() { paplay -d mic $W & }
cold() { tell --es do bye; tell --es do untie; sleep 1; A am force-stop app.soz; sleep 2; L=$(cnt); }
for def in app.soz/.VoiceService com.example.other/.X; do A settings put secure voice_recognition_service $def; for tied in нет да; do cold; echo "=== 0. основная служба телефона: $def, связь: $tied"; [ $tied = да ] && tell --es do tie && sleep 1; tell --es do start; sleep 1; play; sleep 5; tell --es do stop; till "onResults|onError" 15; kill %% 2>/dev/null; A dumpsys audio | grep "pack:app.soz" | tail -2; done; done
cold; tell --es do tie; sleep 1
echo "=== 1. «Сөз» закрыта, свой микрофон, язык сам"; A "sync; echo 3 > /proc/sys/vm/drop_caches"; tell --es do start; sleep 1; play; sleep 20; adb exec-out screencap -p > /tmp/v1.png; pactl list short source-outputs; pactl list short sink-inputs; wait $!; sleep 2; tell --es do stop; till "onResults|onError" 20
echo "=== 2. второй подряд, русский"; tell --es do start --es lang ru-RU; sleep .5; play; sleep 9; tell --es do stop; till "onResults|onError" 20; kill %% 2>/dev/null
echo "=== 3. отмена и сразу снова"; tell --es do start; play; sleep 5; tell --es do again; sleep 6; tell --es do stop; till "onResults|onError" 20; kill %% 2>/dev/null
echo "=== 4. отмена: после неё тихо"; tell --es do start; play; sleep 4; tell --es do cancel; sleep 4; till "onResults|onError" 1; kill %% 2>/dev/null
echo "=== 5. занято: два сразу"; tell --es do start; sleep 2; tell --es do two; till "Б.*onError" 5; tell --es do bye; sleep 1
echo "=== 6. тишина обрывает, если задана"; tell --es do start --ei hush 1500; sleep .5; timeout 8 paplay -d mic $W; till "onResults|onError" 15
echo "=== 6б. восемь секунд речи, шесть тишины, снова речь: остановка по тишине 1,5 с"; tell --es do cancel; sleep 1; tell --es do start --es file mix.wav --ei gap 8 --ei hush 1500; till "onResults|onError" 30; echo "=== 6в. то же без заданной тишины: слушает дальше"; sleep 1; tell --es do start --es file mix.wav --ei gap 8; sleep 18; tell --es do stop; till "onResults|onError" 15
echo "=== 7. молчали"; tell --es do cancel; sleep 1; tell --es do start; sleep 3; tell --es do stop; till "onResults|onError" 15
echo "=== 8. чужой язык"; tell --es do cancel; sleep 1; tell --es do start --es lang de-DE; till "onError" 5
echo "=== 9. звук от клавиатуры"; tell --es do cancel; sleep 1; tell --es do start --es file mix.wav; till "onResults|onError" 60
echo "=== 9б. то же без связи с клавиатурой"; cold; tell --es do start --es file mix.wav --ez fast true; till "onResults|onError" 60; cold; tell --es do tie; sleep 1
echo "=== 10. звук от клавиатуры быстрее речи, без черновиков"; tell --es do start --es file mix.wav --ez fast true --ez quiet true; till "onResults|onError" 60
echo "=== 11. звук от клавиатуры, остановка посреди"; tell --es do start --es file mix.wav; sleep 9; tell --es do stop; till "onResults|onError" 15
echo "=== 12. «Сөз» закрыли посреди речи"; tell --es do start; sleep 3; A kill -9 $(A pidof app.soz); till "onError" 8; tell --es do bye; sleep 1; tell --es do start; till "onReady|onError" 20; sleep 2; tell --es do cancel; sleep 1
echo "=== 13. у «Сөз» нет микрофона"; tell --es do bye; A pm revoke app.soz android.permission.RECORD_AUDIO; sleep 2; tell --es do start; till "onError|onReady" 20; tell --es do start --es file mix.wav; sleep 8; tell --es do stop; till "onResults|onError" 20; A pm grant app.soz android.permission.RECORD_AUDIO
echo "=== 14. самый первый запуск: «Сөз» только что поставлена и ни разу не открыта"; cold; md | grep -v shared > /tmp/n1; A pm clear app.soz; A pm grant app.soz android.permission.RECORD_AUDIO; A "sync; echo 3 > /proc/sys/vm/drop_caches"; tell --es do tie; tell --es do start; sleep .3; play; sleep 14; tell --es do stop; till "onResults|onError" 30; kill %% 2>/dev/null
echo "=== 15. пять холодных запусков"; for k in 1 2 3 4 5; do cold; tell --es do tie; tell --es do start; till "onReady|onError" 20; tell --es do cancel; sleep .5; done
echo "=== 16. пять тёплых"; for k in 1 2 3 4 5; do tell --es do start; till "onReady|onError" 20; tell --es do cancel; sleep .5; done
echo "=== 17. у клавиатуры нет микрофона"; A pm revoke app.probe android.permission.RECORD_AUDIO; sleep 3; A am start -W -f 0x10008000 -n app.soz.test/app.soz.FieldActivity > /dev/null; sleep 4; L=$(cnt); tell --es do start; till "onReady|onError" 10
echo "записей и звука от сеансов (должно быть пусто):"; diff <(grep -v shared /tmp/after | cut -c35-) <(cut -c35- /tmp/n1)
} 2>&1 | tee shots/voice.txt
ffmpeg -v error -y -i /tmp/v1.png -vf scale=540:-1 shots/v1.png || cp /tmp/v1.png shots/; adb logcat -d | grep -aE "FATAL|AndroidRuntime|MicrophonePermission|App op.*app.soz|not allowed.*app.soz" | tail -15 | tee -a shots/voice.txt
grep -q "^OK" /tmp/ins.txt
