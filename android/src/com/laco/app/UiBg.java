package com.laco.app;
public class UiBg implements Runnable { final MainActivity a; UiBg(MainActivity a) { this.a = a; } public void run() { a.askBg(); } }
