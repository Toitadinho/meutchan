package com.laco.app;

import android.content.Context;
import android.content.SharedPreferences;
import java.util.Iterator;
import org.json.JSONArray;
import org.json.JSONObject;

/* Dados dos widgets: o app manda o pacote pronto ("wd"); com o app fechado o serviço atualiza o que muda na nuvem */
public class WData2 {
    /* redesenha os widgets fora da linha do app (não trava a tela) */
    static class Draw implements Runnable { final Context c; Draw(Context c) { this.c = c; } @Override public void run() { try { synchronized (WData2.class) { G.refreshAll(c); } } catch (Throwable e) { } } }
    static JSONObject get(Context c) { try { return new JSONObject(c.getSharedPreferences("laco_w", 0).getString("wd", "{}")); } catch (Exception e) { return new JSONObject(); } }
    static void put(Context c, JSONObject d) { c.getSharedPreferences("laco_w", 0).edit().putString("wd", d.toString()).apply(); }
    static void couple(Context c, JSONObject f) { try { JSONObject d = get(c); if (d.length() == 0) return; String l = LocService.str(f, "lontra"), fm = LocService.str(f, "farm"); if (l.startsWith("{")) d.put("lontra", slim(new JSONObject(l))); if (fm.startsWith("{")) d.put("farm", new JSONObject().put("plots", new JSONObject(fm).opt("plots"))); put(c, d); } catch (Exception e) { } }
    static JSONObject slim(JSONObject l) throws Exception { JSONObject o = new JSONObject(); for (String k : new String[]{"v", "name", "st", "lt", "sleep", "trip", "wear", "xp"}) if (l.has(k)) o.put(k, l.get(k)); return o; }
    static void partner(Context c, JSONObject f, String name) { try { JSONObject d = get(c); if (d.length() == 0) return; String day = SleepWatch.dayKey(System.currentTimeMillis()), mu = LocService.str(f, "missu"); JSONObject m = d.optJSONObject("missu"); if (m == null || !day.equals(m.optString("day"))) m = new JSONObject().put("day", day).put("me", 0).put("them", 0); if (mu.startsWith("{")) m.put("them", new JSONObject(mu).optInt(day, 0)); d.put("missu", m).put("them", name); put(c, d);
            String ph = LocService.str(f, "photo"); if (ph.startsWith("data:")) { SharedPreferences sp = c.getSharedPreferences("laco_w", 0); String k = ph.length() + ph.substring(ph.length() - 20); if (!k.equals(sp.getString("phK", ""))) { save(c, "wf_them.jpg", ph); sp.edit().putString("phK", k).apply(); } } } catch (Exception e) { } }
    static void save(Context c, String n, String dataUrl) { java.io.File f = new java.io.File(c.getFilesDir(), n); if (dataUrl == null || dataUrl.length() < 30) { f.delete(); return; } try { byte[] b = android.util.Base64.decode(dataUrl.substring(dataUrl.indexOf(',') + 1), android.util.Base64.DEFAULT); java.io.FileOutputStream o = new java.io.FileOutputStream(f); o.write(b); o.close(); } catch (Exception e) { } }
}
