package com.androidbutbetter.bottomline;

import android.Manifest;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.os.*;
import android.speech.*;
import android.speech.tts.*;
import java.util.*;

final class Voice implements RecognitionListener {
    private final Main host;
    private final Handler handler=new Handler(Looper.getMainLooper());
    private final Runnable start=this::startListening;
    private final TextToSpeech tts;
    private SpeechRecognizer recognizer;
    private boolean enabled,foreground,talking,ready,busy,asking;
    private int errors,utterance;
    private String queued;
    private float queuedVolume;

    Voice(Main host){
        this.host=host;
        tts=new TextToSpeech(host,status->handler.post(()->initialize(status)));
    }
    private void initialize(int status){
        ready=status==TextToSpeech.SUCCESS && tts.setLanguage(Locale.US)>=0;
        if(!ready){
            if(queued!=null)fail("English text-to-speech is unavailable.");
            return;
        }
        tts.setOnUtteranceProgressListener(new UtteranceProgressListener(){
            public void onStart(String id){}
            public void onDone(String id){handler.post(()->finishSpeech(id,false));}
            public void onError(String id){handler.post(()->finishSpeech(id,true));}
        });
        if(queued!=null) say(queued,queuedVolume);
    }
    private void finishSpeech(String id,boolean error){
        if(!id.equals(String.valueOf(utterance)))return;
        talking=false;
        if(error)fail("Speech playback failed. Check Android text-to-speech settings.");
        else schedule(350);
    }
    void say(String text,float volume){
        if(!enabled||!foreground)return;
        stopInput();
        if(volume<=0){schedule(300);return;}
        if(!ready){
            queued=text;
            queuedVolume=volume;
            handler.postDelayed(()->{if(queued!=null)fail("Text-to-speech is unavailable.");},4500);
            return;
        }
        queued=null;
        talking=true;
        Bundle options=new Bundle();
        options.putFloat(TextToSpeech.Engine.KEY_PARAM_VOLUME,volume);
        if(tts.speak(text,TextToSpeech.QUEUE_FLUSH,options,String.valueOf(++utterance))==TextToSpeech.ERROR)
            fail("Could not play speech.");
    }
    private boolean allowed(){
        return host.checkSelfPermission(Manifest.permission.RECORD_AUDIO)==PackageManager.PERMISSION_GRANTED;
    }
    void permissionResult(){
        asking=false;
        if(!allowed())fail("Allow microphone access in Android settings to use voice entry.");
        else schedule(300);
    }
    void enable(boolean on){
        enabled=on;
        if(!on){stop();return;}
        if(!allowed()&&!asking){
            asking=true;
            host.requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO},42);
        }else schedule(400);
    }
    private void fail(String message){
        enable(false);
        host.emit("speechFailure",message);
    }
    private void schedule(long delay){
        handler.removeCallbacks(start);
        if(enabled&&foreground&&!talking&&!busy&&!asking)handler.postDelayed(start,delay);
    }
    private void startListening(){
        if(!enabled||!foreground||talking||busy||!allowed())return;
        if(!SpeechRecognizer.isRecognitionAvailable(host)){
            fail("No Android speech recognition service. Install or enable one first.");
            return;
        }
        if(recognizer==null){
            recognizer=SpeechRecognizer.createSpeechRecognizer(host);
            recognizer.setRecognitionListener(this);
        }
        Intent intent=new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
        intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL,RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
        intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE,"en-US");
        intent.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS,1);
        busy=true;
        recognizer.startListening(intent);
    }
    private void stopInput(){
        handler.removeCallbacks(start);
        if(recognizer!=null&&busy)recognizer.cancel();
        busy=false;
    }
    private void stop(){
        stopInput();
        ++utterance;
        tts.stop();
        talking=false;
        queued=null;
    }
    void pause(){foreground=false;stop();}
    void resume(){foreground=true;schedule(400);}
    void close(){
        enabled=false;
        stop();
        handler.removeCallbacksAndMessages(null);
        if(recognizer!=null)recognizer.destroy();
        tts.shutdown();
    }
    @Override public void onResults(Bundle data){
        if(!busy)return;
        busy=false;
        errors=0;
        ArrayList<String> results=data.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
        if(enabled&&foreground&&results!=null&&!results.isEmpty())host.emit("hear",results.get(0));
        schedule(650);
    }
    @Override public void onError(int code){
        if(!busy)return;
        busy=false;
        if(code==SpeechRecognizer.ERROR_NO_MATCH||code==SpeechRecognizer.ERROR_SPEECH_TIMEOUT){
            errors=0;
            schedule(500);
        }else if(++errors<4)schedule(1200L*errors);
        else{errors=0;fail("Speech service stopped ("+code+"). Check your connection and microphone.");}
    }
    @Override public void onReadyForSpeech(Bundle params){}
    @Override public void onBeginningOfSpeech(){}
    @Override public void onRmsChanged(float level){}
    @Override public void onBufferReceived(byte[] data){}
    @Override public void onEndOfSpeech(){}
    @Override public void onPartialResults(Bundle results){}
    @Override public void onEvent(int event,Bundle params){}
}
