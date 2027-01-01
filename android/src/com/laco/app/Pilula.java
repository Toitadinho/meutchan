package com.laco.app;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.media.AudioAttributes;
import android.media.RingtoneManager;
import android.net.Uri;
import android.os.Build;
import java.util.Calendar;
import org.json.JSONArray;
import org.json.JSONObject;

/* Lembrete diário do anticoncepcional (tela Ciclo). Fica tudo neste celular: nada vai pra nuvem.
   modo 0 = notificação, 1 = alarme, 2 = os dois. Toca com o app fechado e volta sozinho depois de reiniciar o celular. */
public class Pilula extends BroadcastReceiver {
    static final String P = "com.laco.app.PIL_", FIRE = P + "FIRE", RE = P + "RE", SNZ = P + "SNZ", OK = P + "OK", ADIA = P + "ADIA", PARA = P + "PARA", TESTE = P + "TESTE";
    static final int N_AL = 77, N_AV = 78;
    static final long MIN = 60000L, H12 = 12 * 3600000L;

    static long TST = 0; /* só nos testes */
    static long agora() { return TST > 0 ? TST : System.currentTimeMillis(); }
    static SharedPreferences sp(Context c) { return c.getSharedPreferences("pilula", Context.MODE_PRIVATE); }
    static AlarmManager am(Context c) { return (AlarmManager) c.getSystemService(Context.ALARM_SERVICE); }
    static NotificationManager nm(Context c) { return (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE); }
    static String dia(Calendar c) { return String.format(java.util.Locale.US, "%04d-%02d-%02d", c.get(Calendar.YEAR), c.get(Calendar.MONTH) + 1, c.get(Calendar.DAY_OF_MONTH)); }
    /* instante da dose de hoje + n dias */
    static Calendar dose(Context c, int n) { Calendar k = Calendar.getInstance(); k.setTimeInMillis(agora()); k.set(Calendar.HOUR_OF_DAY, sp(c).getInt("h", 21)); k.set(Calendar.MINUTE, sp(c).getInt("m", 0)); k.set(Calendar.SECOND, 0); k.set(Calendar.MILLISECOND, 0); k.add(Calendar.DAY_OF_MONTH, n); return k; }
    /* de que dia é a dose de agora: quem toma 23:50 e marca 00:10 tá marcando a de ontem */
    static Calendar atual(Context c) { Calendar h = dose(c, 0); return agora() < h.getTimeInMillis() - H12 ? dose(c, -1) : h; }
    static JSONArray lista(Context c) { try { return new JSONArray(sp(c).getString("tomei", "[]")); } catch (Exception e) { return new JSONArray(); } }
    static boolean tomou(Context c, String d) { JSONArray a = lista(c); for (int i = 0; i < a.length(); i++) if (d.equals(a.optString(i))) return true; return false; }
    static void marca(Context c, String d, boolean v) { java.util.TreeSet<String> s = new java.util.TreeSet<>(); JSONArray a = lista(c); for (int i = 0; i < a.length(); i++) s.add(a.optString(i)); if (v) s.add(d); else s.remove(d); while (s.size() > 120) s.pollFirst(); sp(c).edit().putString("tomei", new JSONArray(s).toString()).commit(); }

