package com.ghoul.hesabat;

import android.app.Activity;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.ParcelFileDescriptor;
import android.util.Base64;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.Charset;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.text.SimpleDateFormat;
import java.util.Arrays;
import java.util.Comparator;
import java.util.Date;

public class MainActivity extends Activity {

    private static final int REQ_SAVE_JSON = 11;
    private static final int REQ_OPEN_JSON = 12;
    private static final int REQ_SAVE_PDF = 13;
    private static final int REQ_SAVE_FILE = 14;
    /* 2.13: how many dated snapshots we keep beside the one-step previous file */
    private static final int SNAP_MAX = 10;
    private static final Charset UTF8 = Charset.forName("UTF-8");

    private WebView web;
    private FrameLayout root;
    private final Handler ui = new Handler(Looper.getMainLooper());

    private String pendingJson;
    private byte[] pendingBytes;
    private File pendingFile;
    private String pendingName;
    private long pausedAt = 0L;
    private boolean pdfBusy = false;

    /* ---------------- lifecycle ---------------- */

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        root = new FrameLayout(this);
        root.setBackgroundColor(Color.rgb(242, 245, 244));

        web = new WebView(this);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(true);
        s.setAllowContentAccess(true);
        s.setSupportZoom(false);
        s.setBuiltInZoomControls(false);
        s.setDisplayZoomControls(false);
        s.setUseWideViewPort(false);
        s.setLoadWithOverviewMode(false);
        s.setTextZoom(100);
        s.setMediaPlaybackRequiresUserGesture(true);
        web.setBackgroundColor(Color.rgb(242, 245, 244));
        /* 2.11: no scrollbars and no overscroll, so the page cannot be dragged around */
        web.setHorizontalScrollBarEnabled(false);
        web.setVerticalScrollBarEnabled(false);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.addJavascriptInterface(new Bridge(), "Native");
        web.setWebViewClient(new WebViewClient());

