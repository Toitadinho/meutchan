package com.laco.app;

import android.app.Notification;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import android.webkit.JavascriptInterface;
import android.media.AudioManager;
import android.app.AppOpsManager;
import android.app.usage.UsageEvents;
import android.app.usage.UsageStatsManager;
import android.provider.Settings;
import android.util.Base64;
import java.io.File;
import java.io.FileOutputStream;

public class Bridge {
    private final MainActivity a;
    Bridge(MainActivity a) { this.a = a; }
        @JavascriptInterface
        public void showPartnerNotification(String name, String where, String bat, String net, String weather) {
            showPartnerNotification2(name, where, "", bat, net, weather, "");
        }
        @JavascriptInterface
        public void showPartnerNotification2(String name, String where, String address, String bat, String net, String weather, String photoDataUrl) {
            PartnerNotif.show(a, name, where, address, bat, false, net, net != null && net.startsWith("Wi"), weather, -1, true, photoDataUrl);
        }
        @JavascriptInterface
        public void startLocService(String cfg) { a.startCloud(cfg); }
        @JavascriptInterface
        public void askBgLocation() { a.runOnUiThread(new UiBg(a)); }
        @JavascriptInterface
        public void setPref(String k, boolean v) { android.content.SharedPreferences p = a.getSharedPreferences("cloud", Context.MODE_PRIVATE); boolean mus = "pMus".equals(k) && p.getBoolean(k, true) != v; p.edit().putBoolean(k, v).apply(); if (mus) MusicWatch.kick(a); }
        /* música que tá tocando */
        @JavascriptInterface
        public boolean hasMusicAccess() { return MusicWatch.allowed(a); }
        @JavascriptInterface
        public void openMusicAccess() { try { Intent i; if (Build.VERSION.SDK_INT >= 30) i = new Intent(Settings.ACTION_NOTIFICATION_LISTENER_DETAIL_SETTINGS).putExtra(Settings.EXTRA_NOTIFICATION_LISTENER_COMPONENT_NAME, new android.content.ComponentName(a, MusicWatch.class).flattenToString()); else i = new Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS); a.startActivity(i); }
            catch (Exception e) { try { a.startActivity(new Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS)); } catch (Exception x) { } } }
        @JavascriptInterface
        public void musicKick() { MusicWatch.kick(a); }
        @JavascriptInterface
        public String musicStatus() { try { return new org.json.JSONObject().put("ok", MusicWatch.allowed(a)).put("vivo", MusicWatch.live != null).put("err", a.getSharedPreferences("cloud", 0).getString("musErr", "")).put("sdk", Build.VERSION.SDK_INT).toString(); } catch (Exception e) { return "{}"; } }
        @JavascriptInterface
        public void placesChanged() { LocService.placesDirty = true; a.kickService(); }
        @JavascriptInterface
        public String locStatus() {
            android.content.SharedPreferences sp = a.getSharedPreferences("cloud", Context.MODE_PRIVATE);
            try {
                org.json.JSONObject o = new org.json.JSONObject();
                o.put("fine", a.checkSelfPermission(android.Manifest.permission.ACCESS_FINE_LOCATION) == android.content.pm.PackageManager.PERMISSION_GRANTED);
                o.put("bg", Build.VERSION.SDK_INT < 29 || a.checkSelfPermission(android.Manifest.permission.ACCESS_BACKGROUND_LOCATION) == android.content.pm.PackageManager.PERMISSION_GRANTED);
                android.location.LocationManager lm = (android.location.LocationManager) a.getSystemService(Context.LOCATION_SERVICE);
                o.put("gps", Build.VERSION.SDK_INT >= 28 ? lm.isLocationEnabled() : true);
                android.os.PowerManager pm = (android.os.PowerManager) a.getSystemService(Context.POWER_SERVICE);
                o.put("battOpt", !pm.isIgnoringBatteryOptimizations(a.getPackageName()));
                o.put("svcAt", sp.getLong("svcAt", 0)); o.put("tickAt", sp.getLong("tickAt", 0)); o.put("fixAt", sp.getLong("fixAt", 0)); o.put("pubAt", sp.getLong("pubAt", 0));
                o.put("err", sp.getString("lastErr", "")); o.put("errAt", sp.getLong("errAt", 0)); o.put("sdk", Build.VERSION.SDK_INT);
                return o.toString();
            } catch (Exception e) { return "{}"; }
        }
        @JavascriptInterface
        public boolean pinWidget(String which) {
            try { if (Build.VERSION.SDK_INT < 26) return false; android.appwidget.AppWidgetManager m = android.appwidget.AppWidgetManager.getInstance(a);
                if (!m.isRequestPinAppWidgetSupported()) return false;
                String[] N = {"days","status","lontra","pet","match","pote","meta","miss","data","casal","sitio"}; Class<?> k = "draw".equals(which) ? WidgetDraw.class : WidgetDays.class; for (int i = 0; i < N.length; i++) if (N[i].equals(which)) k = G.CLS[i];
                return m.requestPinAppWidget(new android.content.ComponentName(a, k), null, null);
            } catch (Exception e) { return false; } }
        @JavascriptInterface
        public boolean pistasOk() { return true; }
        @JavascriptInterface
        public boolean nivel3() { return true; }
        @JavascriptInterface
        public String recStart() { return Rec.start(a); }
        @JavascriptInterface
        public String recStop() { return Rec.stop(); }
        @JavascriptInterface
        public void recCancel() { Rec.cancel(); }
        @JavascriptInterface
        public int recLevel() { return Rec.level(); }
        /* pacote de dados dos widgets + fotos pequenas */
        @JavascriptInterface
        public void setWidgetData(String json) { a.getSharedPreferences("laco_w", Context.MODE_PRIVATE).edit().putString("wd", json).apply(); new Thread(new WData2.Draw(a.getApplicationContext())).start(); }
        @JavascriptInterface
        public void setWidgetImg(String k, String dataUrl) { if ("me".equals(k) || "them".equals(k)) WData2.save(a, "wf_" + k + ".jpg", dataUrl); else if ("pet".equals(k)) WData2.save(a, "wf_pet.png", dataUrl); }
        /* Miss U mandado pelo widget com o app fechado: o app soma uma vez só */
        @JavascriptInterface
        public String takeMiss() { android.content.SharedPreferences p = a.getSharedPreferences("laco_w", Context.MODE_PRIVATE); String r = p.getString("muPend", "{}"); p.edit().remove("muPend").apply(); return r; }
        /* tela pedida por um widget ou aviso */
        @JavascriptInterface
        public String takeGo() { String g = a.goTo; a.goTo = ""; return g == null ? "" : g; }
        /* aviso do próprio app que pode esperar o resumo */
        @JavascriptInterface
        public void notifyCalm(String t, String b) { if (a.getSharedPreferences("cloud", Context.MODE_PRIVATE).getBoolean("calmo", false)) Extras.queue(a, t, b); else notifySimple(t, b); }
        @JavascriptInterface
        public String battery() { try { int lv = ((android.os.BatteryManager) a.getSystemService(Context.BATTERY_SERVICE)).getIntProperty(android.os.BatteryManager.BATTERY_PROPERTY_CAPACITY); return "{\"bat\":" + lv + ",\"chg\":" + LocService.charging(a) + "}"; } catch (Exception e) { return "{}"; } }
        @JavascriptInterface
        public String otaInfo() { try { android.content.SharedPreferences p = WebUpdate.sp(a); boolean fr = p.getBoolean("fresh", false); if (fr) p.edit().putBoolean("fresh", false).apply();
            return new org.json.JSONObject().put("web", WebUpdate.version(a)).put("apk", WebUpdate.apkCode(a)).put("apkName", a.getPackageManager().getPackageInfo(a.getPackageName(), 0).versionName).put("apkNew", p.getInt("apkNew", 0)).put("apkUrl", p.getString("apkUrl", "")).put("fresh", fr && WebUpdate.active(a)).put("on", WebUpdate.BASE.length() > 0).toString(); } catch (Exception e) { return "{}"; } }
        @JavascriptInterface
        public void reloadApp() { a.runOnUiThread(new PageLoad(a)); }
        @JavascriptInterface
        public String page(String name, String query) { try { if (name.contains("..")) return ""; return Page.build(a, name, query); } catch (Exception e) { return ""; } }
        @JavascriptInterface
        public void installApk() { android.content.SharedPreferences p = WebUpdate.sp(a); String u = p.getString("apkUrl", ""); int c = p.getInt("apkNew", 0); if (u.startsWith("https://")) new Thread(new ApkGet(a, u, c)).start(); }
        @JavascriptInterface
        public boolean canInstall() { return ApkGet.canInstall(a); }
        @JavascriptInterface
        public void checkUpdate() { new Thread(new WebUpdate(a)).start(); }
        @JavascriptInterface
        public void openUrl(String u) { try { if (u.startsWith("https://")) a.startActivity(new Intent(Intent.ACTION_VIEW, android.net.Uri.parse(u))); } catch (Exception e) { } }
        @JavascriptInterface
        public void setPrefStr(String k, String v) { a.getSharedPreferences("cloud", Context.MODE_PRIVATE).edit().putString(k, v).apply(); }
        /* lembrete do anticoncepcional (tela Ciclo) */
        @JavascriptInterface
        public String pilLer() { return Pilula.ler(a); }
        @JavascriptInterface
        public void pilGravar(String j) { Pilula.grava(a, j); }
        @JavascriptInterface
        public void pilTomei(String dia, boolean v) { Pilula.tomei(a, dia, v); }
        @JavascriptInterface
        public void pilTeste() { Pilula.canais(a); Pilula.em(a, System.currentTimeMillis() + 5000, Pilula.pi(a, Pilula.TESTE, true)); }
        @JavascriptInterface
        public void pilAjuste(String q) { try { Intent i; android.net.Uri u = android.net.Uri.parse("package:" + a.getPackageName());
            if ("tela".equals(q) && Build.VERSION.SDK_INT >= 34) i = new Intent(Settings.ACTION_MANAGE_APP_USE_FULL_SCREEN_INTENT, u); else if ("exato".equals(q) && Build.VERSION.SDK_INT >= 31) i = new Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM, u); else { openNotifSettings(); return; } a.startActivity(i); } catch (Exception e) { openAppSettings(); } }
        @JavascriptInterface
        public boolean notifOk() { try { return ((NotificationManager) a.getSystemService(Context.NOTIFICATION_SERVICE)).areNotificationsEnabled(); } catch (Exception e) { return true; } }
        @JavascriptInterface
        public void openNotifSettings() { try { Intent i = new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS); i.putExtra(Settings.EXTRA_APP_PACKAGE, a.getPackageName()); a.startActivity(i); } catch (Exception e) { openAppSettings(); } }
        @JavascriptInterface
        public void openLocSettings() { try { a.startActivity(new Intent(Settings.ACTION_LOCATION_SOURCE_SETTINGS)); } catch (Exception e) { } }
        @JavascriptInterface
        public String sensors() { try { android.hardware.SensorManager sm = (android.hardware.SensorManager) a.getSystemService(Context.SENSOR_SERVICE); return "{\"acc\":" + (sm.getDefaultSensor(android.hardware.Sensor.TYPE_ACCELEROMETER) != null) + ",\"light\":" + (sm.getDefaultSensor(android.hardware.Sensor.TYPE_LIGHT) != null) + "}"; } catch (Exception e) { return "{}"; } }
        @JavascriptInterface
        public void openAppSettings() { try { Intent i = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS); i.setData(android.net.Uri.parse("package:" + a.getPackageName())); a.startActivity(i); } catch (Exception e) { } }
        @JavascriptInterface
        public void askBattery() { try { Intent i = new Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS); i.setData(android.net.Uri.parse("package:" + a.getPackageName())); a.startActivity(i); } catch (Exception e) { try { a.startActivity(new Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS)); } catch (Exception x) { } } }
        @JavascriptInterface
        public void restartLoc() { a.runOnUiThread(new UiStart(a)); }
        @JavascriptInterface
        public void stopLocService() { a.stopCloud(); }
        @JavascriptInterface
        public void setLocPaused(boolean p) { a.getSharedPreferences("cloud", Context.MODE_PRIVATE).edit().putBoolean("paused", p).apply(); a.kickService(); }
        @JavascriptInterface
        public String saveFile(String name, String mime, String b64) {
            try { byte[] d = android.util.Base64.decode(b64, android.util.Base64.DEFAULT);
                if (android.os.Build.VERSION.SDK_INT >= 29) { android.content.ContentValues v = new android.content.ContentValues();
                    v.put(android.provider.MediaStore.MediaColumns.DISPLAY_NAME, name); v.put(android.provider.MediaStore.MediaColumns.MIME_TYPE, mime); v.put(android.provider.MediaStore.MediaColumns.RELATIVE_PATH, "Download/Meu Tchan");
                    android.net.Uri u = a.getContentResolver().insert(android.provider.MediaStore.Downloads.EXTERNAL_CONTENT_URI, v); if (u == null) return "";
                    java.io.OutputStream o = a.getContentResolver().openOutputStream(u); o.write(d); o.close(); return "Downloads/Meu Tchan/" + name; }
                File dir = a.getExternalFilesDir(null); File f = new File(dir, name); FileOutputStream o = new FileOutputStream(f); o.write(d); o.close(); return f.getAbsolutePath();
            } catch (Exception e) { return ""; }
        }
        @JavascriptInterface
        public String saveImage(String dataUrl, String name) {
            try { byte[] b = android.util.Base64.decode(dataUrl.substring(dataUrl.indexOf(',') + 1), android.util.Base64.DEFAULT);
                if (android.os.Build.VERSION.SDK_INT >= 29) { android.content.ContentValues v = new android.content.ContentValues();
                    v.put(android.provider.MediaStore.MediaColumns.DISPLAY_NAME, name); v.put(android.provider.MediaStore.MediaColumns.MIME_TYPE, "image/png");
                    v.put(android.provider.MediaStore.MediaColumns.RELATIVE_PATH, "Pictures/Meu Tchan");
                    android.net.Uri u = a.getContentResolver().insert(android.provider.MediaStore.Images.Media.EXTERNAL_CONTENT_URI, v);
                    java.io.OutputStream o = a.getContentResolver().openOutputStream(u); o.write(b); o.close(); return "gallery"; }
                java.io.File d = new java.io.File(a.getExternalFilesDir(android.os.Environment.DIRECTORY_PICTURES), "Meu Tchan"); d.mkdirs();
                java.io.FileOutputStream o = new java.io.FileOutputStream(new java.io.File(d, name)); o.write(b); o.close(); return "app";
            } catch (Exception e) { return "erro: " + e.getMessage(); } }
        @JavascriptInterface
        public void setLive(boolean on) { android.content.SharedPreferences p = a.getSharedPreferences("cloud", Context.MODE_PRIVATE); long was = p.getLong("liveUntil", 0); p.edit().putLong("liveUntil", on ? System.currentTimeMillis() + 90000 : 0).apply(); if (on != (was > System.currentTimeMillis())) a.kickService(); }
        @JavascriptInterface
        public void setFixa(boolean f) { a.getSharedPreferences("cloud", Context.MODE_PRIVATE).edit().putBoolean("fixa", f).apply(); if (!f) clearPartnerNotification(); a.kickService(); }
        @JavascriptInterface
        public void clearPartnerNotification() {
            ((NotificationManager) a.getSystemService(Context.NOTIFICATION_SERVICE)).cancel(1);
        }

    private boolean saveDataUrl(String dataUrl, String name) {
        File f = new File(a.getFilesDir(), name);
        if (dataUrl == null || dataUrl.length() == 0) { f.delete(); return false; }
        try {
            byte[] b = Base64.decode(dataUrl.substring(dataUrl.indexOf(',') + 1), Base64.DEFAULT);
            FileOutputStream o = new FileOutputStream(f);
            o.write(b); o.close();
            return true;
        } catch (Exception e) { return false; }
    }
    @JavascriptInterface
    public void setDaysWidget(String start, String names, String photoDataUrl) {
        a.getSharedPreferences("laco_w", Context.MODE_PRIVATE).edit().putString("start", start).putString("names", names).apply();
        saveDataUrl(photoDataUrl, "couple.jpg");
        WidgetDays.refresh(a);
    }
    @JavascriptInterface
    public void setDrawingWidget(String pngDataUrl, String who) {
        if (pngDataUrl == null || pngDataUrl.length() < 30) { new File(a.getFilesDir(), "drawing.png").delete(); WidgetDraw.refresh(a); return; }
        a.getSharedPreferences("laco_w", Context.MODE_PRIVATE).edit().putString("drawWho", who).apply();
        saveDataUrl(pngDataUrl, "drawing.png");
        WidgetDraw.refresh(a);
    }

    @JavascriptInterface
    public boolean isMusicActive() {
        AudioManager am = (AudioManager) a.getSystemService(Context.AUDIO_SERVICE);
        return am != null && am.isMusicActive();
    }
    @JavascriptInterface
    public void notifySimple(String title, String text) {
        Notification.Builder nb = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(a, MainActivity.CH2) : new Notification.Builder(a);
        PendingIntent pi = PendingIntent.getActivity(a, 3, new Intent(a, MainActivity.class), PendingIntent.FLAG_IMMUTABLE);
        Notification n = nb.setSmallIcon(R.drawable.ic_stat).setContentTitle(title).setContentText(text).setAutoCancel(true).setColor(0xFFE6336E).setContentIntent(pi).build();
        ((NotificationManager) a.getSystemService(Context.NOTIFICATION_SERVICE)).notify((int) (System.currentTimeMillis() % 100000) + 10, n);
    }

    @JavascriptInterface
    public boolean hasUsageAccess() {
        try {
            AppOpsManager ops = (AppOpsManager) a.getSystemService(Context.APP_OPS_SERVICE);
            int mode = ops.checkOpNoThrow(AppOpsManager.OPSTR_GET_USAGE_STATS, android.os.Process.myUid(), a.getPackageName());
            return mode == AppOpsManager.MODE_ALLOWED;
        } catch (Exception e) { return false; }
    }
    @JavascriptInterface
    public void openUsageSettings() {
        try {
            Intent i = new Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS);
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            a.startActivity(i);
        } catch (Exception e) { }
    }
    @JavascriptInterface
    public void setSleepCfg(String bed, String wake) { a.getSharedPreferences("cloud", Context.MODE_PRIVATE).edit().putString("bed", bed).putString("wake", wake).apply(); }
    @JavascriptInterface
    public String getNights() { return SleepWatch.nightsJson(a); }
    @JavascriptInterface
    public String getScreenEvents(double from, double to) {
        StringBuilder sb = new StringBuilder("[");
        if (Build.VERSION.SDK_INT < 28) return "[]";
        try {
            UsageStatsManager usm = (UsageStatsManager) a.getSystemService(Context.USAGE_STATS_SERVICE);
            UsageEvents ev = usm.queryEvents((long) from, (long) to);
            UsageEvents.Event e = new UsageEvents.Event();
            boolean first = true;
            while (ev.hasNextEvent()) {
                ev.getNextEvent(e);
                int t = e.getEventType();
                if (t == 15 || t == 16) {
                    if (!first) sb.append(',');
                    sb.append("{\"t\":").append(e.getTimeStamp()).append(",\"on\":").append(t == 15 ? "true" : "false").append('}');
                    first = false;
                }
            }
        } catch (Exception ex) { return "[]"; }
        return sb.append(']').toString();
    }
}
