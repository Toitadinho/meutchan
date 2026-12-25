package com.laco.app;

import android.content.ComponentName;
import android.content.Context;
import android.content.SharedPreferences;
import android.graphics.Bitmap;
import android.media.MediaMetadata;
import android.media.session.MediaController;
import android.media.session.MediaSessionManager;
import android.media.session.PlaybackState;
import android.os.Handler;
import android.os.HandlerThread;
import android.os.SystemClock;
import android.service.notification.NotificationListenerService;
import android.util.Base64;
import java.io.ByteArrayOutputStream;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import org.json.JSONObject;

/* Música que tá tocando.
   O Android só deixa ver o player com o "acesso às notificações", mas aqui NENHUMA notificação é lida:
   não existe onNotificationPosted nesta classe. Só apps de música da lista; vídeo, navegador e áudio de conversa ficam de fora. */
public class MusicWatch extends NotificationListenerService implements MediaSessionManager.OnActiveSessionsChangedListener, Runnable {
    static final Set<String> APPS = new HashSet<String>(Arrays.asList(
        "com.spotify.music", "com.spotify.lite", "com.google.android.apps.youtube.music", "deezer.android.app", "com.apple.android.music", "com.amazon.mp3",
        "com.aspiro.tidal", "com.soundcloud.android", "com.qobuz.music", "com.studiosol.palcomp3", "com.sec.android.app.music", "com.miui.player", "com.google.android.music",
        "com.maxmpz.audioplayer", "com.huawei.music", "com.heytap.music", "com.motorola.music"));
    static final long OFF = 20000L, GAP = 8000L;
    static volatile MusicWatch live = null;

    HandlerThread ht; Handler h; SharedPreferences sp; MediaSessionManager msm; final List<MediaController> cs = new ArrayList<MediaController>();
    String sent = ""; boolean on = false, art = false, wiped = false; long pubAt = 0, posAt = 0, posVal = 0, quiet = 0, seen = 0; int fails = 0;

    final MusicCb cb = new MusicCb(this);

    static boolean allowed(Context c) { try { String s = android.provider.Settings.Secure.getString(c.getContentResolver(), "enabled_notification_listeners"); if (s == null) return false;
        for (String p : s.split(":")) { ComponentName n = ComponentName.unflattenFromString(p); if (n != null && c.getPackageName().equals(n.getPackageName())) return true; } } catch (Exception e) { } return false; }
    /* se o Android soltou o serviço (acontece depois de atualizar o app), pede pra ligar de novo */
    static void kick(Context c) { try { MusicWatch m = live; if (m != null) { m.soon(300); return; } if (allowed(c)) requestRebind(new ComponentName(c, MusicWatch.class)); } catch (Exception e) { } }

    @Override public void onListenerConnected() { try { stop(); sp = getSharedPreferences("cloud", 0); ht = new HandlerThread("musica"); ht.start(); h = new Handler(ht.getLooper());
            msm = (MediaSessionManager) getSystemService(Context.MEDIA_SESSION_SERVICE); ComponentName me = new ComponentName(this, MusicWatch.class);
            msm.addOnActiveSessionsChangedListener(this, me, h); live = this; JSONObject u = new JSONObject(sp.getString("musNow", "{}")); on = u.optBoolean("on"); sent = u.optString("app") + "|" + u.optString("t") + "|" + u.optString("a"); posAt = u.optLong("at"); posVal = u.optLong("p"); art = u.optString("c").length() > 0;
            onActiveSessionsChanged(msm.getActiveSessions(me));
        } catch (Exception e) { err(e); } }
    @Override public void onListenerDisconnected() { stop(); try { requestRebind(new ComponentName(this, MusicWatch.class)); } catch (Exception e) { } }
    @Override public void onDestroy() { stop(); super.onDestroy(); }
    synchronized void stop() { if (live == this) live = null; try { if (msm != null) msm.removeOnActiveSessionsChangedListener(this); } catch (Exception e) { }
        synchronized (cs) { for (MediaController c : cs) try { c.unregisterCallback(cb); } catch (Exception e) { } cs.clear(); } if (ht != null) { ht.quitSafely(); ht = null; h = null; } }
    void err(Exception e) { try { getSharedPreferences("cloud", 0).edit().putString("musErr", String.valueOf(e.getMessage())).apply(); } catch (Exception x) { } }

    @Override public void onActiveSessionsChanged(List<MediaController> L) { Handler q = h; if (q == null) return;
        synchronized (cs) { for (MediaController c : cs) try { c.unregisterCallback(cb); } catch (Exception e) { } cs.clear();
            if (L != null) for (MediaController c : L) if (APPS.contains(c.getPackageName())) { try { c.registerCallback(cb, q); cs.add(c); } catch (Exception e) { } } } soon(1500); }
    /* junta as várias mudanças que o player solta de uma vez numa leitura só */
    void soon(long ms) { Handler q = h; if (q == null) return; q.removeCallbacks(this); q.postDelayed(this, ms); }