        root.addView(web, new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        setContentView(root);

        /* 2.11: the WebView fills the window. While the window keeps clear of the system bars
           the insets arrive already consumed and we add nothing, so the layout is exactly the
           one that shipped before. On a device that draws edge to edge they arrive unconsumed,
           and we pad the root by the bars, the cutout and the keyboard so the page still fits
           the screen and never has to pan. */
        root.setOnApplyWindowInsetsListener(new View.OnApplyWindowInsetsListener() {
            @Override
            public WindowInsets onApplyWindowInsets(View v, WindowInsets insets) {
                if (insets.isConsumed()) {
                    v.setPadding(0, 0, 0, 0);
                    return insets;
                }
                int l, t, r, b;
                if (Build.VERSION.SDK_INT >= 30) {
                    android.graphics.Insets bars = insets.getInsets(
                            WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
                    android.graphics.Insets ime = insets.getInsets(WindowInsets.Type.ime());
                    l = bars.left; t = bars.top; r = bars.right;
                    b = Math.max(bars.bottom, ime.bottom);
                } else {
                    l = insets.getSystemWindowInsetLeft();
                    t = insets.getSystemWindowInsetTop();
                    r = insets.getSystemWindowInsetRight();
                    b = insets.getSystemWindowInsetBottom();
                }
                v.setPadding(l, t, r, b);
                return insets;
            }
        });

        web.loadUrl("file:///android_asset/index.html");
    }

    @Override
    protected void onPause() {
        super.onPause();
        pausedAt = System.currentTimeMillis();
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (pausedAt > 0 && System.currentTimeMillis() - pausedAt > 30000L && web != null) {
            web.evaluateJavascript("window.onAppLock&&window.onAppLock()", null);
        }
    }

    @Override
    public void onBackPressed() {
        if (web == null) {
            super.onBackPressed();
            return;
        }
        web.evaluateJavascript(
                "(function(){try{return window.onAndroidBack?window.onAndroidBack():false}catch(e){return false}})()",
                new ValueCallback<String>() {
                    @Override
                    public void onReceiveValue(String value) {
                        if (!"true".equals(value)) {
                            MainActivity.super.onBackPressed();
                        }
                    }
                });
    }

    /* ---------------- files ---------------- */

    private File dataFile() { return new File(getFilesDir(), "hesabat-data.json"); }
    private File bakFile() { return new File(getFilesDir(), "hesabat-data.prev.json"); }
    private File incomingFile() { return new File(getCacheDir(), "hesabat-incoming.json"); }

    /* 2.13: dated snapshots, oldest first (the timestamp in the name sorts) */
    private File[] snapFiles() {
        File[] all = getFilesDir().listFiles(new java.io.FilenameFilter() {
            @Override public boolean accept(File dir, String name) {
                return name.startsWith("hesabat-snap-") && name.endsWith(".json");
            }
        });
        if (all == null) { return new File[0]; }
        Arrays.sort(all, new Comparator<File>() {
            @Override public int compare(File a, File b) { return a.getName().compareTo(b.getName()); }
        });
        return all;
    }

    private File snapFile(String name) {
        if (name == null) { return null; }
        if ("hesabat-data.prev.json".equals(name)) { return bakFile(); }
        if (!name.startsWith("hesabat-snap-") || !name.endsWith(".json")) { return null; }
        if (!name.matches("hesabat-snap-\\d{8}-\\d{6}(-\\d+)?\\.json")) { return null; }
        if (name.indexOf('/') >= 0 || name.indexOf("..") >= 0) { return null; }
        return new File(getFilesDir(), name);
    }

    /* one snapshot per distinct state, newest last, the oldest pruned away */
    private void writeSnapshot(String text) {
        try {
            File[] have = snapFiles();
            if (have.length > 0) {
                try { if (readText(have[have.length - 1]).equals(text)) { return; } } catch (Exception ignored) { }
            }
            String stamp = new SimpleDateFormat("yyyyMMdd-HHmmss").format(new Date());
            File f = new File(getFilesDir(), "hesabat-snap-" + stamp + ".json");
            /* 2.16: a second save inside the same second gets its own file */
            for (int n = 2; f.exists() && n < 100; n++) {
                f = new File(getFilesDir(), "hesabat-snap-" + stamp + "-" + n + ".json");
            }
            writeText(f, text);
            File[] now = snapFiles();
            for (int i = 0; i < now.length - SNAP_MAX; i++) { now[i].delete(); }
        } catch (Exception ignored) { }
    }

    private static String readText(File f) throws Exception {
        if (!f.exists()) { return ""; }
        FileInputStream in = new FileInputStream(f);
        try {
            ByteArrayOutputStream bos = new ByteArrayOutputStream();
            byte[] buf = new byte[8192];
            int n;
            while ((n = in.read(buf)) > 0) { bos.write(buf, 0, n); }
            return new String(bos.toByteArray(), UTF8);
        } finally {
            try { in.close(); } catch (Exception ignored) { }
        }
    }

    private static void writeText(File f, String text) throws Exception {
        FileOutputStream out = new FileOutputStream(f);
        try {
            out.write(text.getBytes(UTF8));
            out.flush();
        } finally {
            try { out.close(); } catch (Exception ignored) { }
        }
    }

    private static byte[] readBytes(InputStream in, int max) throws Exception {
        ByteArrayOutputStream bos = new ByteArrayOutputStream();
        byte[] buf = new byte[8192];
        int n;
        while ((n = in.read(buf)) > 0) {
            bos.write(buf, 0, n);
            if (bos.size() > max) { throw new Exception("file too large"); }
        }
        return bos.toByteArray();
    }

    private void callback(final String kind, final String payload) {
        if ("pdf".equals(kind) || "file".equals(kind)) { pdfBusy = false; }
        final String js = "window.onBridge&&window.onBridge(" + JSONObject.quote(kind) + "," +
                JSONObject.quote(payload) + ");";
        ui.post(new Runnable() {
            @Override public void run() {
                if (web != null) { web.evaluateJavascript(js, null); }
            }
        });
    }

    private void startPicker(final Intent intent, final int code, final String kind) {
        ui.post(new Runnable() {
            @Override public void run() {
                try {
                    startActivityForResult(intent, code);
                } catch (Exception e) {
                    callback(kind, "error:" + e.getMessage());
                }
            }
        });
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        Uri uri = (data != null) ? data.getData() : null;

        if (requestCode == REQ_SAVE_JSON) {
            String json = pendingJson;
            pendingJson = null;
            if (resultCode != RESULT_OK || uri == null || json == null) {
                callback("backup", "cancel");
                return;
            }
            try {
                OutputStream os = getContentResolver().openOutputStream(uri);
                if (os == null) { throw new Exception("cannot open output"); }
                os.write(json.getBytes(UTF8));
                os.flush();
                os.close();
                callback("backup", "ok");
            } catch (Exception e) {
                callback("backup", "error:" + e.getMessage());
            }
            return;
        }

        if (requestCode == REQ_OPEN_JSON) {
            if (resultCode != RESULT_OK || uri == null) {
                callback("restore", "cancel");
                return;
            }
            try {
                InputStream is = getContentResolver().openInputStream(uri);
                if (is == null) { throw new Exception("cannot open input"); }
                byte[] bytes = readBytes(is, 32 * 1024 * 1024);
                is.close();
                writeText(incomingFile(), new String(bytes, UTF8));
                callback("restore", "ok");
            } catch (Exception e) {
                callback("restore", "error:" + e.getMessage());
            }
            return;
        }

        if (requestCode == REQ_SAVE_PDF) {
            File f = pendingFile;
            pendingFile = null;
            if (resultCode != RESULT_OK || uri == null || f == null) {
                if (f != null && f.exists()) { f.delete(); }
                callback("pdf", "cancel");
                return;
            }
            try {
                InputStream is = new FileInputStream(f);
                OutputStream os = getContentResolver().openOutputStream(uri);
                if (os == null) { throw new Exception("cannot open output"); }
                byte[] buf = new byte[8192];
                int n;
                while ((n = is.read(buf)) > 0) { os.write(buf, 0, n); }
                os.flush();
                os.close();
                is.close();
                f.delete();
                callback("pdf", "ok");
            } catch (Exception e) {
                callback("pdf", "error:" + e.getMessage());
            }
            return;
        }

        if (requestCode == REQ_SAVE_FILE) {
            byte[] bytes = pendingBytes;
            pendingBytes = null;
            if (resultCode != RESULT_OK || uri == null || bytes == null) {
                callback("file", "cancel");
                return;
            }
            try {
                OutputStream os = getContentResolver().openOutputStream(uri);
                if (os == null) { throw new Exception("cannot open output"); }
                os.write(bytes);
                os.flush();
                os.close();
                callback("file", "ok");
            } catch (Exception e) {
                callback("file", "error:" + e.getMessage());
            }
        }
    }

    /* ---------------- pdf ---------------- */

    /* ---------------- pin ---------------- */

    private SharedPreferences prefs() {
        return getSharedPreferences("hesabat", MODE_PRIVATE);
    }

    private static String hashPin(String pin, String salt) throws Exception {
        MessageDigest md = MessageDigest.getInstance("SHA-256");
        md.update((salt + "|" + pin).getBytes(UTF8));
        return Base64.encodeToString(md.digest(), Base64.NO_WRAP);
    }

    /* ---------------- bridge ---------------- */

    public class Bridge {

        @JavascriptInterface
        public String loadData() {
            try { return readText(dataFile()); } catch (Exception e) { return ""; }
        }

        @JavascriptInterface
        public String saveData(String json) {
            try {
                new JSONObject(json);
                File f = dataFile();
                if (f.exists() && f.length() > 2) {
                    String old = readText(f);
                    try { writeText(bakFile(), old); } catch (Exception ignored) { }
                    writeSnapshot(old);
                }
                File tmp = new File(getFilesDir(), "hesabat-data.tmp");
                writeText(tmp, json);
                if (f.exists() && !f.delete()) { return "err:delete"; }
                if (!tmp.renameTo(f)) { return "err:rename"; }
                return "ok";
            } catch (Exception e) {
                return "err:" + e.getMessage();
            }
        }

        @JavascriptInterface
        public String hasPin() {
            return prefs().getString("pin_hash", "").length() > 0 ? "1" : "0";
        }

        @JavascriptInterface
        public String setPin(String pin) {
            try {
                byte[] saltBytes = new byte[16];
                new SecureRandom().nextBytes(saltBytes);
                String salt = Base64.encodeToString(saltBytes, Base64.NO_WRAP);
                String hash = hashPin(pin, salt);
                prefs().edit().putString("pin_salt", salt).putString("pin_hash", hash).apply();
                return "ok";
            } catch (Exception e) {
                return "err:" + e.getMessage();
            }
        }

        @JavascriptInterface
        public String verifyPin(String pin) {
            try {
                String salt = prefs().getString("pin_salt", "");
                String hash = prefs().getString("pin_hash", "");
                if (salt.length() == 0 || hash.length() == 0) { return "0"; }
                return hashPin(pin, salt).equals(hash) ? "1" : "0";
            } catch (Exception e) {
                return "0";
            }
        }

        @JavascriptInterface
        public String clearPin(String pin) {
            if (!"1".equals(verifyPin(pin))) { return "err"; }
            prefs().edit().remove("pin_salt").remove("pin_hash").apply();
            return "ok";
        }

        @JavascriptInterface
        public String backup(String json, String name) {
            pendingJson = json;
            Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT);
            i.addCategory(Intent.CATEGORY_OPENABLE);
            i.setType("application/json");
            i.putExtra(Intent.EXTRA_TITLE, name);
            startPicker(i, REQ_SAVE_JSON, "backup");
            return "started";
        }

        @JavascriptInterface
        public String restore() {
            Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT);
            i.addCategory(Intent.CATEGORY_OPENABLE);
            i.setType("*/*");
            startPicker(i, REQ_OPEN_JSON, "restore");
            return "started";
        }

