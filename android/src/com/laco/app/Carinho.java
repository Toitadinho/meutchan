package com.laco.app;

import org.json.JSONObject;

/* Botão do widget: manda um carinho sem abrir o app */
public class Carinho implements Runnable {
    final LocService s;
    Carinho(LocService s) { this.s = s; }
    @Override public void run() {
        try { JSONObject c = s.cfg(); if (c.optString("uid").length() == 0) return; long now = System.currentTimeMillis();
            s.patchField(c, "rx", new JSONObject().put("t", "💗").put("at", now).toString());
            s.getSharedPreferences("cloud", 0).edit().putLong("wsSent", now).apply();
            WidgetStatus.refresh(s);
        } catch (Exception e) { s.err("Carinho: " + e.getMessage()); }
    }
}
