package app.master.zapis;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** Вечернее уведомление мастеру о завтрашних записях. Расписание на две недели считает страница, здесь будильник на ближайшее. */
public class Evening extends BroadcastReceiver {
    private static final String RING = "app.master.zapis.RING", CH = "evening";

    private static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences("evening", Context.MODE_PRIVATE);
    }

    static void plan(Context c, String json) {
        prefs(c).edit().putString("plan", json).apply();
        arm(c, json);
    }

    private static PendingIntent ring(Context c, int n) {
        return PendingIntent.getBroadcast(c, n, new Intent(c, Evening.class).setAction(RING), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    private static void arm(Context c, String json) {
        AlarmManager m = c.getSystemService(AlarmManager.class);
        long now = System.currentTimeMillis();
        try {
            JSONArray a = new JSONArray(json);
            for (int i = 0; i < a.length(); i++) {
                long at = a.getJSONObject(i).getLong("at");
                if (at > now) {
                    // Два будильника без особых разрешений: первый приходит в течение десяти минут, второй нужен, если телефон спит.
                    // Который сработал раньше, тот и показывает, второй молчит
                    m.setWindow(AlarmManager.RTC_WAKEUP, at, 600_000, ring(c, 1));
                    m.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, ring(c, 3));
                    return;
                }
            }
        } catch (JSONException e) {
            // расписания нет
        }
        m.cancel(ring(c, 1));
        m.cancel(ring(c, 3));
    }

    @Override
    public void onReceive(Context c, Intent i) {
        String json = prefs(c).getString("plan", "[]");
        if (RING.equals(i.getAction())) {
            long now = System.currentTimeMillis();
            try {
                JSONArray a = new JSONArray(json);
                for (int k = 0; k < a.length(); k++) {
                    JSONObject o = a.getJSONObject(k);
                    long late = now - o.getLong("at");
                    if (late < 0 || late > 4 * 3600_000L || prefs(c).getLong("shown", 0) == o.getLong("at")) continue;
                    prefs(c).edit().putLong("shown", o.getLong("at")).commit();
                    show(c, o.getString("title"), o.getString("text"));
                }
            } catch (JSONException e) {
                // показывать нечего
            }
        }
        arm(c, json);
    }

    private static void show(Context c, String title, String text) {
        NotificationManager m = c.getSystemService(NotificationManager.class);
        m.createNotificationChannel(new NotificationChannel(CH, c.getString(R.string.channel), NotificationManager.IMPORTANCE_DEFAULT));
        Intent open = new Intent(c, MainActivity.class).setAction(Intent.ACTION_VIEW).putExtra("go", "remind").addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        m.notify(1, new Notification.Builder(c, CH).setSmallIcon(R.drawable.bell).setColor(c.getColor(R.color.lak)).setContentTitle(title).setContentText(text)
                .setAutoCancel(true).setContentIntent(PendingIntent.getActivity(c, 2, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE)).build());
    }
}
