package com.androidbutbetter.bottomline;

import android.accessibilityservice.AccessibilityService;
import android.os.Handler;
import android.view.accessibility.*;
import java.util.function.Consumer;

public final class OfferReader extends AccessibilityService {
    static volatile OfferReader instance;
    private Consumer<String> pending;
    private final Handler main = new Handler();
    private final Runnable timeout = () -> finishRead("");

    @Override public void onServiceConnected() { instance = this; }
    @Override public void onDestroy() {
        instance = null;
        cancel();
        super.onDestroy();
    }
    @Override public void onInterrupt() { cancel(); }
    void cancel() {
        pending = null;
        main.removeCallbacks(timeout);
    }
    void request(Consumer<String> callback) {
        cancel();
        pending = callback;
        main.postDelayed(timeout, 30000);
        scan();
    }
    private void finishRead(String text) {
        Consumer<String> callback = pending;
        cancel();
        if (callback != null) callback.accept(text);
    }
    @Override public void onAccessibilityEvent(AccessibilityEvent event) {
        if (pending != null) scan();
    }
    private void scan() {
        for (AccessibilityWindowInfo window : getWindows()) {
            if (window.getType()!=AccessibilityWindowInfo.TYPE_APPLICATION) continue;
            AccessibilityNodeInfo root = window.getRoot();
            if (root==null || !"com.doordash.driverapp".contentEquals(String.valueOf(root.getPackageName()))) continue;
            StringBuilder text = new StringBuilder();
            collect(root, text, 0);
            if (text.toString().matches("(?is).*(\\$\\s*[0-9]|customer name|delivery address|pickup address|accepted at|picked up at|delivered at|order id|drop.off address).*")) {
                finishRead(text.toString());
                return;
            }
        }
    }
    private void collect(AccessibilityNodeInfo node, StringBuilder text, int depth) {
        if (node==null || node.isPassword() || depth>40 || text.length()>16000) return;
        if (node.isVisibleToUser()) {
            CharSequence part = node.getText()!=null ? node.getText() : node.getContentDescription();
            if (part!=null) text.append(part).append('\n');
        }
        for (int i=0;i<node.getChildCount();i++) collect(node.getChild(i),text,depth+1);
    }
}
