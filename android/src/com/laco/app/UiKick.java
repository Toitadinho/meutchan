package com.laco.app;
public class UiKick implements Runnable { final MainActivity a; UiKick(MainActivity a) { this.a = a; } public void run() { a.launchService(); } }
