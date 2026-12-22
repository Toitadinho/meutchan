package com.laco.app;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.SharedPreferences;
import java.net.URLEncoder;
import org.json.JSONObject;

/* Ações dos widgets sem abrir o app: Miss U, carinho, petisco e carinho na Lontrinha */
public class Cloud implements Runnable {
    final Context c; final String a; final BroadcastReceiver.PendingResult pr; final SharedPreferences sp;
    Cloud(Context c, String a, BroadcastReceiver.PendingResult pr) { this.c = c; this.a = a; this.pr = pr; sp = c.getSharedPreferences("cloud", 0); }

    static String base(JSONObject g) { String emu = g.optString("emu", ""); return (emu.length() > 0 ? "http://" + emu + ":8080" : "https://firestore.googleapis.com") + "/v1/projects/" + g.optString("projectId") + "/databases/(default)/documents/couples/" + g.optString("cid"); }
    String token(JSONObject g) throws Exception { if (System.currentTimeMillis() < sp.getLong("wTkExp", 0) - 60000) return sp.getString("wTk", ""); String emu = g.optString("emu", "");
        JSONObject r = new JSONObject(Rest.call("POST", (emu.length() > 0 ? "http://" + emu + ":9099/securetoken.googleapis.com" : "https://securetoken.googleapis.com") + "/v1/token?key=" + g.optString("apiKey"), "grant_type=refresh_token&refresh_token=" + URLEncoder.encode(sp.getString("refresh", g.optString("refresh")), "UTF-8"), null, "application/x-www-form-urlencoded"));
        String t = r.getString("id_token"); SharedPreferences.Editor e = sp.edit().putString("wTk", t).putLong("wTkExp", System.currentTimeMillis() + r.optLong("expires_in", 3600) * 1000); if (r.has("refresh_token")) e.putString("refresh", r.getString("refresh_token")); e.apply(); return t; }
    static JSONObject sv(String v) throws Exception { return new JSONObject().put("stringValue", v); }
    void person(JSONObject g, String k, String v) throws Exception { Rest.call("PATCH", base(g) + "/people/" + g.optString("uid") + "?updateMask.fieldPaths=" + k, new JSONObject().put("fields", new JSONObject().put(k, sv(v))).toString(), token(g), null); }
    void vib() { try { android.os.Vibrator v = (android.os.Vibrator) c.getSystemService(Context.VIBRATOR_SERVICE); if (android.os.Build.VERSION.SDK_INT >= 26) v.vibrate(android.os.VibrationEffect.createOneShot(28, 160)); else v.vibrate(28); } catch (Exception e) { } }

    @Override public void run() {
        try { JSONObject g = new JSONObject(sp.getString("cfg", "{}")); long now = System.currentTimeMillis(); if (g.optString("uid").length() == 0) return; vib(); SharedPreferences w = c.getSharedPreferences("laco_w", 0);
            if ("rx".equals(a)) { person(g, "rx", new JSONObject().put("t", "💗").put("at", now).toString()); sp.edit().putLong("wsSent", now).apply(); }
            else if ("miss".equals(a)) { String day = SleepWatch.dayKey(now); JSONObject f = new JSONObject(Rest.call("GET", base(g) + "/people/" + g.optString("uid"), null, token(g), null)).optJSONObject("fields"); String m = f == null ? "" : LocService.str(f, "missu"); JSONObject mu = m.startsWith("{") ? new JSONObject(m) : new JSONObject(); mu.put(day, mu.optInt(day) + 1); person(g, "missu", mu.toString());
                JSONObject pd = new JSONObject(w.getString("muPend", "{}")); pd.put(day, pd.optInt(day) + 1); JSONObject d = WData2.get(c), q = d.optJSONObject("missu"); if (q == null || !day.equals(q.optString("day"))) q = new JSONObject().put("day", day).put("them", 0); q.put("me", mu.optInt(day)); d.put("missu", q); WData2.put(c, d); w.edit().putString("muPend", pd.toString()).putLong("missAt", now).apply(); }
            else if ("feed".equals(a) || "love".equals(a)) pet(g, now, w);
        } catch (Exception e) { sp.edit().putString("lastErr", "Widget " + a + ": " + e.getMessage()).putLong("errAt", System.currentTimeMillis()).apply(); }
        finally { try { G.refreshAll(c); } catch (Throwable e) { } try { if (pr != null) pr.finish(); } catch (Throwable e) { } } }

    /* grava só a lontra e só se ninguém mexeu no meio (senão lê de novo e tenta outra vez) */
    void pet(JSONObject g, long now, SharedPreferences w) throws Exception {
        if ("love".equals(a) && now - w.getLong("loveAt", 0) < 10 * 60000L) return;
        for (int i = 0; i < 3; i++) { JSONObject doc = new JSONObject(Rest.call("GET", base(g) + "?mask.fieldPaths=d.lontra", null, token(g), null)); String j = LocService.str(doc.getJSONObject("fields").getJSONObject("d").getJSONObject("mapValue").getJSONObject("fields"), "lontra"); if (!j.startsWith("{")) return;
            JSONObject l = Pet.now(new JSONObject(j), now); String r = "feed".equals(a) ? Pet.feed(l, now, WData2.get(c).optString("me", "Teu amor")) : Pet.love(l); if (r.length() > 0) { JSONObject d = WData2.get(c); d.put("lontra", WData2.slim(l)); WData2.put(c, d); return; }
            JSONObject body = new JSONObject().put("fields", new JSONObject().put("d", new JSONObject().put("mapValue", new JSONObject().put("fields", new JSONObject().put("lontra", sv(l.toString()))))));
            try { Rest.call("PATCH", base(g) + "?updateMask.fieldPaths=d.lontra&currentDocument.updateTime=" + URLEncoder.encode(doc.getString("updateTime"), "UTF-8"), body.toString(), token(g), null); }
            catch (Exception e) { if (i < 2 && String.valueOf(e.getMessage()).matches("(?s).*HTTP (400|409|412).*")) continue; throw e; }
            JSONObject d = WData2.get(c); d.put("lontra", WData2.slim(l)); WData2.put(c, d); if ("love".equals(a)) w.edit().putLong("loveAt", now).apply(); return; } }
}
