package com.laco.app;

import android.content.Context;
import java.io.File;
import java.io.FileInputStream;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/* Monta uma página do app já com os arquivos atualizados pela nuvem embutidos.
   O WebView não deixa trocar os arquivos de file:///android_asset na hora de carregar,
   então o app abre a página montada aqui com o mesmo endereço base (mesma origem, nada se perde). */
public class Page {
    static final Pattern SCRIPT = Pattern.compile("<script src=\"([^\"?#]+)[^\"]*\"></script>");
    static final Pattern CSS = Pattern.compile("<link rel=\"stylesheet\" href=\"([^\"?#]+)[^\"]*\">");

    static String text(Context c, String path) {
        try { File f = WebUpdate.active(c) ? WebUpdate.file(c, path) : null;
            byte[] d = f != null ? WebUpdate.read(new FileInputStream(f)) : WebUpdate.read(c.getAssets().open(path));
            return new String(d, "UTF-8"); } catch (Exception e) { return null; } }

    static String build(Context c, String name, String query) {
        if (!WebUpdate.active(c)) return "";
        String h = text(c, name); if (h == null) return "";
        h = inline(c, h, SCRIPT, "<script>", "</script>", true);
        h = inline(c, h, CSS, "<style>", "</style>", false);
        if (query != null) h = h.replace("location.search", org.json.JSONObject.quote(query));
        return h;
    }

    static String inline(Context c, String h, Pattern p, String open, String close, boolean js) {
        Matcher m = p.matcher(h); StringBuffer out = new StringBuffer();
        while (m.find()) { String path = m.group(1); File f = WebUpdate.file(c, path); String rep = m.group(0);
            if (f != null) { String t = text(c, path); if (t != null) { if (js) t = t.replace("</script", "<\\/script"); else t = t.replace("</style", "<\\/style"); rep = open + t + close; } }
            m.appendReplacement(out, Matcher.quoteReplacement(rep)); }
        m.appendTail(out); return out.toString();
    }
}
