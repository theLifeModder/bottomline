package com.androidbutbetter.bottomline;

import android.app.Activity;
import android.content.*;
import android.graphics.Color;
import android.net.Uri;
import android.os.*;
import android.provider.Settings;
import android.view.View;
import android.webkit.*;
import org.json.JSONObject;

public class Main extends Activity {
    private WebView app;
    private final MapsGateway maps=new MapsGateway(this);
    private final Connections connections=new Connections(this);
    private boolean listening, requesting, visible;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        app = new WebView(this);
        app.setBackgroundColor(0xff111114);
        app.getSettings().setJavaScriptEnabled(true);
        app.getSettings().setDomStorageEnabled(true);
        app.getSettings().setAllowFileAccess(false);
        app.getSettings().setAllowContentAccess(false);
        app.getSettings().setBlockNetworkLoads(true);
        app.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest request){
                return true;
            }
        });

        app.addJavascriptInterface(new Bridge(),"Device");
        setContentView(app);
        app.loadUrl("file:///android_asset/index.html");
    }

    void emit(String fn,String text) {
        if(!isDestroyed()) app.evaluateJavascript(fn+"("+JSONObject.quote(text)+")",null);
    }

    public final class Bridge {
        @JavascriptInterface public void listen(boolean enabled) {
            runOnUiThread(()->{
                if(isDestroyed()||listening==enabled)return;
                listening=enabled;
                if(enabled)startMic();
                else VoiceService.end(Main.this);
            });
        }
        @JavascriptInterface public void say(String text,float volume) {
            runOnUiThread(()->VoiceService.speak(Main.this,text,volume));
        }
        @JavascriptInterface public void bars(String color,boolean light) {
            runOnUiThread(()->{
                int rgb=Color.parseColor(color);
                getWindow().setStatusBarColor(rgb);
                getWindow().setNavigationBarColor(rgb);
                getWindow().getDecorView().setSystemUiVisibility(light?
                    View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR|View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR:0);
            });
        }
        @JavascriptInterface public void email(String address,String code) {
            runOnUiThread(()->{
                String body="Return to Bottomline on this phone. Open Reset password, choose Use existing code and enter "+code+". Expires in 24 hours. Do not share this code.";
                Uri uri=Uri.parse("mailto:"+Uri.encode(address,"@")+"?subject=Bottomline%20password%20reset&body="+Uri.encode(body));
                try { startActivity(new Intent(Intent.ACTION_SENDTO,uri)); }
                catch(ActivityNotFoundException e){emit("notify","No email app available. Set one up and request a new code.");}
            });
        }
        @JavascriptInterface public void mapsRequest(int id,String action,String stops) {
            runOnUiThread(()->maps.request(id,action,stops));
        }
        @JavascriptInterface public void drive(int id,String deliveryId) {
            runOnUiThread(()->connections.drive(id,deliveryId));
        }
        @JavascriptInterface public void access() {
            runOnUiThread(()->startActivity(new Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS)));
        }
        @JavascriptInterface public boolean readOffer() {
            OfferReader reader=OfferReader.instance;
            if(reader==null)return false;
            runOnUiThread(()->reader.request(text->emit("previewOffer",text)));
            return true;
        }
        @JavascriptInterface public void cancelRead() {
            runOnUiThread(()->{
                if(OfferReader.instance!=null)OfferReader.instance.cancel();
            });
        }
    }
    private boolean granted(String permission){
        return checkSelfPermission(permission)==android.content.pm.PackageManager.PERMISSION_GRANTED;
    }
    private void startMic(){
        if(!visible||requesting||!listening)return;
        String mic=android.Manifest.permission.RECORD_AUDIO;
        String alerts=android.Manifest.permission.POST_NOTIFICATIONS;
        boolean askAlerts=Build.VERSION.SDK_INT>=33&&!granted(alerts)
            &&!getPreferences(0).getBoolean("askedAlerts",false);
        if(!granted(mic)||askAlerts){
            requesting=true;
            if(askAlerts)getPreferences(0).edit().putBoolean("askedAlerts",true).apply();
            requestPermissions(askAlerts?new String[]{mic,alerts}:new String[]{mic},42);
            return;
        }
        VoiceService.begin(this);
    }
    @Override public void onRequestPermissionsResult(int code,String[] permissions,int[] grants) {
        super.onRequestPermissionsResult(code,permissions,grants);
        if(code!=42)return;
        requesting=false;
        if(!granted(android.Manifest.permission.RECORD_AUDIO)){
            listening=false;
            emit("speechFailure","Allow microphone access in Android settings to use voice entry.");
        }else startMic();
    }
    @Override protected void onResume(){super.onResume();visible=true;startMic();}
    @Override protected void onPause(){visible=false;super.onPause();}
    @Override protected void onDestroy(){
        VoiceService.end(this);
        if(OfferReader.instance!=null)OfferReader.instance.cancel();
        maps.close();
        connections.close();
        app.destroy();
        super.onDestroy();
    }
    @Override public void onBackPressed() {
        app.evaluateJavascript("window.dismiss && dismiss()", result -> {
            if (!"true".equals(result)) finish();
        });
    }
}
