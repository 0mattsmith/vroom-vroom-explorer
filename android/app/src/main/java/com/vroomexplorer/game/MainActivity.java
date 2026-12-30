package com.vroomexplorer.game;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.Intent;
import android.content.res.AssetManager;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.speech.tts.Voice;
import android.view.View;
import android.view.Window;
import android.view.WindowManager;
import android.webkit.ConsoleMessage;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;

public class MainActivity extends Activity {

    private static final String VIRTUAL_ORIGIN = "https://appassets.local";
    private static final String OTA_BASE_URL = "https://0mattsmith.github.io/vroom-vroom-explorer";
    private WebView webView;
    private final Handler mainHandler = new Handler(Looper.getMainLooper());
    private volatile int bundledBuild = 200;
    private volatile int otaBuild = 0;
    private volatile String installedVersionName = "2.0.0";
    private volatile boolean otaChecking = false;
    private TextToSpeech tts;
    private volatile boolean ttsReady = false;
    private final Object speechLock = new Object();
    private boolean ttsBusy = false;
    private String nextSpeechText = null;
    private int nextSpeechPrio = 0;
    private String preferredVoiceId = "";
    private long lastBackPressMs = 0;

    @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"})
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        requestWindowFeature(Window.FEATURE_NO_TITLE);
        Window win = getWindow();
        win.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON
                | WindowManager.LayoutParams.FLAG_FULLSCREEN);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            WindowManager.LayoutParams lp = win.getAttributes();
            lp.layoutInDisplayCutoutMode =
                    WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            win.setAttributes(lp);
        }
        hideSystemUI();

        initOtaState();
        initTts();

        webView = new WebView(this);
        webView.setFocusable(true);
        webView.setFocusableInTouchMode(true);
        webView.setBackgroundColor(Color.parseColor("#5ec8f2"));
        webView.setOverScrollMode(View.OVER_SCROLL_NEVER);
        webView.setVerticalScrollBarEnabled(false);
        webView.setHorizontalScrollBarEnabled(false);
        webView.setOnLongClickListener(new View.OnLongClickListener() {
            @Override
            public boolean onLongClick(View v) {
                return true; // Disable text-selection magnifier / callout for toddlers
            }
        });
        webView.setLongClickable(false);
        webView.setHapticFeedbackEnabled(false);
        webView.setOnTouchListener(new View.OnTouchListener() {
            @Override
            public boolean onTouch(View v, android.view.MotionEvent event) {
                if (v.getParent() != null) {
                    v.getParent().requestDisallowInterceptTouchEvent(true);
                }
                return false;
            }
        });

        WebSettings ws = webView.getSettings();
        ws.setJavaScriptEnabled(true);
        ws.setDomStorageEnabled(true);
        ws.setDatabaseEnabled(true);
        ws.setMediaPlaybackRequiresUserGesture(false);
        ws.setAllowFileAccess(false);
        ws.setAllowContentAccess(false);
        ws.setBuiltInZoomControls(false);
        ws.setDisplayZoomControls(false);
        ws.setSupportZoom(false);
        ws.setTextZoom(100);
        ws.setCacheMode(WebSettings.LOAD_NO_CACHE);

        webView.addJavascriptInterface(new TtsBridge(), "AndroidTTS");

        final AssetManager assets = getAssets();
        webView.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                return interceptAsset(assets, request.getUrl());
            }

            @SuppressWarnings("deprecation")
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, String url) {
                return interceptAsset(assets, Uri.parse(url));
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri u = request.getUrl();
                return !(u != null && VIRTUAL_ORIGIN.equals(u.getScheme() + "://" + u.getHost()));
            }

            @SuppressWarnings("deprecation")
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, String url) {
                return url == null || !url.startsWith(VIRTUAL_ORIGIN);
            }
        });

        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onConsoleMessage(ConsoleMessage consoleMessage) {
                return true;
            }
        });

        setContentView(webView);
        webView.loadUrl(VIRTUAL_ORIGIN + "/index.html");

        // Silent Over-The-Air update check 4 seconds after launch so Matt never needs USB/ADB
        mainHandler.postDelayed(new Runnable() {
            @Override
            public void run() {
                checkForOtaUpdate(false);
            }
        }, 4000);
    }

    private static String readStreamUtf8(InputStream is) throws IOException {
        ByteArrayOutputStream bos = new ByteArrayOutputStream();
        byte[] buf = new byte[8192];
        int n;
        while ((n = is.read(buf)) != -1) {
            bos.write(buf, 0, n);
        }
        return new String(bos.toByteArray(), "UTF-8");
    }

    private void initOtaState() {
        try {
            InputStream ais = getAssets().open("version.json");
            try {
                org.json.JSONObject bj = new org.json.JSONObject(readStreamUtf8(ais));
                bundledBuild = bj.optInt("build", 200);
                installedVersionName = bj.optString("version", "2.0.0");
            } finally {
                ais.close();
            }
        } catch (Throwable ignored) {
        }
        File otaVer = new File(new File(getFilesDir(), "ota_assets"), "version.json");
        if (otaVer.isFile()) {
            try {
                InputStream fis = new FileInputStream(otaVer);
                try {
                    org.json.JSONObject oj = new org.json.JSONObject(readStreamUtf8(fis));
                    int ob = oj.optInt("build", 0);
                    if (ob > bundledBuild) {
                        otaBuild = ob;
                        installedVersionName = oj.optString("version", installedVersionName);
                    } else {
                        // A newer or equal APK was installed: clean up older OTA cache
                        deleteRecursive(new File(getFilesDir(), "ota_assets"));
                        otaBuild = 0;
                    }
                } finally {
                    fis.close();
                }
            } catch (Throwable ignored) {
                otaBuild = 0;
            }
        }
    }

    private static void deleteRecursive(File f) {
        if (f == null || !f.exists()) return;
        if (f.isDirectory()) {
            File[] kids = f.listFiles();
            if (kids != null) {
                for (File k : kids) deleteRecursive(k);
            }
        }
        //noinspection ResultOfMethodCallIgnored
        f.delete();
    }

    private void notifyJsUpdateStatus(final String msg, final boolean isLink, final String linkUrl) {
        mainHandler.post(new Runnable() {
            @Override
            public void run() {
                if (webView == null || Build.VERSION.SDK_INT < Build.VERSION_CODES.KITKAT) return;
                String safeMsg = org.json.JSONObject.quote(msg == null ? "" : msg);
                String safeUrl = org.json.JSONObject.quote(linkUrl == null ? "" : linkUrl);
                webView.evaluateJavascript(
                        "if(window.G&&G.onUpdateStatus)G.onUpdateStatus(" + safeMsg + "," + isLink + "," + safeUrl + ");",
                        null);
            }
        });
    }

    private void checkForOtaUpdate(final boolean manual) {
        if (otaChecking) {
            if (manual) notifyJsUpdateStatus("Checking for updates...", false, "");
            return;
        }
        otaChecking = true;
        if (manual) notifyJsUpdateStatus("Checking GitHub for updates...", false, "");

        new Thread(new Runnable() {
            @Override
            public void run() {
                try {
                    String verUrl = OTA_BASE_URL + "/version.json?t=" + System.currentTimeMillis();
                    byte[] verBytes = downloadBytes(verUrl);
                    org.json.JSONObject remote = new org.json.JSONObject(new String(verBytes, "UTF-8"));
                    int remoteBuild = remote.optInt("build", 0);
                    final String remoteVer = remote.optString("version", "");
                    String baseUrl = remote.optString("baseUrl", OTA_BASE_URL);
                    if (baseUrl.endsWith("/")) baseUrl = baseUrl.substring(0, baseUrl.length() - 1);
                    final String apkUrl = remote.optString("apkUrl", "");

                    int curBuild = Math.max(bundledBuild, otaBuild);
                    if (remoteBuild <= curBuild) {
                        if (manual) {
                            notifyJsUpdateStatus("Up to date! (v" + installedVersionName + ")", false, "");
                        }
                        return;
                    }

                    if (manual) {
                        notifyJsUpdateStatus("Downloading update v" + remoteVer + "...", false, "");
                    }

                    org.json.JSONArray files = remote.optJSONArray("files");
                    if (files == null || files.length() == 0) {
                        if (manual && !apkUrl.isEmpty()) {
                            notifyJsUpdateStatus("New version v" + remoteVer + " available! Tap to download APK", true, apkUrl);
                        }
                        return;
                    }

                    File staging = new File(getFilesDir(), "ota_staging");
                    deleteRecursive(staging);
                    //noinspection ResultOfMethodCallIgnored
                    staging.mkdirs();

                    for (int i = 0; i < files.length(); i++) {
                        String rel = files.getString(i);
                        if (rel == null || rel.isEmpty() || rel.contains("..") || rel.startsWith("/")) {
                            continue;
                        }
                        byte[] data = downloadBytes(baseUrl + "/" + rel + "?t=" + remoteBuild);
                        if (data == null || data.length == 0) {
                            throw new IOException("Empty asset: " + rel);
                        }
                        File dest = new File(staging, rel);
                        File parent = dest.getParentFile();
                        if (parent != null && !parent.exists()) {
                            //noinspection ResultOfMethodCallIgnored
                            parent.mkdirs();
                        }
                        FileOutputStream fos = new FileOutputStream(dest);
                        try {
                            fos.write(data);
                        } finally {
                            fos.close();
                        }
                    }

                    // Ensure exact version.json is persisted in staging
                    File stagedVer = new File(staging, "version.json");
                    FileOutputStream vfos = new FileOutputStream(stagedVer);
                    try {
                        vfos.write(verBytes);
                    } finally {
                        vfos.close();
                    }

                    // Atomic swap staging -> ota_assets
                    File live = new File(getFilesDir(), "ota_assets");
                    File backup = new File(getFilesDir(), "ota_backup");
                    deleteRecursive(backup);
                    if (live.exists()) {
                        //noinspection ResultOfMethodCallIgnored
                        live.renameTo(backup);
                    }
                    if (!staging.renameTo(live)) {
                        throw new IOException("Could not activate OTA assets");
                    }
                    deleteRecursive(backup);
                    otaBuild = remoteBuild;
                    installedVersionName = remoteVer;

                    mainHandler.post(new Runnable() {
                        @Override
                        public void run() {
                            if (webView == null) return;
                            Toast.makeText(MainActivity.this,
                                    "Updated to Vroom Vroom Explorer v" + remoteVer + "!",
                                    Toast.LENGTH_LONG).show();
                            notifyJsUpdateStatus("Updated to v" + remoteVer + "! Reloading...", false, "");
                            if (manual) {
                                webView.loadUrl(VIRTUAL_ORIGIN + "/index.html");
                            } else if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.KITKAT) {
                                // Only hot-reload immediately if on Title/Map (never interrupt mid-drive!)
                                webView.evaluateJavascript(
                                        "(window.G && G.scene === G.Play) ? 'playing' : 'idle'",
                                        new android.webkit.ValueCallback<String>() {
                                            @Override
                                            public void onReceiveValue(String v) {
                                                if (webView != null && (v == null || !v.contains("playing"))) {
                                                    webView.loadUrl(VIRTUAL_ORIGIN + "/index.html");
                                                }
                                            }
                                        });
                            }
                        }
                    });
                } catch (Throwable e) {
                    if (manual) {
                        notifyJsUpdateStatus("Could not reach update server — check Wi-Fi.", false, "");
                    }
                } finally {
                    otaChecking = false;
                }
            }
        }, "VroomOtaUpdater").start();
    }

    private static byte[] downloadBytes(String urlStr) throws IOException {
        HttpURLConnection conn = (HttpURLConnection) new URL(urlStr).openConnection();
        conn.setConnectTimeout(10000);
        conn.setReadTimeout(25000);
        conn.setUseCaches(false);
        conn.setRequestProperty("Cache-Control", "no-cache");
        conn.setInstanceFollowRedirects(true);
        try {
            int code = conn.getResponseCode();
            if (code < 200 || code >= 300) {
                throw new IOException("HTTP " + code);
            }
            InputStream is = conn.getInputStream();
            try {
                ByteArrayOutputStream bos = new ByteArrayOutputStream();
                byte[] buf = new byte[8192];
                int n;
                while ((n = is.read(buf)) != -1) {
                    bos.write(buf, 0, n);
                }
                return bos.toByteArray();
            } finally {
                is.close();
            }
        } finally {
            conn.disconnect();
        }
    }

    private WebResourceResponse interceptAsset(AssetManager assets, Uri uri) {
        if (uri == null) return null;
        String origin = uri.getScheme() + "://" + uri.getHost();
        if (!VIRTUAL_ORIGIN.equals(origin)) return null;
        String path = uri.getPath();
        if (path == null || path.isEmpty() || "/".equals(path)) {
            path = "index.html";
        } else if (path.startsWith("/")) {
            path = path.substring(1);
        }
        if (path.contains("..")) return null;
        try {
            InputStream is = null;
            if (otaBuild > bundledBuild) {
                File otaFile = new File(new File(getFilesDir(), "ota_assets"), path);
                if (otaFile.isFile()) {
                    is = new FileInputStream(otaFile);
                }
            }
            if (is == null) {
                is = assets.open(path);
            }
            String mime = guessMime(path);
            String encoding = mime.startsWith("text/") || mime.contains("javascript") || mime.contains("json") || mime.contains("svg")
                    ? "UTF-8" : null;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
                Map<String, String> headers = new HashMap<String, String>();
                headers.put("Access-Control-Allow-Origin", "*");
                headers.put("Cache-Control", "no-store");
                return new WebResourceResponse(mime, encoding, 200, "OK", headers, is);
            }
            return new WebResourceResponse(mime, encoding, is);
        } catch (IOException e) {
            return null;
        }
    }

    private static String guessMime(String path) {
        String p = path.toLowerCase(Locale.ROOT);
        if (p.endsWith(".html")) return "text/html";
        if (p.endsWith(".js")) return "application/javascript";
        if (p.endsWith(".css")) return "text/css";
        if (p.endsWith(".json")) return "application/json";
        if (p.endsWith(".svg")) return "image/svg+xml";
        if (p.endsWith(".ttf")) return "font/ttf";
        if (p.endsWith(".png")) return "image/png";
        if (p.endsWith(".jpg") || p.endsWith(".jpeg")) return "image/jpeg";
        return "application/octet-stream";
    }

    private void initTts() {
        try {
            tts = new TextToSpeech(getApplicationContext(), new TextToSpeech.OnInitListener() {
                @Override
                public void onInit(int status) {
                    if (status == TextToSpeech.SUCCESS && tts != null) {
                        int r = tts.setLanguage(Locale.UK);
                        if (r == TextToSpeech.LANG_MISSING_DATA || r == TextToSpeech.LANG_NOT_SUPPORTED) {
                            r = tts.setLanguage(Locale.ENGLISH);
                        }
                        if (r == TextToSpeech.LANG_MISSING_DATA || r == TextToSpeech.LANG_NOT_SUPPORTED) {
                            tts.setLanguage(Locale.US);
                        }
                        // Natural 1.0 pitch avoids Android DSP formant distortion ("robotic/chipmunk" tone)
                        tts.setSpeechRate(0.95f);
                        tts.setPitch(1.0f);
                        selectBestAndroidVoice(preferredVoiceId);
                        tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                            @Override
                            public void onStart(String utteranceId) {
                                synchronized (speechLock) {
                                    ttsBusy = true;
                                }
                            }

                            @Override
                            public void onDone(String utteranceId) {
                                advanceQueue();
                            }

                            @Override
                            @SuppressWarnings("deprecation")
                            public void onError(String utteranceId) {
                                advanceQueue();
                            }

                            @Override
                            public void onError(String utteranceId, int errorCode) {
                                advanceQueue();
                            }
                        });
                        ttsReady = true;
                        advanceQueue();
                    }
                }
            });
        } catch (Throwable ignored) {
            ttsReady = false;
        }
    }

    private int scoreAndroidVoice(Voice v) {
        if (v == null || v.getLocale() == null) return -9999;
        Locale loc = v.getLocale();
        String lang = loc.getLanguage() == null ? "" : loc.getLanguage().toLowerCase(Locale.ROOT);
        if (!lang.startsWith("en")) return -9999;
        SetFeaturesCheck:
        if (v.getFeatures() != null && v.getFeatures().contains("notInstalled")) return -9999;

        String country = loc.getCountry() == null ? "" : loc.getCountry().toUpperCase(Locale.ROOT);
        String name = v.getName() == null ? "" : v.getName().toLowerCase(Locale.ROOT);
        int sc = 0;
        if ("GB".equals(country) || name.contains("en-gb") || name.contains("en_gb") || name.contains("gbr")) sc += 650;
        else if ("AU".equals(country) || "IE".equals(country)) sc += 220;
        else sc += 40;

        // Higher quality neural/enhanced voices sound vastly warmer and more realistic
        sc += v.getQuality(); // VERY_HIGH=500, HIGH=400, NORMAL=300, LOW=200
        if (v.getLatency() <= Voice.LATENCY_NORMAL) sc += 30;

        String[] fem = new String[]{"amy", "emma", "sonia", "libby", "hazel", "serena", "kate", "martha",
                "salli", "joanna", "kendra", "ivy", "kimberly", "female", "gba", "gbc", "sfg", "tpf", "f0", "wavenet-a", "wavenet-c", "neural"};
        String[] male = new String[]{"brian", "arthur", "ryan", "george", "daniel", "matthew", "joey",
                "justin", "male", "gbb", "gbd", "rjs", "iom", "m0"};
        for (String k : fem) {
            if (name.contains(k)) { sc += 260; break; }
        }
        for (String k : male) {
            if (name.contains(k)) { sc -= 240; break; }
        }
        return sc;
    }

    private void selectBestAndroidVoice(String wantedId) {
        if (tts == null || Build.VERSION.SDK_INT < Build.VERSION_CODES.LOLLIPOP) return;
        try {
            java.util.Set<Voice> voices = tts.getVoices();
            if (voices == null || voices.isEmpty()) return;
            if (wantedId != null && !wantedId.trim().isEmpty()) {
                for (Voice v : voices) {
                    if (wantedId.equals(v.getName())) {
                        tts.setVoice(v);
                        return;
                    }
                }
            }
            Voice best = null;
            int bestScore = -9999;
            for (Voice v : voices) {
                int sc = scoreAndroidVoice(v);
                if (sc > bestScore) {
                    bestScore = sc;
                    best = v;
                }
            }
            if (best != null) {
                tts.setVoice(best);
            }
        } catch (Throwable ignored) {
        }
    }

    private String friendlyVoiceLabel(Voice v) {
        Locale loc = v.getLocale();
        String region = loc != null && !loc.getCountry().isEmpty() ? loc.getCountry().toUpperCase(Locale.ROOT) : "EN";
        String qual = v.getQuality() >= Voice.QUALITY_VERY_HIGH ? "Natural HD"
                : v.getQuality() >= Voice.QUALITY_HIGH ? "High Quality" : "Standard";
        String raw = v.getName();
        String shortName = raw.length() > 28 ? raw.substring(raw.length() - 28) : raw;
        return region + " - " + shortName + " (" + qual + ")" + (v.isNetworkConnectionRequired() ? " [Wi-Fi]" : "");
    }

    private void advanceQueue() {
        String toSpeak = null;
        synchronized (speechLock) {
            if (nextSpeechText != null) {
                toSpeak = nextSpeechText;
                nextSpeechText = null;
                nextSpeechPrio = 0;
                ttsBusy = true;
            } else {
                ttsBusy = false;
            }
        }
        if (toSpeak != null) {
            speakImmediate(toSpeak);
        }
    }

    private void speakImmediate(String text) {
        if (tts == null || text == null || text.trim().isEmpty()) {
            synchronized (speechLock) { ttsBusy = false; }
            return;
        }
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
                tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, "vroom_" + System.nanoTime());
            } else {
                HashMap<String, String> params = new HashMap<String, String>();
                params.put(TextToSpeech.Engine.KEY_PARAM_UTTERANCE_ID, "vroom_" + System.nanoTime());
                //noinspection deprecation
                tts.speak(text, TextToSpeech.QUEUE_FLUSH, params);
            }
        } catch (Throwable ignored) {
            synchronized (speechLock) { ttsBusy = false; }
        }
    }

    public final class TtsBridge {
        @JavascriptInterface
        public void speak(final String text, final int priority) {
            if (text == null || text.trim().isEmpty()) return;
            final int prio = priority <= 0 ? 1 : priority;
            boolean speakNow = false;
            synchronized (speechLock) {
                boolean active = ttsBusy || (tts != null && ttsReady && tts.isSpeaking());
                if (!ttsReady || active) {
                    // Never interrupt an active line; hold at most one next phrase by priority
                    if (nextSpeechText == null || prio >= nextSpeechPrio) {
                        nextSpeechText = text;
                        nextSpeechPrio = prio;
                    }
                } else {
                    ttsBusy = true;
                    speakNow = true;
                }
            }
            if (speakNow) {
                speakImmediate(text);
            }
        }

        @JavascriptInterface
        public boolean isSpeaking() {
            synchronized (speechLock) {
                return ttsBusy || nextSpeechText != null || (tts != null && ttsReady && tts.isSpeaking());
            }
        }

        @JavascriptInterface
        public void setVoice(final String voiceId) {
            preferredVoiceId = voiceId == null ? "" : voiceId;
            if (ttsReady) {
                selectBestAndroidVoice(preferredVoiceId);
            }
        }

        @JavascriptInterface
        public String listVoicesJson() {
            if (tts == null || !ttsReady || Build.VERSION.SDK_INT < Build.VERSION_CODES.LOLLIPOP) return "[]";
            try {
                java.util.Set<Voice> voices = tts.getVoices();
                if (voices == null) return "[]";
                java.util.List<Voice> list = new java.util.ArrayList<Voice>();
                for (Voice v : voices) {
                    if (scoreAndroidVoice(v) > -5000) list.add(v);
                }
                java.util.Collections.sort(list, new java.util.Comparator<Voice>() {
                    @Override
                    public int compare(Voice a, Voice b) {
                        return scoreAndroidVoice(b) - scoreAndroidVoice(a);
                    }
                });
                org.json.JSONArray arr = new org.json.JSONArray();
                for (Voice v : list) {
                    org.json.JSONObject o = new org.json.JSONObject();
                    o.put("id", v.getName());
                    o.put("label", friendlyVoiceLabel(v));
                    arr.put(o);
                }
                return arr.toString();
            } catch (Throwable e) {
                return "[]";
            }
        }

        @JavascriptInterface
        public void stop() {
            synchronized (speechLock) {
                nextSpeechText = null;
                nextSpeechPrio = 0;
                ttsBusy = false;
            }
            if (tts != null) {
                try { tts.stop(); } catch (Throwable ignored) {}
            }
        }

        @JavascriptInterface
        public void checkForUpdates(final boolean manual) {
            checkForOtaUpdate(manual);
        }

        @JavascriptInterface
        public String getInstalledVersion() {
            return installedVersionName;
        }

        @JavascriptInterface
        public void openExternalUrl(final String url) {
            if (url == null || !url.startsWith("https://")) return;
            mainHandler.post(new Runnable() {
                @Override
                public void run() {
                    try {
                        Intent intent = new Intent(Intent.ACTION_VIEW, Uri.parse(url));
                        startActivity(intent);
                    } catch (Throwable ignored) {}
                }
            });
        }
    }

    private void hideSystemUI() {
        View decor = getWindow().getDecorView();
        decor.setSystemUiVisibility(
                View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                        | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                        | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                        | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                        | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                        | View.SYSTEM_UI_FLAG_FULLSCREEN);
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) hideSystemUI();
    }

    @Override
    protected void onResume() {
        super.onResume();
        hideSystemUI();
        if (webView != null) {
            webView.onResume();
            webView.resumeTimers();
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.KITKAT) {
                webView.evaluateJavascript(
                        "if(window.G&&G.audio&&G.audio.ctx&&G.audio.ctx.state==='suspended')G.audio.ctx.resume();",
                        null);
            }
        }
    }

    @Override
    protected void onPause() {
        synchronized (speechLock) {
            nextSpeechText = null;
            nextSpeechPrio = 0;
            ttsBusy = false;
        }
        if (tts != null) {
            try { tts.stop(); } catch (Throwable ignored) {}
        }
        if (webView != null) {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.KITKAT) {
                webView.evaluateJavascript(
                        "if(window.G&&G.audio&&G.audio.ctx)G.audio.ctx.suspend();",
                        null);
            }
            webView.onPause();
        }
        super.onPause();
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        // Toddler-friendly back button: navigates gently within the game instead of quitting on an accidental tap
        if (webView != null && Build.VERSION.SDK_INT >= Build.VERSION_CODES.KITKAT) {
            webView.evaluateJavascript(
                    "(function(){"
                            + "if(!window.G)return 'exit';"
                            + "if(G.parentOpen){var b=document.getElementById('pSave');if(b)b.click();return 'handled';}"
                            + "if(G.scene===G.Play&&G.Play.pit){G.Play.pit=null;return 'handled';}"
                            + "if(G.scene===G.Play||G.scene===G.Garage){G.setScene(G.MapScene);return 'handled';}"
                            + "if(G.scene===G.MapScene){G.setScene(G.Title);return 'handled';}"
                            + "return 'title';"
                            + "})()",
                    new android.webkit.ValueCallback<String>() {
                        @Override
                        public void onReceiveValue(String value) {
                            if (value != null && value.contains("handled")) return;
                            long now = System.currentTimeMillis();
                            if (now - lastBackPressMs < 2000) {
                                finish();
                            } else {
                                lastBackPressMs = now;
                                Toast.makeText(MainActivity.this, "Press Back again to exit", Toast.LENGTH_SHORT).show();
                            }
                        }
                    });
            return;
        }
        super.onBackPressed();
    }

    @Override
    protected void onDestroy() {
        if (tts != null) {
            try {
                tts.stop();
                tts.shutdown();
            } catch (Throwable ignored) {}
            tts = null;
        }
        if (webView != null) {
            webView.destroy();
            webView = null;
        }
        super.onDestroy();
    }
}
