package com.laco.app;

import android.media.MediaRecorder;
import android.os.Build;
import java.io.File;
import java.io.FileInputStream;

/* Gravador de áudio do chat (AAC mono, leve) */
public class Rec {
    static MediaRecorder r; static File f; static long t0;
    static synchronized String start(MainActivity a) {
        if (Build.VERSION.SDK_INT >= 23 && a.checkSelfPermission(android.Manifest.permission.RECORD_AUDIO) != android.content.pm.PackageManager.PERMISSION_GRANTED) { a.requestPermissions(new String[]{android.Manifest.permission.RECORD_AUDIO}, 31); return "perm"; }
        try { cancel(); f = new File(a.getCacheDir(), "rec.m4a"); r = Build.VERSION.SDK_INT >= 31 ? new MediaRecorder(a) : new MediaRecorder(); r.setAudioSource(MediaRecorder.AudioSource.MIC); r.setOutputFormat(MediaRecorder.OutputFormat.MPEG_4); r.setAudioEncoder(MediaRecorder.AudioEncoder.AAC); r.setAudioChannels(1); r.setAudioSamplingRate(22050); r.setAudioEncodingBitRate(32000); r.setMaxDuration(125000); r.setOutputFile(f.getAbsolutePath()); r.prepare(); r.start(); t0 = System.currentTimeMillis(); return "ok"; }
        catch (Exception e) { cancel(); return "erro"; } }
    static synchronized String stop() { if (r == null) return ""; try { r.stop(); r.release(); r = null; byte[] b = WebUpdate.read(new FileInputStream(f)); f.delete(); return b.length < 200 ? "" : "data:audio/mp4;base64," + android.util.Base64.encodeToString(b, android.util.Base64.NO_WRAP); } catch (Exception e) { cancel(); return ""; } }
    static synchronized void cancel() { try { if (r != null) { try { r.stop(); } catch (Exception e) { } r.release(); } } catch (Exception e) { } r = null; if (f != null) f.delete(); }
    static int level() { try { return r == null ? 0 : r.getMaxAmplitude(); } catch (Exception e) { return 0; } }
}
