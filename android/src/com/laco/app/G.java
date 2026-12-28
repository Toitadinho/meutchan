package com.laco.app;

import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.SharedPreferences;
import android.graphics.*;
import android.os.Build;
import android.os.Bundle;
import android.text.Layout;
import android.text.StaticLayout;
import android.text.TextPaint;
import android.text.TextUtils;
import android.util.SizeF;
import android.widget.RemoteViews;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.json.JSONArray;
import org.json.JSONObject;

/* Desenho dos widgets em "vidro": fundo translúcido com brilho, letras do app e ícones nossos.
   Cada widget vira uma imagem no tamanho certo + áreas de toque por cima. */
public class G {
    static final int DAYS = 0, STATUS = 1, LONTRA = 2, TAMA = 3, MATCH = 4, POTE = 5, META = 6, MISS = 7, DATA = 8, CASAL = 9, SITIO = 10;
    static final Class<?>[] CLS = { WidgetDays.class, WidgetStatus.class, WLontra.class, WTama.class, WMatch.class, WPote.class, WMeta.class, WMiss.class, WData.class, WCasal.class, WSitio.class };
    static final int PINK = 0xFFE6336E, ROSE = 0xFFFF8FB3, LIL = 0xFFC9A8FF, GOLD = 0xFFFFD27A, MINT = 0xFF8CE8B6, SKY = 0xFF9CCBFF, ORANGE = 0xFFFFB27A;

    final Context c; final JSONObject d; final SharedPreferences sp; final boolean light; final int alpha; float D = 2f; Canvas k; float W, H; int FG, MUT;
    static final Map<String, Bitmap> IC = new HashMap<String, Bitmap>(); static final Typeface[] TF = new Typeface[3];

    G(Context c) { this.c = c; sp = c.getSharedPreferences("laco_w", Context.MODE_PRIVATE); JSONObject o; try { o = new JSONObject(sp.getString("wd", "{}")); } catch (Exception e) { o = new JSONObject(); } d = o;
        light = "claro".equals(o.optString("vidro")); alpha = o.optInt("vidroA", 62); FG = light ? 0xFF2B1B2E : 0xFFFFFFFF; MUT = light ? 0xCC4A3350 : 0xD9FFFFFF; }

    /* ---------- atualizar ---------- */
    static int[] ids(Context c, int kind) { try { return AppWidgetManager.getInstance(c).getAppWidgetIds(new ComponentName(c, CLS[kind])); } catch (Exception e) { return new int[0]; } }
    static void refreshAll(Context c) { for (int i = 0; i < CLS.length; i++) refresh(c, i); try { WidgetDraw.refresh(c); } catch (Exception e) { } }
    static void refresh(Context c, int kind) { int[] i = ids(c, kind); if (i.length > 0) draw(c, AppWidgetManager.getInstance(c), i, kind); }
    static boolean any(Context c) { for (int i = 0; i < CLS.length; i++) if (ids(c, i).length > 0) return true; return false; }

