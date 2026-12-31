package app.master.zapis;

import android.content.Context;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.text.SimpleDateFormat;
import java.util.Arrays;
import java.util.Collections;
import java.util.Date;
import java.util.Locale;

/** Данные лежат в одном файле внутри приложения. Раз в день прежний файл остаётся копией, копий не больше семи. */
final class Store {
    private static final int KEEP = 7;
    private final File dir;

    Store(Context c) {
        dir = c.getFilesDir();
    }

    synchronized boolean save(String s) {
        File f = new File(dir, "db.json"), t = new File(dir, "db.tmp");
        try {
            String day = new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date());
            File old = new File(dir, "day-" + day + ".json");
            if (f.exists() && !old.exists()) {
                write(old, read(new FileInputStream(f)));
                File[] a = days();
                for (int i = KEEP; i < a.length; i++) a[i].delete();
            }
            // Сначала пишем рядом, потом подменяем: севшая батарея не оставит половину файла
            write(t, s);
            return t.renameTo(f);
        } catch (IOException e) {
            t.delete();
            return false;
        }
    }

    synchronized String load() {
        return text(new File(dir, "db.json"));
    }

    synchronized String old(int i) {
        File[] a = days();
        return i >= 0 && i < a.length ? text(a[i]) : "";
    }

    private File[] days() {
        File[] a = dir.listFiles((d, n) -> n.startsWith("day-"));
        if (a == null) return new File[0];
        Arrays.sort(a, Collections.reverseOrder());
        return a;
    }

    private static String text(File f) {
        try {
            return f.exists() ? read(new FileInputStream(f)) : "";
        } catch (IOException e) {
            return "";
        }
    }

    static void write(File f, String s) throws IOException {
        try (FileOutputStream o = new FileOutputStream(f)) {
            o.write(s.getBytes(StandardCharsets.UTF_8));
            o.getFD().sync();
        }
    }

    static String read(InputStream in) throws IOException {
        try (InputStream i = in) {
            ByteArrayOutputStream b = new ByteArrayOutputStream();
            byte[] buf = new byte[16384];
            for (int n; (n = i.read(buf)) > 0; ) b.write(buf, 0, n);
            return new String(b.toByteArray(), StandardCharsets.UTF_8);
        }
    }
}
