package com.androidbutbetter.bottomline;

import android.app.AlertDialog;
import android.text.InputType;
import android.view.View;
import android.view.WindowManager;
import android.widget.EditText;
import java.io.*;
import java.net.URL;
import java.util.*;
import java.util.concurrent.*;
import javax.net.ssl.HttpsURLConnection;
import org.json.*;

// Only these native, user-initiated operations can use the network.
// The WebView still blocks network loads, and cannot supply a URL.
final class Connections {
    private final Main host;
    private final ExecutorService io=Executors.newSingleThreadExecutor();

    Connections(Main host){this.host=host;}
    void close(){io.shutdownNow();}
    private void send(String callback,int id,JSONObject data){
        try{data.put("idRequest",id);}catch(JSONException ex){return;}
        host.runOnUiThread(()->{
            if(!host.isDestroyed()&&!host.isFinishing())host.emit(callback,data.toString());
        });
    }
    private void error(String callback,int id,String message){
        JSONObject data=new JSONObject();
        try{data.put("error",message);}catch(JSONException ignored){}
        send(callback,id,data);
    }
    static JSONObject get(String address,String jwt)throws Exception{
        HttpsURLConnection connection=(HttpsURLConnection)new URL(address).openConnection();
        connection.setInstanceFollowRedirects(false);
        connection.setUseCaches(false);
        connection.setConnectTimeout(10000);
        connection.setReadTimeout(15000);
        connection.setRequestProperty("Accept","application/json");
        connection.setRequestProperty("User-Agent","Bottomline/0.3.0.0-voice-update (Android; https://github.com/theLifeModder/bottomline)");
        if(jwt!=null)connection.setRequestProperty("Authorization","Bearer "+jwt);
        try{
            if(connection.getResponseCode()!=200)throw new IOException("Request failed");
            try(InputStream stream=connection.getInputStream()){
                ByteArrayOutputStream body=new ByteArrayOutputStream();
                byte[] bytes=new byte[4096];
                int n;
                while((n=stream.read(bytes))!=-1){
                    if(body.size()+n>512*1024)throw new IOException("Response too large");
                    body.write(bytes,0,n);
                }
                return new JSONObject(body.toString("UTF-8"));
            }
        }finally{connection.disconnect();}
    }

    // A Drive token is entered outside the WebView and never persisted.
    void drive(int id,String external){
        if(!external.matches("[A-Za-z0-9._~-]{1,128}")||external.equals(".")||external.equals("..")){
            error("driveResult",id,"Check the external delivery ID.");
            return;
        }
        EditText token=new EditText(host);
        token.setHint("Temporary Drive JWT");
        token.setInputType(InputType.TYPE_CLASS_TEXT|InputType.TYPE_TEXT_VARIATION_PASSWORD);
        token.setImportantForAutofill(View.IMPORTANT_FOR_AUTOFILL_NO);
        token.setSaveEnabled(false);
        AlertDialog dialog=new AlertDialog.Builder(host).setTitle("DoorDash Drive")
            .setMessage("Look up "+external+" at openapi.doordash.com. Only use a short-lived token for your own Drive integration. Never enter a password or signing secret.")
            .setView(token)
            .setNegativeButton("Cancel",null)
            .setPositiveButton("Look up",(d,which)->{
                String jwt=token.getText().toString().trim();
                token.setText("");
                if(!jwt.matches("[a-zA-Z0-9_-]+\\.[a-zA-Z0-9_-]+\\.[a-zA-Z0-9_-]+")||jwt.length()>8192){
                    error("driveResult",id,"Supply a valid temporary Drive JWT.");
                    return;
                }
                io.execute(()->{
                    try{
                        JSONObject record=get("https://openapi.doordash.com/drive/v2/deliveries/"+external,jwt);
                        if(!external.equals(record.optString("external_delivery_id")))throw new IOException();
                        JSONObject safe=new JSONObject();
                        for(String key:new String[]{"external_delivery_id","delivery_status","pickup_business_name",
                            "pickup_address","dropoff_address","dropoff_contact_given_name","dropoff_contact_family_name",
                            "pickup_time_actual","dropoff_time_actual","pickup_time_estimated","dropoff_time_estimated",
                            "items","tip","currency","pickup_instructions","dropoff_instructions"}){
                            if(!record.isNull(key))safe.put(key,record.get(key));
                        }
                        send("driveResult",id,new JSONObject().put("record",safe));
                    }catch(Exception ex){
                        error("driveResult",id,"Drive lookup failed. Check your connection, token, permissions and external ID.");
                    }
                });
            }).create();
        dialog.getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE);
        dialog.show();
    }
}
