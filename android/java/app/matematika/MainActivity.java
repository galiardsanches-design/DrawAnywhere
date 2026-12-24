package app.matematika;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.ApplicationInfo;
import android.graphics.Color;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.SystemClock;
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
import java.io.IOException;
import java.util.Arrays;
import java.util.List;

/** Показывает приложение из файлов внутри APK. В интернет не выходит. */
public class MainActivity extends Activity {
    // Адрес, который Android отводит под файлы приложения. По нему же хранится прогресс, менять нельзя.
    private static final String HOST = "appassets.androidplatform.net";
    // Экраны, которые можно открыть долгим нажатием на иконку
    private static final List<String> SCREENS = Arrays.asList("povtor", "formuly", "proverka");
    private WebView web;
    private volatile String insets = "0,0";
    private volatile boolean ready;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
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
                Uri u = r.getUrl();
                if (HOST.equals(u.getHost())) return false;
                // Ссылки на источники открывает браузер телефона
                if ("https".equals(u.getScheme()) && r.hasGesture()) {
                    try {
                        startActivity(new Intent(Intent.ACTION_VIEW, u).addCategory(Intent.CATEGORY_BROWSABLE));
                    } catch (ActivityNotFoundException e) {
                        // браузера нет
                    }
                }
                return true;
            }
        });
        if (state == null || web.restoreState(state) == null) {
            String go = screen(getIntent());
            web.loadUrl("https://" + HOST + "/index.html" + (go == null ? "" : "#" + go));
        }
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
        web.setBackgroundColor(dark ? 0xff0c0d11 : 0xffffffff);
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
        String go = screen(i);
        if (go != null) web.evaluateJavascript("location.hash='" + go + "'", null);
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

    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        web.saveState(out);
    }

    @Override
    public void onBackPressed() {
        if (web.canGoBack()) web.goBack();
        else super.onBackPressed();
    }

    @Override
    protected void onDestroy() {
        web.destroy();
        super.onDestroy();
    }
}
