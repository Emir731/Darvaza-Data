package com.emir731.darvazawatch;

import android.app.Activity;
import android.os.Bundle;

/** Retained temporarily as a migration reference; the launcher is the native Compose activity. */
final class LegacyWebViewActivity extends Activity {
    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        finish();
    }
}
