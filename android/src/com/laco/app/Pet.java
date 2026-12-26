package com.laco.app;

import java.util.Iterator;
import org.json.JSONObject;

/* Mesmas contas do app (lo/lontra.js e hoje-semana-mes.js) pra os widgets andarem sozinhos */
public class Pet {
    static double cl(double v) { return Math.max(0, Math.min(100, v)); }
    static double g(JSONObject s, String k) { return s.optDouble(k, "saude".equals(k) ? 100 : 80); }
    static double zr(JSONObject s, String k, double r, double h) { return r > 0 ? Math.max(0, h - g(s, k) / r) : 0; }
    static void dec(JSONObject s, double fome, double energia, double higiene, double feliz, double h) throws Exception {
        double zh = zr(s, "fome", fome, h) + zr(s, "higiene", higiene, h) + zr(s, "energia", energia, h);
        s.put("fome", cl(g(s, "fome") - fome * h)); s.put("energia", cl(g(s, "energia") - energia * h)); s.put("higiene", cl(g(s, "higiene") - higiene * h)); s.put("feliz", cl(g(s, "feliz") - feliz * h));
        if (zh > 0) s.put("saude", cl(g(s, "saude") - 5 * zh)); else if (g(s, "fome") >= 40 && g(s, "higiene") >= 40 && g(s, "energia") >= 30) s.put("saude", cl(g(s, "saude") + 3 * h)); }
    static JSONObject now(JSONObject l0, long now) { try { JSONObject l = new JSONObject(l0.toString()); JSONObject s = l.optJSONObject("st"); if (s == null) return l; if (l.optJSONObject("trip") != null) { l.put("lt", now); return l; }
            long t = l.optLong("lt", now); JSONObject z = l.optJSONObject("sleep"); if (z != null) { long u = z.optLong("until"), e = Math.min(now, u); if (e > t) { dec(s, 2.5, -12.5, 1.5, 0, (e - t) / 3600000.0); t = e; } if (now >= u) { if (!z.optBoolean("night") && z.optInt("night") == 0) s.put("energia", 100); l.put("sleep", JSONObject.NULL); z = null; } }
            if (z == null && now > t) dec(s, 10, 6.5, 6, 8, (now - t) / 3600000.0); l.put("lt", now); return l; } catch (Exception e) { return l0; } }
    static double min(JSONObject s) { return Math.min(Math.min(g(s, "fome"), g(s, "higiene")), Math.min(g(s, "feliz"), g(s, "energia"))); }
    static String mood(JSONObject l) { JSONObject t = l.optJSONObject("trip"); if (t != null) return System.currentTimeMillis() >= t.optLong("end") ? "Voltou! Vem buscar" : "Viajando pra " + t.optString("p", "longe"); if (l.optJSONObject("sleep") != null) return "Dormindo"; JSONObject s = l.optJSONObject("st"); if (s == null) return ""; if (g(s, "saude") < 40) return "Tá doentinha"; if (g(s, "fome") < 35) return "Tá com fome"; if (g(s, "higiene") < 30) return "Precisa de banho"; if (g(s, "energia") < 20) return "Tá cansadinha"; if (g(s, "feliz") < 35) return "Quer brincar"; return min(s) < 55 ? "Tá de boa" : "Feliz da vida"; }
    /* petisco grátis e carinho direto do widget */
    static String feed(JSONObject l, long now, String who) throws Exception { JSONObject s = l.getJSONObject("st"); if (l.optJSONObject("trip") != null || l.optJSONObject("sleep") != null) return "ocupada"; if (g(s, "fome") >= 96) return "cheia"; s.put("fome", cl(g(s, "fome") + 10)); l.put("xp", l.optInt("xp") + 1); JSONObject lg = l.optJSONObject("log"); if (lg == null) { lg = new JSONObject(); l.put("log", lg); } lg.put(Long.toString(now, 36) + "wg", new JSONObject().put("at", now).put("w", who).put("k", "feed").put("x", "Bolinho de arroz")); return ""; }
    static String love(JSONObject l) throws Exception { JSONObject s = l.getJSONObject("st"); if (l.optJSONObject("trip") != null) return "ocupada"; s.put("feliz", cl(g(s, "feliz") + 5)); return ""; }
    static final String[] CK = {"trigo","cenoura","batata","tomate","repolho","morango","milho","abobora","melancia","uva","beterraba","nabo","cebola","alho","pimenta","pepino","mandioquinha","alhoporo","pimentao_v","pimentao_a","pimentao"}; static final int[] CM = {60,120,180,240,240,360,480,1440,600,480,300,300,180,360,300,240,720,600,360,420,480};
    /* {prontas, secas, crescendo} */
    static int[] farm(JSONObject f, long n) { int[] r = {0, 0, 0}; JSONObject p = f == null ? null : f.optJSONObject("plots"); org.json.JSONArray pa = f == null ? null : f.optJSONArray("plots"); if (pa != null) { p = new JSONObject(); try { for (int i = 0; i < pa.length(); i++) if (pa.optJSONObject(i) != null) p.put("" + i, pa.optJSONObject(i)); } catch (Exception e) { } } if (p == null) return r; Iterator<String> it = p.keys(); while (it.hasNext()) { JSONObject o = p.optJSONObject(it.next()); if (o == null) continue; int m = 0; for (int i = 0; i < CK.length; i++) if (CK[i].equals(o.optString("c"))) m = CM[i]; if (m == 0) continue; double g = o.optDouble("g", 0) + Math.max(0, Math.min(n, o.optLong("wu")) - o.optLong("t")); if (g >= m * 60000.0) r[0]++; else if (o.optLong("wu") <= n) r[1]++; else r[2]++; } return r; }
}
