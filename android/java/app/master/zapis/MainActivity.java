package app.master.zapis;

import android.Manifest;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Intent;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageManager;
import android.database.Cursor;
import android.graphics.Color;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.SystemClock;
import android.provider.ContactsContract.CommonDataKinds.Phone;
import android.util.Log;
import android.view.HapticFeedbackConstants;
import android.view.View;
import android.view.ViewTreeObserver;
import android.view.Window;
import android.view.WindowInsets;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;

import java.io.ByteArrayInputStream;
import org.json.JSONException;
import org.json.JSONObject;

import java.io.IOException;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.List;

/** Показывает приложение из файлов внутри APK. В интернет не выходит. */
public class MainActivity extends Activity {
    // Адрес, который Android отводит под файлы приложения. Данные лежат не здесь, а в файле (Store).
    private static final String HOST = "appassets.androidplatform.net";
    // Экраны, которые открывает долгое нажатие на значок и уведомление
    private static final List<String> SCREENS = Arrays.asList("new", "tomorrow", "remind");
    private static final int CONTACT = 1, EXPORT = 2, IMPORT = 3;
    private WebView web;
    private Store store;
    private volatile String go = "", copy = "";
    private volatile String insets = "0,0";
    private volatile boolean ready;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        store = new Store(this);
        String first = state == null ? screen(getIntent()) : null;
        go = first == null ? "" : first;
        web = new WebView(this);
        web.setBackgroundColor(getColor(R.color.bg));
        web.setOverScrollMode(View.OVER_SCROLL_IF_CONTENT_SCROLLS);
        FrameLayout box = new FrameLayout(this);
        box.addView(web, new FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT));
        setContentView(box);
        edgeToEdge(box);
        splash(box);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        WebView.setWebContentsDebuggingEnabled((getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0);
        web.addJavascriptInterface(new Bridge(), "Android");
        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                return open(r.getUrl());
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                return !HOST.equals(r.getUrl().getHost());
            }
        });
        web.loadUrl("https://" + HOST + "/index.html");
    }

    /** То, что страница просит у телефона. Страница только своя, из APK. */
    private class Bridge {
        @JavascriptInterface
        public void haptic(int kind) {
            int k = HapticFeedbackConstants.KEYBOARD_TAP;
            if (kind == 1) k = Build.VERSION.SDK_INT >= 30 ? HapticFeedbackConstants.CONFIRM : HapticFeedbackConstants.VIRTUAL_KEY;
            if (kind == 2) k = Build.VERSION.SDK_INT >= 30 ? HapticFeedbackConstants.REJECT : HapticFeedbackConstants.LONG_PRESS;
            final int f = k;
            web.post(() -> web.performHapticFeedback(f));
        }

        /** light: белые значки в строке состояния, dark: тёмная тема приложения */
        @JavascriptInterface
        public void bars(boolean light, boolean dark) {
            web.post(() -> icons(light, dark));
        }

        @JavascriptInterface
        public String insets() {
            return insets;
        }

        @JavascriptInterface
        public void ready() {
            ready = true;
            web.post(() -> web.invalidate());
        }

        @JavascriptInterface
        public String load() {
            return store.load();
        }

        @JavascriptInterface
        public String old(int i) {
            return store.old(i);
        }

        @JavascriptInterface
        public boolean save(String s) {
            return store.save(s);
        }

        @JavascriptInterface
        public void plan(String json) {
            Evening.plan(getApplicationContext(), json);
        }

        /** Какой экран просили открыть. Спрашивают один раз */
        @JavascriptInterface
        public String go() {
            String s = go;
            go = "";
            return s;
        }

        @JavascriptInterface
        public String version() {
            try {
                return getPackageManager().getPackageInfo(getPackageName(), 0).versionName;
            } catch (PackageManager.NameNotFoundException e) {
                return "";
            }
        }

        /** Открывает переписку с готовым текстом. Кнопку «Отправить» нажимает человек */
        @JavascriptInterface
        public void write(String via, String tel, String text) {
            Intent wa = new Intent(Intent.ACTION_VIEW, Uri.parse("https://wa.me/" + tel + (text.isEmpty() ? "" : "?text=" + Uri.encode(text))));
            Intent sms = new Intent(Intent.ACTION_SENDTO, Uri.parse("smsto:+" + tel)).putExtra("sms_body", text);
            if ("sms".equals(via)) launch(sms);
            else if ("any".equals(via)) launch(Intent.createChooser(send(text), null).putExtra(Intent.EXTRA_INITIAL_INTENTS, new Intent[]{wa, sms}));
            else launch(wa);
        }

        @JavascriptInterface
        public void call(String tel) {
            launch(new Intent(Intent.ACTION_DIAL, Uri.parse("tel:" + Uri.encode(tel))));
        }

        @JavascriptInterface
        public void share(String text) {
            launch(Intent.createChooser(send(text), null));
        }

        @JavascriptInterface
        public void copy(String text) {
            web.post(() -> getSystemService(ClipboardManager.class).setPrimaryClip(ClipData.newPlainText("Мастер", text)));
        }

        /** Один контакт, который человек выбрал сам. Вся телефонная книга приложению не видна */
        @JavascriptInterface
        public void contact() {
            ask(new Intent(Intent.ACTION_PICK, Phone.CONTENT_URI), CONTACT, "contact");
        }

        @JavascriptInterface
        public void export(String name, String text) {
            copy = text;
            ask(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("application/json").putExtra(Intent.EXTRA_TITLE, name), EXPORT, "export");
        }

        @JavascriptInterface
        public void import_() {
            ask(new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"), IMPORT, "import");
        }

        @JavascriptInterface
        public void askNotify() {
            web.post(() -> {
                if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED)
                    requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, 9);
            });
        }
    }

    private static Intent send(String text) {
        return new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, text);
    }

    private void launch(Intent i) {
        web.post(() -> {
            try {
                startActivity(i);
            } catch (ActivityNotFoundException | SecurityException e) {
                web.evaluateJavascript("NOAPP()", null);
            }
        });
    }

    private void ask(Intent i, int code, String key) {
        web.post(() -> {
            try {
                startActivityForResult(i, code);
            } catch (ActivityNotFoundException e) {
                result(key, "null");
                web.evaluateJavascript("NOAPP()", null);
            }
        });
    }

    private void result(String key, String js) {
        web.evaluateJavascript("RESULT('" + key + "'," + js + ")", null);
    }

    @Override
    protected void onActivityResult(int code, int res, Intent data) {
        Uri u = res == RESULT_OK && data != null ? data.getData() : null;
        String out = "null";
        Log.i("master", "Ответ " + code + ", итог " + res + ", адрес " + (u != null));
        try {
            if (u != null && code == CONTACT) {
                try (Cursor c = getContentResolver().query(u, new String[]{Phone.DISPLAY_NAME, Phone.NUMBER}, null, null, null)) {
                    if (c != null && c.moveToFirst()) out = new JSONObject().put("name", String.valueOf(c.getString(0))).put("phone", String.valueOf(c.getString(1))).toString();
                }
            } else if (u != null && code == EXPORT) {
                try (OutputStream o = getContentResolver().openOutputStream(u)) {
                    o.write(copy.getBytes(StandardCharsets.UTF_8));
                }
                out = "true";
            } else if (u != null && code == IMPORT) {
                out = JSONObject.quote(Store.read(getContentResolver().openInputStream(u)));
            }
        } catch (IOException | JSONException | RuntimeException e) {
            Log.w("master", "Ответ " + code, e);
            out = "null";
            web.evaluateJavascript("NOFILE()", null);
        }
        copy = "";
        result(code == CONTACT ? "contact" : code == EXPORT ? "export" : "import", out);
    }

    /** Рисуем от края до края, а размеры системных полос отдаём странице */
    @SuppressWarnings("deprecation")
    private void edgeToEdge(View box) {
        Window w = getWindow();
        w.setStatusBarColor(Color.TRANSPARENT);
        w.setNavigationBarColor(Color.TRANSPARENT);
        if (Build.VERSION.SDK_INT >= 29) w.setNavigationBarContrastEnforced(false);
        if (Build.VERSION.SDK_INT >= 28) w.getAttributes().layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
        if (Build.VERSION.SDK_INT >= 30) w.setDecorFitsSystemWindows(false);
        else icons(false, false);
        float d = getResources().getDisplayMetrics().density;
        box.setOnApplyWindowInsetsListener((v, i) -> {
            int top, bottom, left, right, ime = 0;
            if (Build.VERSION.SDK_INT >= 30) {
                Insets b = i.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
                top = b.top;
                bottom = b.bottom;
                left = b.left;
                right = b.right;
                ime = i.getInsets(WindowInsets.Type.ime()).bottom;
            } else {
                top = i.getSystemWindowInsetTop();
                bottom = i.getStableInsetBottom();
                left = i.getSystemWindowInsetLeft();
                right = i.getSystemWindowInsetRight();
                if (i.getSystemWindowInsetBottom() > bottom) ime = i.getSystemWindowInsetBottom();
            }
            boolean typing = ime > bottom;
            v.setPadding(left, 0, right, typing ? ime : 0);
            String s = Math.round(top / d) + "," + (typing ? 0 : Math.round(bottom / d));
            if (!s.equals(insets)) {
                insets = s;
                web.evaluateJavascript("window.INSETS&&INSETS('" + s + "')", null);
            }
            return Build.VERSION.SDK_INT >= 30 ? WindowInsets.CONSUMED : i.consumeSystemWindowInsets();
        });
    }

    @SuppressWarnings("deprecation")
    private void icons(boolean light, boolean dark) {
        View v = getWindow().getDecorView();
        int f = View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION;
        if (!light) f |= View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR;
        if (!dark) f |= View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
        v.setSystemUiVisibility(f);
        web.setBackgroundColor(dark ? 0xff130e11 : 0xfff6f3f5);
    }

    /** Заставка держится, пока первый экран не готов, и плавно уходит */
    private void splash(View box) {
        long until = SystemClock.uptimeMillis() + 3000;
        box.getViewTreeObserver().addOnPreDrawListener(new ViewTreeObserver.OnPreDrawListener() {
            @Override
            public boolean onPreDraw() {
                if (!ready && SystemClock.uptimeMillis() < until) {
                    box.postInvalidateDelayed(30);
                    return false;
                }
                box.getViewTreeObserver().removeOnPreDrawListener(this);
                return true;
            }
        });
        if (Build.VERSION.SDK_INT >= 31) {
            getSplashScreen().setOnExitAnimationListener(v -> {
                View icon = v.getIconView();
                if (icon != null) icon.animate().scaleX(1.6f).scaleY(1.6f).alpha(0).setDuration(260).start();
                v.animate().alpha(0).setDuration(320).withEndAction(v::remove).start();
            });
        }
    }

    private static String screen(Intent i) {
        String go = i == null ? null : i.getStringExtra("go");
        return SCREENS.contains(go) ? go : null;
    }

    @Override
    protected void onNewIntent(Intent i) {
        super.onNewIntent(i);
        String s = screen(i);
        if (s != null) web.evaluateJavascript("window.OPEN&&OPEN('" + s + "')", null);
    }

    private WebResourceResponse open(Uri u) {
        String p = u.getPath();
        if (HOST.equals(u.getHost()) && p != null && p.length() > 1) {
            try {
                return new WebResourceResponse(type(p), "utf-8", getAssets().open("www" + p));
            } catch (IOException e) {
                // ниже ответим «нет такого файла»
            }
        }
        return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", null, new ByteArrayInputStream(new byte[0]));
    }

    private static String type(String p) {
        if (p.endsWith(".html")) return "text/html";
        if (p.endsWith(".js")) return "text/javascript";
        if (p.endsWith(".css")) return "text/css";
        if (p.endsWith(".woff2")) return "font/woff2";
        return "text/plain";
    }

    /** «Назад» сначала закрывает листы страницы, потом приложение */
    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        web.evaluateJavascript("window.BACK?BACK():false", v -> {
            if (!"true".equals(v)) moveTaskToBack(true);
        });
    }

    @Override
    protected void onDestroy() {
        web.destroy();
        super.onDestroy();
    }
}