    static PendingIntent pi(Context c, String act, boolean teste) { Intent i = new Intent(c, Pilula.class).setAction(act).putExtra("teste", teste); return PendingIntent.getBroadcast(c, teste ? 1 : 0, i, PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0)); }
    static boolean exato(Context c) { return Build.VERSION.SDK_INT < 31 || am(c).canScheduleExactAlarms(); }
    static void em(Context c, long t, PendingIntent p) { AlarmManager a = am(c); try { if (exato(c)) { a.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, t, p); return; } } catch (Exception e) { } a.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, t, p); }
    static void limpa(Context c) { AlarmManager a = am(c); a.cancel(pi(c, RE, false)); a.cancel(pi(c, SNZ, false)); }

    static long prox(Context c) { long ag = agora(); for (int n = 0; n < 4; n++) { Calendar k = dose(c, n); if (k.getTimeInMillis() > ag + 1000 && !tomou(c, dia(k))) return k.getTimeInMillis(); } return 0; }
    /* arma o próximo dia. recupera = celular tava desligado na hora: avisa agora */
    static void arma(Context c, boolean recupera) {
        PendingIntent p = pi(c, FIRE, false); am(c).cancel(p); SharedPreferences s = sp(c);
        if (!s.getBoolean("on", false)) { limpa(c); return; }
        if (recupera) { Calendar k = atual(c); long t = k.getTimeInMillis(), ag = agora(); if (t <= ag && ag - t < H12 && t > s.getLong("desde", 0) && !tomou(c, dia(k)) && !dia(k).equals(s.getString("tocou", ""))) { s.edit().putString("tocou", dia(k)).putInt("vez", 0).commit(); mostra(c, 0, false); repete(c); } }
        long t = prox(c); if (t == 0) return;
        /* alarme: setAlarmClock é o único que a economia de bateria nunca segura */
        if (s.getInt("modo", 0) > 0 && exato(c)) try { am(c).setAlarmClock(new AlarmManager.AlarmClockInfo(t, abre(c)), p); return; } catch (Exception e) { }
        em(c, t, p);
    }
    static void repete(Context c) { SharedPreferences s = sp(c); int v = s.getInt("vez", 0); if (!s.getBoolean("re", true) || v >= 3) return; s.edit().putInt("vez", v + 1).commit(); em(c, agora() + 30 * MIN, pi(c, RE, false)); }

    static PendingIntent abre(Context c) { return WBase.act(c, 0, "go:ciclo"); }
    static void canais(Context c) { if (Build.VERSION.SDK_INT < 26) return; NotificationManager n = nm(c);
        NotificationChannel a = new NotificationChannel("pil_alarme", "Alarme do anticoncepcional", NotificationManager.IMPORTANCE_HIGH); a.setDescription("Toca até você parar, no volume do alarme");
        a.setSound(som(c, true), new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build()); a.enableVibration(true); a.setVibrationPattern(new long[]{0, 600, 400, 600, 900}); a.setLockscreenVisibility(Notification.VISIBILITY_PRIVATE); n.createNotificationChannel(a);
        NotificationChannel b = new NotificationChannel("pil_aviso", "Lembrete do anticoncepcional", NotificationManager.IMPORTANCE_HIGH); b.setDescription("Notificação na hora de tomar"); b.enableVibration(true); b.setLockscreenVisibility(Notification.VISIBILITY_PRIVATE); n.createNotificationChannel(b);
        NotificationChannel q = new NotificationChannel("pil_fica", "Lembrete que fica na tela", NotificationManager.IMPORTANCE_LOW); q.setDescription("Fica na barra, sem som, até marcar que tomou"); q.setLockscreenVisibility(Notification.VISIBILITY_PRIVATE); n.createNotificationChannel(q); }
    static Uri som(Context c, boolean al) { Uri u = RingtoneManager.getActualDefaultRingtoneUri(c, al ? RingtoneManager.TYPE_ALARM : RingtoneManager.TYPE_NOTIFICATION); return u != null ? u : RingtoneManager.getDefaultUri(al ? RingtoneManager.TYPE_ALARM : RingtoneManager.TYPE_NOTIFICATION); }
    static String tit(Context c) { return sp(c).getBoolean("disc", false) ? "Hora do teu lembrete 🌸" : "Hora do anticoncepcional 💊"; }

    static Notification.Builder nb(Context c, String canal, boolean teste, boolean alarme) {
        Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(c, canal) : new Notification.Builder(c).setPriority("pil_fica".equals(canal) ? Notification.PRIORITY_LOW : Notification.PRIORITY_MAX);
        Notification pub = (Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(c, canal) : new Notification.Builder(c)).setSmallIcon(R.drawable.ic_stat).setContentTitle("Meu Tchan").setContentText("Você tem um lembrete").setColor(0xFFE6336E).build();
        b.setSmallIcon(R.drawable.ic_stat).setContentTitle(tit(c)).setContentText(teste ? "Isso é só um teste, não conta como tomada" : "Já tomou? Marca aqui que eu paro de lembrar").setColor(0xFFE6336E).setVisibility(Notification.VISIBILITY_PRIVATE).setPublicVersion(pub).setContentIntent(abre(c))
            .addAction(new Notification.Action.Builder(null, teste ? "Entendi" : "Já tomei", pi(c, OK, teste)).build());
        if (!teste) b.addAction(new Notification.Action.Builder(null, "Daqui 10 min", pi(c, ADIA, false)).build());
        if (alarme) b.addAction(new Notification.Action.Builder(null, "Parar o som", pi(c, PARA, teste)).build());
        return b; }

    /* mostra conforme o modo */
    static void mostra(Context c, int forca, boolean teste) { canais(c); int modo = sp(c).getInt("modo", 0); NotificationManager n = nm(c);
        if (modo == 0 || modo == 2) { Notification.Builder b = nb(c, modo == 0 ? "pil_aviso" : "pil_fica", teste, false).setAutoCancel(false); if (Build.VERSION.SDK_INT < 26 && modo == 0) b.setDefaults(Notification.DEFAULT_ALL); n.cancel(N_AV); n.notify(N_AV, b.build()); }
        if (modo > 0) { Notification.Builder b = nb(c, "pil_alarme", teste, true).setCategory(Notification.CATEGORY_ALARM).setOngoing(true);
            Intent t = new Intent(c, PilulaTela.class).putExtra("teste", teste).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_NO_USER_ACTION);
            PendingIntent tp = PendingIntent.getActivity(c, teste ? 71 : 70, t, PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0)); b.setFullScreenIntent(tp, true).setContentIntent(tp);
            if (Build.VERSION.SDK_INT >= 26) b.setTimeoutAfter(teste ? 30000 : 3 * MIN); else b.setSound(som(c, true), new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).build()).setVibrate(new long[]{0, 600, 400, 600, 900});
            Notification x = b.build(); x.flags |= Notification.FLAG_INSISTENT; n.cancel(N_AL); n.notify(N_AL, x); } }
    static void fechaTela() { PilulaTela t = PilulaTela.viva; if (t != null) t.finish(); }

    static void tomei(Context c, String d, boolean v) { marca(c, d, v); if (v) { limpa(c); nm(c).cancel(N_AL); nm(c).cancel(N_AV); } arma(c, false); }

    @Override
    public void onReceive(Context c, Intent i) { try { String a = i.getAction(); if (a == null) return; SharedPreferences s = sp(c); boolean teste = i.getBooleanExtra("teste", false);
        switch (a) {
            case FIRE: { if (!s.getBoolean("on", false)) return; String d = dia(atual(c)); if (!tomou(c, d)) { s.edit().putString("tocou", d).putInt("vez", 0).commit(); limpa(c); mostra(c, 0, false); repete(c); } arma(c, false); break; }
            case RE: case SNZ: { if (!s.getBoolean("on", false) || tomou(c, dia(atual(c)))) return; mostra(c, 0, false); repete(c); break; }
            case TESTE: mostra(c, 0, true); break;
            case OK: nm(c).cancel(N_AL); nm(c).cancel(N_AV); if (!teste) tomei(c, dia(atual(c)), true); fechaTela(); break;
            case ADIA: nm(c).cancel(N_AL); nm(c).cancel(N_AV); am(c).cancel(pi(c, RE, false)); em(c, agora() + 10 * MIN, pi(c, SNZ, false)); fechaTela(); break;
            case PARA: nm(c).cancel(N_AL); fechaTela(); break;
            default: arma(c, true); /* ligou o celular, mudou o fuso ou atualizou o app */
        } } catch (Exception e) { } }

    /* ---- pro app ---- */
    static String ler(Context c) { try { SharedPreferences s = sp(c); Calendar k = atual(c); boolean tela = Build.VERSION.SDK_INT < 34 || nm(c).canUseFullScreenIntent(); boolean n = nm(c).areNotificationsEnabled();
        boolean canal = true; if (Build.VERSION.SDK_INT >= 26) { NotificationChannel ch = nm(c).getNotificationChannel(s.getInt("modo", 0) > 0 ? "pil_alarme" : "pil_aviso"); canal = ch == null || ch.getImportance() != NotificationManager.IMPORTANCE_NONE; }
        return new JSONObject().put("on", s.getBoolean("on", false)).put("h", s.getInt("h", 21)).put("m", s.getInt("m", 0)).put("modo", s.getInt("modo", 0)).put("re", s.getBoolean("re", true)).put("disc", s.getBoolean("disc", false)).put("tomei", lista(c)).put("dia", dia(k)).put("hora", k.getTimeInMillis()).put("desde", s.getLong("desde", 0)).put("prox", s.getBoolean("on", false) ? prox(c) : 0).put("exato", exato(c)).put("tela", tela).put("notif", n && canal).toString(); } catch (Exception e) { return "{}"; } }
    static void grava(Context c, String j) { try { JSONObject o = new JSONObject(j); SharedPreferences s = sp(c); boolean on = o.optBoolean("on", s.getBoolean("on", false)); int h = o.optInt("h", s.getInt("h", 21)), m = o.optInt("m", s.getInt("m", 0)); SharedPreferences.Editor e = s.edit();
        if ((on && !s.getBoolean("on", false)) || h != s.getInt("h", 21) || m != s.getInt("m", 0)) e.putLong("desde", agora());
        e.putBoolean("on", on).putInt("h", Math.max(0, Math.min(23, h))).putInt("m", Math.max(0, Math.min(59, m))).putInt("modo", Math.max(0, Math.min(2, o.optInt("modo", s.getInt("modo", 0))))).putBoolean("re", o.optBoolean("re", s.getBoolean("re", true))).putBoolean("disc", o.optBoolean("disc", s.getBoolean("disc", false))).commit();
        canais(c); if (!on) { nm(c).cancel(N_AL); nm(c).cancel(N_AV); } arma(c, false); } catch (Exception e) { } }
}
