package app.soz;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.view.inputmethod.InputMethodManager;
import android.widget.EditText;

/** Чужое приложение с полем ввода; с параметром share отправляет запись в «Сөз», как WhatsApp */
public class FieldActivity extends Activity {
    protected void onCreate(Bundle b) {
        super.onCreate(b); String s = getIntent().getStringExtra("share");
        if (s != null && s.contains(",")) {
            java.util.ArrayList<Uri> l = new java.util.ArrayList<>(); for (String x : s.split(",")) l.add(Uri.parse("content://app.soz.slow/" + x));
            android.content.ClipData c = android.content.ClipData.newRawUri("", l.get(0)); for (int i = 1; i < l.size(); i++) c.addItem(new android.content.ClipData.Item(l.get(i)));
            Intent i = new Intent(Intent.ACTION_SEND_MULTIPLE).setClassName("app.soz", "app.soz.MainActivity").setType("audio/*").putParcelableArrayListExtra(Intent.EXTRA_STREAM, l).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK); i.setClipData(c); startActivity(i); finish(); return;
        }
        if (s != null) {
            startActivity(new Intent(Intent.ACTION_SEND).setClassName("app.soz", "app.soz.MainActivity").setType("audio/ogg; codecs=opus").putExtra(Intent.EXTRA_STREAM, Uri.parse("content://app.soz.slow/" + s)).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK)); finish(); return;
        }
        final EditText e = new EditText(this); e.setTextSize(20); e.setContentDescription("field"); e.setMinLines(4); setContentView(e); e.requestFocus();
        getWindow().setSoftInputMode(5); e.postDelayed(new Runnable() { public void run() { getSystemService(InputMethodManager.class).showSoftInput(e, 0); } }, 800);
    }
}
