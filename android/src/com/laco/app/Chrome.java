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
        Intent i = new Intent(Intent.ACTION_GET_CONTENT);
        i.addCategory(Intent.CATEGORY_OPENABLE);
        i.setType("image/*");
        try { a.startActivityForResult(Intent.createChooser(i, "Escolher imagem"), MainActivity.PICK); }
        catch (Exception e) { a.fileCb = null; return false; }
        return true;
    }
}