        @JavascriptInterface
        public String takeRestore() {
            try { return readText(incomingFile()); } catch (Exception e) { return ""; }
        }

        @JavascriptInterface
        public String snaps() {
            JSONArray out = new JSONArray();
            File[] list = snapFiles();
            for (int i = list.length - 1; i >= 0; i--) {
                try {
                    JSONObject o = new JSONObject();
                    o.put("n", list[i].getName());
                    o.put("t", list[i].lastModified());
                    o.put("z", list[i].length());
                    out.put(o);
                } catch (Exception ignored) { }
            }
            File pv = bakFile();
            if (pv.exists() && pv.length() > 2) {
                try {
                    JSONObject o = new JSONObject();
                    o.put("n", "hesabat-data.prev.json");
                    o.put("t", pv.lastModified());
                    o.put("z", pv.length());
                    out.put(o);
                } catch (Exception ignored) { }
            }
            return out.toString();
        }

        @JavascriptInterface
        public String readSnap(String name) {
            File f = snapFile(name);
            if (f == null) { return ""; }
            try { return readText(f); } catch (Exception e) { return ""; }
        }

        @JavascriptInterface
        public String restoreSnap(String name) {
            File src = snapFile(name);
            if (src == null) { return "err:not found"; }
            try {
                String text = readText(src);
                new JSONObject(text);
                File data = dataFile();
                if (data.exists() && data.length() > 2) {
                    try { writeText(bakFile(), readText(data)); } catch (Exception ignored) { }
                }
                File tmp = new File(getFilesDir(), "hesabat-data.tmp");
                writeText(tmp, text);
                if (data.exists() && !data.delete()) { return "err:delete"; }
                if (!tmp.renameTo(data)) { return "err:rename"; }
                if (!readText(data).equals(text)) { return "err:verify"; }
                return "ok";
            } catch (Exception e) {
                return "err:" + e.getMessage();
            }
        }

