# Голос «Сөз» для «Клавиатуры»
Черновик, проверка на виртуальном телефоне ещё идёт.

Служба `app.soz/.VoiceService` («Сөз» 1.3, versionCode 4), вызывается обычным SpeechRecognizer.

## Манифест клавиатуры
```xml
<uses-permission android:name="android.permission.RECORD_AUDIO"/>
<queries><intent><action android:name="android.speech.RecognitionService"/></intent></queries>
```

## Микрофон, когда «Сөз» не на экране
Начиная с Android 14 система делится правом на микрофон только с основной или предустановленной службой распознавания, а «Сөз» ни та, ни другая. Поэтому обычный вызов, скорее всего, вернёт ERROR_AUDIO (3). Есть два пути:

1. Пока клавиатура на экране, держать прямую связь: в onStartInputView
```java
bindService(new Intent("android.speech.RecognitionService").setComponent(SOZ), conn, BIND_AUTO_CREATE | BIND_INCLUDE_CAPABILITIES);
```
и unbindService в onFinishInputView. Заодно движок прогревается до первого нажатия.
2. Записывать звук в самой клавиатуре и передавать трубой: EXTRA_AUDIO_SOURCE (читающий конец ParcelFileDescriptor.createPipe), 16000 Гц, 1 канал, PCM16. Конец звука: закрыть пишущий конец или stopListening. Только Android 13+.
