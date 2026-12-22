package com.laco.app;

import android.content.Context;

/* Widget "Status do amor": foto, onde tá, bateria, distância, humor e carinho sem abrir o app */
public class WidgetStatus extends WBase {
    @Override int kind() { return G.STATUS; }
    static void refresh(Context c) { G.refresh(c, G.STATUS); G.refresh(c, G.CASAL); }
}
