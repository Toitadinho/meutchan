package com.laco.app;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Bitmap;
import android.os.Build;
import android.widget.RemoteViews;
import android.os.Bundle;
import android.util.SizeF;
import java.util.HashMap;
import java.util.Map;
import org.json.JSONObject;

/* Widget "Status do amor": foto, onde tá, bateria, distância, humor, sono, próxima contagem e botão de carinho */
public class WidgetStatus extends AppWidgetProvider {
    static final String[] EMO = {"😍","😊","🥺","🥹","🤩","😌","😴","😤","😢","😠","💔","😳","😏","😰","🤒","🥳","🤔","🙄","😋","🌸","🩸","💪","🤯","🫶"};
    static Bitmap cache = null; static String cacheKey = "";

    @Override public void onUpdate(Context c, AppWidgetManager m, int[] ids) { draw(c, m, ids); }
    @Override public void onAppWidgetOptionsChanged(Context c, AppWidgetManager m, int id, Bundle o) { draw(c, m, new int[] { id }); }

    static int[] ids(Context c) { try { return AppWidgetManager.getInstance(c).getAppWidgetIds(new ComponentName(c, WidgetStatus.class)); } catch (Exception e) { return new int[0]; } }
    static void refresh(Context c) { int[] i = ids(c); if (i.length > 0) draw(c, AppWidgetManager.getInstance(c), i); }

    static void draw(Context c, AppWidgetManager m, int[] ids) {
        SharedPreferences sp = c.getSharedPreferences("cloud", Context.MODE_PRIVATE);
        JSONObject o; try { o = new JSONObject(sp.getString("wstat", "{}")); } catch (Exception e) { o = new JSONObject(); }
        String name = o.optString("name", "Meu Tchan"), photo = o.optString("photo", "");
        String key = name + photo.length() + (photo.length() > 40 ? photo.substring(photo.length() - 40) : photo);
        if (cache == null || !key.equals(cacheKey)) { try { cache = NotifPhoto.make(photo, name, 200); cacheKey = key; } catch (Exception e) { cache = null; } }
        long sent = sp.getLong("wsSent", 0); boolean justSent = System.currentTimeMillis() - sent < 90000;
        PendingIntent open = PendingIntent.getActivity(c, 41, new Intent(c, MainActivity.class), PendingIntent.FLAG_IMMUTABLE);
        Intent li = new Intent(c, LocService.class).setAction("carinho");
        PendingIntent love = Build.VERSION.SDK_INT >= 26 ? PendingIntent.getForegroundService(c, 42, li, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT) : PendingIntent.getService(c, 42, li, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        String cd = sp.getString("cdNext", "");
        for (int id : ids) {
            RemoteViews v;
            if (Build.VERSION.SDK_INT >= 31) { Map<SizeF, RemoteViews> mp = new HashMap<SizeF, RemoteViews>();
                mp.put(new SizeF(180f, 60f), fill(c, new RemoteViews(c.getPackageName(), R.layout.widget_status), o, cd, justSent, open, love, false));
                mp.put(new SizeF(180f, 150f), fill(c, new RemoteViews(c.getPackageName(), R.layout.widget_status_big), o, cd, justSent, open, love, true));
                v = new RemoteViews(mp); }
            else { int h = 0; try { h = m.getAppWidgetOptions(id).getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT); } catch (Exception e) { }
                boolean big = h >= 150; v = fill(c, new RemoteViews(c.getPackageName(), big ? R.layout.widget_status_big : R.layout.widget_status), o, cd, justSent, open, love, big); }
            m.updateAppWidget(id, v);
        }
    }
    static RemoteViews fill(Context c, RemoteViews v, JSONObject o, String cd, boolean justSent, PendingIntent open, PendingIntent love, boolean big) {
        String name = o.optString("name", "Meu Tchan");
        if (cache != null) v.setImageViewBitmap(R.id.ws_photo, cache);
        v.setTextViewText(R.id.ws_name, name);
        v.setTextViewText(R.id.ws_line, o.optString("line", "Abre o app pra conectar"));
        int mi = o.optInt("mood", -1); v.setTextViewText(R.id.ws_mood, mi >= 0 && mi < EMO.length ? EMO[mi] : "");
        String bat = o.optString("bat", ""); v.setTextViewText(R.id.ws_bat, bat.length() > 0 ? (o.optBoolean("chg") ? "⚡ " : "🔋 ") + bat : "🔋 —");
        v.setTextViewText(R.id.ws_dist, "📍 " + o.optString("dist", "—"));
        v.setTextViewText(R.id.ws_cd, cd);
        v.setTextViewText(R.id.ws_love, justSent ? "Enviado 💗" : big ? "💗  Mandar carinho" : "💗 Carinho");
        v.setOnClickPendingIntent(R.id.ws_root, open);
        v.setOnClickPendingIntent(R.id.ws_love, love);
        return v;
    }
}
