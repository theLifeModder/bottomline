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

    long silence=1500;
    private final Handler voiceClock=new Handler(Looper.getMainLooper());
    private Runnable deadline;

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
        @JavascriptInterface public void silenceMs(int ms){
            runOnUiThread(()->silence=Math.max(100,Math.min(60000,ms)));
        }
        // Android background WebView timers can be throttled. Only one deadline
        // is active at a time and the page ignores obsolete delivery tokens.
        @JavascriptInterface public void voiceTimer(int token,int ms){
            runOnUiThread(()->{
                if(deadline!=null)voiceClock.removeCallbacks(deadline);
                if(ms<0||isDestroyed())return;
                deadline=()->emit("voiceTimeout",Integer.toString(token));
                voiceClock.postDelayed(deadline,Math.min(65000,ms));
            });
        }
        @JavascriptInterface public void finishInput(){
            runOnUiThread(()->VoiceService.finishInput(Main.this));
        }
        @JavascriptInterface public void foreground(){
            runOnUiThread(()->{
                if(visible||isDestroyed())return;
                // Android can decline this request. The existing foreground
                // notification opens the same task at the requested destination.
                try {
                    startActivity(new Intent(Main.this,Main.class)
                        .addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP|Intent.FLAG_ACTIVITY_REORDER_TO_FRONT));
                }catch(ActivityNotFoundException|SecurityException ignored){}
                voiceClock.postDelayed(()->{
                    if(!visible&&listening)emit("foregroundBlocked","");
                },1000);
            });
        }
        @JavascriptInterface public void say(String text,float volume) {
            runOnUiThread(()->VoiceService.speak(Main.this,text,volume));
        }
        @JavascriptInterface public void bars(String status, boolean lightStatus, String navigation, boolean lightNavigation) {
            runOnUiThread(()->{
                getWindow().setStatusBarColor(Color.parseColor(status));
                getWindow().setNavigationBarColor(Color.parseColor(navigation));
                getWindow().getDecorView().setSystemUiVisibility(
                    (lightStatus ? View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR : 0) |
                    (lightNavigation ? View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR : 0));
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
        voiceClock.removeCallbacksAndMessages(null);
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
