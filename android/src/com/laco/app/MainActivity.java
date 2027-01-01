package com.laco.app;

import android.Manifest;
import android.app.Activity;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.webkit.ValueCallback;
import android.webkit.WebSettings;
import android.webkit.WebView;

public class MainActivity extends Activity {
    WebView web;
    ValueCallback<Uri[]> fileCb;
    static final int PICK = 41;
    static final int CAM = 42;
    String camName;
    static final String CH = "parceiro";
    static final String CH2 = "avisos2";
    static boolean visible = false;
    volatile String goTo = "";
    void readGo(Intent i) { try { if (i != null && "mt.go".equals(i.getAction()) && i.getData() != null) { goTo = i.getData().getHost(); i.setAction(null); } } catch (Exception e) { } }
    @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); setIntent(i); readGo(i); if (web != null) web.evaluateJavascript("window.mtGoTo&&mtGoTo()", null); }

    @Override protected void onResume() { super.onResume(); visible = true; }
    @Override protected void onPause() { super.onPause(); visible = false; }

    void startCloud(String cfg) {
        android.content.SharedPreferences sp = getSharedPreferences("cloud", MODE_PRIVATE);
        try { org.json.JSONObject c = new org.json.JSONObject(cfg); sp.edit().putString("cfg", cfg).putString("refresh", c.optString("refresh")).putBoolean("paused", c.optBoolean("paused")).putBoolean("fixa", c.optBoolean("fixa", true)).apply(); } catch (Exception e) { }
        runOnUiThread(new UiStart(this));
    }
    void doStart() {
        if (checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(new String[]{Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION}, 21); return;
        }
        launchService();
        android.content.SharedPreferences sp = getSharedPreferences("cloud", MODE_PRIVATE);
        if (Build.VERSION.SDK_INT >= 29 && checkSelfPermission(Manifest.permission.ACCESS_BACKGROUND_LOCATION) != PackageManager.PERMISSION_GRANTED && !sp.getBoolean("askedBg", false)) {
            sp.edit().putBoolean("askedBg", true).apply();
            web.evaluateJavascript("window.askBgLoc&&askBgLoc()", null);
        }
    }
    void askBg() { if (Build.VERSION.SDK_INT >= 29) requestPermissions(new String[]{Manifest.permission.ACCESS_BACKGROUND_LOCATION}, 22); }
    void launchService() {
        Intent i = new Intent(this, LocService.class);
        try { if (Build.VERSION.SDK_INT >= 26) startForegroundService(i); else startService(i); } catch (Exception e) { }
    }
    void kickService() { if (getSharedPreferences("cloud", MODE_PRIVATE).getString("cfg", "").length() > 0 && checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED) runOnUiThread(new UiKick(this)); }
    void stopCloud() { getSharedPreferences("cloud", MODE_PRIVATE).edit().clear().apply(); stopService(new Intent(this, LocService.class)); ((NotificationManager) getSystemService(NOTIFICATION_SERVICE)).cancel(1); }

    @Override
    public void onRequestPermissionsResult(int req, String[] p, int[] r) {
        if (req == 21) { if (r.length > 0 && r[0] == PackageManager.PERMISSION_GRANTED) doStart(); else web.evaluateJavascript("toast('Sem permissão de localização, teu amor não vai te ver no mapa')", null); }
        if (req == 22) launchService();
        if (req == 31) web.evaluateJavascript("window.recPerm&&recPerm(" + (r.length > 0 && r[0] == PackageManager.PERMISSION_GRANTED) + ")", null);
    }

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        readGo(getIntent());
        web = new WebView(this);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(true);
        s.setAllowFileAccessFromFileURLs(true);
        s.setGeolocationEnabled(true);
        web.setWebViewClient(new Client(this));
        web.setWebChromeClient(new Chrome(this));
        web.addJavascriptInterface(new Bridge(this), "Android");
        web.setBackgroundColor(0xFF5A2465);
        setContentView(web);
        new PageLoad(this).run();
        new Thread(new WebUpdate(this)).start();
        try { Pilula.arma(this, true); } catch (Exception e) { }
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel c = new NotificationChannel(CH, "Parceiro(a)", NotificationManager.IMPORTANCE_LOW);
            c.setDescription("Notificação fixa com bateria, rede, clima e local do parceiro(a)");
            getSystemService(NotificationManager.class).createNotificationChannel(c);
            NotificationChannel c2 = new NotificationChannel(CH2, "Avisos do casal", NotificationManager.IMPORTANCE_HIGH); try { getSystemService(NotificationManager.class).deleteNotificationChannel("avisos"); } catch (Exception e) { }
            c2.setDescription("Quando o parceiro(a) pausa a localização, manda reação e mais");
            getSystemService(NotificationManager.class).createNotificationChannel(c2);
        }
        if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, 7);
        }
    }

    @Override
    protected void onActivityResult(int req, int res, Intent data) {
        if (req == PICK && fileCb != null) {
            Uri[] r = null;
            if (res == RESULT_OK && data != null && data.getData() != null) r = new Uri[]{data.getData()};
            fileCb.onReceiveValue(r);
            fileCb = null;
            return;
        }
        if (req == CAM && fileCb != null) {
            Uri[] r = null;
            try { java.io.File f = ApkProvider.camFile(this, camName); if (res == RESULT_OK && f.length() > 0) r = new Uri[]{ApkProvider.camUri(camName)}; } catch (Exception e) { }
            fileCb.onReceiveValue(r);
            fileCb = null;
            return;
        }
        super.onActivityResult(req, res, data);
    }

    @Override
    public void onBackPressed() {
        web.evaluateJavascript("window.androidBack&&window.androidBack()", (ValueCallback<String>) new BackCb(this));
    }
}
