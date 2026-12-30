package com.androidbutbetter.bottomline;

import android.app.*;
import android.content.Intent;
import android.os.IBinder;
import java.lang.ref.WeakReference;

/** Owns recognition and playback for a loaded calculator, including while hidden. */
public final class VoiceService extends Service {
    private static final String CHANNEL="hands_free";
    private static final String STOP="stop";
    // Main-thread only. Only a loaded calculator receives transcripts.
    private static WeakReference<Main> client=new WeakReference<>(null);
    private static VoiceService active;
    private Voice voice;

    static void begin(Main main){
        if(client.get()==main&&active!=null)return;
        client=new WeakReference<>(main);
        try {
            main.startForegroundService(new Intent(main,VoiceService.class));
        } catch (IllegalStateException | SecurityException denied){
            client.clear();
            main.emit("speechFailure","Open Bottomline and allow microphone access to start listening.");
        }
    }
    static void end(Main main){
        if(client.get()!=main)return;
        client.clear();
        if(active!=null)active.shutdown();
    }
    static void speak(Main main,String text,float volume){
        if(client.get()==main&&active!=null&&active.voice!=null)active.voice.say(text,volume);
    }
    long silence(){
        Main main=client.get();
        return main==null?1500:main.silence;
    }
    static void finishInput(Main main){
        if(client.get()==main&&active!=null&&active.voice!=null)active.voice.finishInput();
    }
    void emit(String fn,String text){
        Main main=client.get();
        if(main!=null)main.emit(fn,text);
    }
    @Override public IBinder onBind(Intent intent){return null;}
    @Override public int onStartCommand(Intent intent,int flags,int id){
        if(STOP.equals(intent.getAction())||client.get()==null){
            emit("setMode","off");
            client.clear();
            shutdown();
            return START_NOT_STICKY;
        }
        NotificationManager nm=getSystemService(NotificationManager.class);
        nm.createNotificationChannel(new NotificationChannel(CHANNEL,"Hands-free mode",NotificationManager.IMPORTANCE_LOW));
        PendingIntent stop=PendingIntent.getService(this,1,new Intent(this,VoiceService.class).setAction(STOP),PendingIntent.FLAG_IMMUTABLE);
        PendingIntent open=PendingIntent.getActivity(this,2,new Intent(this,Main.class)
            .addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP|Intent.FLAG_ACTIVITY_CLEAR_TOP),PendingIntent.FLAG_IMMUTABLE);
        Notification notification=new Notification.Builder(this,CHANNEL)
            .setSmallIcon(android.R.drawable.ic_btn_speak_now)
            .setContentTitle("Bottomline is listening")
            .setContentText("Hands-free entry stays on when you switch apps.")
            .setContentIntent(open).setOngoing(true).setOnlyAlertOnce(true)
            .addAction(new Notification.Action.Builder(android.R.drawable.ic_media_pause,"Stop",stop).build())
            .build();
        try {
            startForeground(21,notification);
        } catch(SecurityException | IllegalStateException denied){
            emit("speechFailure","Start hands-free mode while Bottomline is visible.");
            client.clear();
            shutdown();
            return START_NOT_STICKY;
        }
        active=this;
        if(voice==null){
            voice=new Voice(this);
            voice.enable(true);
        }
        return START_NOT_STICKY;
    }
    private void release(){
        if(active==this)active=null;
        if(voice!=null){voice.close();voice=null;}
    }
    private void shutdown(){
        release();
        stopForeground(STOP_FOREGROUND_REMOVE);
        stopSelf();
    }
    @Override public void onDestroy(){
        release();
        super.onDestroy();
    }
}
