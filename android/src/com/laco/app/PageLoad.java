package com.laco.app;

/* abre (ou reabre) a tela principal do app, com a versão mais nova que tiver */
public class PageLoad implements Runnable {
    final MainActivity a;
    PageLoad(MainActivity a) { this.a = a; }
    @Override public void run() {
        String base = "file:///android_asset/index.html";
        String h = Page.build(a, "index.html", null);
        if (h.length() > 0) a.web.loadDataWithBaseURL(base, h, "text/html", "utf-8", base);
        else a.web.loadUrl(base);
    }
}
