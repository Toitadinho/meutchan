package com.laco.app;

import android.app.Notification;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.os.Build;
import android.widget.RemoteViews;

public class PartnerNotif {
    static String lastPhoto = null; static String lastName = null; static Bitmap cache = null;

    /* place: "em Casa há 2h" ou "" ; wc: código do clima (-1 sem) */
    public static void show(Context a, String name, String place, String address, String bat, boolean chg, String net, boolean wifi, String wt, int wc, boolean day, String photo) {
        PendingIntent pi = PendingIntent.getActivity(a, 0, new Intent(a, MainActivity.class), PendingIntent.FLAG_IMMUTABLE);
        Notification.Builder nb = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(a, MainActivity.CH) : new Notification.Builder(a);
        if (cache == null || lastPhoto == null || !lastPhoto.equals(photo) || !name.equals(lastName)) { cache = NotifPhoto.make(photo, name, 192); lastPhoto = photo; lastName = name; }
        int batN = 100; try { batN = Integer.parseInt(bat.replace("%", "").trim()); } catch (Exception e) { }
        int lv = batN <= 20 ? 1 : batN <= 45 ? 2 : batN <= 65 ? 3 : batN <= 85 ? 4 : 5;
        int[] B = { R.drawable.nf_b1, R.drawable.nf_b2, R.drawable.nf_b3, R.drawable.nf_b4, R.drawable.nf_b5 }, BC = { R.drawable.nf_b1c, R.drawable.nf_b2c, R.drawable.nf_b3c, R.drawable.nf_b4c, R.drawable.nf_b5c };
        int batIc = chg ? BC[lv - 1] : B[lv - 1];
        int wIc = wc < 0 ? R.drawable.nf_cloud : wc <= 1 ? (day ? R.drawable.nf_sun : R.drawable.nf_moon) : wc == 2 ? (day ? R.drawable.nf_partly : R.drawable.nf_partly_n) : wc <= 48 ? R.drawable.nf_cloud : wc >= 95 ? R.drawable.nf_storm : (wc >= 71 && wc <= 77) || wc == 85 || wc == 86 ? R.drawable.nf_cloud : R.drawable.nf_rain;
        String temp = wt == null ? "—" : wt.split(" ")[0];
        String title = place == null || place.length() == 0 ? name : name + " · " + place;
        String addr = (place != null && place.length() > 0 ? place.substring(0, 1).toUpperCase() + place.substring(1) + "\n" : "") + (address == null || address.length() == 0 ? "Sem endereço ainda" : address);
        RemoteViews small = new RemoteViews(a.getPackageName(), R.layout.notif_partner);
        RemoteViews big = new RemoteViews(a.getPackageName(), R.layout.notif_partner_big);
        RemoteViews[] vs = { small, big };
        for (RemoteViews v : vs) {
            v.setImageViewBitmap(R.id.nPhoto, cache);
            v.setImageViewResource(R.id.nWtIc, wIc); v.setTextViewText(R.id.nWt, temp);
            v.setImageViewResource(R.id.nBatIc, batIc); v.setTextViewText(R.id.nBat, bat);
            v.setImageViewResource(R.id.nNetIc, wifi ? R.drawable.nf_wifi2 : (net != null && net.startsWith("Sem")) ? R.drawable.nf_off : R.drawable.nf_cell2); v.setTextViewText(R.id.nNet, net);
        }
        small.setTextViewText(R.id.nTitle, title);
        big.setTextViewText(R.id.nName, name);
        big.setTextViewText(R.id.nAddr, addr);
        Notification n = nb.setSmallIcon(R.drawable.ic_stat).setContentTitle(title).setContentText(address)
            .setStyle(new Notification.DecoratedCustomViewStyle()).setCustomContentView(small).setCustomBigContentView(big)
            .setOngoing(true).setOnlyAlertOnce(true).setShowWhen(false).setColor(0xFFE6336E).setContentIntent(pi).build();
        ((NotificationManager) a.getSystemService(Context.NOTIFICATION_SERVICE)).notify(1, n);
    }
    static String groupOf(int id) { if (id == 11 || id == 12 || id == 18) return "carinho"; if (id == 13) return "chat"; if (id == 14 || id == 20 || id == 21) return "lugares";
        if (id == 15 || id == 22) return "sono"; if (id == 17) return "vez"; if (id == 16) return "jogos"; if (id == 19) return "bateria"; if (id == 23 || id == 24) return "carinho"; return "nos"; }
    static String groupOfEv(String k) { if (k == null) return "nos"; switch (k) { case "fcNew": case "duVez": case "tcNovo": case "petCabo": case "recorde": return "vez"; case "online": return "leve"; case "lontra": case "lontraMsg": case "fazenda": return "pets"; case "roleta": case "gRes": case "deep": case "duFim": case "fcRes": case "tcRes": case "tcDia": case "draw": case "foto": return "jogos"; case "beat": case "caps": case "encontro": return "carinho"; case "eta": case "chegou": return "lugares"; default: return "nos"; } }
    /* tela que abre ao tocar no aviso (null = Avisos) */
    static String goOf(String k) { if (k == null) return null; switch (k) { case "fcNew": case "fcRes": return "forca"; case "duVez": case "duFim": case "petCabo": return "pet"; case "recorde": case "lontra": case "lontraMsg": return "lontra"; case "tcNovo": case "tcRes": return "tchan"; case "gRes": return "gartic"; default: return null; } }
    /* dentro do horário de dormir (salvo pelo app) */
    static boolean quiet(Context a) { android.content.SharedPreferences p = a.getSharedPreferences("cloud", Context.MODE_PRIVATE); if (!p.getBoolean("dnd", true)) return false;
        int bm = SleepWatch.minOf(p.getString("bed", "23:00"), 1380), wm = SleepWatch.minOf(p.getString("wake", "07:00"), 420); java.util.Calendar c = java.util.Calendar.getInstance(); int m = c.get(java.util.Calendar.HOUR_OF_DAY) * 60 + c.get(java.util.Calendar.MINUTE);
        return bm <= wm ? (m >= bm && m < wm) : (m >= bm || m < wm); }
    static void silentChannel(Context a) { if (Build.VERSION.SDK_INT >= 26) { NotificationManager nm = (NotificationManager) a.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm.getNotificationChannel("silencio") == null) { android.app.NotificationChannel c = new android.app.NotificationChannel("silencio", "Avisos no horário de dormir", NotificationManager.IMPORTANCE_LOW); c.setDescription("Chegam sem som enquanto vocês dormem"); nm.createNotificationChannel(c); } } }
    public static void alert(Context a, int id, String title, String text) { alert(a, id, title, text, groupOf(id)); }
    public static void alert(Context a, int id, String title, String text, String group) { alert(a, id, title, text, group, null); }
    public static void alert(Context a, int id, String title, String text, String group, String go) {
        android.content.SharedPreferences pr = a.getSharedPreferences("cloud", Context.MODE_PRIVATE);
        String nvs = pr.getString("nv_" + group, ""); if (nvs.length() == 0 && !pr.getBoolean("g_" + group, true)) return;
        int nv = Extras.nivel(a, id, group); if (nv == 2) return; if (nv == 1) { Extras.queue(a, title, text); return; }
        boolean q = quiet(a) && !"chat".equals(group); if (q) silentChannel(a);

        PendingIntent pi = WBase.act(a, 0, "go:" + (go != null ? go : "chat".equals(group) ? "chat" : "avisos"));
        Notification.Builder nb = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(a, q ? "silencio" : MainActivity.CH2) : new Notification.Builder(a);
        if (Build.VERSION.SDK_INT < 26) { if (q) nb.setPriority(Notification.PRIORITY_LOW); else nb.setPriority(Notification.PRIORITY_HIGH).setDefaults(Notification.DEFAULT_ALL); }
        Notification n = nb.setSmallIcon(R.drawable.ic_stat).setContentTitle(title).setContentText(text).setStyle(new Notification.BigTextStyle().bigText(text))
            .setAutoCancel(true).setColor(0xFFE6336E).setContentIntent(pi).build();
        ((NotificationManager) a.getSystemService(Context.NOTIFICATION_SERVICE)).notify(id, n);
    }
}
