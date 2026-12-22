package com.laco.app;

import java.util.Calendar;

public class WidgetDaysUtil {
    /* hoje menos a data, em dias (negativo = ainda vai chegar) */
    static long diff(String k) { try { String[] p = k.split("-"); Calendar s = Calendar.getInstance(); s.clear(); s.set(Integer.parseInt(p[0]), Integer.parseInt(p[1]) - 1, Integer.parseInt(p[2]), 12, 0, 0); Calendar n = Calendar.getInstance(); n.set(Calendar.HOUR_OF_DAY, 12); n.set(Calendar.MINUTE, 0); n.set(Calendar.SECOND, 0); n.set(Calendar.MILLISECOND, 0); return Math.round((n.getTimeInMillis() - s.getTimeInMillis()) / 86400000.0); } catch (Exception e) { return 1L << 30; } }
}
