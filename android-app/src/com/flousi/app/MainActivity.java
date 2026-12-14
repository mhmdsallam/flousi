package com.flousi.app;

import android.app.Activity;
import android.os.Bundle;
import android.os.Build;
import android.content.Intent;
import android.content.Context;
import android.content.ComponentName;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.provider.Settings;
import android.text.TextUtils;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.JavascriptInterface;
import android.view.View;
import android.view.Window;
import android.view.WindowManager;
import android.graphics.Color;

public class MainActivity extends Activity {

    private static MainActivity sInstance;
    private WebView mWebView;
    private static final String APP_URL = "https://cash-eta-one.vercel.app";
    private static final int SMS_PERMISSION_REQUEST_CODE = 1001;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        sInstance = this;

        // Dark status & navigation bar
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
            Window window = getWindow();
            window.addFlags(WindowManager.LayoutParams.FLAG_DRAWS_SYSTEM_BAR_BACKGROUNDS);
            window.setStatusBarColor(Color.parseColor("#0d1117"));
            window.setNavigationBarColor(Color.parseColor("#0d1117"));
        }

        mWebView = new WebView(this);
        setContentView(mWebView);

        WebSettings ws = mWebView.getSettings();
        ws.setJavaScriptEnabled(true);
        ws.setDomStorageEnabled(true);
        ws.setDatabaseEnabled(true);
        ws.setCacheMode(WebSettings.LOAD_DEFAULT);
        ws.setAllowFileAccess(true);
        ws.setAllowContentAccess(true);
        ws.setUseWideViewPort(true);
        ws.setLoadWithOverviewMode(true);
        ws.setSupportZoom(false);
        ws.setUserAgentString(ws.getUserAgentString() + " FlousiNativeAndroid/1.0");

        mWebView.setBackgroundColor(Color.parseColor("#0d1117"));
        mWebView.setWebViewClient(new WebViewClient() {
            @Override
            public void onPageFinished(WebView view, String url) {
                super.onPageFinished(view, url);
                dispatchPendingEvents();
            }
        });
        mWebView.setWebChromeClient(new WebChromeClient());

        // Native JS Bridge
        mWebView.addJavascriptInterface(new FlousiBridge(this), "AndroidBridge");

        // Handle intent if launched with data
        handleIntent(getIntent());

        mWebView.loadUrl(APP_URL);
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        handleIntent(intent);
    }

    @Override
    protected void onResume() {
        super.onResume();
        dispatchPendingEvents();
    }

    private void handleIntent(Intent intent) {
        if (intent == null) return;
        String autoMsg = intent.getStringExtra("auto_msg");
        if (autoMsg != null && !autoMsg.isEmpty()) {
            deliverNotificationToWeb(autoMsg);
        }
    }

    public static void onFinancialMessageReceived(String text) {
        if (sInstance != null && sInstance.mWebView != null) {
            sInstance.runOnUiThread(() -> sInstance.deliverNotificationToWeb(text));
        }
    }

    private void dispatchPendingEvents() {
        if (mWebView == null) return;
        try {
            String pending = FlousiNotificationListener.popPendingEvents(this);
            if (pending != null && !pending.isEmpty()) {
                String[] items = pending.split("###FLOUSI_SPLIT###");
                for (String item : items) {
                    if (!item.trim().isEmpty()) {
                        deliverNotificationToWeb(item.trim());
                    }
                }
            }
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    private void deliverNotificationToWeb(String rawText) {
        try {
            String safeText = rawText.replace("\\", "\\\\")
                                     .replace("\"", "\\\"")
                                     .replace("\n", "\\n")
                                     .replace("\r", "");
            String js = "if (window.handleIncomingAndroidNotification) { window.handleIncomingAndroidNotification(\"" + safeText + "\"); }";
            mWebView.evaluateJavascript(js, null);
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    @Override
    public void onBackPressed() {
        if (mWebView != null && mWebView.canGoBack()) {
            mWebView.goBack();
        } else {
            super.onBackPressed();
        }
    }

    public class FlousiBridge {
        private final Context mContext;

        public FlousiBridge(Context context) {
            mContext = context;
        }

        @JavascriptInterface
        public boolean isNativeApp() {
            return true;
        }

        @JavascriptInterface
        public boolean isNotificationServiceEnabled() {
            String pkgName = mContext.getPackageName();
            final String flat = Settings.Secure.getString(mContext.getContentResolver(), "enabled_notification_listeners");
            if (!TextUtils.isEmpty(flat)) {
                final String[] names = flat.split(":");
                for (String name : names) {
                    final ComponentName cn = ComponentName.unflattenFromString(name);
                    if (cn != null && TextUtils.equals(pkgName, cn.getPackageName())) {
                        return true;
                    }
                }
            }
            return false;
        }

        @JavascriptInterface
        public void openNotificationSettings() {
            try {
                Intent intent = new Intent("android.settings.ACTION_NOTIFICATION_LISTENER_SETTINGS");
                intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                mContext.startActivity(intent);
            } catch (Exception e) {
                e.printStackTrace();
            }
        }

        @JavascriptInterface
        public void openAppDetailsSettings() {
            try {
                Intent intent = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS);
                intent.setData(Uri.fromParts("package", mContext.getPackageName(), null));
                intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                mContext.startActivity(intent);
            } catch (Exception e) {
                e.printStackTrace();
            }
        }

        @JavascriptInterface
        public boolean isSmsPermissionGranted() {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                return mContext.checkSelfPermission(android.Manifest.permission.RECEIVE_SMS) == PackageManager.PERMISSION_GRANTED;
            }
            return true;
        }

        @JavascriptInterface
        public void requestSmsPermissions() {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M && sInstance != null) {
                sInstance.requestPermissions(
                    new String[]{android.Manifest.permission.RECEIVE_SMS, android.Manifest.permission.READ_SMS},
                    SMS_PERMISSION_REQUEST_CODE
                );
            }
        }

        @JavascriptInterface
        public void checkPendingEvents() {
            runOnUiThread(() -> dispatchPendingEvents());
        }
    }
}
