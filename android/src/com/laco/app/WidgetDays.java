package com.laco.app;

import android.content.Context;
import java.util.Calendar;

public class WidgetDays extends WBase {
    @Override int kind() { return G.DAYS; }
    static void refresh(Context c) { G.refresh(c, G.DAYS); G.refresh(c, G.CASAL); }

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
}
