package com.laco.app;

import android.app.Activity;
import android.content.Intent;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.os.Build;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.view.WindowManager;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;

/* tela cheia do alarme do anticoncepcional: aparece por cima do bloqueio */
public class PilulaTela extends Activity implements View.OnClickListener {
    static PilulaTela viva; boolean teste;
    int dp(float v) { return Math.round(v * getResources().getDisplayMetrics().density); }
    TextView txt(String t, float s, int cor, boolean b) { TextView v = new TextView(this); v.setText(t); v.setTextSize(s); v.setTextColor(cor); v.setGravity(Gravity.CENTER); if (b) v.setTypeface(Typeface.DEFAULT_BOLD); return v; }
    Button bt(String t, int fundo, int cor, String tag, LinearLayout r) { Button b = new Button(this); b.setText(t); b.setAllCaps(false); b.setTextSize(18); b.setTextColor(cor); b.setTypeface(Typeface.DEFAULT_BOLD); GradientDrawable g = new GradientDrawable(); g.setColor(fundo); g.setCornerRadius(dp(22)); b.setBackground(g); b.setStateListAnimator(null); b.setTag(tag); b.setOnClickListener(this);
        LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(-1, dp(60)); p.topMargin = dp(12); r.addView(b, p); return b; }

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b); viva = this; teste = getIntent().getBooleanExtra("teste", false);
        if (Build.VERSION.SDK_INT >= 27) { setShowWhenLocked(true); setTurnScreenOn(true); } else getWindow().addFlags(WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED | WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); getWindow().setStatusBarColor(0xFF5A2465); getWindow().setNavigationBarColor(0xFFE6336E); getWindow().getDecorView().setSystemUiVisibility(0);
        LinearLayout r = new LinearLayout(this); r.setOrientation(LinearLayout.VERTICAL); r.setPadding(dp(28), dp(40), dp(28), dp(36)); r.setBackground(new GradientDrawable(GradientDrawable.Orientation.TOP_BOTTOM, new int[]{0xFF5A2465, 0xFFE6336E}));
        boolean disc = Pilula.sp(this).getBoolean("disc", false);
        LinearLayout m = new LinearLayout(this); m.setOrientation(LinearLayout.VERTICAL); m.setGravity(Gravity.CENTER);
        m.addView(txt(disc ? "🌸" : "💊", 64, 0xFFFFFFFF, false)); java.util.Calendar k = java.util.Calendar.getInstance();
        m.addView(txt(String.format(java.util.Locale.US, "%02d:%02d", k.get(java.util.Calendar.HOUR_OF_DAY), k.get(java.util.Calendar.MINUTE)), 64, 0xFFFFFFFF, true));
        m.addView(txt(disc ? "Hora do teu lembrete" : "Hora do anticoncepcional", 22, 0xFFFFFFFF, true)); if (teste) m.addView(txt("É só um teste 😉", 16, 0xFFFFD9E6, false));
        r.addView(m, new LinearLayout.LayoutParams(-1, 0, 1));
        bt(teste ? "Entendi" : "Já tomei ✓", 0xFFFFFFFF, 0xFFC2185B, Pilula.OK, r); if (!teste) bt("Lembrar em 10 minutos", 0x33FFFFFF, 0xFFFFFFFF, Pilula.ADIA, r); bt("Só parar o som", 0x1FFFFFFF, 0xFFFFFFFF, Pilula.PARA, r);
        setContentView(r);
    }
    @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); setIntent(i); recreate(); }
    @Override public void onClick(View v) { sendBroadcast(new Intent(this, Pilula.class).setAction((String) v.getTag()).putExtra("teste", teste)); finish(); }
    @Override protected void onDestroy() { if (viva == this) viva = null; super.onDestroy(); }
}
