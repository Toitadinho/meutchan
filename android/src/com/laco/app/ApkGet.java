package com.laco.app;

import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Build;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;

/* baixa o APK novo dentro do app (com progresso) e abre a tela "Instalar" do Android */
public class ApkGet implements Runnable {
    static volatile boolean busy = false;
    final MainActivity a; final String url; final int code;
    ApkGet(MainActivity a, String url, int code) { this.a = a; this.url = url; this.code = code; }

    void js(String s) { a.runOnUiThread(new JsCall(a, s)); }

    static boolean canInstall(MainActivity a) {
        if (Build.VERSION.SDK_INT < 26) return true;
        try { return a.getPackageManager().canRequestPackageInstalls(); } catch (Exception e) { return true; }
    }

    static void askPerm(MainActivity a) {
        try { a.startActivity(new Intent(android.provider.Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + a.getPackageName()))); } catch (Exception e) { }
    }

    static void install(MainActivity a) {
        Intent i = new Intent(Intent.ACTION_VIEW);
        i.setDataAndType(ApkProvider.uri(), "application/vnd.android.package-archive");
        i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
        a.startActivity(i);
    }

    @Override public void run() {
        if (busy) return; busy = true;
        try {
            SharedPreferences p = WebUpdate.sp(a);
            File f = ApkProvider.file(a);
            if (!(p.getInt("apkGot", 0) == code && f.exists() && f.length() > 100000)) {
                HttpURLConnection c = (HttpURLConnection) new URL(url + (url.contains("?") ? "&" : "?") + "t=" + System.currentTimeMillis()).openConnection();
                c.setConnectTimeout(15000); c.setReadTimeout(30000); c.setInstanceFollowRedirects(true);
                if (c.getResponseCode() != 200) throw new Exception("HTTP " + c.getResponseCode());
                long tot = c.getContentLength(); long got = 0; int last = -1;
                File tmp = new File(f.getPath() + ".part");
                InputStream in = c.getInputStream(); FileOutputStream out = new FileOutputStream(tmp);
                byte[] b = new byte[65536]; int n;
                while ((n = in.read(b)) > 0) {
                    out.write(b, 0, n); got += n;
                    int pc = tot > 0 ? (int) (got * 100 / tot) : -1;
                    if (pc != last) { last = pc; js("window.otaProg&&otaProg(" + pc + ")"); }
                }
                out.close(); in.close();
                if (got < 100000) throw new Exception("arquivo incompleto");
                f.delete(); if (!tmp.renameTo(f)) throw new Exception("não salvou");
                p.edit().putInt("apkGot", code).apply();
            }
            js("window.otaProg&&otaProg(100)");
            if (!canInstall(a)) { js("window.otaNeedPerm&&otaNeedPerm()"); askPerm(a); }
            else install(a);
        } catch (Exception e) {
            String m = String.valueOf(e.getMessage()).replace("\\", "").replace("'", "");
            js("window.otaFail&&otaFail('" + m + "')");
        } finally { busy = false; }
    }
}
