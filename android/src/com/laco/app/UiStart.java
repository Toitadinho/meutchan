package com.laco.app;
public class UiStart implements Runnable { final MainActivity a; UiStart(MainActivity a) { this.a = a; } public void run() { a.doStart(); } }
