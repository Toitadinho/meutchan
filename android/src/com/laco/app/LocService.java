package com.laco.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.ServiceInfo;
import android.location.Address;
import android.location.Geocoder;
import android.location.Location;
import android.location.LocationListener;
import android.location.LocationManager;
import android.net.ConnectivityManager;
import android.net.Network;
import android.net.NetworkCapabilities;
import android.os.BatteryManager;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.HandlerThread;
import android.os.IBinder;
import android.content.ComponentName;
import android.app.AlarmManager;
import android.net.wifi.WifiManager;
import android.os.PowerManager;
import android.os.SystemClock;
import android.telephony.TelephonyManager;
import java.net.URLEncoder;
import java.util.List;
import java.util.Locale;
import org.json.JSONArray;
import org.json.JSONObject;

public class LocService extends Service implements LocationListener, Runnable {
    static final String CHS = "servico";
    static final String[] MOODS = {"Apaixonada(o)","Feliz","Carente","Com saudade","Animada(o)","Tranquila(o)","Cansada(o)","Estressada(o)","Triste","Chateada(o)","Magoada(o)","Surpresa(o)","Safadinha(o)","Ansiosa(o)","Doentinha(o)","Comemorando","Pensativa(o)","Entediada(o)","Com fome","Sensível","De TPM","Motivada(o)","Sobrecarregada(o)","Grata(o)","Derretida(o)","Confiante","Com sono","Com vergonha","Em paz","Bagunceira(o)","Focada(o)","Com ciúme","Nervosa(o)","Chorando","Com preguiça","Neutra(o)","Com calor","Com frio","Gripada(o)","De ressaca"};
    HandlerThread ht; Handler h; SharedPreferences sp; SleepWatch sw;
    String token = null; long tokenExp = 0;
    Location last = null, anchor = null, geoAt = null; String addr = ""; long since = 0, lastPub = 0, wtT = 0, plT = 0; String wt = "—";
    static volatile boolean placesDirty = false;
    JSONArray places = new JSONArray(); boolean listening = false, fast = false, moving = false; long movingUntil = 0; float spdKmh = 0, pubSpd = 0; long partnerLive = 0; boolean batWarned = false; boolean pubPaused = false; String lastSong = null; long songT = 0, lastPoll = 0; int wcode = -1; boolean wday = true;

    @Override public IBinder onBind(Intent i) { return null; }

