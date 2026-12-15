package com.laco.app;

import android.content.Intent;
import android.net.Uri;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebView;

public class Chrome extends WebChromeClient {
    @Override
    public void onGeolocationPermissionsShowPrompt(String origin, android.webkit.GeolocationPermissions.Callback cb) { cb.invoke(origin, true, false); }
    private final MainActivity a;
    Chrome(MainActivity a) { this.a = a; }
    @Override
    public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
        if (a.fileCb != null) a.fileCb.onReceiveValue(null);
        a.fileCb = cb;
        if (p != null && p.isCaptureEnabled()) {   /* input com capture (Foto do dia): abre a câmera direto */
            try { java.io.File d = new java.io.File(a.getCacheDir(), "cam"); java.io.File[] old = d.listFiles(); if (old != null) for (java.io.File f : old) if (System.currentTimeMillis() - f.lastModified() > 86400000L) f.delete(); } catch (Exception e) { }
            String n = "cam-" + System.currentTimeMillis() + ".jpg"; a.camName = n;
            Intent c = new Intent(android.provider.MediaStore.ACTION_IMAGE_CAPTURE);
            Uri out = ApkProvider.camUri(n);
            c.putExtra(android.provider.MediaStore.EXTRA_OUTPUT, out);
            c.setClipData(android.content.ClipData.newRawUri("", out));
            c.addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_READ_URI_PERMISSION);
            try { a.startActivityForResult(c, MainActivity.CAM); return true; } catch (Exception e) { /* sem app de câmera: cai na galeria */ }
        }
        Intent i = new Intent(Intent.ACTION_GET_CONTENT);
        i.addCategory(Intent.CATEGORY_OPENABLE);
        i.setType("image/*");
        try { a.startActivityForResult(Intent.createChooser(i, "Escolher imagem"), MainActivity.PICK); }
        catch (Exception e) { a.fileCb = null; return false; }
        return true;
    }
}
