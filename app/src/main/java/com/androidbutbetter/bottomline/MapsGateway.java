package com.androidbutbetter.bottomline;

import android.content.*;
import android.location.Address;
import android.location.Geocoder;
import android.net.Uri;
import java.io.IOException;
import java.util.*;
import java.util.concurrent.*;
import org.json.*;

// The only native entry point for maps. Callers supply ordered stops, never URLs.
final class MapsGateway {
    private final Main host;
    private final ExecutorService io=Executors.newSingleThreadExecutor();
    private final RouteProvider provider;
    interface RouteProvider { JSONObject driving(JSONArray stops) throws Exception; }

    MapsGateway(Main host){
        this.host=host;
        provider=this::osrm;
    }
    void close(){io.shutdownNow();}
    private void reply(int id,JSONObject response){
        try{response.put("idRequest",id);}catch(JSONException ex){return;}
        host.runOnUiThread(()->{
            if(!host.isDestroyed()&&!host.isFinishing())host.emit("mapResult",response.toString());
        });
    }
    private void fail(int id,String error){
        try{reply(id,new JSONObject().put("error",error));}catch(JSONException ignored){}
    }

    void request(int id,String action,String json){
        try{
            JSONArray stops=new JSONArray(json);
            if(stops.length()>5||stops.length()<1)throw new JSONException("Stop count");
            for(int i=0;i<stops.length();i++){
                String value=stops.getString(i).trim();
                if(value.isEmpty()||value.length()>180)throw new JSONException("Invalid stop");
                stops.put(i,value);
            }
            if(action.equals("search")&&stops.length()==1)open(id,googleUrl(stops));
            else if(action.equals("directions")&&stops.length()>=2)open(id,googleUrl(stops));
            else if(action.equals("distance")&&stops.length()>=2)route(id,stops);
            else fail(id,"Check the map action and locations.");
        }catch(JSONException ex){fail(id,"Check each location.");}
    }

    private Uri googleUrl(JSONArray stops)throws JSONException{
        boolean search=stops.length()==1;
        Uri.Builder uri=Uri.parse("https://www.google.com/maps/"+(search?"search/":"dir/"))
            .buildUpon().appendQueryParameter("api","1");
        if(search)return uri.appendQueryParameter("query",stops.getString(0)).build();
        uri.appendQueryParameter("origin",stops.getString(0))
           .appendQueryParameter("destination",stops.getString(stops.length()-1))
           .appendQueryParameter("travelmode","driving");
        StringJoiner via=new StringJoiner("|");
        for(int i=1;i<stops.length()-1;i++)via.add(stops.getString(i));
        if(via.length()>0)uri.appendQueryParameter("waypoints",via.toString());
        return uri.build();
    }
    private void open(int id,Uri uri){
        if(uri.toString().length()>2048){fail(id,"Shorten the location descriptions.");return;}
        Intent intent=new Intent(Intent.ACTION_VIEW,uri);
        try{
            try{host.startActivity(intent.setPackage("com.google.android.apps.maps"));}
            catch(ActivityNotFoundException ex){host.startActivity(intent.setPackage(null));}
            reply(id,new JSONObject());
        }catch(ActivityNotFoundException|SecurityException ex){
            fail(id,"No maps app or browser is available.");
        }
    }

    // Geocoder may use a network provider. Raw coordinates bypass it entirely.
    private String point(String input,JSONArray names)throws IOException{
        String[] parts=input.split(",",-1);
        double lat,lon;
        if(parts.length==2&&parts[0].trim().matches("-?[0-9]+(\\.[0-9]+)?")
                          &&parts[1].trim().matches("-?[0-9]+(\\.[0-9]+)?")){
            lat=Double.parseDouble(parts[0].trim());
            lon=Double.parseDouble(parts[1].trim());
            names.put(input);
        }else{
            if(!Geocoder.isPresent())throw new IOException();
            List<Address> found=new Geocoder(host).getFromLocationName(input,1);
            if(found==null||found.isEmpty())throw new IOException();
            Address result=found.get(0);
            lat=result.getLatitude();
            lon=result.getLongitude();
            names.put(result.getAddressLine(0)==null?input:result.getAddressLine(0));
        }
        if(!(Math.abs(lat)<=90&&Math.abs(lon)<=180))throw new IOException();
        return String.format(Locale.US,"%.6f,%.6f",lon,lat);
    }
    private void route(int id,JSONArray stops){
        io.execute(()->{
            try{
                reply(id,provider.driving(stops));
            }catch(Exception ex){
                fail(id,"Couldn’t find a driving route. Check the addresses and network, try coordinates, or enter miles manually.");
            }
        });
    }


    private JSONObject osrm(JSONArray stops)throws Exception{
        JSONArray names=new JSONArray();

        StringJoiner path=new StringJoiner(";");
        for(int i=0;i<stops.length();i++){
            String value=stops.getString(i).trim();
            if(value.isEmpty()||value.length()>180||Thread.interrupted())throw new IOException();
            path.add(point(value,names));
        }
        JSONObject route=Connections.get("https://router.project-osrm.org/route/v1/driving/"+path+
            "?overview=false&steps=false&alternatives=false&radiuses="+String.join(";",Collections.nCopies(stops.length(),"500")),null);
        double meters=route.getJSONArray("routes").getJSONObject(0).getDouble("distance");
        if(meters<0||meters>160934400)throw new IOException();
        return new JSONObject().put("stops",names)
            .put("miles",String.format(Locale.US,"%.2f",meters/1609.344));
    }
}
