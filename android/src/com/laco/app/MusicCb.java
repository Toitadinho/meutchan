package com.laco.app;

import android.media.MediaMetadata;
import android.media.session.MediaController;
import android.media.session.PlaybackState;

/* o player avisou que algo mudou: o MusicWatch espera assentar e lê */
public class MusicCb extends MediaController.Callback {
    final MusicWatch w;
    MusicCb(MusicWatch w) { this.w = w; }
    @Override public void onMetadataChanged(MediaMetadata m) { w.soon(2500); }
    @Override public void onPlaybackStateChanged(PlaybackState s) { w.soon(2500); }
    @Override public void onSessionDestroyed() { w.soon(2500); }
}
