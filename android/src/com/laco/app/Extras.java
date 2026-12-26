package com.laco.app;

import android.app.Notification;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;
import org.json.JSONArray;
import org.json.JSONObject;

/* Resumo dos avisos, recado de voz pra ouvir ao acordar e pistas do encontro surpresa */
public class Extras {
    /* o que avisa na hora: carinho, chat, chegada/saída, convite pra dormir junto e bateria baixa. O resto espera o resumo */
    /* nível escolhido no app: 0 na hora, 1 resumo, 2 só na aba Avisos. Convite de dormir junto, bateria, foto do dia, recado de voz e pista não esperam */
    static int nivel(Context a, int id, String group) { if (id == 15 || id == 19 || id == 25 || id == 26 || id == 27) return 0; String v = a.getSharedPreferences("cloud", 0).getString("nv_" + group, ""); return v.length() == 1 && v.charAt(0) >= '0' && v.charAt(0) <= '2' ? v.charAt(0) - '0' : calm(a, id, group) ? 1 : 0; }
    static boolean calm(Context a, int id, String group) { SharedPreferences p = a.getSharedPreferences("cloud", 0); return p.getBoolean("calmo", false) && !"carinho".equals(group) && !"chat".equals(group) && !"lugares".equals(group) && id != 15 && id != 19 && id != 25 && id != 26 && id != 27; }
    static synchronized void queue(Context a, String t, String b) { try { SharedPreferences p = a.getSharedPreferences("cloud", 0); JSONArray q = new JSONArray(p.getString("fila", "[]")); q.put(new JSONObject().put("t", t).put("b", b).put("at", System.currentTimeMillis())); while (q.length() > 40) q.remove(0); p.edit().putString("fila", q.toString()).apply(); } catch (Exception e) { } }
    static int min(long now) { java.util.Calendar k = java.util.Calendar.getInstance(); k.setTimeInMillis(now); return k.get(java.util.Calendar.HOUR_OF_DAY) * 60 + k.get(java.util.Calendar.MINUTE); }
    /* último horário de resumo que já passou hoje (-1 se nenhum) */
    static int slot(String hs, int m) { int r = -1; for (String h : hs.split(",")) { int x = SleepWatch.minOf(h.trim(), -1); if (x >= 0 && x <= m && x > r) r = x; } return r; }
    static void tick(Context a, long now) throws Exception {
        SharedPreferences p = a.getSharedPreferences("cloud", 0); String day = SleepWatch.dayKey(now); int m = min(now), s = slot(p.getString("resumoH", "12:30,19:00,21:30"), m); String key = day + "@" + s;
        if (s >= 0 && !key.equals(p.getString("resumoUlt", ""))) { p.edit().putString("resumoUlt", key).apply(); if (p.contains("resumoUlt0") || m - s < 45) digest(a); p.edit().putBoolean("resumoUlt0", true).apply(); }
        JSONObject v = new JSONObject(p.getString("voz", "{}")); if (v.optLong("at") > p.getLong("vozSeen", 0) && now - v.optLong("at") > 60000L && day.compareTo(v.optString("d")) >= 0) { boolean up = p.getLong("acordei", 0) > v.optLong("at"); int wk = SleepWatch.minOf(p.getString("wake", "07:00"), 420);
            if ((up || m >= wk) && m < 14 * 60) { p.edit().putLong("vozSeen", v.optLong("at")).apply(); PartnerNotif.alert(a, 26, "Bom dia! Tem recado de voz ☀️", v.optString("n", "Teu amor") + " gravou um áudio pra você ouvir ao acordar", "carinho", "voz"); } } }
    static void digest(Context a) { try { SharedPreferences p = a.getSharedPreferences("cloud", 0); JSONArray q = new JSONArray(p.getString("fila", "[]")); if (q.length() == 0) return; p.edit().putString("fila", "[]").apply(); if (MainActivity.visible) return;
            Notification.InboxStyle st = new Notification.InboxStyle(); StringBuilder one = new StringBuilder(); int n = q.length(); for (int i = 0; i < n; i++) { JSONObject o = q.getJSONObject(n - 1 - i); String l = o.optString("b").length() > 0 ? o.optString("b") : o.optString("t"); if (i < 6) st.addLine(l); if (i < 2) { if (i > 0) one.append(" · "); one.append(l); } } if (n > 6) st.setSummaryText("e mais " + (n - 6));
            Notification.Builder nb = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(a, MainActivity.CH2) : new Notification.Builder(a); PendingIntent pi = WBase.act(a, 0, "go:avisos");
            ((NotificationManager) a.getSystemService(Context.NOTIFICATION_SERVICE)).notify(28, nb.setSmallIcon(R.drawable.ic_stat).setContentTitle(n == 1 ? "1 novidade de vocês" : n + " novidades de vocês").setContentText(one).setStyle(st).setAutoCancel(true).setColor(0xFFE6336E).setContentIntent(pi).build()); } catch (Exception e) { } }
    /* lido do documento do casal a cada 5 min */
    static void couple(Context a, JSONObject cfg, JSONObject f, String name, long now) { try { SharedPreferences p = a.getSharedPreferences("cloud", 0); String uid = cfg.optString("uid"), pu = cfg.optString("pu");
            String wv = LocService.str(f, "wakeV"); if (wv.startsWith("{")) { JSONObject v = new JSONObject(wv).optJSONObject(pu); if (v != null && !v.optBoolean("ok")) p.edit().putString("voz", new JSONObject().put("at", v.optLong("at")).put("d", v.optString("d")).put("n", name).toString()).apply(); else p.edit().putString("voz", "{}").apply(); }
            String en = LocService.str(f, "enc"); p.edit().putString("encJ", en.startsWith("[") ? en : "[]").putString("encU", uid).apply(); } catch (Exception e) { } pistas(a, now); }
    /* pistas e hora do encontro: usa a última cópia guardada (funciona sem internet) e anota cada uma que já avisou em pistaOk */
    static synchronized void pistas(Context a, long now) { try { SharedPreferences p = a.getSharedPreferences("cloud", 0); String uid = p.getString("encU", ""); JSONArray L = new JSONArray(p.getString("encJ", "[]")); if (L.length() == 0) return;
            JSONObject ok = new JSONObject(p.getString("pistaOk", "{}")); long velho = p.getLong("pistaSeen", 0); boolean mudou = false;
            for (int i = 0; i < L.length(); i++) { JSONObject e = L.getJSONObject(i); if (uid.equals(e.optString("by"))) continue; String id = e.optString("id"); long cr = e.optLong("at"); JSONArray q = e.optJSONArray("ps"); int n = q == null ? 0 : q.length(), ult = -1;
                for (int j = 0; j < n; j++) { JSONObject x = q.getJSONObject(j); long t = x.optLong("at"); String k = id + ":" + x.optString("id", "" + j) + ":" + t; if (t > now || ok.has(k)) continue; ok.put(k, t); mudou = true; if (t > velho && t >= cr - 60000L && now - t < 6 * 3600000L) ult = j; }
                if (ult >= 0) PartnerNotif.alert(a, 27, "Nova pista do encontro surpresa 🔎", "Abre pra ver a pista " + (ult + 1) + " de " + n, "carinho", "encontro");
                long h = 0; try { java.util.Date d = new java.text.SimpleDateFormat("yyyy-MM-dd'T'HH:mm", java.util.Locale.US).parse(e.optString("d") + "T" + e.optString("h")); h = d.getTime(); } catch (Exception x) { }
                String kh = id + ":h:" + h; if (h > 0 && h <= now && !ok.has(kh)) { ok.put(kh, h); mudou = true; if (now - h < 3 * 3600000L) PartnerNotif.alert(a, 27, "Chegou a hora! 💜", "Abre pra ver qual é a surpresa", "carinho", "encontro"); } }
            if (mudou) { java.util.ArrayList<String> fora = new java.util.ArrayList<String>(); java.util.Iterator<String> it = ok.keys(); while (it.hasNext()) { String k = it.next(); if (now - ok.optLong(k) > 30 * 86400000L) fora.add(k); } for (String k : fora) ok.remove(k); p.edit().putString("pistaOk", ok.toString()).apply(); } } catch (Exception e) { } }
}
