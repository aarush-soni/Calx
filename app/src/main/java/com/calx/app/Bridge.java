package com.calx.app;

import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.view.HapticFeedbackConstants;
import android.view.View;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.widget.Toast;

import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;

/** Functions the web UI can call as window.HC.* */
public class Bridge {
    private final MainActivity act;

    Bridge(MainActivity a) {
        act = a;
    }

    @JavascriptInterface
    public void setBars(String color, boolean lightBars) {
        act.runOnUiThread(() -> {
            try {
                int c = Color.parseColor(color);
                act.getWindow().setStatusBarColor(c);
                act.getWindow().setNavigationBarColor(c);
                int f = View.SYSTEM_UI_FLAG_VISIBLE;
                if (lightBars) f |= View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
                act.getWindow().getDecorView().setSystemUiVisibility(f);
            } catch (Exception ignored) {
            }
        });
    }

    @JavascriptInterface
    public void keepAwake(boolean on) {
        act.runOnUiThread(() -> {
            if (on) act.getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            else act.getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        });
    }

    @JavascriptInterface
    public void haptic() {
        act.runOnUiThread(() -> act.getWindow().getDecorView()
                .performHapticFeedback(HapticFeedbackConstants.KEYBOARD_TAP));
    }

    @JavascriptInterface
    public void copy(String text) {
        act.runOnUiThread(() -> {
            ClipboardManager cm = (ClipboardManager) act.getSystemService(Context.CLIPBOARD_SERVICE);
            cm.setPrimaryClip(ClipData.newPlainText("Calx", text));
        });
    }

    @JavascriptInterface
    public void share(String text) {
        act.runOnUiThread(() -> {
            Intent i = new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, text);
            act.startActivity(Intent.createChooser(i, "Share"));
        });
    }

    @JavascriptInterface
    public void toast(String msg) {
        act.runOnUiThread(() -> Toast.makeText(act, msg, Toast.LENGTH_SHORT).show());
    }

    /** Downloads exchange rates (USD base) and hands them to window.calxRates(obj). */
    @JavascriptInterface
    public void fetchRates() {
        new Thread(() -> {
            try {
                HttpURLConnection c = (HttpURLConnection) new URL("https://open.er-api.com/v6/latest/USD").openConnection();
                c.setConnectTimeout(8000);
                c.setReadTimeout(8000);
                StringBuilder sb = new StringBuilder();
                try (BufferedReader r = new BufferedReader(new InputStreamReader(c.getInputStream()))) {
                    String line;
                    while ((line = r.readLine()) != null) sb.append(line);
                }
                JSONObject o = new JSONObject(sb.toString());
                String js = "window.calxRates&&window.calxRates(" + o.toString() + ")";
                act.runOnUiThread(() -> act.web.evaluateJavascript(js, null));
            } catch (Exception e) {
                act.runOnUiThread(() -> act.web.evaluateJavascript("window.calxRates&&window.calxRates(null)", null));
            }
        }).start();
    }
}
