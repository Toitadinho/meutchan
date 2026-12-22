package com.laco.app;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;

/* Base de todos os widgets de vidro: desenha pelo G e cuida dos toques */
public abstract class WBase extends AppWidgetProvider {
    abstract int kind();
    @Override public void onUpdate(Context c, AppWidgetManager m, int[] ids) { G.draw(c, m, ids, kind()); }
    @Override public void onAppWidgetOptionsChanged(Context c, AppWidgetManager m, int id, Bundle o) { G.draw(c, m, new int[] { id }, kind()); }

    /* "go:tela" abre o app naquela tela; o resto resolve sem abrir o app */
    static PendingIntent act(Context c, int kind, String a) {
        int fl = PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT;
        if (a.startsWith("go:")) { Intent i = new Intent(c, MainActivity.class).setAction("mt.go").setData(Uri.parse("mt://" + a.substring(3))).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP); return PendingIntent.getActivity(c, 500, i, fl); }
        if (kind == G.POTE) a = "pote";
        return PendingIntent.getBroadcast(c, 600 + kind, new Intent(c, G.CLS[kind]).setAction("mt.act." + a), fl); }

    @Override public void onReceive(Context c, Intent i) {
        String a = i.getAction(); if (a == null || !a.startsWith("mt.act.")) { super.onReceive(c, i); return; }
        String k = a.substring(7); if ("pote".equals(k)) { android.content.SharedPreferences sp = c.getSharedPreferences("laco_w", 0); sp.edit().putInt("poteI", sp.getInt("poteI", 0) + 1).apply(); G.refresh(c, kind()); return; }
        BroadcastReceiver.PendingResult pr = goAsync(); new Thread(new Cloud(c.getApplicationContext(), k, pr)).start(); }
}
