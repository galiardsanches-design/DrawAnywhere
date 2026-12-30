package app.probe;

import android.content.*;
import android.inputmethodservice.InputMethodService;
import android.os.*;
import android.speech.*;
import android.util.Log;
import android.view.View;
import android.view.inputmethod.InputConnection;
import android.widget.TextView;
import java.io.*;
import java.util.*;

/** Чужая клавиатура. am broadcast -a probe --es do start|stop|cancel|again|two [--es lang ru-RU] [--ei hush 1500] [--es file mix.wav] [--ez quiet true]. Ответы в журнале: PROBE */
public class Keys extends InputMethodService {
    static final ComponentName SOZ = new ComponentName("app.soz", "app.soz.VoiceService");
    TextView t; SpeechRecognizer a, b; int serial; boolean lost, tied;
    void log(String s) { Log.i("PROBE", s); }
    final BroadcastReceiver in = new BroadcastReceiver() { public void onReceive(Context c, Intent i) { go(i); } };
    public void onCreate() { super.onCreate(); registerReceiver(in, new IntentFilter("probe"), Context.RECEIVER_EXPORTED); }
    public void onDestroy() { unregisterReceiver(in); super.onDestroy(); }
    public View onCreateInputView() { t = new TextView(this); t.setText("Проба"); t.setTextSize(22); t.setPadding(60, 60, 60, 160); t.setMinHeight(600); return t; }
    /** Клавиатура на экране делится с «Сөз» правом слушать: без этого система глушит микрофон приложению, которого нет на экране */
    final ServiceConnection tie = new ServiceConnection() { public void onServiceConnected(ComponentName n, IBinder b) { log("связь есть"); } public void onServiceDisconnected(ComponentName n) { log("связь пропала"); } };
    void go(Intent i) {
        String x = i.getStringExtra("do");
        if (x.equals("tie") && !tied) log("bindService " + (tied = bindService(new Intent("android.speech.RecognitionService").setComponent(SOZ), tie, BIND_AUTO_CREATE | BIND_INCLUDE_CAPABILITIES)));
        if (x.equals("untie") && tied) { tied = false; unbindService(tie); log("unbind"); }
        if (x.equals("stop")) { log("вызван stop"); a.stopListening(); }
        if (x.equals("cancel")) { log("вызван cancel"); a.cancel(); }
        if (x.equals("start")) { if (a == null || lost) { lost = false; if (a != null) a.destroy(); a = SpeechRecognizer.createSpeechRecognizer(this, SOZ); } start(a, i, "А"); }
        if (x.equals("again")) { a.cancel(); start(a, i, "А"); }
        if (x.equals("two")) { b = SpeechRecognizer.createSpeechRecognizer(this, SOZ); start(b, i, "Б"); }
        if (x.equals("bye")) { if (a != null) a.destroy(); if (b != null) b.destroy(); a = b = null; log("destroy"); }
    }
    static void shut(ParcelFileDescriptor p) { if (p != null) try { p.close(); } catch (IOException e) { } }
    void start(final SpeechRecognizer r, Intent i, String who) {
        final long t0 = SystemClock.elapsedRealtime(); final String n = who + (++serial); final int[] rms = {0}; final float[] m = {99, -99}; final int[] parts = {0}; final ParcelFileDescriptor[] own = {null};
        r.setRecognitionListener(new RecognitionListener() {
            String at() { return n + " +" + (SystemClock.elapsedRealtime() - t0) + " мс "; }
            String text(Bundle b) { ArrayList<String> l = b.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION); return l == null || l.isEmpty() ? "" : l.get(0); }
            public void onReadyForSpeech(Bundle b) { shut(own[0]); log(at() + "onReadyForSpeech"); }
            public void onBeginningOfSpeech() { log(at() + "onBeginningOfSpeech"); }
            public void onRmsChanged(float v) { rms[0]++; m[0] = Math.min(m[0], v); m[1] = Math.max(m[1], v); }
            public void onBufferReceived(byte[] b) { }
            public void onEndOfSpeech() { log(at() + "onEndOfSpeech, громкость " + rms[0] + " раз, " + m[0] + "…" + m[1]); }
            // 11: «Сөз» закрылась, прежний SpeechRecognizer больше не оживёт, нужен новый
            public void onError(int e) { shut(own[0]); if (e == 11) lost = true; log(at() + "onError " + e); }
            public void onResults(Bundle b) { log(at() + "onResults, черновиков было " + parts[0] + ": " + text(b)); InputConnection c = getCurrentInputConnection(); if (c != null) c.commitText(text(b) + " ", 1); }
            public void onPartialResults(Bundle b) { String s = text(b); if (parts[0]++ % 8 == 0) log(at() + "onPartialResults " + s); if (t != null) t.setText(s); InputConnection c = getCurrentInputConnection(); if (c != null) c.setComposingText(s, 1); }
            public void onEvent(int k, Bundle b) { }
        });
        Intent q = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM).putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, !i.getBooleanExtra("quiet", false));
        if (i.hasExtra("lang")) q.putExtra(RecognizerIntent.EXTRA_LANGUAGE, i.getStringExtra("lang"));
        if (i.hasExtra("hush")) q.putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_COMPLETE_SILENCE_LENGTH_MILLIS, i.getIntExtra("hush", 0));
        if (i.hasExtra("file")) try {
            final ParcelFileDescriptor[] p = ParcelFileDescriptor.createPipe(); final InputStream f = getAssets().open(i.getStringExtra("file")); final int gap = i.getIntExtra("gap", 0); final boolean fast = i.getBooleanExtra("fast", false); f.skip(44);
            q.putExtra(RecognizerIntent.EXTRA_AUDIO_SOURCE, p[0]).putExtra(RecognizerIntent.EXTRA_AUDIO_SOURCE_CHANNEL_COUNT, 1).putExtra(RecognizerIntent.EXTRA_AUDIO_SOURCE_ENCODING, 2).putExtra(RecognizerIntent.EXTRA_AUDIO_SOURCE_SAMPLING_RATE, 16000);
            new Thread(new Runnable() { public void run() { try { OutputStream o = new ParcelFileDescriptor.AutoCloseOutputStream(p[1]); byte[] d = new byte[3200]; int m = 0; for (int k; (k = f.read(d)) > 0; ) { if (gap > 0 && ++m == gap * 10) for (int z = 0; z < 60; z++) { o.write(new byte[3200]); if (!fast) Thread.sleep(100); } o.write(d, 0, k); if (!fast) Thread.sleep(100); } o.close(); log(n + " звук отдан"); } catch (Exception e) { log(n + " труба: " + e); } } }).start();
            own[0] = p[0]; r.startListening(q); /* закрывать можно только после ответа: startListening отправляет трубу не сразу */ log(n + " startListening со своим звуком"); return;
        } catch (IOException e) { log("" + e); }
        r.startListening(q); log(n + " startListening");
    }
}
