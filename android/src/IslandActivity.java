package cn.wordisland.english;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.util.Base64;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.webkit.JavascriptInterface;
import android.webkit.JsResult;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;
import android.window.OnBackInvokedDispatcher;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.text.SimpleDateFormat;
import java.util.Collections;
import java.util.Date;
import java.util.Locale;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public final class IslandActivity extends Activity {
    private static final String ORIGIN = "https://appassets.androidplatform.net/";
    private static final String HOME = ORIGIN + "index.html";
    private static final int IMPORT = 11, EXPORT = 12, MAX_SAVE = 1024 * 1024;
    private final ExecutorService io = Executors.newSingleThreadExecutor();
    private WebView web;
    private FrameLayout root;
    private File snapshot;
    private boolean ready, picking;
    private String importScript;
    private int restarts;

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        snapshot = new File(getCacheDir(), "pending-export.json");
        root = new FrameLayout(this);
        root.setBackgroundColor(Color.rgb(255,251,239));
        setContentView(root);
        if (Build.VERSION.SDK_INT >= 30) configureBars();
        if (Build.VERSION.SDK_INT >= 33) registerBack();
        setVolumeControlStream(android.media.AudioManager.STREAM_MUSIC);
        newGameView();
    }

    @android.annotation.TargetApi(30)
    private void configureBars() {
        getWindow().setDecorFitsSystemWindows(false);
        WindowInsetsController bars = getWindow().getInsetsController();
        int icons = WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS
                | WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
        if (bars != null) bars.setSystemBarsAppearance(icons, icons);
        root.setOnApplyWindowInsetsListener((v, insets) -> {
            android.graphics.Insets edge = insets.getInsets(WindowInsets.Type.systemBars()
                    | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
            v.setPadding(edge.left, edge.top, edge.right, edge.bottom);
            return WindowInsets.CONSUMED;
        });
        root.requestApplyInsets();
    }

    @android.annotation.TargetApi(33)
    private void registerBack() {
        getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::handleBack);
    }

    @Override public void onBackPressed() { handleBack(); }

    private void handleBack() {
        if (!ready || web == null) { moveTaskToBack(true); return; }
        web.evaluateJavascript("typeof islandBack==='function' && islandBack()", handled -> {
            if (!"true".equals(handled) && !isDestroyed()) moveTaskToBack(true);
        });
    }

    private void newGameView() {
        ready = false;
        web = new WebView(this);
        web.setBackgroundColor(Color.rgb(255,251,239));
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        WebSettings config = web.getSettings();
        config.setJavaScriptEnabled(true);
        config.setDomStorageEnabled(true);
        config.setAllowFileAccess(false);
        config.setAllowContentAccess(false);
        config.setGeolocationEnabled(false);
        config.setSupportMultipleWindows(false);
        config.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        config.setMediaPlaybackRequiresUserGesture(false);
        config.setTextZoom(100);
        if (Build.VERSION.SDK_INT >= 33) config.setAlgorithmicDarkeningAllowed(false);
        else if (Build.VERSION.SDK_INT >= 29) config.setForceDark(WebSettings.FORCE_DARK_OFF);
        web.setWebViewClient(new OfflineClient());
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onJsConfirm(WebView v, String url, String message, JsResult result) {
                if (v != web || !HOME.equals(v.getUrl()) || isFinishing()) { result.cancel(); return true; }
                new AlertDialog.Builder(IslandActivity.this)
                    .setTitle("导入学习进度").setMessage(message)
                    .setNegativeButton("取消", (d,id) -> result.cancel())
                    .setPositiveButton("确认导入", (d,id) -> result.confirm())
                    .setOnCancelListener(d -> result.cancel()).show();
                return true;
            }
        });
        web.addJavascriptInterface(new Files(), "IslandFiles");
        root.addView(web, new FrameLayout.LayoutParams(-1,-1));
        web.loadUrl(HOME);
    }

    private final class OfflineClient extends WebViewClient {
        @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest req) {
            return true;
        }
        @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest req) {
            String url = req.getUrl().toString();
            if (url.startsWith(ORIGIN) && req.getMethod().equals("GET")) {
                String path = url.substring(ORIGIN.length());
                String mime = null;
                if (path.equals("index.html")) mime = "text/html";
                else if (path.equals("hero.png") || path.equals("isles.png")) mime = "image/png";
                else if (path.matches("audio/[0-9]{1,3}\\.ogg")) mime = "audio/ogg";
                if (mime != null) {
                    try {
                        return new WebResourceResponse(mime, mime.equals("text/html") ? "utf-8" : null,
                                200, "OK", Collections.singletonMap("Cache-Control","no-store"),
                                getAssets().open(path));
                    } catch (IOException ignored) { }
                }
            }
            return new WebResourceResponse("text/plain", "utf-8",404,"Not Found",
                    Collections.emptyMap(), new ByteArrayInputStream(new byte[0]));
        }
        @Override public void onPageFinished(WebView v, String url) {
            if (v != web || !HOME.equals(url)) return;
            ready = true;
            deliverImport();
        }
        @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail detail) {
            root.removeView(v);
            v.destroy();
            if (web != v) return true;
            web = null;
            ready = false;
            if (++restarts == 1) root.post(() -> { if (!isDestroyed()) newGameView(); });
            else {
                message("请更新 Android 系统 WebView 后重新打开。");
                finish();
            }
            return true;
        }
    }

    private void message(String text) {
        runOnUiThread(() -> {
            if (!isDestroyed()) Toast.makeText(this,text,Toast.LENGTH_SHORT).show();
        });
    }

    // The game can only request a document picker. The system supplies the URI.
    public final class Files {
        @JavascriptInterface public void openProgress() {
            runOnUiThread(() -> choose(IMPORT, null));
        }
        @JavascriptInterface public void saveProgress(String json) {
            if (json == null || json.length() > MAX_SAVE || !json.startsWith("{")) return;
            runOnUiThread(() -> choose(EXPORT, json));
        }
    }

    private void choose(int operation, String json) {
        if (!ready || web == null || !HOME.equals(web.getUrl()) || picking || isFinishing()) return;
        picking = true;
        if (operation == IMPORT) { showPicker(IMPORT); return; }
        io.execute(() -> {
            try (FileOutputStream output = new FileOutputStream(snapshot)) {
                output.write(json.getBytes(StandardCharsets.UTF_8));
            } catch (IOException e) {
                runOnUiThread(() -> picking = false);
                message("暂存失败，请检查手机剩余空间。");
                return;
            }
            runOnUiThread(() -> showPicker(EXPORT));
        });
    }

    private void showPicker(int op) {
        if (isDestroyed() || isFinishing()) return;
        Intent pick = new Intent(op == IMPORT ? Intent.ACTION_OPEN_DOCUMENT : Intent.ACTION_CREATE_DOCUMENT);
        pick.addCategory(Intent.CATEGORY_OPENABLE);
        pick.setType(op == IMPORT ? "*/*" : "application/json");
        if (op == EXPORT) pick.putExtra(Intent.EXTRA_TITLE,
                "英语奇遇岛-" + new SimpleDateFormat("yyyy-MM-dd", Locale.ROOT).format(new Date()) + ".json");
        try { startActivityForResult(pick, op); }
        catch (RuntimeException e) {
            picking = false;
            message("没有可用的系统文件选择器。");
        }
    }

    @Override protected void onActivityResult(int op, int result, Intent data) {
        super.onActivityResult(op,result,data);
        if (op != IMPORT && op != EXPORT) return;
        picking = false;
        Uri chosen = data == null ? null : data.getData();
        if (result != RESULT_OK || chosen == null || !"content".equals(chosen.getScheme())) {
            if (op == EXPORT) snapshot.delete();
            return;
        }
        io.execute(() -> {
            try {
                if (op == EXPORT) {
                    try (InputStream in = new java.io.FileInputStream(snapshot);
                         OutputStream out = getContentResolver().openOutputStream(chosen,"wt")) {
                        if (out == null) throw new IOException();
                        copyBounded(in,out);
                    }
                    snapshot.delete();
                    message("存档已导出");
                } else {
                    ByteArrayOutputStream out = new ByteArrayOutputStream();
                    try (InputStream in = getContentResolver().openInputStream(chosen)) {
                        if (in == null) throw new IOException();
                        copyBounded(in, out);
                    }
                    String b64 = Base64.encodeToString(out.toByteArray(), Base64.NO_WRAP);
                    runOnUiThread(() -> {
                        importScript = "islandImport('" + b64 + "')";
                        deliverImport();
                    });
                }
            } catch (IOException | RuntimeException e) {
                message(op == EXPORT ? "导出失败，请重新选择保存位置。" : "无法读取存档，请选择游戏导出的 JSON 文件。");
            }
        });
    }

    private void copyBounded(InputStream in, OutputStream out) throws IOException {
        byte[] buf = new byte[8192];
        int count, total = 0;
        while ((count = in.read(buf)) != -1) {
            total += count;
            if (total > MAX_SAVE) throw new IOException("Document too large");
            out.write(buf,0,count);
        }
    }
    private void deliverImport() {
        if (!isDestroyed() && ready && web != null && importScript != null) {
            web.evaluateJavascript(importScript, null);
            importScript = null;
        }
    }
    @Override protected void onPause() {
        if (web != null) {
            web.evaluateJavascript("if(typeof islandPause==='function')islandPause()",null);
            web.onPause();
        }
        super.onPause();
    }
    @Override protected void onResume() {
        super.onResume();
        if (web != null) {
            web.onResume();
            if (ready) web.evaluateJavascript("if(typeof islandResume==='function')islandResume()",null);
        }
    }
    @Override protected void onDestroy() {
        ready = false;
        io.shutdown();
        if (web != null) {
            root.removeView(web);
            web.removeJavascriptInterface("IslandFiles");
            web.destroy();
            web = null;
        }
        super.onDestroy();
    }
}

