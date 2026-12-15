package com.laco.app;

import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.BitmapShader;
import android.graphics.Canvas;
import android.graphics.Matrix;
import android.graphics.Paint;
import android.graphics.Shader;
import android.graphics.Typeface;
import android.util.Base64;

public class NotifPhoto {
    public static Bitmap make(String dataUrl, String name, int size) {
        Bitmap out = Bitmap.createBitmap(size, size, Bitmap.Config.ARGB_8888);
        Canvas c = new Canvas(out);
        Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
        Bitmap src = null;
        try {
            if (dataUrl != null && dataUrl.length() > 0) {
                byte[] b = Base64.decode(dataUrl.substring(dataUrl.indexOf(',') + 1), Base64.DEFAULT);
                src = BitmapFactory.decodeByteArray(b, 0, b.length);
            }
        } catch (Exception e) { src = null; }
        float r = size / 2f;
        if (src != null) {
            float sc = Math.max(size / (float) src.getWidth(), size / (float) src.getHeight());
            Matrix m = new Matrix();
            m.setScale(sc, sc);
            m.postTranslate((size - src.getWidth() * sc) / 2f, (size - src.getHeight() * sc) / 2f);
            BitmapShader sh = new BitmapShader(src, Shader.TileMode.CLAMP, Shader.TileMode.CLAMP);
            sh.setLocalMatrix(m);
            p.setShader(sh);
            c.drawCircle(r, r, r, p);
        } else {
            p.setColor(0xFF8A5CF6);
            c.drawCircle(r, r, r, p);
            Paint t = new Paint(Paint.ANTI_ALIAS_FLAG);
            t.setColor(0xFFFFFFFF);
            t.setTextSize(size * 0.48f);
            t.setTypeface(Typeface.create(Typeface.DEFAULT, Typeface.BOLD));
            t.setTextAlign(Paint.Align.CENTER);
            String ini = name == null || name.trim().length() == 0 ? "?" : name.trim().substring(0, 1).toUpperCase();
            c.drawText(ini, r, r - (t.descent() + t.ascent()) / 2f, t);
        }
        Paint ring = new Paint(Paint.ANTI_ALIAS_FLAG);
        ring.setStyle(Paint.Style.STROKE);
        ring.setStrokeWidth(size * 0.05f);
        ring.setColor(0xFFE6336E);
        c.drawCircle(r, r, r - size * 0.025f, ring);
        return out;
    }
}