        @JavascriptInterface
        public String hasPrev() {
            File f = bakFile();
            return (f.exists() && f.length() > 2) ? "1" : "0";
        }

        @JavascriptInterface
        public String restorePrev() {
            try {
                File f = bakFile();
                if (!f.exists() || f.length() < 3) { return "err"; }
                String text = readText(f);
                new JSONObject(text);
                writeText(dataFile(), text);
                return "ok";
            } catch (Exception e) {
                return "err:" + e.getMessage();
            }
        }

        @JavascriptInterface
        public String exportPdf(String specJson, String name) {
            if (pdfBusy) { return "err:busy"; }
            pdfBusy = true;
            try {
                File pdfFile = new File(getCacheDir(), "hesabat-report-" + System.currentTimeMillis() + ".pdf");
                PdfReport r = new PdfReport();
                if (!r.render(pdfFile, specJson)) { pdfBusy = false; return "err:render"; }
                pendingFile = pdfFile;
                pendingName = name;
                Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT);
                i.addCategory(Intent.CATEGORY_OPENABLE);
                i.setType("application/pdf");
                i.putExtra(Intent.EXTRA_TITLE, name);
                startPicker(i, REQ_SAVE_PDF, "pdf");
                return "started";
            } catch (Exception e) {
                pdfBusy = false;
                return "err:" + e.getMessage();
            }
        }

        @JavascriptInterface
        public String saveFile(String base64, String name, String mime) {
            try {
                pendingBytes = Base64.decode(base64, Base64.DEFAULT);
                Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT);
                i.addCategory(Intent.CATEGORY_OPENABLE);
                i.setType(mime);
                i.putExtra(Intent.EXTRA_TITLE, name);
                startPicker(i, REQ_SAVE_FILE, "file");
                return "started";
            } catch (Exception e) {
                return "err:" + e.getMessage();
            }
        }

        @JavascriptInterface
        public String dial(String phone) {
            try {
                final Intent i = new Intent(Intent.ACTION_DIAL);
                i.setData(Uri.parse("tel:" + phone.replaceAll("[^0-9+]", "")));
                ui.post(new Runnable() {
                    @Override public void run() {
                        try { startActivity(i); } catch (Exception ignored) { }
                    }
                });
                return "ok";
            } catch (Exception e) {
                return "err";
            }
        }

        @JavascriptInterface
        public void toast(final String msg) {
            ui.post(new Runnable() {
                @Override public void run() {
                    Toast.makeText(MainActivity.this, msg, Toast.LENGTH_SHORT).show();
                }
            });
        }
    }
}
