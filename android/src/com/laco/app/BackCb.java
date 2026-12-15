package com.laco.app;

import android.webkit.ValueCallback;

@SuppressWarnings({"rawtypes"})
public class BackCb implements ValueCallback {
    private final MainActivity a;
    BackCb(MainActivity a) { this.a = a; }
    @Override
    public void onReceiveValue(Object v) {
        if (!"true".equals(String.valueOf(v))) a.finish();
    }
}
