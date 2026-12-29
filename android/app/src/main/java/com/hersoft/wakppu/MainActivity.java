package com.hersoft.wakppu;

import android.content.Context;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;

// Full-screen landscape game: hide the status and navigation bars (swipe from the edge shows them
// for a moment) and keep the screen awake while playing.
public class MainActivity extends BridgeActivity {

    // 진행 저장(store.js). 웹뷰의 localStorage는 몇 초 모았다가 디스크에 쓰므로, 판을 깨자마자 앱을 밀어서 끄면 사라질 수 있다.
    // 여기서는 commit()으로 곧바로 디스크에 쓴다.
    public static class Store {
        private final SharedPreferences prefs;
        Store(Context c) { prefs = c.getSharedPreferences("wakppu", Context.MODE_PRIVATE); }
        @JavascriptInterface
        public String get(String key) { return prefs.getString(key, ""); }
        @JavascriptInterface
        public boolean put(String key, String value) { return prefs.edit().putString(key, value).commit(); }
    }

    // 페이지를 열기 전에 이어 놓아야 게임이 켜질 때부터 쓸 수 있다(뒤에 이으면 다음에 열 때에야 보인다)
    @Override
    protected void load() {
        WebView web = findViewById(com.getcapacitor.android.R.id.webview);
        if (web != null) web.addJavascriptInterface(new Store(getApplicationContext()), "WakppuStore");
        super.load();
    }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        hideBars();
        // 켜자마자 처음 화면의 음악과 로고 소리가 나도록, 첫 터치 전에도 소리를 허락한다
        if (this.bridge != null) this.bridge.getWebView().getSettings().setMediaPlaybackRequiresUserGesture(false);
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) hideBars();
    }

    private void hideBars() {
        WindowCompat.setDecorFitsSystemWindows(getWindow(), false);
        WindowInsetsControllerCompat c = WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
        c.hide(WindowInsetsCompat.Type.systemBars());
        c.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
    }
}
