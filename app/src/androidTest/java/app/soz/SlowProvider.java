package app.soz;

import android.content.*;
import android.database.*;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import java.io.*;

/** Чужое приложение: отдаёт файл целиком (…/0/имя) или медленно, как из облака (…/секунды/имя). На Java: в APK проверок нет библиотек Kotlin. */
public class SlowProvider extends ContentProvider {
    public boolean onCreate() { return true; }
    public String getType(Uri u) { return u.getLastPathSegment().endsWith("ogg") ? "audio/ogg" : "audio/mp4"; }
    public Cursor query(Uri u, String[] p, String s, String[] a, String o) { MatrixCursor c = new MatrixCursor(new String[]{OpenableColumns.DISPLAY_NAME}); c.addRow(new Object[]{u.getLastPathSegment()}); return c; }
    public ParcelFileDescriptor openFile(Uri u, String m) {
        try {
            final ParcelFileDescriptor[] f = ParcelFileDescriptor.createPipe(); final int sec = Integer.parseInt(u.getPathSegments().get(0));
            InputStream i = getContext().getAssets().open(u.getLastPathSegment()); ByteArrayOutputStream b = new ByteArrayOutputStream(); byte[] q = new byte[65536]; for (int n; (n = i.read(q)) > 0; ) b.write(q, 0, n); final byte[] d = b.toByteArray();
            new Thread(new Runnable() { public void run() {
                try { OutputStream o = new ParcelFileDescriptor.AutoCloseOutputStream(f[1]); int k = Math.max(1, sec * 10), part = d.length / k + 1; for (int x = 0; x < d.length; x += part) { o.write(d, x, Math.min(part, d.length - x)); o.flush(); if (sec > 0) Thread.sleep(100); } o.close(); } catch (Exception e) { }
            } }).start();
            return f[0];
        } catch (IOException e) { throw new RuntimeException(e); }
    }
    public Uri insert(Uri u, ContentValues v) { return null; }
    public int delete(Uri u, String s, String[] a) { return 0; }
    public int update(Uri u, ContentValues v, String s, String[] a) { return 0; }
}
