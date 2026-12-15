package com.laco.app;

import android.content.Intent;
import android.net.Uri;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import java.io.File;
import java.io.FileInputStream;
import android.webkit.WebViewClient;

public class Client extends WebViewClient {
    private final MainActivity a;
    Client(MainActivity a) { this.a = a; }
    @Override
    public boolean shouldOverrideUrlLoading(WebView v, String url) {
        if (url.startsWith("file:///android_asset/")) return false;
        try { a.startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url))); } catch (Exception e) { }
        return true;
    }
    /* entrega a versão baixada pela nuvem no lugar do arquivo de dentro do APK */
    @Override
    public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
        try { String u = r.getUrl().toString(); if (!u.startsWith("file:///android_asset/") || !WebUpdate.active(a)) return null;
            String path = u.substring("file:///android_asset/".length()); int q = path.indexOf('?'); if (q >= 0) path = path.substring(0, q); q = path.indexOf('#'); if (q >= 0) path = path.substring(0, q);
            File f = WebUpdate.file(a, Uri.decode(path)); if (f == null) return null;
            return new WebResourceResponse(mime(path), mime(path).startsWith("text") || path.endsWith(".js") ? "utf-8" : null, new FileInputStream(f));
        } catch (Exception e) { return null; } }
    static String mime(String p) { p = p.toLowerCase(); if (p.endsWith(".html")) return "text/html"; if (p.endsWith(".js")) return "application/javascript"; if (p.endsWith(".css")) return "text/css"; if (p.endsWith(".json")) return "application/json";
        if (p.endsWith(".woff2")) return "font/woff2"; if (p.endsWith(".png")) return "image/png"; if (p.endsWith(".svg")) return "image/svg+xml"; if (p.endsWith(".jpg") || p.endsWith(".jpeg")) return "image/jpeg"; if (p.endsWith(".mp3")) return "audio/mpeg"; return "application/octet-stream"; }
}
