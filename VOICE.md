# Голос «Сөз» для «Клавиатуры»

Служба `app.soz/.VoiceService` есть в «Сөз» 1.3 (versionCode 4) и новее. Это обычный RecognitionService, вызывается через SpeechRecognizer. Рабочий пример клавиатуры, на котором всё проверено: `probe/src/main/java/app/probe/Keys.java`.

## 1. Манифест клавиатуры
```xml
<uses-permission android:name="android.permission.RECORD_AUDIO"/>
<queries><intent><action android:name="android.speech.RecognitionService"/></intent></queries>
```
Разрешение на микрофон нужно обеим: и «Клавиатуре», и «Сөз». Проверка, что «Сөз» стоит и умеет: `getPackageManager().getServiceInfo(SOZ, 0)`, не нашлась или нет разрешения у «Сөз» → предложить открыть «Сөз».

## 2. Прямая связь обязательна
Для «Сөз», которой нет на экране, система закрывает микрофон: без связи Android 15 всегда отвечает ошибкой 9, Android 14 то пускает, то нет. Так же и со своим звуком (EXTRA_AUDIO_SOURCE). Поэтому, пока клавиатура на экране, она держит связь:
```java
static final ComponentName SOZ = new ComponentName("app.soz", "app.soz.VoiceService");
// onStartInputView (не для паролей) или перед первым нажатием на микрофон
tied = bindService(new Intent("android.speech.RecognitionService").setComponent(SOZ), tie, BIND_AUTO_CREATE | BIND_INCLUDE_CAPABILITIES);
// onFinishInputView
if (tied) { unbindService(tie); tied = false; }
```
Объект из onServiceConnected не нужен. Связь заодно заранее поднимает движок.

## 3. Сеанс
```java
r = SpeechRecognizer.createSpeechRecognizer(this, SOZ); r.setRecognitionListener(...);
r.startListening(new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true) /* EXTRA_LANGUAGE по желанию */);
```
- EXTRA_LANGUAGE: ru-RU, kk-KZ, en-US. Без него язык определяется сам, в том числе вперемешку. Другой язык → ошибка 12.
- onPartialResults: весь текст сеанса целиком, каждый раз заново (готовые фразы и черновик). Класть через setComposingText, итог из onResults через commitText.
- onRmsChanged: от −2 (тишина) до 10, десять раз в секунду.
- stopListening дописывает сказанное, потом onResults. cancel бросает, ответов больше нет. Сразу после cancel можно начинать снова.
- Паузы сеанс не обрывают. EXTRA_SPEECH_INPUT_COMPLETE_SILENCE_LENGTH_MILLIS (int или long) включает остановку после стольких миллисекунд тишины; пока ничего не сказано, она не срабатывает.
- Правка текста идёт по настройкам «Сөз». Сеансы не сохраняются как записи.

## 4. Ошибки
| код | что значит | что делать |
|---|---|---|
| 3 | микрофон не включился или система его заглушила | повторить или передать свой звук (раздел 5) |
| 5 | лишний вызов: сеанса уже нет или он уже идёт | не обращать внимания |
| 7 | ничего не сказано | просто закончить |
| 8 | сеанс уже идёт (здесь или в самой «Сөз») | сказать, что занято |
| 9 | нет разрешения у «Клавиатуры» или у «Сөз», либо нет связи из раздела 2 | проверить связь, потом разрешения |
| 11 | «Сөз» закрылась | destroy, через секунду новый SpeechRecognizer |
| 12 | язык не поддерживается | |

Если «Сөз» закрыла система посреди речи, ошибка может не прийти совсем. Поэтому onServiceDisconnected у связи считать концом сеанса: оставить в поле последний черновик, сделать destroy и создать SpeechRecognizer заново. Связь система восстановит сама.

## 5. Свой звук (запасной путь, Android 13+)
EXTRA_AUDIO_SOURCE: читающий конец `ParcelFileDescriptor.createPipe()`, 16000 Гц, один канал, PCM16; рядом EXTRA_AUDIO_SOURCE_SAMPLING_RATE, _CHANNEL_COUNT, _ENCODING. Конец звука: закрыть пишущий конец или stopListening. Читающий конец у себя закрывать только после onReadyForSpeech или onError: startListening отправляет его не сразу, и на Android 14 раннее закрытие роняет клавиатуру.
