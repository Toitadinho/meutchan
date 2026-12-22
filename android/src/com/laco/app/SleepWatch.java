package com.laco.app;

import android.content.Context;
import android.content.SharedPreferences;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import android.os.BatteryManager;
import android.os.Build;
import android.os.Handler;
import android.os.PowerManager;
import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Date;
import java.util.Locale;
import org.json.JSONArray;
import org.json.JSONObject;

/* Detector de sono sem pulseira: junta tela apagada, celular parado (acelerômetro),
   quarto escuro (sensor de luz) e carregador. Roda a cada minuto dentro do LocService. */
public class SleepWatch implements SensorEventListener, Runnable {
    final LocService s; final SharedPreferences sp; final Handler h;
    SensorManager sm; boolean reading = false;
    double n = 0, sx = 0, sy = 0, sz = 0, sxx = 0, syy = 0, szz = 0; float lux = -1;

    SleepWatch(LocService s, Handler h) { this.s = s; this.h = h; this.sp = s.getSharedPreferences("sleep", Context.MODE_PRIVATE); }

    static String dayKey(long t) { return new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date(t)); }
    static int minOf(String hm, int def) { try { String[] p = hm.split(":"); return Integer.parseInt(p[0]) * 60 + Integer.parseInt(p[1]); } catch (Exception e) { return def; } }

    /* leitura rápida dos sensores (3 s) */
    void read() {
        if (reading) return;
        try { if (sm == null) sm = (SensorManager) s.getSystemService(Context.SENSOR_SERVICE);
            Sensor a = sm.getDefaultSensor(Sensor.TYPE_ACCELEROMETER), l = sm.getDefaultSensor(Sensor.TYPE_LIGHT);
            n = sx = sy = sz = sxx = syy = szz = 0; lux = -1; reading = true;
            if (a != null) sm.registerListener(this, a, SensorManager.SENSOR_DELAY_GAME, h);
            if (l != null) sm.registerListener(this, l, SensorManager.SENSOR_DELAY_NORMAL, h);
            h.postDelayed(this, 3000);
        } catch (Exception e) { reading = false; }
    }
    @Override public void run() {
        try { sm.unregisterListener(this); } catch (Exception e) { }
        reading = false; SharedPreferences.Editor ed = sp.edit();
        if (n > 5) { double v = (sxx / n - (sx / n) * (sx / n)) + (syy / n - (sy / n) * (sy / n)) + (szz / n - (sz / n) * (sz / n)); double dev = Math.sqrt(Math.max(0, v));
            ed.putFloat("mov", (float) dev).putLong("movAt", System.currentTimeMillis()); if (dev > 0.35) ed.putLong("movedAt", System.currentTimeMillis()); }
        if (lux >= 0) ed.putFloat("lux", lux).putLong("luxAt", System.currentTimeMillis());
        ed.apply();
    }
    @Override public void onSensorChanged(SensorEvent e) {
        if (e.sensor.getType() == Sensor.TYPE_LIGHT) { lux = e.values[0]; return; }
        float x = e.values[0], y = e.values[1], z = e.values[2]; n++; sx += x; sy += y; sz += z; sxx += x * x; syy += y * y; szz += z * z;
    }
    @Override public void onAccuracyChanged(Sensor s, int a) { }

    /* chamado a cada minuto */
    void tick(JSONObject c) {
        long now = System.currentTimeMillis();
        SharedPreferences cp = s.getSharedPreferences("cloud", Context.MODE_PRIVATE);
        int bm = minOf(cp.getString("bed", "23:00"), 1380), wm = minOf(cp.getString("wake", "07:00"), 420);
        Calendar cal = Calendar.getInstance(); int mod = cal.get(Calendar.HOUR_OF_DAY) * 60 + cal.get(Calendar.MINUTE);
        int len = (wm - bm + 1440) % 1440; if (len == 0) len = 480;
        int d = (mod - bm + 1440) % 1440;                 /* minutos desde a hora de deitar (cíclico) */
        boolean inWin = d >= 1440 - 180 || d <= len + 240; /* de 3h antes de deitar até 4h depois de acordar */
        boolean afterBed = d <= len;
        long wakeAbs = now + (long) (afterBed ? len - d : (d >= 1440 - 180 ? len + (1440 - d) : len - d)) * 60000L;
        String nightKey = dayKey(wakeAbs);

        boolean inter = true, chg = false;
        try { inter = ((PowerManager) s.getSystemService(Context.POWER_SERVICE)).isInteractive(); } catch (Exception e) { }
        try { BatteryManager b = (BatteryManager) s.getSystemService(Context.BATTERY_SERVICE); chg = Build.VERSION.SDK_INT >= 23 && b.isCharging(); } catch (Exception e) { }

        SharedPreferences.Editor ed = sp.edit();
        String st = sp.getString("st", "a");
        long scrOff = sp.getLong("scrOff", 0), onSince = sp.getLong("onSince", 0);
        if (!sp.getString("ctKey", "").equals(nightKey) && !"s".equals(st) && !"p".equals(st)) { ed.putString("ctKey", nightKey).putInt("ct", 0); }

        try {
            if (inter) {
                if (scrOff > 0 || onSince == 0) { onSince = now; ed.putLong("onSince", now).putLong("scrOff", 0); scrOff = 0; }
                if ("s".equals(st)) {
                    long onFor = now - onSince;
                    if (!sp.getBoolean("blip", false)) ed.putBoolean("blip", true).putInt("wakes", sp.getInt("wakes", 0) + 1);
                    /* tela acesa por mais de 4 min seguidos = acordou de vez */
                    if (onFor >= 4 * 60000L) {
                        /* faltando mais de 1h pra hora de acordar: é só um despertar no meio da noite. A noite fica "em pausa"
                           e, se voltar a dormir dentro do horário, continua a mesma (o tempo acordado é descontado). */
                        if (afterBed && len - d > 60) { ed.putString("st", "p").putLong("pauseAt", onSince); ed.apply(); publish(c, "acordado", onSince, null); return; }
                        ed.putInt("wakes", Math.max(0, sp.getInt("wakes", 0) - 1)); ed.apply(); finish(c, onSince); return; }
                } else if (afterBed && inWin) ed.putInt("ct", sp.getInt("ct", 0) + 1);
            } else {
                if (scrOff == 0) { scrOff = now; ed.putLong("scrOff", now).putLong("onSince", 0).putBoolean("blip", false); }
                if (inWin) { long lastRead = sp.getLong("readAt", 0); if (now - lastRead > 3 * 60000L) { ed.putLong("readAt", now); read(); } }
                /* só marca "dormindo" depois da hora de deitar configurada no app (até a hora de acordar) */
                if (!"s".equals(st) && afterBed) {
                    float mov = sp.getFloat("mov", -1), lx = sp.getFloat("lux", -1);
                    long movAt = sp.getLong("movAt", 0), luxAt = sp.getLong("luxAt", 0), movedAt = sp.getLong("movedAt", 0);
                    boolean still = (mov < 0 || now - movAt > 10 * 60000L) ? true : mov < 0.35 && now - movedAt > 8 * 60000L;
                    boolean dark = lx < 0 || now - luxAt > 10 * 60000L || lx < 25;
                    long need = (chg && dark) ? 10 : 15;
                    if (now - scrOff >= need * 60000L && still && dark) {
                        long start = Math.max(Math.min(now, scrOff + 5 * 60000L), now - (long) d * 60000L);
                        if ("p".equals(st)) { /* voltou a dormir: mesma noite */
                            long pa = sp.getLong("pauseAt", start), st0 = sp.getLong("start", start);
                            ed.putString("st", "s").putLong("aw", sp.getLong("aw", 0) + Math.max(0, start - pa)).putBoolean("blip", false);
                            ed.apply(); publish(c, "dorme", st0, null); return; }
                        ed.putLong("aw", 0);
                        ed.putString("st", "s").putLong("start", start).putInt("wakes", 0).putInt("ctNight", sp.getInt("ct", 0)).putBoolean("blip", false);
                        ed.apply(); publish(c, "dorme", start, null); return;
                    }
                }
                if ("s".equals(st) && now - sp.getLong("start", now) > 16 * 3600000L) { ed.apply(); finish(c, now); return; }
            }
            /* em pausa e não voltou a dormir até a hora de acordar (ou 3h depois): a noite termina quando acordou */
            if ("p".equals(st)) { long pa = sp.getLong("pauseAt", now); if (!afterBed || now - pa > 3 * 3600000L) { ed.putInt("wakes", Math.max(0, sp.getInt("wakes", 0) - 1)); ed.apply(); finish(c, pa); return; } }
        } finally { ed.apply(); }
    }

    void finish(JSONObject c, long end) { s.getSharedPreferences("cloud", 0).edit().putLong("acordei", System.currentTimeMillis()).apply();
        long start = sp.getLong("start", end); double hrs = Math.max(0, end - start - sp.getLong("aw", 0)) / 3600000.0;
        SharedPreferences.Editor ed = sp.edit().putString("st", "a").putLong("start", 0).putLong("aw", 0).putLong("pauseAt", 0).putString("ctKey", "").putInt("ct", 0);
        JSONObject night = null;
        if (hrs >= 1) try {
            night = new JSONObject().put("k", dayKey(end)).put("f", start).put("t", end).put("h", Math.round(hrs * 100) / 100.0).put("w", sp.getInt("wakes", 0)).put("ct", sp.getInt("ctNight", 0));
            if (s.last != null) night.put("la", Math.round(s.last.getLatitude() * 1e5) / 1e5).put("lo", Math.round(s.last.getLongitude() * 1e5) / 1e5);
            JSONArray a = new JSONArray(sp.getString("nights", "[]")), b = new JSONArray();
            for (int i = 0; i < a.length(); i++) if (!a.getJSONObject(i).optString("k").equals(night.optString("k"))) b.put(a.getJSONObject(i));
            b.put(night); JSONArray cut = new JSONArray(); for (int i = Math.max(0, b.length() - 60); i < b.length(); i++) cut.put(b.get(i));
            ed.putString("nights", cut.toString());
        } catch (Exception e) { }
        ed.apply();
        publish(c, "acordado", end, night);
    }

    void publish(JSONObject c, String st, long since, JSONObject night) {
        try { JSONObject o = new JSONObject().put("st", st).put("since", since).put("ts", System.currentTimeMillis());
            if (night != null) o.put("f", night.optLong("f")).put("t", night.optLong("t")).put("h", night.optDouble("h"));
            sp.edit().putString("pub", o.toString()).apply();
            boolean share = s.getSharedPreferences("cloud", Context.MODE_PRIVATE).getBoolean("pSono", true);
            if (c != null && c.optString("uid").length() > 0) s.patchField(c, "slp", share ? o.toString() : "{}");
        } catch (Exception e) { }
    }

    static String nightsJson(Context ctx) { SharedPreferences p = ctx.getSharedPreferences("sleep", Context.MODE_PRIVATE);
        try { return new JSONObject().put("nights", new JSONArray(p.getString("nights", "[]"))).put("st", p.getString("st", "a")).put("start", p.getLong("start", 0)).put("ct", p.getInt("ct", 0)).toString(); } catch (Exception e) { return "{}"; } }
}
