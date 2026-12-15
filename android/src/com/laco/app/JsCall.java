package com.laco.app;

/* roda um trecho de JavaScript na tela do app (na thread certa) */
public class JsCall implements Runnable {
    final MainActivity a; final String js;
    JsCall(MainActivity a, String js) { this.a = a; this.js = js; }
    @Override public void run() { try { a.web.evaluateJavascript(js, null); } catch (Exception e) { } }
}
