package com.laco.app;

import android.content.Context;
import android.content.SharedPreferences;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.MessageDigest;
import java.util.Iterator;
import org.json.JSONObject;

/* Atualização do "miolo" do app pela internet, sem reinstalar o APK.
   O app continua abrindo file:///android_asset/index.html; quando existe uma versão baixada,
   o Client entrega os arquivos novos no lugar dos de dentro do APK (mesma origem, nada se perde). */
public class WebUpdate implements Runnable {
    /* endereço de onde vem a atualização (fica vazio até configurar o GitHub Pages) */
    static final String BASE = "https://raw.githubusercontent.com/Toitadinho/meutchan/main/web/";
    final MainActivity a;
    WebUpdate(MainActivity a) { this.a = a; }

    static File dir(Context c) { return new File(c.getFilesDir(), "web"); }
    static SharedPreferences sp(Context c) { return c.getSharedPreferences("ota", Context.MODE_PRIVATE); }
    static int apkCode(Context c) { try { return c.getPackageManager().getPackageInfo(c.getPackageName(), 0).versionCode; } catch (Exception e) { return 0; } }
    static JSONObject bundled(Context c) { try { return new JSONObject(new String(read(c.getAssets().open("version.json")), "UTF-8")); } catch (Exception e) { return new JSONObject(); } }
    /* versão baixada só vale se for mais nova que a que veio no APK e feita pra este APK */
    static boolean active(Context c) { SharedPreferences p = sp(c); int v = p.getInt("ver", 0); return v > bundled(c).optInt("web", 0) && p.getInt("minApk", 0) <= apkCode(c) && dir(c).isDirectory(); }
    static File file(Context c, String path) { if (path.contains("..")) return null; File f = new File(dir(c), path); return f.isFile() ? f : null; }
    static int version(Context c) { return active(c) ? sp(c).getInt("ver", 0) : bundled(c).optInt("web", 0); }

    static byte[] read(InputStream in) throws Exception { ByteArrayOutputStream o = new ByteArrayOutputStream(); byte[] b = new byte[16384]; int n; while ((n = in.read(b)) > 0) o.write(b, 0, n); in.close(); return o.toByteArray(); }
    static String sha(byte[] d) throws Exception { byte[] h = MessageDigest.getInstance("SHA-256").digest(d); StringBuilder s = new StringBuilder(); for (byte x : h) s.append(String.format("%02x", x)); return s.toString(); }
    static byte[] get(String u) throws Exception { HttpURLConnection c = (HttpURLConnection) new URL(u).openConnection(); c.setConnectTimeout(15000); c.setReadTimeout(30000); c.setUseCaches(false);
        if (c.getResponseCode() != 200) throw new Exception("HTTP " + c.getResponseCode()); return read(c.getInputStream()); }

    /* só um download por vez: dois ao mesmo tempo apagam os arquivos um do outro */
    static final java.util.concurrent.atomic.AtomicBoolean BUSY = new java.util.concurrent.atomic.AtomicBoolean(false);
    @Override public void run() { if (!BUSY.compareAndSet(false, true)) return; try { go(); } finally { BUSY.set(false); } }
    void go() {
        if (BASE.length() == 0 || !BASE.startsWith("https://")) return;
        try {
            JSONObject m = new JSONObject(new String(get(BASE + "version.json?t=" + System.currentTimeMillis()), "UTF-8"));
            SharedPreferences p = sp(a); int cur = version(a), nv = m.optInt("web", 0);
            JSONObject apk = m.optJSONObject("apk"); if (apk != null) { p.edit().putInt("apkNew", apk.optInt("code", 0)).putString("apkUrl", apk.optString("url", "")).apply(); a.runOnUiThread(new JsCall(a, "window.otaCheck&&otaCheck()")); }
            if (nv <= cur || m.optInt("minApk", 0) > apkCode(a)) return;
            JSONObject files = m.getJSONObject("files"); File tmp = new File(a.getFilesDir(), "web_tmp"); del(tmp); tmp.mkdirs();
            Iterator<String> it = files.keys();
            while (it.hasNext()) { String path = it.next(); String want = files.getString(path); if (path.contains("..")) continue;
                byte[] have = null; File old = file(a, path); if (old != null && active(a)) have = read(new FileInputStream(old)); else { try { have = read(a.getAssets().open(path)); } catch (Exception e) { have = null; } }
                if (have != null && sha(have).equals(want)) { if (old != null && active(a) && !sameAsAsset(path, have)) copy(have, new File(tmp, path)); continue; }
                byte[] d = get(BASE + path + "?v=" + nv); if (!sha(d).equals(want)) throw new Exception("arquivo corrompido: " + path);
                copy(d, new File(tmp, path)); }
            File cur2 = dir(a), bak = new File(a.getFilesDir(), "web_old"); del(bak); if (cur2.exists()) cur2.renameTo(bak); tmp.renameTo(cur2); del(bak);
            p.edit().putInt("ver", nv).putInt("minApk", m.optInt("minApk", 0)).putBoolean("fresh", true).apply();
            a.runOnUiThread(new JsCall(a, "window.otaReady&&otaReady(" + nv + ")"));
        } catch (Exception e) { sp(a).edit().putString("err", String.valueOf(e.getMessage())).apply(); }
    }
    boolean sameAsAsset(String path, byte[] d) { try { return sha(read(a.getAssets().open(path))).equals(sha(d)); } catch (Exception e) { return false; } }
    static void copy(byte[] d, File f) throws Exception { f.getParentFile().mkdirs(); FileOutputStream o = new FileOutputStream(f); o.write(d); o.close(); }
    static void del(File f) { if (f == null || !f.exists()) return; File[] l = f.listFiles(); if (l != null) for (File x : l) del(x); f.delete(); }
}