    /* foto do dia: mesma hora surpresa calculada no app */
    void fotoDia() { String seed = sp.getString("fotoSeed", ""); if (seed.length() == 0) return; String k = SleepWatch.dayKey(System.currentTimeMillis()); if (k.equals(sp.getString("fotoNt", ""))) return;
        long h = 0; String s2 = seed + k; for (int i = 0; i < s2.length(); i++) h = (h * 31 + s2.charAt(i)) % 1000003; int at = 600 + (int) (h % 660);
        java.util.Calendar c = java.util.Calendar.getInstance(); int m = c.get(java.util.Calendar.HOUR_OF_DAY) * 60 + c.get(java.util.Calendar.MINUTE);
        if (m >= at && m < 22 * 60) { PartnerNotif.alert(this, 25, "Hora da foto do dia 📸", "Tira uma foto do que você tá fazendo agora. A do teu amor só aparece depois que você mandar a tua.", "jogos"); sp.edit().putString("fotoNt", k).apply(); }
        else if (m >= 22 * 60) sp.edit().putString("fotoNt", k).apply(); }
    /* batimento: vibra no ritmo de um coração */
    void beat(int n) { try { n = Math.max(3, Math.min(20, n)); long[] p = new long[n * 4 + 1]; p[0] = 0; for (int i = 0; i < n; i++) { p[i * 4 + 1] = 90; p[i * 4 + 2] = 110; p[i * 4 + 3] = 140; p[i * 4 + 4] = 520; }
        android.os.Vibrator v = (android.os.Vibrator) getSystemService(VIBRATOR_SERVICE); if (v == null) return;
        if (Build.VERSION.SDK_INT >= 26) v.vibrate(android.os.VibrationEffect.createWaveform(p, -1)); else v.vibrate(p, -1); } catch (Exception e) { } }
    /* carregando = cabo/carregador conectado (isCharging() sozinho falha em celulares que pausam a carga, ex.: proteção de bateria) */
    static boolean charging(Context c) { try { Intent i = c.registerReceiver(null, new android.content.IntentFilter(Intent.ACTION_BATTERY_CHANGED)); if (i != null) { int p = i.getIntExtra(BatteryManager.EXTRA_PLUGGED, 0), st = i.getIntExtra(BatteryManager.EXTRA_STATUS, -1);
        if (p != 0 || st == BatteryManager.BATTERY_STATUS_CHARGING) return true; } } catch (Exception e) { }
        try { return Build.VERSION.SDK_INT >= 23 && ((BatteryManager) c.getSystemService(BATTERY_SERVICE)).isCharging(); } catch (Exception e) { return false; } }
    boolean lastChg = false; int lastBatPub = -1;
    void err(String m) { sp.edit().putString("lastErr", m).putLong("errAt", System.currentTimeMillis()).apply(); }
    @Override public void onCreate() {
        super.onCreate();
        sp = getSharedPreferences("cloud", MODE_PRIVATE);
        sp.edit().putLong("svcAt", System.currentTimeMillis()).apply();
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel c = new NotificationChannel(CHS, "Compartilhamento de localização", NotificationManager.IMPORTANCE_MIN);
            c.setDescription("Mantém o Meu Tchan atualizando tua localização pro teu amor");
            ((NotificationManager) getSystemService(NOTIFICATION_SERVICE)).createNotificationChannel(c);
        }
        Notification.Builder nb = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(this, CHS) : new Notification.Builder(this);
        PendingIntent pi = PendingIntent.getActivity(this, 3, new Intent(this, MainActivity.class), PendingIntent.FLAG_IMMUTABLE);
        Notification n = nb.setSmallIcon(R.drawable.ic_stat).setContentTitle("Meu Tchan").setContentText("Compartilhando tua localização com teu amor").setOngoing(true).setContentIntent(pi).build();
        try { if (Build.VERSION.SDK_INT >= 29) startForeground(2, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_LOCATION); else startForeground(2, n); }
        catch (Exception e) { getSharedPreferences("cloud", MODE_PRIVATE).edit().putString("lastErr", "Sem permissão pra rodar em segundo plano: " + e.getClass().getSimpleName()).putLong("errAt", System.currentTimeMillis()).apply(); stopSelf(); return; }
        ht = new HandlerThread("tchan"); ht.start(); h = new Handler(ht.getLooper()); sw = new SleepWatch(this, h);
        since = sp.getLong("since", System.currentTimeMillis());
        h.post(this);
    }

    @Override public int onStartCommand(Intent i, int f, int id) { if (i != null && "carinho".equals(i.getAction()) && h != null) { h.post(new Carinho(this)); return START_STICKY; } if (h != null && System.currentTimeMillis() - lastPoll > 40000) { h.removeCallbacks(this); h.post(this); } return START_STICKY; }
    void alarm() {
        try { Intent i = new Intent(this, LocService.class);
            PendingIntent p = Build.VERSION.SDK_INT >= 26 ? PendingIntent.getForegroundService(this, 9, i, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT) : PendingIntent.getService(this, 9, i, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
            AlarmManager am = (AlarmManager) getSystemService(ALARM_SERVICE);
            if (Build.VERSION.SDK_INT >= 23) am.setAndAllowWhileIdle(AlarmManager.ELAPSED_REALTIME_WAKEUP, SystemClock.elapsedRealtime() + 90000, p); else am.set(AlarmManager.ELAPSED_REALTIME_WAKEUP, SystemClock.elapsedRealtime() + 90000, p);
        } catch (Exception e) { }
    }

    @Override public void onDestroy() { try { ((LocationManager) getSystemService(LOCATION_SERVICE)).removeUpdates(this); } catch (Exception e) {} if (ht != null) ht.quitSafely(); super.onDestroy(); }

    JSONObject cfg() { try { return new JSONObject(sp.getString("cfg", "{}")); } catch (Exception e) { return new JSONObject(); } }
    String base(JSONObject c) { String emu = c.optString("emu", ""); return (emu.length() > 0 ? "http://" + emu + ":8080" : "https://firestore.googleapis.com") + "/v1/projects/" + c.optString("projectId") + "/databases/(default)/documents/"; }

    String token(JSONObject c) throws Exception {
        if (token != null && System.currentTimeMillis() < tokenExp - 60000) return token;
        String emu = c.optString("emu", "");
        String url = (emu.length() > 0 ? "http://" + emu + ":9099/securetoken.googleapis.com" : "https://securetoken.googleapis.com") + "/v1/token?key=" + c.optString("apiKey");
        String rt = sp.getString("refresh", c.optString("refresh"));
        JSONObject r = new JSONObject(Rest.call("POST", url, "grant_type=refresh_token&refresh_token=" + URLEncoder.encode(rt, "UTF-8"), null, "application/x-www-form-urlencoded"));
        token = r.getString("id_token"); tokenExp = System.currentTimeMillis() + r.optLong("expires_in", 3600) * 1000;
        if (r.has("refresh_token")) sp.edit().putString("refresh", r.getString("refresh_token")).apply();
        return token;
    }

    /* laço principal: a cada minuto */
    @Override public void run() {
        JSONObject c = cfg(); lastPoll = System.currentTimeMillis();
        PowerManager.WakeLock wl = null; try { wl = ((PowerManager) getSystemService(POWER_SERVICE)).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "meutchan:poll"); wl.acquire(30000); } catch (Exception e) { }
        try {
            if (c.optString("uid").length() > 0) {
                Extras.pistas(this, System.currentTimeMillis());
                boolean paused = sp.getBoolean("paused", false);
                ensureListening(!paused);
                if (paused) { if (!pubPaused) { patchLoc(c, new JSONObject().put("paused", true).put("ts", System.currentTimeMillis())); pubPaused = true; } }
                else { pubPaused = false; boolean ch = charging(this); int bl = -1; try { bl = ((BatteryManager) getSystemService(BATTERY_SERVICE)).getIntProperty(BatteryManager.BATTERY_PROPERTY_CAPACITY); } catch (Exception e) { }
                    boolean batChanged = ch != lastChg || (lastBatPub >= 0 && Math.abs(bl - lastBatPub) >= 3);
                    if (last != null && (batChanged || System.currentTimeMillis() - lastPub > 10 * 60000)) { lastChg = ch; lastBatPub = bl; publish(c, last, false); } }
                poll(c);
                try { if (sw != null) sw.tick(c); } catch (Exception e) { }
                try { fotoDia(); } catch (Exception e) { }
                try { Extras.tick(this, System.currentTimeMillis()); } catch (Exception e) { }
            }
        } catch (Exception e) { err("Servidor: " + e.getMessage()); }
        sp.edit().putLong("tickAt", System.currentTimeMillis()).apply();
        h.removeCallbacks(this); h.postDelayed(this, 60000); alarm();
        try { if (wl != null && wl.isHeld()) wl.release(); } catch (Exception e) { }
    }

    boolean wantFast() { long now = System.currentTimeMillis(); return sp.getLong("liveUntil", 0) > now || partnerLive > now; }
    void ensureListening(boolean on) {
        LocationManager lm = (LocationManager) getSystemService(LOCATION_SERVICE);
        boolean wf = on && wantFast(), wm = on && !wf && movingUntil > System.currentTimeMillis();
        if (on && listening && (wf != fast || wm != moving)) { try { lm.removeUpdates(this); } catch (Exception e) { } listening = false; }
        if (on == listening) return;
        fast = wf; moving = wm;
        try {
            if (on) {
                String[] provs = Build.VERSION.SDK_INT >= 31 && lm.getAllProviders().contains("fused") ? new String[]{"fused"} : new String[]{LocationManager.GPS_PROVIDER, LocationManager.NETWORK_PROVIDER};
                for (String p : provs) { if (lm.getAllProviders().contains(p)) { lm.requestLocationUpdates(p, fast ? 4000 : moving ? 15000 : 120000, fast ? 5 : moving ? 20 : 40, this, ht.getLooper()); Location l = lm.getLastKnownLocation(p); if (l != null && (last == null || l.getTime() > last.getTime())) last = l; } }
                listening = true;
                if (last != null) publish(cfg(), last, true);
            } else { lm.removeUpdates(this); listening = false; }
        } catch (SecurityException e) { listening = false; err("Permissão de localização negada"); } catch (Exception e) { err("GPS: " + e.getMessage()); }
    }

    @Override public void onLocationChanged(Location l) {
        if (last != null && l.hasAccuracy() && last.hasAccuracy() && l.getAccuracy() > 150 && l.getAccuracy() > last.getAccuracy() * 2 && l.getTime() - last.getTime() < 300000) return;
        /* velocidade: o GPS já mede (efeito Doppler); senão calcula pela distância/tempo */
        long nowT = System.currentTimeMillis(); float s = 0;
        if (l.hasSpeed()) s = l.getSpeed() * 3.6f;
        else if (last != null && l.getTime() > last.getTime() && (!l.hasAccuracy() || l.getAccuracy() < 80)) s = l.distanceTo(last) / ((l.getTime() - last.getTime()) / 1000f) * 3.6f;
        if (s > 300 || s < 0) s = 0; spdKmh = s;
        if (s >= 8) { boolean was = movingUntil > nowT; movingUntil = nowT + 180000; if (!was && !fast) { h.removeCallbacks(this); h.post(this); } }
        else if (moving && movingUntil < nowT) { h.removeCallbacks(this); h.post(this); }
        boolean moved = last == null || l.distanceTo(last) > (fast ? 6 : moving ? 20 : 40) || Math.abs(s - pubSpd) > 12 || (pubSpd >= 8 && s < 5);
        last = l;
        sp.edit().putLong("fixAt", System.currentTimeMillis()).apply();
        if (fast && !wantFast()) { h.removeCallbacks(this); h.post(this); }
        if (moved || System.currentTimeMillis() - lastPub > (fast ? 30000 : moving ? 60000 : 10 * 60000)) { try { publish(cfg(), l, false); } catch (Exception e) { err("Envio: " + e.getMessage()); } }
        if (System.currentTimeMillis() - lastPoll > 50000) { h.removeCallbacks(this); h.post(this); }
    }
    @Override public void onStatusChanged(String p, int s, Bundle b) {}
    @Override public void onProviderEnabled(String p) {}
    @Override public void onProviderDisabled(String p) {}

    void publish(JSONObject c, Location l, boolean force) throws Exception {
        if (sp.getBoolean("paused", false)) return;
        long now = System.currentTimeMillis();
        if (anchor == null || l.distanceTo(anchor) > 150) { anchor = l; since = now; sp.edit().putLong("since", since).apply(); }
        if (geoAt == null || l.distanceTo(geoAt) > 100 || addr.length() == 0) {
            try { List<Address> r = new Geocoder(this, new Locale("pt", "BR")).getFromLocation(l.getLatitude(), l.getLongitude(), 1);
                if (r != null && r.size() > 0) { Address a = r.get(0); StringBuilder sb = new StringBuilder();
                    String street = a.getThoroughfare(); if (street != null) { sb.append(street); if (a.getSubThoroughfare() != null) sb.append(", ").append(a.getSubThoroughfare()); }
                    String bairro = a.getSubLocality(); if (bairro != null) { if (sb.length() > 0) sb.append(" · "); sb.append(bairro); }
                    String city = a.getLocality() != null ? a.getLocality() : a.getSubAdminArea(); if (city != null) { if (sb.length() > 0) sb.append(" · "); sb.append(city); }
                    if (sb.length() == 0 && a.getAddressLine(0) != null) sb.append(a.getAddressLine(0));
                    addr = sb.toString(); geoAt = l; } } catch (Exception e) { }
        }
        if (now - wtT > 30 * 60000) { try { JSONObject w = new JSONObject(Rest.call("GET", "https://api.open-meteo.com/v1/forecast?latitude=" + l.getLatitude() + "&longitude=" + l.getLongitude() + "&current=temperature_2m,weather_code,is_day", null, null, null)).getJSONObject("current");
            wcode = w.getInt("weather_code"); wday = w.optInt("is_day", 1) == 1; wt = Math.round(w.getDouble("temperature_2m")) + "° " + sky(wcode, wday); wtT = now; } catch (Exception e) { } }
        BatteryManager bm = (BatteryManager) getSystemService(BATTERY_SERVICE);
        int bat = bm.getIntProperty(BatteryManager.BATTERY_PROPERTY_CAPACITY);
        JSONObject L = new JSONObject().put("lat", l.getLatitude()).put("lng", l.getLongitude()).put("acc", Math.round(l.getAccuracy())).put("ts", now).put("paused", false)
            .put("since", since).put("spd", Math.round(spdKmh)).put("addr", addr).put("bat", bat + "%").put("chg", charging(this)).put("net", net()).put("wifi", isWifi()).put("wt", wt).put("wc", wcode).put("day", wday);
        if (!sp.getBoolean("pBat", true)) { L.remove("bat"); L.remove("chg"); L.remove("net"); L.remove("wifi"); }
        if (!sp.getBoolean("pSpd", true)) L.put("spd", 0);
        patchLoc(c, L); lastPub = now; pubSpd = spdKmh; sp.edit().putLong("pubAt", now).remove("lastErr").apply();
        try { checkPlace(c, l.getLatitude(), l.getLongitude(), now); } catch (Exception e) { }
    }

    static String sky(int c, boolean day) {
        if (c == 0) return day ? "sol" : "céu limpo"; if (c <= 2) return "poucas nuvens"; if (c == 3) return "nublado"; if (c == 45 || c == 48) return "neblina";
        if (c >= 51 && c <= 57) return "garoa"; if (c >= 61 && c <= 67) return "chuva"; if (c >= 71 && c <= 77) return "neve"; if (c >= 80 && c <= 82) return "pancadas de chuva"; if (c >= 95) return "tempestade"; return "";
    }

    boolean isWifi() { try { ConnectivityManager cm = (ConnectivityManager) getSystemService(CONNECTIVITY_SERVICE); NetworkCapabilities nc = cm.getNetworkCapabilities(cm.getActiveNetwork()); return nc != null && nc.hasTransport(NetworkCapabilities.TRANSPORT_WIFI); } catch (Exception e) { return false; } }
    String net() {
        try { if (isWifi()) { String ss = ((WifiManager) getApplicationContext().getSystemService(WIFI_SERVICE)).getConnectionInfo().getSSID(); if (ss != null) { ss = ss.replace("\"", ""); if (ss.length() > 0 && !ss.contains("unknown ssid")) return ss; } return "Wi-Fi"; }
            String op = ((TelephonyManager) getSystemService(TELEPHONY_SERVICE)).getNetworkOperatorName(); if (op != null && op.length() > 0) return op; } catch (Exception e) { }
        return net0();
    }
    String net0() {
        try { ConnectivityManager cm = (ConnectivityManager) getSystemService(CONNECTIVITY_SERVICE); Network n = cm.getActiveNetwork(); NetworkCapabilities nc = n == null ? null : cm.getNetworkCapabilities(n);
            if (nc == null) return "Sem internet"; if (nc.hasTransport(NetworkCapabilities.TRANSPORT_WIFI)) return "Wi-Fi"; if (nc.hasTransport(NetworkCapabilities.TRANSPORT_CELLULAR)) return "Dados móveis"; return "Conectado"; } catch (Exception e) { return "—"; }
    }

    void patchLoc(JSONObject c, JSONObject L) throws Exception { patchField(c, "loc", L.toString()); }
    void patchField(JSONObject c, String k, String v) throws Exception {
        String url = base(c) + "couples/" + c.optString("cid") + "/people/" + c.optString("uid") + "?updateMask.fieldPaths=" + k;
        Rest.call("PATCH", url, new JSONObject().put("fields", new JSONObject().put(k, new JSONObject().put("stringValue", v))).toString(), token(c), null);
    }

    String name0(JSONObject c) { return sp.getString("pName", "Teu amor"); }
    static String str(JSONObject f, String k) { JSONObject v = f.optJSONObject(k); if (v == null) return ""; String r = v.optString("stringValue", v.has("integerValue") ? v.optString("integerValue") : v.has("doubleValue") ? String.valueOf(Math.round(v.optDouble("doubleValue"))) : ""); return "null".equals(r) ? "" : r; }

    void poll(JSONObject c) throws Exception {
        String tk = token(c); long now = System.currentTimeMillis();
        if (now - plT > 5 * 60000 || placesDirty) { placesDirty = false; try { JSONObject cd = new JSONObject(Rest.call("GET", base(c) + "couples/" + c.optString("cid"), null, tk, null)).getJSONObject("fields");
            JSONObject d = cd.optJSONObject("d"); String pj = d == null ? "" : str(d.getJSONObject("mapValue").getJSONObject("fields"), "places"); places = pj.length() > 0 ? new JSONArray(pj) : new JSONArray(); plT = now; if (d != null) { JSONObject df = d.getJSONObject("mapValue").getJSONObject("fields"); WData2.couple(this, df); Extras.couple(this, c, df, name0(c), now); } } catch (Exception e) { } }
        JSONObject f = new JSONObject(Rest.call("GET", base(c) + "couples/" + c.optString("cid") + "/people/" + c.optString("pu"), null, tk, null)).optJSONObject("fields");
        if (f == null) return;
        String name = str(f, "name"); if (name.length() == 0) name = "Teu amor"; if (!name.equals(sp.getString("pName", ""))) sp.edit().putString("pName", name).apply();
        String locS = str(f, "loc"); JSONObject L = locS.length() > 0 ? new JSONObject(locS) : new JSONObject();
        boolean paused = L.optBoolean("paused", false), has = L.has("lat") && !paused;
        try { long la = Long.parseLong(str(f, "liveAt").length() > 0 ? str(f, "liveAt") : "0"); if (now - la < 90000 && !sp.getBoolean("paused", false)) { boolean was = partnerLive > now; partnerLive = now + 180000; if (!was) { ensureListening(true); } } } catch (Exception e) { }
        try { if (has && sp.getBoolean("bateria", true)) { int b = Integer.parseInt(L.optString("bat", "100").replace("%", "").trim()); boolean chg = L.optBoolean("chg");
            if (b <= 20 && !chg && !sp.getBoolean("batWarned", false)) { PartnerNotif.alert(this, 19, "Bateria baixa", name + " tá com " + b + "% de bateria"); sp.edit().putBoolean("batWarned", true).apply(); }
            else if ((b >= 30 || chg) && sp.getBoolean("batWarned", false)) sp.edit().putBoolean("batWarned", false).apply(); } } catch (Exception e) { }
        String where = "";
        if (paused) where = "localização pausada"; else if (has) { String pl = placeAt(L.getDouble("lat"), L.getDouble("lng")); long ago = L.optLong("since", 0) > 0 ? Math.max(1, (now - L.optLong("since")) / 60000) : 0;
            if (pl != null) where = "em " + pl + (ago > 0 ? " há " + (ago < 60 ? ago + " min" : (ago / 60) + "h" + (ago % 60 > 0 ? " " + (ago % 60) + "min" : "")) : ""); }
        try { if (G.any(this)) { JSONObject w = new JSONObject().put("name", name).put("photo", str(f, "photo"));
            String line = where; try { String sl = str(f, "slp"); if (sl.startsWith("{")) { JSONObject so = new JSONObject(sl); if ("dorme".equals(so.optString("st")) && now - so.optLong("since") < 16 * 3600000L) { long mm = (now - so.optLong("since")) / 60000; line = "😴 dormindo há " + (mm < 60 ? mm + " min" : (mm / 60) + "h" + String.format(Locale.US, "%02d", mm % 60)); } } } catch (Exception e) { }
            if (line.length() == 0) line = paused ? "localização pausada" : has ? L.optString("addr", "por aí") : "sem localização ainda"; w.put("line", line);
            if (has) { w.put("bat", L.optString("bat", "")).put("chg", L.optBoolean("chg")); if (last != null) { float[] r = new float[1]; Location.distanceBetween(last.getLatitude(), last.getLongitude(), L.getDouble("lat"), L.getDouble("lng"), r); w.put("dist", r[0] < 1000 ? Math.round(r[0]) + " m" : String.format(Locale.US, "%.1f km", r[0] / 1000).replace('.', ',')); } }
            try { w.put("mood", Integer.parseInt(str(f, "mood"))); } catch (Exception e) { }
            sp.edit().putString("wstat", w.toString()).apply(); WData2.partner(this, f, name); G.refreshAll(this); } } catch (Exception e) { }
        if (sp.getBoolean("fixa", true)) PartnerNotif.show(this, name, where, paused ? "Localização pausada" : has ? L.optString("addr", "") : "Sem localização ainda", L.optString("bat", "—"), L.optBoolean("chg"), L.optString("net", "—"), L.optBoolean("wifi", L.optString("net", "").startsWith("Wi")), L.optString("wt", "—"), L.optInt("wc", -1), L.optBoolean("day", true), str(f, "photo"));
        /* avisos quando o app não tá aberto */
        SharedPreferences.Editor ed = sp.edit(); boolean bg = !MainActivity.visible;
        String today = new java.text.SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new java.util.Date());
        try {
        String mu = str(f, "missu"); int muN = 0; try { muN = mu.length() > 0 ? new JSONObject(mu).optInt(today, 0) : 0; } catch (Exception e) { }
        int muSeen = sp.getString("muDay", "").equals(today) ? sp.getInt("muSeen", 0) : 0;
        if (muN > muSeen) { if (muSeen >= 0 && sp.contains("muDay")) PartnerNotif.alert(this, 11, name + " tá com saudade", "Mandou " + (muN - muSeen) + (muN - muSeen == 1 ? " coração" : " corações") + " · " + muN + " hoje"); ed.putString("muDay", today).putInt("muSeen", muN); }
        } catch (Exception e) { }
        try {
        String mood = str(f, "mood"); String moodSeen = sp.getString("moodSeen", null);
        if (mood.length() > 0 && !mood.equals(moodSeen)) { if (moodSeen != null && sp.getBoolean("humor", true)) { try { int i = Integer.parseInt(mood); if (i >= 0 && i < MOODS.length) PartnerNotif.alert(this, 12, "Humor de " + name, name + " tá " + MOODS[i].toLowerCase()); } catch (Exception e) { } } ed.putString("moodSeen", mood); }
        } catch (Exception e) { }
        try {
        String lm = str(f, "lastMsg"); if (lm.startsWith("{")) { JSONObject m = new JSONObject(lm); long at = m.optLong("at"); long seen = sp.getLong("msgSeen", -1);
            if (at > seen) { if (bg && seen >= 0) PartnerNotif.alert(this, 13, name, m.optString("t")); ed.putLong("msgSeen", at); } }
        } catch (Exception e) { }
        try {
        try { String sl = str(f, "slp"); if (sl.startsWith("{")) { JSONObject so = new JSONObject(sl); String key = so.optString("st") + so.optLong("since");
            if (!key.equals(sp.getString("slpSeen", ""))) { if (sp.contains("slpSeen") && sp.getBoolean("sono", true) && now - so.optLong("ts", now) < 40 * 60000L) {
                if ("dorme".equals(so.optString("st"))) PartnerNotif.alert(this, 22, name + " foi dormir", "Boa noite pra vocês dois 🌙");
                else { double hh = so.optDouble("h", 0); PartnerNotif.alert(this, 22, name + " acordou", hh > 0 ? "Dormiu " + (int) hh + "h" + String.format(Locale.US, "%02d", (int) Math.round((hh - (int) hh) * 60)) + " · manda um bom dia ☀️" : "Manda um bom dia ☀️"); } }
              sp.edit().putString("slpSeen", key).apply(); } } } catch (Exception e) { }
        String pg = str(f, "ping"); if (pg.startsWith("{")) { JSONObject po = new JSONObject(pg);
            long si = po.optLong("sleepInv"), ss = sp.getLong("sleepSeen", -1); if (si > ss) { if (ss >= 0 && now - si < 30 * 60000) PartnerNotif.alert(this, 15, name + " quer dormir juntos", "Toca pra topar e começar a noite"); ed.putLong("sleepSeen", si); }
            long md = po.optLong("msDone"), ms = sp.getLong("msSeen", -1); if (md > ms) { if (ms >= 0) PartnerNotif.alert(this, 16, "Missão secreta", name + " disse que cumpriu a missão. Confirma?"); ed.putLong("msSeen", md); }
            long gn = po.optLong("gNew"), gs = sp.getLong("gSeen", -1); if (gn > gs) { if (gs >= 0) PartnerNotif.alert(this, 17, "Desenha & Adivinha", name + " te mandou um desenho pra adivinhar"); ed.putLong("gSeen", gn); }
            /* eventos gerais: pedidos, datas, listas, história, lugares, roleta, Deep Talk, forca, desenho */
            try { JSONArray ev = po.optJSONArray("ev"); long es = sp.getLong("evSeen", -1), mx = es;
                if (ev != null) for (int k = 0; k < ev.length(); k++) { JSONObject e = ev.getJSONObject(k); long at = e.optLong("at"); if (at <= es) continue; if (at > mx) mx = at; if ("encontro".equals(e.optString("k"))) placesDirty = true;
                    if (es >= 0 && now - at < 6 * 3600000L) { if (bg && "beat".equals(e.optString("k")) && now - at < 10 * 60000L && !PartnerNotif.quiet(this)) beat(e.optInt("n", 6)); PartnerNotif.alert(this, 30 + (Math.abs(e.optString("k").hashCode()) % 40), e.optString("t", "Meu Tchan"), e.optString("b"), PartnerNotif.groupOfEv(e.optString("k")), PartnerNotif.goOf(e.optString("k"))); } }
                if (mx != es || es < 0) ed.putLong("evSeen", mx < 0 ? 0 : mx); } catch (Exception x) { } }
        } catch (Exception e) { }
        try {
        String rx = str(f, "rx"); if (rx.length() > 2 && rx.startsWith("{")) { JSONObject ro = new JSONObject(rx); long ra = ro.optLong("at"), rs = sp.getLong("rxSeen", -1);
            if (ra > rs) { if (rs >= 0 && sp.getBoolean("humor", true)) PartnerNotif.alert(this, 18, name + " te mandou uma reação", ro.optString("t")); ed.putLong("rxSeen", ra); } }
        } catch (Exception e) { }
        try {
        String pe = str(f, "placeEv"); if (pe.startsWith("[") && sp.getBoolean("lugares", true)) { JSONArray ea = new JSONArray(pe); long seen = sp.getLong("peSeen", -1), mx = seen;
            for (int i = 0; i < ea.length(); i++) { JSONObject e = ea.getJSONObject(i); long at = e.optLong("at"); if (at > seen) { if (seen >= 0 && now - at < 30 * 60000) { boolean in = "chegou".equals(e.optString("t"));
                PartnerNotif.alert(this, in ? 20 : 21, name + (in ? " chegou em " : " saiu de ") + e.optString("n"), in ? "Chegou agora em " + e.optString("n") : "Acabou de sair de " + e.optString("n")); } if (at > mx) mx = at; } }
            if (mx != seen) ed.putLong("peSeen", mx); else if (seen < 0) ed.putLong("peSeen", 0); }
        } catch (Exception e) { }
        try {
        boolean pSeen = sp.getBoolean("pauseSeen", false);
        if (paused != pSeen) { if (bg && sp.contains("pauseSeen")) PartnerNotif.alert(this, 14, name, paused ? name + " pausou a localização" : name + " voltou a compartilhar a localização"); ed.putBoolean("pauseSeen", paused); }
        } catch (Exception e) { }
        ed.apply();
    }

    /* chegada e saída dos lugares salvos (com folga pra não ficar piscando) */
    void checkPlace(JSONObject c, double lat, double lng, long now) throws Exception {
        if (places.length() == 0 && plT == 0) return;
        boolean init = !sp.contains("curPlace"); String curP = sp.getString("curPlace", "");
        String next = "";
        if (curP.length() > 0) { float d = distTo(curP, lat, lng); if (d >= 0 && d < 260) next = curP; }
        if (next.length() == 0) { String p = placeWithin(lat, lng, 140); if (p != null) next = p; }
        if (next.equals(curP)) { if (init) sp.edit().putString("curPlace", next).apply(); return; }
        sp.edit().putString("curPlace", next).apply();
        if (init) return;
        JSONArray ev = new JSONArray();
        if (curP.length() > 0) ev.put(new JSONObject().put("t", "saiu").put("n", curP).put("at", now - 1));
        if (next.length() > 0) ev.put(new JSONObject().put("t", "chegou").put("n", next).put("at", now));
        patchField(c, "placeEv", ev.toString());
    }
    float distTo(String name, double lat, double lng) {
        for (int i = 0; i < places.length(); i++) { JSONObject p = places.optJSONObject(i); if (p == null || !p.has("lat") || !name.equals(p.optString("n"))) continue;
            float[] r = new float[1]; Location.distanceBetween(lat, lng, p.optDouble("lat"), p.optDouble("lng"), r); return r[0]; }
        return -1;
    }
    String placeWithin(double lat, double lng, float max) {
        String best = null; float bd = max;
        for (int i = 0; i < places.length(); i++) { JSONObject p = places.optJSONObject(i); if (p == null || !p.has("lat")) continue;
            float[] r = new float[1]; Location.distanceBetween(lat, lng, p.optDouble("lat"), p.optDouble("lng"), r); if (r[0] < bd) { bd = r[0]; best = p.optString("n"); } }
        return best;
    }
    String placeAt(double lat, double lng) {
        String best = null; float bd = 180;
        for (int i = 0; i < places.length(); i++) { JSONObject p = places.optJSONObject(i); if (p == null || !p.has("lat")) continue;
            float[] r = new float[1]; Location.distanceBetween(lat, lng, p.optDouble("lat"), p.optDouble("lng"), r); if (r[0] < bd) { bd = r[0]; best = p.optString("n"); } }
        return best;
    }
}
