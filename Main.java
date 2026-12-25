package com.thelifemodder.bottomline;

import android.app.Activity;
import android.os.Bundle;
import android.webkit.WebView;

public class Main extends Activity {
    private WebView app;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().setStatusBarColor(0xff111114);
        getWindow().setNavigationBarColor(0xff111114);
        app = new WebView(this);
        app.setBackgroundColor(0xff111114);
        app.getSettings().setJavaScriptEnabled(true);
        app.getSettings().setDomStorageEnabled(true);
        app.getSettings().setAllowFileAccess(false);
        app.getSettings().setAllowContentAccess(false);
        setContentView(app);
        app.loadUrl("file:///android_asset/index.html");
    }

    @Override public void onBackPressed() {
        app.evaluateJavascript("window.dismiss && dismiss()", result -> {
            if (!"true".equals(result)) finish();
        });
    }
}
