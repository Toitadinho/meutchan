package com.laco.app;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.view.View;
import android.widget.RemoteViews;
import java.io.File;

public class WidgetDraw extends AppWidgetProvider {
    @Override
    public void onUpdate(Context c, AppWidgetManager m, int[] ids) { draw(c, m, ids); }

    static void refresh(Context c) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        draw(c, m, m.getAppWidgetIds(new ComponentName(c, WidgetDraw.class)));
    }

    static void draw(Context c, AppWidgetManager m, int[] ids) {
        File f = new File(c.getFilesDir(), "drawing.png");
        Bitmap bmp = f.exists() ? BitmapFactory.decodeFile(f.getAbsolutePath()) : null;
        String who = c.getSharedPreferences("laco_w", Context.MODE_PRIVATE).getString("drawWho", "Meu Tchan");
        PendingIntent pi = PendingIntent.getActivity(c, 2, new Intent(c, MainActivity.class), PendingIntent.FLAG_IMMUTABLE);
        for (int id : ids) {
            RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_draw);
            if (bmp != null) {
                v.setImageViewBitmap(R.id.w_draw, bmp);
                v.setViewVisibility(R.id.w_draw, View.VISIBLE);
                v.setViewVisibility(R.id.w_empty, View.GONE);
            } else {
                v.setViewVisibility(R.id.w_draw, View.GONE);
            }
            v.setTextViewText(R.id.w_who, "✏️ " + who);
            v.setOnClickPendingIntent(R.id.w_root, pi);
            m.updateAppWidget(id, v);
        }
    }
}