    static void draw(Context c, AppWidgetManager m, int[] ids, int kind) {
        for (int id : ids) { try { Bundle o = m.getAppWidgetOptions(id); RemoteViews v = null;
            if (Build.VERSION.SDK_INT >= 31) { ArrayList<SizeF> L = o.getParcelableArrayList(AppWidgetManager.OPTION_APPWIDGET_SIZES);
                if (L != null && L.size() > 0) { Map<SizeF, RemoteViews> mp = new HashMap<SizeF, RemoteViews>(); int n = 0; for (SizeF s : L) if (n++ < 4) mp.put(s, new G(c).views(kind, s.getWidth(), s.getHeight())); v = new RemoteViews(mp); } }
            if (v == null) { float w = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 0), h = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, 0); if (w < 40) w = DW[kind]; if (h < 40) h = DH[kind]; v = new G(c).views(kind, w, h); }
            m.updateAppWidget(id, v); } catch (Throwable e) { c.getSharedPreferences("cloud", 0).edit().putString("wErr", kind + ": " + e).apply(); } } }
    static final int[] DW = { 160, 330, 330, 160, 160, 330, 330, 160, 160, 330, 160 }, DH = { 160, 100, 160, 160, 160, 110, 100, 76, 160, 190, 160 };

    RemoteViews views(int kind, float w, float h) {
        boolean anim = kind == LONTRA && d.optJSONObject("lontra") != null;
        RemoteViews v = new RemoteViews(c.getPackageName(), anim ? R.layout.w_pet : R.layout.w_glass);
        v.setImageViewBitmap(R.id.w_bg, render(kind, w, h));
        v.setContentDescription(R.id.w_bg, desc(kind));
        String[] z = zones(kind, h); int[] Z = { R.id.w_z1, R.id.w_z2, R.id.w_z3 };
        for (int i = 0; i < 3; i++) { if (i < z.length) { v.setViewVisibility(Z[i], android.view.View.VISIBLE); v.setOnClickPendingIntent(Z[i], WBase.act(c, kind, z[i])); v.setContentDescription(Z[i], z[i]); } else v.setViewVisibility(Z[i], android.view.View.GONE); }
        v.setViewVisibility(R.id.w_row, z.length > 0 ? android.view.View.VISIBLE : android.view.View.GONE);
        v.setOnClickPendingIntent(R.id.w_root, WBase.act(c, kind, kind == MISS ? "miss" : "go:" + HOME[kind]));
        if (anim) { Bitmap[] f = petFrames(); int[] F = { R.id.f0, R.id.f1, R.id.f2, R.id.f3, R.id.f4, R.id.f5, R.id.f6, R.id.f7 }; for (int i = 0; i < 8; i++) v.setImageViewBitmap(F[i], f[i % f.length]);
            RectF r = petBox(w, h); float s = c.getResources().getDisplayMetrics().density; int l = Math.round(r.left * s), t = Math.round(r.top * s); v.setViewPadding(R.id.w_petpad, l, t, Math.round((w - r.right) * s), Math.round((h - r.bottom) * s)); }
        return v; }
    static final String[] HOME = { "nos", "home", "lontra", "pet", "match", "pote", "metas", "missu", "datas", "nos", "fazenda" };
    String[] zones(int kind, float h) {
        if (kind == LONTRA) return d.optJSONObject("lontra") == null ? new String[0] : busy() ? new String[0] : new String[]{"feed", "love"};
        if (kind == CASAL) return new String[]{"miss", "go:chat", "go:deep"};
        if (kind == STATUS) return h >= 130 ? new String[]{"rx", "go:chat"} : new String[0];
        if (kind == POTE) return new String[0];
        return new String[0]; }
    String desc(int kind) { return "Meu Tchan"; }

    Bitmap render(int kind, float w, float h) {
        W = w; H = h; D = Math.min(3f, Math.max(1.5f, c.getResources().getDisplayMetrics().density)); while (w * h * D * D > 620000 && D > 1.4f) D -= .1f;
        Bitmap b = Bitmap.createBitmap(Math.max(1, Math.round(w * D)), Math.max(1, Math.round(h * D)), Bitmap.Config.ARGB_8888); k = new Canvas(b); k.scale(D, D);
        switch (kind) { case DAYS: days(); break; case STATUS: status(); break; case LONTRA: lontra(); break; case TAMA: tama(); break; case MATCH: match(); break; case POTE: pote(); break; case META: meta(); break; case MISS: miss(); break; case DATA: data(); break; case CASAL: casal(); break; case SITIO: sitio(); break; }
        return b; }

    /* ---------- peças ---------- */
    static float cl(float v, float a, float b) { return Math.max(a, Math.min(b, v)); }
    Paint P(int col) { Paint p = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.FILTER_BITMAP_FLAG); p.setColor(col); return p; }
    static int al(int col, float a) { return (Math.round(cl(a, 0, 1) * 255) << 24) | (col & 0xFFFFFF); }
    void glass(int g1, int g2) { float r = Math.min(28, Math.min(W, H) / 2); RectF b = new RectF(1, 1, W - 1, H - 1); Path cp = new Path(); cp.addRoundRect(b, r, r, Path.Direction.CW); k.save(); k.clipPath(cp); float A = alpha / 100f;
        Paint p = P(0xFFFFFFFF); if (light) p.setShader(new LinearGradient(0, 0, W, H, al(0xFFFFFF, A + .16f), al(0xFFE9F1, A), Shader.TileMode.CLAMP)); else p.setShader(new LinearGradient(0, 0, W, H, al(0x33204A, A + .06f), al(0x1E1236, A + .12f), Shader.TileMode.CLAMP)); k.drawRect(0, 0, W, H, p);
        blob(W * .08f, H * .05f, Math.max(W, H) * .62f, g1, light ? .34f : .42f); blob(W * .98f, H * 1.05f, Math.max(W, H) * .6f, g2, light ? .30f : .40f);
        /* reflexo de cima */
        p = P(0xFFFFFFFF); p.setShader(new LinearGradient(0, 0, 0, H * .55f, al(0xFFFFFF, light ? .42f : .20f), al(0xFFFFFF, 0), Shader.TileMode.CLAMP)); Path sh = new Path(); sh.moveTo(0, 0); sh.lineTo(W, 0); sh.lineTo(W, H * .20f); sh.quadTo(W * .5f, H * .52f, 0, H * .36f); sh.close(); k.drawPath(sh, p); k.restore();
        /* borda de luz */
        Paint s = P(0xFFFFFFFF); s.setStyle(Paint.Style.STROKE); s.setStrokeWidth(1.4f); s.setShader(new LinearGradient(0, 0, W, H, new int[]{al(0xFFFFFF, .75f), al(0xFFFFFF, .16f), al(0xFFFFFF, .42f)}, new float[]{0, .55f, 1}, Shader.TileMode.CLAMP)); k.drawRoundRect(b, r, r, s); }
    void blob(float x, float y, float r, int col, float a) { Paint p = P(0xFFFFFFFF); p.setShader(new RadialGradient(x, y, r, al(col, a), al(col, 0), Shader.TileMode.CLAMP)); k.drawCircle(x, y, r, p); }
    void pane(float l, float t, float r, float b, float rad, float a) { RectF q = new RectF(l, t, r, b); k.drawRoundRect(q, rad, rad, P(al(light ? 0xFFFFFF : 0xFFFFFF, light ? a * 2.6f : a))); Paint s = P(al(0xFFFFFF, light ? .7f : .22f)); s.setStyle(Paint.Style.STROKE); s.setStrokeWidth(1); k.drawRoundRect(q, rad, rad, s); }
    Typeface tf(int w) { int i = w >= 900 ? 2 : w >= 800 ? 1 : 0; if (TF[i] == null) try { TF[i] = Typeface.createFromAsset(c.getAssets(), "wf/n" + (700 + i * 100) + ".ttf"); } catch (Exception e) { TF[i] = Typeface.DEFAULT_BOLD; } return TF[i]; }
    TextPaint T(float size, int w, int col) { TextPaint t = new TextPaint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG); t.setTypeface(tf(w)); t.setTextSize(size); t.setColor(col); return t; }
    static String clean(String s) { return s == null ? "" : s.replaceAll("[\\x{1F300}-\\x{1FAFF}\\x{2600}-\\x{27BF}\\x{FE0F}\\x{200D}\\x{1F1E6}-\\x{1F1FF}]", "").replaceAll("\\s+", " ").trim(); }
    /* texto numa linha; ax: 0 esquerda, .5 meio, 1 direita. Devolve a largura */
    float txt(String s, float x, float y, float size, int w, int col, float ax, float max) { TextPaint t = T(size, w, col); s = clean(s); if (max > 0) s = cut(s, t, max); float tw = t.measureText(s); k.drawText(s, x - tw * ax, y, t); return tw; }
    static String cut(String s, TextPaint t, float max) { if (t.measureText(s) <= max) return s; int n = s.length(); while (n > 1 && t.measureText(s.substring(0, n).trim() + "…") > max) n--; return s.substring(0, n).trim() + "…"; }
    float fit(String s, float x, float y, float size, float min, int w, int col, float ax, float max) { while (size > min && T(size, w, col).measureText(clean(s)) > max) size -= .5f; return txt(s, x, y, size, w, col, ax, max); }
    /* parágrafo que se ajusta na caixa */
    void para(String s, float l, float t, float r, float b, float size, float min, int w, int col, boolean center) { s = clean(s); StaticLayout L; while (true) { TextPaint tp = T(size, w, col); L = StaticLayout.Builder.obtain(s, 0, s.length(), tp, Math.max(10, (int) (r - l))).setAlignment(center ? Layout.Alignment.ALIGN_CENTER : Layout.Alignment.ALIGN_NORMAL).setLineSpacing(0, 1.05f).setIncludePad(false).setMaxLines(Math.max(1, (int) ((b - t) / (size * 1.25f)))).setEllipsize(TextUtils.TruncateAt.END).build();
            boolean cut = L.getLineCount() > 0 && L.getEllipsisCount(L.getLineCount() - 1) > 0; if (!cut && L.getHeight() <= b - t || size <= min) break; size -= 1; }
        k.save(); k.translate(l, t + Math.max(0, (b - t - L.getHeight()) / 2)); L.draw(k); k.restore(); }
    Bitmap ic(String n) { Bitmap b = IC.get(n); if (b == null) try { b = BitmapFactory.decodeStream(c.getAssets().open("wi/" + n + ".png")); IC.put(n, b); } catch (Exception e) { } return b; }
    void icon(String n, float x, float y, float s, int tint) { Bitmap b = ic(n); if (b == null) return; Paint p = P(0xFFFFFFFF); if (tint != 0) p.setColorFilter(new PorterDuffColorFilter(tint, PorterDuff.Mode.SRC_IN)); k.drawBitmap(b, null, new RectF(x, y, x + s, y + s), p); }
    void face(int mood, float x, float y, float s) { if (mood >= 0) icon("m" + mood, x, y, s, 0); }
    void bar(float x, float y, float w, float h, float p, int c1, int c2) { k.drawRoundRect(new RectF(x, y, x + w, y + h), h / 2, h / 2, P(light ? 0x222B1B2E : 0x38FFFFFF)); p = cl(p, 0, 1); if (p <= 0) return; float f = Math.max(h, w * p); Paint q = P(c1); q.setShader(new LinearGradient(x, 0, x + f, 0, c1, c2, Shader.TileMode.CLAMP)); k.drawRoundRect(new RectF(x, y, x + f, y + h), h / 2, h / 2, q); }
    Bitmap file(String n) { try { java.io.File f = new java.io.File(c.getFilesDir(), n); return f.exists() ? BitmapFactory.decodeFile(f.getAbsolutePath()) : null; } catch (Throwable e) { return null; } }
    void photo(String fn, String name, int bg, float x, float y, float s) { Bitmap b = file(fn); float r = s / 2; k.drawCircle(x + r, y + r, r, P(0xF2FFFFFF)); float q = r - 2; Paint p = P(bg);
        if (b != null) { Matrix m = new Matrix(); float z = Math.max(q * 2 / b.getWidth(), q * 2 / b.getHeight()); m.setScale(z, z); m.postTranslate(x + r - b.getWidth() * z / 2, y + r - b.getHeight() * z / 2); BitmapShader sh = new BitmapShader(b, Shader.TileMode.CLAMP, Shader.TileMode.CLAMP); sh.setLocalMatrix(m); p.setColor(0xFFFFFFFF); p.setShader(sh); k.drawCircle(x + r, y + r, q, p); }
        else { k.drawCircle(x + r, y + r, q, p); String i = clean(name); txt(i.length() > 0 ? i.substring(0, 1).toUpperCase() : "?", x + r, y + r + s * .16f, s * .44f, 900, 0xFFFFFFFF, .5f, 0); } }
    void pair(float x, float y, float s) { photo("wf_me.jpg", d.optString("me"), 0xFFB98AE0, x, y, s); photo("wf_them.jpg", d.optString("them"), 0xFFF28AAE, x + s * .72f, y, s); float h = s * .40f; float hx = x + s * .86f - h / 2, hy = y + s - h * .72f; k.drawCircle(hx + h / 2, hy + h / 2, h / 2, P(0xFFFFFFFF)); icon("hf", hx + h * .2f, hy + h * .22f, h * .6f, PINK); }
    /* botão da fileira de baixo (mesma posição das áreas de toque) */
    static final float RH = 40, RP = 12, RG = 8;
    void btn(int i, int n, String icn, String t, boolean main) { float w = (W - RP * 2 - RG * (n - 1)) / n, l = RP + i * (w + RG), tp = H - RP - RH; RectF r = new RectF(l, tp, l + w, tp + RH);
        if (main) { Paint p = P(PINK); p.setShader(new LinearGradient(l, tp, l + w, tp + RH, 0xFFFF5C8D, 0xFFD42A6B, Shader.TileMode.CLAMP)); k.drawRoundRect(r, 15, 15, p); Paint s = P(0x55FFFFFF); s.setStyle(Paint.Style.STROKE); s.setStrokeWidth(1); k.drawRoundRect(r, 15, 15, s); } else pane(l, tp, l + w, tp + RH, 15, .17f);
        int col = main ? 0xFFFFFFFF : FG; float ts = 14; float tw = T(ts, 900, col).measureText(t), all = tw + 26; while (all > w - 10 && ts > 11) { ts -= .5f; tw = T(ts, 900, col).measureText(t); all = tw + 26; } boolean only = all > w - 4; if (only) { icon(icn, l + w / 2 - 11, tp + 9, 22, col); return; } float x = l + (w - all) / 2; icon(icn, x, tp + 10, 20, col); txt(t, x + 26, tp + 25.2f, ts, 900, col, 0, 0); }
    void chip(float x, float y, String icn, int tint, String t, float max) { }

    /* ---------- widgets ---------- */
    long daysN() { return WidgetDays.days(sp.getString("start", "")); }
    void days() { Bitmap cp = file("couple.jpg"); if (cp != null) { daysPhoto(cp); return; } glass(PINK, 0xFF8E63E8); float p = 14, s = cl(H * .33f, 34, 74); if (W > H * 1.5f) { pair(p + 2, (H - s) / 2, s); float x = p + s * 1.72f + 16; fit(num(daysN()), x, H / 2 + 8, cl(H * .42f, 26, 56), 22, 900, FG, 0, W - x - p); txt("dias juntos", x + 1, H / 2 + 26, 13.5f, 800, MUT, 0, W - x - p); return; }
        pair((W - s * 1.72f) / 2, p + 2, s); float b = p + s; fit(num(daysN()), W / 2, b + (H - b) * .55f, cl(H * .30f, 26, 60), 22, 900, FG, .5f, W - p * 2); txt("dias juntos", W / 2, b + (H - b) * .55f + 18, 13.5f, 800, MUT, .5f, W - p * 2); }
    /* com a foto do casal: a foto ocupa tudo e os dias ficam numa faixa de vidro */
    void daysPhoto(Bitmap b) { float r = Math.min(28, Math.min(W, H) / 2); RectF q = new RectF(1, 1, W - 1, H - 1); Matrix m = new Matrix(); float z = Math.max(W / b.getWidth(), H / b.getHeight()); m.setScale(z, z); m.postTranslate((W - b.getWidth() * z) / 2, (H - b.getHeight() * z) * .4f); BitmapShader sh = new BitmapShader(b, Shader.TileMode.CLAMP, Shader.TileMode.CLAMP); sh.setLocalMatrix(m); Paint p = P(0xFFFFFFFF); p.setShader(sh); k.drawRoundRect(q, r, r, p);
        float bh = Math.min(52, H - 16), l = 8, t = H - 8 - bh; RectF g = new RectF(l, t, W - 8, H - 8); k.drawRoundRect(g, 20, 20, P(light ? 0xCCFFFFFF : 0x99241336)); Paint s = P(0x8CFFFFFF); s.setStyle(Paint.Style.STROKE); s.setStrokeWidth(1.2f); k.drawRoundRect(g, 20, 20, s); k.drawRoundRect(q, r, r, s); String n = num(daysN()); float nw = T(24, 900, FG).measureText(n), all = nw + 7 + T(13, 800, FG).measureText("dias juntos"); float x = (W - all) / 2; if (all > W - 30) { fit(n, W / 2, t + bh / 2 + 3, 22, 14, 900, FG, .5f, W - 30); txt("dias juntos", W / 2, t + bh - 8, 12, 800, FG, .5f, W - 24); } else { txt(n, x, t + bh / 2 + 8.5f, 24, 900, FG, 0, 0); txt("dias juntos", x + nw + 7, t + bh / 2 + 7, 13, 800, FG, 0, 0); } }
    static String num(long n) { return java.text.NumberFormat.getInstance(new java.util.Locale("pt", "BR")).format(n); }

    JSONObject st() { try { return new JSONObject(c.getSharedPreferences("cloud", 0).getString("wstat", "{}")); } catch (Exception e) { return new JSONObject(); } }
    void status() { glass(0xFF8E63E8, PINK); JSONObject s = st(); boolean big = H >= 130; float p = 14, ph = big ? 54 : cl(H - p * 2, 36, 62), y = big ? p + 2 : (H - ph) / 2; String nm = s.optString("name", d.optString("them", "Teu amor"));
        photo("wf_them.jpg", nm, 0xFFF28AAE, p, y, ph); float x = p + ph + 12; int md = s.optInt("mood", -1); float ms = big ? 40 : 34; if (md >= 0) face(md, W - p - ms, y + (ph - ms) / 2, ms); float mx = W - x - p - (md >= 0 ? ms + 8 : 0);
        txt(nm, x, y + ph * .40f, 18, 900, FG, 0, mx); txt(s.optString("line", "Abre o app pra conectar"), x, y + ph * .40f + 17, 13, 700, MUT, 0, mx);
        String bt = s.optString("bat", ""), ds = s.optString("dist", ""); boolean chg = s.optBoolean("chg"); int bv = 100; try { bv = Integer.parseInt(bt.replace("%", "").trim()); } catch (Exception e) { }
        if (big) { float cy = y + ph + 9, cx = p; if (bt.length() > 0) cx = tag(cx, cy, chg ? "bolt" : bv <= 20 ? "low" : "bat", chg ? MINT : bv <= 20 ? ROSE : FG, bt) + 8; if (ds.length() > 0) cx = tag(cx, cy, "pin", ROSE, ds) + 8; JSONObject nn = nx(); String nx = nextTxt(); if (nn != null && nn.optLong("n") > 1) nx = nn.optLong("n") + " dias · " + clean(nn.optString("t")); if (nx.length() > 0 && W - cx - p > 70 && H >= 150) fit(nx, cx + 2, cy + 18, 13, 11, 800, light ? 0xFF9A5B00 : GOLD, 0, W - cx - p);
            boolean sent = System.currentTimeMillis() - c.getSharedPreferences("cloud", 0).getLong("wsSent", 0) < 90000; btn(0, 2, "hf", sent ? "Enviado!" : "Mandar carinho", true); btn(1, 2, "chat", "Chat", false); }
        else if (H >= 84 && bt.length() > 0) txt(bt + (ds.length() > 0 ? "  ·  " + ds : ""), x, y + ph * .40f + 33, 12.5f, 800, bv <= 20 && !chg ? ROSE : MUT, 0, mx); }
    float tag(float x, float y, String icn, int tint, String t) { float w = T(13, 800, FG).measureText(clean(t)) + 36; pane(x, y, x + w, y + 27, 13.5f, .16f); icon(icn, x + 8, y + 5, 17, light && tint != FG ? darker(tint) : tint); txt(t, x + 28, y + 18.2f, 13, 800, FG, 0, 0); return x + w; }
    int darker(int c) { return c == GOLD ? 0xFF9A5B00 : c == MINT ? 0xFF1C7A44 : c == ROSE ? 0xFFC2185B : c == LIL ? 0xFF6A3FD0 : c == SKY ? 0xFF1F5FB5 : c == ORANGE ? 0xFFB4560B : c; }
    int ac(int c) { return light ? darker(c) : c; }

    /* Lontrinha: mesma conta de tempo do app */
    JSONObject lo() { JSONObject l = d.optJSONObject("lontra"); return l == null ? null : Pet.now(l, System.currentTimeMillis()); }
    boolean busy() { JSONObject l = lo(); return l != null && (l.optJSONObject("trip") != null || l.optJSONObject("sleep") != null); }
    RectF petBox(float w, float h) { boolean wide = w >= 240; float top = 12, bot = busy() ? h - 12 : h - RP - RH - 10; float s = Math.min(bot - top, wide ? w * .42f : w - 24); s = Math.max(40, s); float l = wide ? 12 : (w - s) / 2; float t = wide ? top + (bot - top - s) / 2 : top + (bot - top - s) / 2; return new RectF(l, t, l + s, t + s); }
    /* desenho da Lontrinha já com a roupa, se tiver (dormindo ela tá de pijama próprio) */
    Bitmap folha(String sh, String w) throws Exception { String m = "idle".equals(sh) ? "p" : "sad".equals(sh) ? "t" : "drive".equals(sh) ? "v" : ""; if (m.length() > 0 && w != null && w.matches("[a-z0-9]+")) try { Bitmap b = BitmapFactory.decodeStream(c.getAssets().open("lo/roupa/" + w + "-" + m + ".png")); if (b != null) return b; } catch (Exception e) { }
        return BitmapFactory.decodeStream(c.getAssets().open("lo/" + sh + ".png")); }
    Bitmap[] petFrames() { JSONObject l = lo(); String sh = "idle"; int n = 8, sz = 72, ox = 11, oy = 12, cs = 52; if (l != null) { JSONObject s = l.optJSONObject("st"); if (l.optJSONObject("trip") != null) { sh = "drive"; n = 9; sz = 80; ox = 9; oy = 6; cs = 64; } else if (l.optJSONObject("sleep") != null) { sh = "sleep"; n = 9; sz = 76; ox = 8; oy = 8; cs = 60; } else if (s != null && (s.optDouble("saude", 100) < 40 || Pet.min(s) < 30)) { sh = "sad"; sz = 84; ox = 16; oy = 18; } }
        if (l != null && l.optString("wear").length() > 0 && !"sleep".equals(sh)) { if ("drive".equals(sh)) { ox = 5; oy = 0; cs = 70; } else { int q = "sad".equals(sh) ? 6 : 0; ox = 7 + q; oy = 2 + q; cs = 60; } } /* chapéu e orelha da fantasia precisam de mais espaço */
        Bitmap[] f = new Bitmap[8]; try { Bitmap b = folha(sh, l == null ? "" : l.optString("wear")); for (int i = 0; i < 8; i++) { int j = i * n / 8; Bitmap o = Bitmap.createBitmap(cs * 4, cs * 4, Bitmap.Config.ARGB_8888); Paint p = new Paint(); p.setFilterBitmap(false); new Canvas(o).drawBitmap(b, new Rect(j * sz + ox, oy, j * sz + ox + cs, oy + cs), new Rect(0, 0, cs * 4, cs * 4), p); f[i] = o; } } catch (Throwable e) { for (int i = 0; i < 8; i++) f[i] = Bitmap.createBitmap(1, 1, Bitmap.Config.ARGB_8888); } return f; }
    void lontra() { glass(0xFFFF9E6B, PINK); JSONObject l = lo(); if (l == null) { empty("lontra", "Abre a Lontrinha no app uma vez pra ela aparecer aqui"); return; } JSONObject s = l.optJSONObject("st"); if (s == null) s = new JSONObject(); boolean wide = W >= 240, bz = busy(); RectF r = petBox(W, H);
        /* quartinho dela atrás */
        float o = wide ? 0 : 2; Path cp = new Path(); RectF q = new RectF(r.left - o, r.top - o, r.right + o, r.bottom + o); cp.addRoundRect(q, 20, 20, Path.Direction.CW); k.save(); k.clipPath(cp); boolean slp = l.optJSONObject("sleep") != null; k.drawRect(q, P(slp ? 0x995A46C8 : 0xB3F6B6CB)); for (float x = q.left; x < q.right; x += 18) k.drawRect(x, q.top, x + 9, q.bottom, P(slp ? 0x22FFFFFF : 0x40FFFFFF)); float fl = q.bottom - q.height() * .27f; k.drawRect(q.left, fl, q.right, q.bottom, P(slp ? 0xB3483A7A : 0xE6D9A066)); k.drawRect(q.left, fl - 2, q.right, fl, P(0xCCFFFFFF)); Paint sh = P(0x33000000); k.drawOval(new RectF(q.centerX() - q.width() * .24f, q.bottom - q.height() * .11f, q.centerX() + q.width() * .24f, q.bottom - q.height() * .025f), sh); k.restore(); Paint bd = P(0x80FFFFFF); bd.setStyle(Paint.Style.STROKE); bd.setStrokeWidth(1.5f); k.drawRoundRect(q, 20, 20, bd);
        if (wide) { float x = r.right + 16, y = r.top + 4, w = W - x - 16; txt(l.optString("name", "Lontrinha"), x, y + 16, 18, 900, FG, 0, w); txt(Pet.mood(l), x, y + 33, 13, 700, MUT, 0, w); String[] KK = {"fome", "energia", "higiene", "feliz"}, IK = {"leaf", "bolt", "drop", "hf"}, NM = {"Barriga", "Energia", "Banho", "Feliz"}; int[] C1 = {ORANGE, GOLD, SKY, ROSE};
            float gy = y + 44, gh = (r.bottom - gy) / 4; if (gh > 26) gh = 26; if (gh >= 11) for (int i = 0; i < 4; i++) { float v = (float) s.optDouble(KK[i], 80) / 100, by = gy + i * gh; icon(IK[i], x, by, Math.min(15, gh), v < .3f ? ac(ROSE) : ac(C1[i])); bar(x + 21, by + Math.min(15, gh) / 2 - 3.5f, w - 21, 7, v, v < .3f ? 0xFFFF5C7A : C1[i], v < .3f ? 0xFFFF8A8A : al(C1[i], .75f)); } }
        if (!bz) { btn(0, 2, "gift", "Petisco", true); btn(1, 2, "hf", "Carinho", false); } else if (!wide) txt(Pet.mood(l), W / 2, H - 16, 12.5f, 800, 0xFFFFFFFF, .5f, W - 30); }
    void empty(String icn, String t) { float s = cl(H * .28f, 24, 46); icon(icn, W / 2 - s / 2, H * .14f, s, ac(ROSE)); para(t, 14, H * .14f + s + 4, W - 14, H - 10, 14, 11, 800, FG, true); }

    void tama() { glass(0xFF5FBF7A, 0xFF8E63E8); JSONObject t = d.optJSONObject("pet"); Bitmap b = file("wf_pet.png"); if (t == null || b == null) { empty("tama", "Abre o Tchamagotchi no app pra ele aparecer aqui"); return; } boolean wide = W >= 240; float ss = Math.min(H - 24, wide ? W * .4f : W - 24); if (!wide) ss = H - 62; float x = wide ? 12 : (W - ss) / 2, y = wide ? (H - ss) / 2 : 12; RectF q = new RectF(wide ? x : 12, y, wide ? x + ss : W - 12, y + ss);
        k.drawRoundRect(q, 18, 18, P(0xFFC8D3B6)); Paint gr = P(0x14304020); for (float i = q.left + 3; i < q.right; i += 4) k.drawRect(i, q.top + 4, i + 1, q.bottom - 4, gr); Paint bd = P(0x99FFFFFF); bd.setStyle(Paint.Style.STROKE); bd.setStrokeWidth(1.5f); k.drawRoundRect(q, 18, 18, bd);
        float z = Math.min((q.width() - 14) / b.getWidth(), (q.height() - 12) / b.getHeight()); Paint np = new Paint(); np.setFilterBitmap(b.getWidth() > 160); k.drawBitmap(b, null, new RectF(q.centerX() - b.getWidth() * z / 2, q.bottom - 6 - b.getHeight() * z, q.centerX() + b.getWidth() * z / 2, q.bottom - 6), np);
        JSONObject s = t.optJSONObject("st"); double dh = Math.max(0, System.currentTimeMillis() - t.optLong("at", System.currentTimeMillis())) / 3600000.0; boolean sl = t.optBoolean("sleep"); String msg = sl ? "Dormindo" : "Feliz da vida"; if (s != null && !sl) { double f = s.optDouble("fome", 80) - 6 * dh, h = s.optDouble("higiene", 80) - 4 * dh, e = s.optDouble("energia", 80) - 5 * dh, z2 = s.optDouble("feliz", 80) - 4 * dh; msg = f < 30 ? "Tá com fome" : h < 30 ? "Quer um banho" : e < 25 ? "Tá com soninho" : z2 < 30 ? "Quer brincar" : msg;
            if (wide) { float X = q.right + 16, w = W - X - 16; double[] V = {f, e, h, z2}; int[] C1 = {ORANGE, GOLD, SKY, ROSE}; String[] IK = {"leaf", "bolt", "drop", "hf"}; float gy = q.top + 50, gh = Math.min(24, (q.bottom - gy) / 4); if (gh >= 11) for (int i = 0; i < 4; i++) { float v = cl((float) V[i] / 100, 0, 1), by = gy + i * gh; icon(IK[i], X, by, Math.min(15, gh), ac(C1[i])); bar(X + 21, by + Math.min(15, gh) / 2 - 3.5f, w - 21, 7, v, v < .3f ? 0xFFFF5C7A : C1[i], v < .3f ? 0xFFFF8A8A : al(C1[i], .75f)); } } }
        if (wide) { float X = q.right + 16; txt(t.optString("name", "Pet"), X, q.top + 20, 18, 900, FG, 0, W - X - 16); txt(msg, X, q.top + 37, 13, 700, MUT, 0, W - X - 16); } else { txt(t.optString("name", "Pet"), W / 2, q.bottom + 19, 15.5f, 900, FG, .5f, W - 24); txt(msg, W / 2, q.bottom + 35, 12.5f, 700, MUT, .5f, W - 24); } }

    void match() { glass(PINK, 0xFF8E63E8); JSONObject m = d.optJSONObject("match"); if (m == null || m.optInt("n") == 0) { empty("hearts", "Respondam o Deep Talk pra ver o match de vocês"); return; } int p = m.optInt("p"); boolean wide = W > H * 1.5f; float s = wide ? H - 28 : Math.min(W - 40, H - 62), x = wide ? 14 : (W - s) / 2, y = 14, sw = cl(s * .11f, 7, 13); RectF r = new RectF(x + sw / 2, y + sw / 2, x + s - sw / 2, y + s - sw / 2);
        Paint q = P(light ? 0x222B1B2E : 0x33FFFFFF); q.setStyle(Paint.Style.STROKE); q.setStrokeWidth(sw); k.drawOval(r, q); q = P(PINK); q.setStyle(Paint.Style.STROKE); q.setStrokeCap(Paint.Cap.ROUND); q.setStrokeWidth(sw); q.setShader(new LinearGradient(x, y, x + s, y + s, 0xFFFFC2D6, 0xFFFF3D7F, Shader.TileMode.CLAMP)); k.drawArc(r, -90, 360 * p / 100f, false, q);
        float ts = s * .30f; txt(p + "%", x + s / 2, y + s / 2 + ts * .36f, ts, 900, FG, .5f, 0); if (wide) { float X = x + s + 16; txt("Match do casal", X, H / 2 - 12, 17, 900, FG, 0, W - X - 14); txt(m.optString("w"), X, H / 2 + 7, 13.5f, 800, ac(ROSE), 0, W - X - 14); txt("melhor em " + m.optString("top"), X, H / 2 + 25, 12.5f, 700, MUT, 0, W - X - 14); } else { txt("Match do casal", W / 2, y + s + 19, 14.5f, 900, FG, .5f, W - 20); txt(m.optString("w"), W / 2, y + s + 35, 12.5f, 700, MUT, .5f, W - 20); } }

    void pote() { glass(GOLD, PINK); JSONArray L = d.optJSONArray("pote"); if (L == null || L.length() == 0) { empty("heart2", "Tira um bilhete do potinho no app e ele aparece aqui"); return; } int i = Math.abs(sp.getInt("poteI", 0)) % L.length(); float pd = 16; icon("hf", pd, 14, 17, ac(ROSE)); txt(W < 190 ? "Potinho" : "Potinho de elogios", pd + 23, 27.5f, 13, 800, MUT, 0, W - pd * 2 - 23 - (W > 260 ? 96 : 0)); if (W > 260) txt("toca pra outro", W - pd, 27.5f, 12, 700, MUT, 1, 0);
        para("“" + L.optString(i) + "”", pd, 36, W - pd, H - 14, cl(H * .20f, 16, 24), 12.5f, 900, FG, W < H * 1.5f); }

    void meta() { glass(0xFF5FBF7A, 0xFF4F8BFF); JSONObject m = d.optJSONObject("meta"); if (m == null) { empty("trophy", "Criem uma meta a dois no app"); return; } float p = 16, v = (float) m.optDouble("v"), g = (float) Math.max(1, m.optDouble("g", 1)), pc = cl(v / g, 0, 1); boolean tall = H > W * .75f; float ph = cl(H * .2f, 26, 40);
        if (tall) { icon("trophy", p, 14, ph, ac(GOLD)); fit(Math.round(pc * 100) + "%", W - p, 14 + ph * .82f, ph * .95f, 16, 900, FG, 1, W - p * 2 - ph - 6); para(m.optString("t"), p, 20 + ph, W - p, H - 56, 17, 13, 900, FG, false); bar(p, H - 48, W - p * 2, 12, pc, MINT, 0xFF39C98A); txt(m.optString("vt") + " de " + m.optString("gt"), p, H - 18, 12.5f, 800, MUT, 0, W - p * 2); return; }
        float cy = H / 2; icon("trophy", p, cy - 32, 24, ac(GOLD)); float pw = T(22, 900, FG).measureText(Math.round(pc * 100) + "%"); txt(Math.round(pc * 100) + "%", W - p, cy - 12, 22, 900, FG, 1, 0); txt(m.optString("t"), p + 32, cy - 14, 17, 900, FG, 0, W - p * 2 - 40 - pw); bar(p, cy + 1, W - p * 2, 13, pc, MINT, 0xFF39C98A); txt(m.optString("vt") + " de " + m.optString("gt"), p, cy + 33, 13, 800, MUT, 0, W - p * 2); }

    int missMe() { JSONObject m = d.optJSONObject("missu"); String t = SleepWatch.dayKey(System.currentTimeMillis()); return m != null && t.equals(m.optString("day")) ? m.optInt("me") : 0; }
    int missThem() { JSONObject m = d.optJSONObject("missu"); String t = SleepWatch.dayKey(System.currentTimeMillis()); return m != null && t.equals(m.optString("day")) ? m.optInt("them") : 0; }
    void miss() { glass(0xFFFF5C8D, 0xFFB04BE0); boolean sent = System.currentTimeMillis() - sp.getLong("missAt", 0) < 60000; float s = Math.min(H - 20, W < H * 1.4f ? W * .52f : H * .72f); if (W < H * 1.4f) { heart(W / 2, H * .40f, s); txt(sent ? "Enviado!" : "Miss U", W / 2, H * .40f + s * .62f + 10, 16, 900, FG, .5f, W - 16); txt("hoje " + missMe() + " × " + missThem(), W / 2, H * .40f + s * .62f + 27, 12.5f, 700, MUT, .5f, W - 16); }
        else { float x = 14 + s / 2; heart(x, H / 2, s); float X = x + s / 2 + 12; txt(sent ? "Enviado!" : "Miss U", X, H / 2 - 1, 18, 900, FG, 0, W - X - 10); txt("hoje " + missMe() + " × " + missThem(), X, H / 2 + 17, 13, 700, MUT, 0, W - X - 10); } }
    void heart(float x, float y, float s) { Bitmap b = ic("hf"); blob(x, y, s * .8f, 0xFF5C8D, .55f); if (b == null) return; int L = k.saveLayer(x - s / 2, y - s / 2, x + s / 2, y + s / 2, null); k.drawBitmap(b, null, new RectF(x - s / 2, y - s / 2, x + s / 2, y + s / 2), P(0xFFFFFFFF)); Paint p = P(0xFFFFFFFF); p.setXfermode(new PorterDuffXfermode(PorterDuff.Mode.SRC_IN)); p.setShader(new LinearGradient(x, y - s / 2, x, y + s / 2, 0xFFFFA3C0, 0xFFE6336E, Shader.TileMode.CLAMP)); k.drawRect(x - s / 2, y - s / 2, x + s / 2, y + s / 2, p); k.restoreToCount(L); Paint g = P(0x99FFFFFF); g.setStyle(Paint.Style.STROKE); g.setStrokeCap(Paint.Cap.ROUND); g.setStrokeWidth(s * .05f); k.drawArc(new RectF(x - s * .36f, y - s * .27f, x - s * .06f, y + s * .03f), 190, 70, false, g); }

    JSONObject nx() { JSONArray a = d.optJSONArray("datas"); JSONObject best = null; long bn = 1L << 40; if (a != null) for (int i = 0; i < a.length(); i++) { JSONObject o = a.optJSONObject(i); if (o == null) continue; long n = -WidgetDaysUtil.diff(o.optString("d")); if (n >= 0 && n < bn) { bn = n; best = o; try { o.put("n", n); } catch (Exception e) { } } } return best; }
    String nextTxt() { JSONObject n = nx(); if (n == null) return ""; long q = n.optLong("n"); return clean(n.optString("t")) + (q == 0 ? " é hoje!" : q == 1 ? " amanhã" : " em " + q + " dias"); }
    void data() { glass(0xFF4F8BFF, PINK); JSONObject n = nx(); if (n == null) { empty("cal", "Marca uma data de vocês no app"); return; } long q = n.optLong("n"); boolean wide = W > H * 1.5f; float p = 14; String big = q == 0 ? "É hoje!" : String.valueOf(q), sub = q == 0 ? "" : q == 1 ? "dia" : "dias";
        if (wide) { float bs = cl(H * .52f, 30, 64), bw = T(bs, 900, FG).measureText(big); fit(big, p + 4, H / 2 + bs * .36f, bs, 24, 900, FG, 0, W * .5f); float X = p + 4 + Math.min(bw, W * .5f) + 12; if (sub.length() > 0) txt(sub + " pra", X, H / 2 - 5, 13.5f, 800, MUT, 0, W - X - p); txt(n.optString("t"), X, H / 2 + (sub.length() > 0 ? 15 : 6), 17, 900, FG, 0, W - X - p); return; }
        icon("cal", p, 13, 20, ac(SKY)); txt("Falta pouco", p + 26, 28, 13, 800, MUT, 0, W - p * 2 - 26); float bs = q == 0 ? cl(H * .22f, 22, 40) : cl(H * .40f, 34, 78); fit(big, W / 2, H * .5f + bs * .34f, bs, 22, 900, FG, .5f, W - p * 2); if (sub.length() > 0) txt(sub, W / 2, H * .5f + bs * .34f + 16, 13, 800, MUT, .5f, 0); para(n.optString("t"), p, H - 40, W - p, H - 8, 15.5f, 12, 900, FG, true); }

    void casal() { glass(PINK, 0xFF6A4BE0); JSONObject s = st(); float p = 16, ph = cl(H * .28f, 44, 62), y = 14; pair(p, y, ph); float x = p + ph * 1.72f + 14; fit(num(daysN()), x, y + ph * .56f, cl(ph * .64f, 28, 40), 22, 900, FG, 0, W - x - p); float nw = T(cl(ph * .64f, 28, 40), 900, FG).measureText(num(daysN())); txt("dias juntos", x + 1, y + ph * .56f + 17, 13, 800, MUT, 0, W - x - p);
        JSONObject m = d.optJSONObject("match"); if (m != null && m.optInt("n") > 0 && W - x - nw > 92) { float w = T(13, 900, FG).measureText(m.optInt("p") + "%") + 34; pane(W - p - w, y + 4, W - p, y + 31, 13.5f, .17f); icon("hearts", W - p - w + 8, y + 9, 17, ac(ROSE)); txt(m.optInt("p") + "%", W - p - w + 28, y + 22.4f, 13, 900, FG, 0, 0); }
        float by = H - RP - RH, my = y + ph + 10, mh = by - 8 - my; if (mh >= 30) { pane(p - 4, my, W - p + 4, my + Math.min(mh, 46), 14, .12f); float a = Math.min(mh, 46), cy = my + a / 2; int md = s.optInt("mood", -1); float fx = p + 6; if (md >= 0) { face(md, fx, cy - 12, 24); fx += 32; } String nm = s.optString("name", d.optString("them")), nt = nextTxt(); boolean two = a >= 38; float mw = W - p - 4 - fx; txt(nm.length() > 0 ? nm + " · " + s.optString("line", "tudo bem por aí") : "Abre o app pra conectar", fx, two ? cy - 3 : cy + 4.5f, 13.5f, 800, FG, 0, mw); if (two && nt.length() > 0) txt(nt, fx, cy + 14, 12.5f, 800, ac(GOLD), 0, mw); }
        boolean sent = System.currentTimeMillis() - sp.getLong("missAt", 0) < 60000; btn(0, 3, "hf", sent ? "Foi!" : "Miss U", true); btn(1, 3, "chat", "Chat", false); btn(2, 3, "talk", "Deep Talk", false); }

    void sitio() { glass(0xFF5FBF7A, GOLD); JSONObject f = d.optJSONObject("farm"); Bitmap b = null; try { java.util.Calendar cl = java.util.Calendar.getInstance(); int hr = cl.get(java.util.Calendar.HOUR_OF_DAY), md = (cl.get(java.util.Calendar.MONTH) + 1) * 100 + cl.get(java.util.Calendar.DAY_OF_MONTH); b = BitmapFactory.decodeStream(c.getAssets().open("wi/fz_" + (hr >= 19 || hr < 6 ? "noite" : "dia") + (md >= 1201 || md <= 106 ? "_neve" : "") + ".png")); } catch (Exception e) { } int[] r = Pet.farm(f, System.currentTimeMillis()); boolean wide = W > H * 1.5f; RectF q = wide ? new RectF(12, 12, W * .48f, H - 12) : new RectF(12, 12, W - 12, H - 54);
        if (b != null) { Path cp = new Path(); cp.addRoundRect(q, 18, 18, Path.Direction.CW); k.save(); k.clipPath(cp); float z = Math.max(q.width() / b.getWidth(), q.height() / b.getHeight()); float y0 = q.top - (b.getHeight() * z - q.height()) * .92f; Paint np = new Paint(); np.setFilterBitmap(z < 2); k.drawBitmap(b, null, new RectF(q.centerX() - b.getWidth() * z / 2, y0, q.centerX() + b.getWidth() * z / 2, y0 + b.getHeight() * z), np); k.restore(); Paint bd = P(0x99FFFFFF); bd.setStyle(Paint.Style.STROKE); bd.setStrokeWidth(1.5f); k.drawRoundRect(q, 18, 18, bd); }
        String a = r[0] > 0 ? r[0] + (r[0] == 1 ? " pronta pra colher" : " prontas pra colher") : r[1] > 0 ? "Horta com sede" : r[2] > 0 ? "Tudo crescendo" : "Horta vazia"; if (wide) { float X = q.right + 14; txt("Cozy Farm", X, H / 2 - 6, 18, 900, FG, 0, W - X - 12); txt(a, X, H / 2 + 13, 13.5f, 800, r[0] > 0 ? ac(MINT) : MUT, 0, W - X - 12); } else { txt("Cozy Farm", W / 2, H - 32, 15.5f, 900, FG, .5f, W - 20); txt(a, W / 2, H - 15, 12.5f, 800, r[0] > 0 ? ac(MINT) : MUT, .5f, W - 20); } }
}
