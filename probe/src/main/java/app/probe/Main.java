package app.probe;

import android.app.Activity;
import android.content.*;
import android.database.Cursor;
import android.net.Uri;
import android.os.*;
import android.system.*;
import android.util.Log;
import java.io.*;
import java.nio.MappedByteBuffer;
import java.nio.channels.FileChannel;
import java.security.MessageDigest;

/** am start -n app.probe/.Main --es do list|read|deny|hold|naive|check --es id giga --ei n номер. Ответ в журнале: PROBE n … */
public class Main extends Activity {
    static MappedByteBuffer map; static FileDescriptor fd; static long size; static ParcelFileDescriptor naive; static MessageDigest part; static long at;
    protected void onCreate(Bundle b) { super.onCreate(b); go(getIntent()); }
    protected void onNewIntent(Intent i) { super.onNewIntent(i); go(i); }
    void go(final Intent i) { new Thread(new Runnable() { public void run() { int n = i.getIntExtra("n", 0); String r; try { r = work(i.getStringExtra("do"), i.getStringExtra("id")); } catch (Throwable e) { r = "сбой " + e; } Log.i("PROBE", n + " " + r); } }).start(); }
    static Uri uri(String id) { return Uri.parse("content://app.soz.models/" + id); }
    static String hex(byte[] d) { StringBuilder s = new StringBuilder(); for (byte x : d) s.append(String.format("%02x", x)); return s.toString(); }

    /** Так читать должна и клавиатура: связь «нестабильная», дескриптор свой, связь сразу закрыта */
    void open(String id) throws Exception {
        ContentProviderClient c = getContentResolver().acquireUnstableContentProviderClient("app.soz.models"); if (c == null) throw new IOException("нет «Сөз»");
        try { ParcelFileDescriptor p = c.openFile(uri(id), "r"); fd = Os.dup(p.getFileDescriptor()); p.close(); } finally { c.close(); }
        size = Os.fstat(fd).st_size; map = new FileInputStream(fd).getChannel().map(FileChannel.MapMode.READ_ONLY, 0, size);
    }
    static String viaMap() throws Exception { MessageDigest d = MessageDigest.getInstance("SHA-256"); java.nio.ByteBuffer m = map.duplicate(); m.position(0); d.update(m); return hex(d.digest()); }
    static void step(long to) throws Exception { byte[] q = new byte[1 << 20]; while (at < to) { int n = Os.pread(fd, q, 0, (int) Math.min(q.length, to - at), at); if (n <= 0) break; part.update(q, 0, n); at += n; } }

    String work(String what, String id) throws Exception {
        if (what.equals("list")) {
            Cursor c = getContentResolver().query(Uri.parse("content://app.soz.models"), null, null, null, null); if (c == null) return "null";
            StringBuilder s = new StringBuilder(android.text.TextUtils.join(",", c.getColumnNames())); while (c.moveToNext()) { s.append(" | "); for (int k = 0; k < c.getColumnCount(); k++) s.append(k > 0 ? "," : "").append(c.getString(k)); } c.close(); return s.toString();
        }
        if (what.equals("read")) {
            long t = SystemClock.elapsedRealtime(); open(id); long o = SystemClock.elapsedRealtime() - t; part = MessageDigest.getInstance("SHA-256"); at = 0; step(size); String a = hex(part.digest()), m = viaMap(), re;
            try { ParcelFileDescriptor q = ParcelFileDescriptor.dup(fd); new FileInputStream("/proc/self/fd/" + q.getFd()).close(); q.close(); re = "можно"; } catch (Throwable e) { re = "нельзя"; }
            String w; try { Os.write(fd, new byte[]{1}, 0, 1); w = "ПРОШЛА"; } catch (ErrnoException e) { w = "отклонена"; }
            ParcelFileDescriptor v = getContentResolver().openAssetFileDescriptor(uri(id), "r").getParcelFileDescriptor(); long l = v.getStatSize(); v.close();
            return "размер " + size + " " + l + " read " + a + " mmap " + m + " заново по /proc: " + re + ", запись: " + w + ", открыт за " + o + " мс";
        }
        if (what.equals("deny")) {
            StringBuilder s = new StringBuilder(); ContentResolver r = getContentResolver();
            for (String x : new String[]{"", "notes", "giga/x", "../shared_prefs/soz.xml", "..%2Fshared_prefs%2Fsoz.xml", "giga%2F..%2F..%2Fshared_prefs%2Fsoz.xml", "GIGA", "giga.part", "lex.txt"})
                try { r.openFileDescriptor(uri(x), "r").close(); s.append("ОТКРЫЛОСЬ ").append(x).append(' '); } catch (FileNotFoundException e) { s.append("ok "); }
            for (String x : new String[]{"w", "rw", "rwt", "wa", "wt"}) try { r.openFileDescriptor(uri(id), x).close(); s.append("ОТКРЫЛОСЬ ").append(x).append(' '); } catch (SecurityException e) { s.append("ok "); }
            try { r.insert(uri(id), new ContentValues()); s.append("ВСТАВКА "); } catch (UnsupportedOperationException e) { s.append("ok "); }
            try { r.delete(uri(id), null, null); s.append("УДАЛЕНИЕ "); } catch (UnsupportedOperationException e) { s.append("ok "); }
            try { r.update(uri(id), new ContentValues(), null, null); s.append("ПРАВКА "); } catch (UnsupportedOperationException e) { s.append("ok "); }
            Cursor c = r.query(uri("notes"), new String[]{"text", "path"}, null, null, null); s.append(c.getCount() == 0 ? "ok" : "СТРОКИ"); c.close(); return s.toString();
        }
        if (what.equals("miss")) { try { getContentResolver().openFileDescriptor(uri(id), "r").close(); return "открылось"; } catch (FileNotFoundException e) { return "FileNotFoundException"; } }
        // Держим модель открытой, прочитав половину; check дочитывает
        if (what.equals("hold")) { open(id); part = MessageDigest.getInstance("SHA-256"); at = 0; step(size / 2); return "держу " + Process.myPid(); }
        if (what.equals("check")) { step(size); return "дочитано " + at + " read " + hex(part.digest()) + " mmap " + viaMap() + " " + Process.myPid(); }
        if (what.equals("naive")) { naive = getContentResolver().openFileDescriptor(uri(id), "r"); return "держу " + Process.myPid(); }
        return "?";
    }
}
