package com.laco.app;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import java.io.File;

/* entrega o APK baixado pro instalador do Android (content://com.laco.app.apk/upd.apk) */
public class ApkProvider extends ContentProvider {
    static File file(android.content.Context c) { File d = new File(c.getCacheDir(), "apk"); d.mkdirs(); return new File(d, "upd.apk"); }
    static Uri uri() { return Uri.parse("content://com.laco.app.apk/upd.apk"); }
    /* foto tirada pela câmera (Foto do dia): content://com.laco.app.apk/cam/<nome>.jpg */
    static File camFile(android.content.Context c, String n) { File d = new File(c.getCacheDir(), "cam"); d.mkdirs(); return new File(d, n); }
    static Uri camUri(String n) { return Uri.parse("content://com.laco.app.apk/cam/" + n); }
    File pick(Uri u) { java.util.List<String> s = u.getPathSegments();
        if (s.size() == 2 && "cam".equals(s.get(0)) && s.get(1).matches("[a-z0-9-]+\\.jpg")) return camFile(getContext(), s.get(1));
        return file(getContext()); }
    @Override public boolean onCreate() { return true; }
    @Override public String getType(Uri u) { return u.getPath() != null && u.getPath().endsWith(".jpg") ? "image/jpeg" : "application/vnd.android.package-archive"; }
    @Override public ParcelFileDescriptor openFile(Uri u, String mode) throws java.io.FileNotFoundException {
        File f = pick(u); boolean cam = f.getParentFile().getName().equals("cam");
        return ParcelFileDescriptor.open(f, cam ? ParcelFileDescriptor.parseMode(mode) : ParcelFileDescriptor.MODE_READ_ONLY);
    }
    @Override public Cursor query(Uri u, String[] p, String s, String[] a, String o) {
        File f = pick(u); MatrixCursor c = new MatrixCursor(new String[]{OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE});
        c.addRow(new Object[]{f.getName().endsWith(".jpg") ? f.getName() : "MeuTchan.apk", f.length()}); return c;
    }
    @Override public Uri insert(Uri u, ContentValues v) { return null; }
    @Override public int delete(Uri u, String s, String[] a) { return 0; }
    @Override public int update(Uri u, ContentValues v, String s, String[] a) { return 0; }
}