    static String s(MediaMetadata m, String... ks) { for (String k : ks) { CharSequence t = m.getText(k); if (t != null && t.toString().trim().length() > 0) { String r = t.toString().trim(); return r.length() > 120 ? r.substring(0, 120) : r; } } return ""; }
    static String cover(MediaMetadata m) { try { Bitmap b = m.getBitmap(MediaMetadata.METADATA_KEY_ALBUM_ART); if (b == null) b = m.getBitmap(MediaMetadata.METADATA_KEY_ART); if (b == null) b = m.getBitmap(MediaMetadata.METADATA_KEY_DISPLAY_ICON); if (b == null || b.getWidth() < 8) return "";
            if (android.os.Build.VERSION.SDK_INT >= 26 && b.getConfig() == Bitmap.Config.HARDWARE) b = b.copy(Bitmap.Config.ARGB_8888, false);
            int q = Math.min(b.getWidth(), b.getHeight()); b = Bitmap.createBitmap(b, (b.getWidth() - q) / 2, (b.getHeight() - q) / 2, q, q); b = Bitmap.createScaledBitmap(b, 144, 144, true);
            ByteArrayOutputStream o = new ByteArrayOutputStream(); b.compress(Bitmap.CompressFormat.JPEG, 72, o); return o.size() > 30000 ? "" : Base64.encodeToString(o.toByteArray(), Base64.NO_WRAP); } catch (Throwable e) { return ""; } }

    @Override public void run() { long next = 0; try { next = check(); fails = 0; } catch (Exception e) { err(e); fails = Math.min(fails + 1, 6); next = 15000L << fails; } if (next > 0) soon(next); }

    /* devolve em quantos ms olhar de novo (0 = só quando o player avisar) */
    long check() throws Exception {
        JSONObject g = new JSONObject(sp.getString("cfg", "{}")); if (g.optString("uid").length() == 0) return 60000;
        if (!sp.getBoolean("pMus", true)) { if (!wiped) { save(g, new JSONObject()); wiped = true; on = false; sent = ""; } return 0; } wiped = false;
        long now = System.currentTimeMillis(); MediaController pick = null; MediaMetadata md = null; PlaybackState ps = null;
        synchronized (cs) { for (MediaController c : cs) { PlaybackState s = c.getPlaybackState(); MediaMetadata m = c.getMetadata(); if (s == null || m == null) continue; int st = s.getState();
            if ((st == PlaybackState.STATE_PLAYING || st == PlaybackState.STATE_BUFFERING) && s(m, MediaMetadata.METADATA_KEY_TITLE, MediaMetadata.METADATA_KEY_DISPLAY_TITLE).length() > 0 && m.getLong("android.media.metadata.ADVERTISEMENT") == 0) { pick = c; md = m; ps = s; break; } } }
        if (pick == null) { if (!on) { quiet = 0; return 0; } if (quiet == 0) quiet = now; long left = OFF - (now - quiet); if (left > 0) return left;
            JSONObject o = new JSONObject(sp.getString("musNow", "{}")); o.put("on", false).put("fim", quiet); save(g, o); on = false; sent = ""; quiet = 0; return 0; }
        quiet = 0;
        String t = s(md, MediaMetadata.METADATA_KEY_TITLE, MediaMetadata.METADATA_KEY_DISPLAY_TITLE), a = s(md, MediaMetadata.METADATA_KEY_ARTIST, MediaMetadata.METADATA_KEY_ALBUM_ARTIST, MediaMetadata.METADATA_KEY_DISPLAY_SUBTITLE), k = pick.getPackageName() + "|" + t + "|" + a;
        long d = Math.max(0, md.getLong(MediaMetadata.METADATA_KEY_DURATION)), p = Math.max(0, ps.getPosition()); if (ps.getState() == PlaybackState.STATE_PLAYING && ps.getLastPositionUpdateTime() > 0) p += (long) ((SystemClock.elapsedRealtime() - ps.getLastPositionUpdateTime()) * Math.max(0, ps.getPlaybackSpeed())); if (d > 0) p = Math.min(p, d);
        boolean same = on && k.equals(sent); boolean jump = same && d > 0 && Math.abs((posVal + now - posAt) - p) > 15000; String c = same && art ? null : cover(md);
        if (same && !jump && (art || c.length() == 0) && (d > 0 || now - pubAt < 5 * 60000)) return Math.max(20000, d > 0 ? Math.min(d - p + 4000, 10 * 60000) : 60000);
        long wait = GAP - (now - pubAt); if (wait > 0 && pubAt > 0) return wait;
        if (c == null) c = new JSONObject(sp.getString("musNow", "{}")).optString("c");
        JSONObject o = new JSONObject().put("on", true).put("t", t).put("a", a).put("app", pick.getPackageName()).put("d", d).put("p", p).put("at", now).put("c", c);
        save(g, o); on = true; sent = k; art = c.length() > 0; posAt = now; posVal = p; pubAt = now;
        return art ? Math.max(20000, d > 0 ? Math.min(d - p + 4000, 10 * 60000) : 60000) : 7000; }

    void save(JSONObject g, JSONObject o) throws Exception { new Cloud(this, "", null).person(g, "music", o.toString()); sp.edit().putString("musNow", o.toString()).remove("musErr").apply(); }
}
