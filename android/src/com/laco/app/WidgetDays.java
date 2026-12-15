package com.laco.app;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.widget.RemoteViews;
import java.io.File;
import java.util.Calendar;

public class WidgetDays extends AppWidgetProvider {
    @Override
    public void onUpdate(Context c, AppWidgetManager m, int[] ids) { draw(c, m, ids); }

    static void refresh(Context c) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        draw(c, m, m.getAppWidgetIds(new ComponentName(c, WidgetDays.class)));
    }

    static long days(String start) {
        try {
            String[] p = start.split("-");
            Calendar s = Calendar.getInstance();
            s.set(Integer.parseInt(p[0]), Integer.parseInt(p[1]) - 1, Integer.parseInt(p[2]), 0, 0, 0);
            Calendar n = Calendar.getInstance();
            n.set(Calendar.HOUR_OF_DAY, 0); n.set(Calendar.MINUTE, 0); n.set(Calendar.SECOND, 0);
            long d = (n.getTimeInMillis() - s.getTimeInMillis() + 3600000L) / 86400000L;
            return d < 0 ? 0 : d;
        } catch (Exception e) { return 0; }
    }

    static void draw(Context c, AppWidgetManager m, int[] ids) {
        SharedPreferences sp = c.getSharedPreferences("laco_w", Context.MODE_PRIVATE);
        String start = sp.getString("start", "");
        String names = sp.getString("names", "Abre o Meu Tchan");
        File f = new File(c.getFilesDir(), "couple.jpg");
        Bitmap bmp = f.exists() ? BitmapFactory.decodeFile(f.getAbsolutePath()) : null;
        PendingIntent pi = PendingIntent.getActivity(c, 1, new Intent(c, MainActivity.class), PendingIntent.FLAG_IMMUTABLE);
        for (int id : ids) {
            RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_days);
            v.setTextViewText(R.id.w_days, start.length() > 0 ? String.valueOf(days(start)) : "♥");
            v.setTextViewText(R.id.w_names, names);
            if (bmp != null) v.setImageViewBitmap(R.id.w_photo, bmp);
            v.setOnClickPendingIntent(R.id.w_root, pi);
            m.updateAppWidget(id, v);
        }
    }
}
