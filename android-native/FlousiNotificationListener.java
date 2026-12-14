package com.flousi.app;

import android.service.notification.NotificationListenerService;
import android.service.notification.StatusBarNotification;
import android.app.Notification;
import android.os.Bundle;
import android.util.Log;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;

/**
 * Android NotificationListenerService to intercept InstaPay, Vodafone Cash,
 * and Bank push notifications in real time.
 */
public class FlousiNotificationListener extends NotificationListenerService {

    private static final String TAG = "FlousiNotification";
    // Change this to your PC's IP or cloud server
    private static final String WEBHOOK_URL = "http://192.168.1.13:3000/api/webhook/notification";

    @Override
    public void onNotificationPosted(StatusBarNotification sbn) {
        String packageName = sbn.getPackageName();
        Notification notification = sbn.getNotification();
        if (notification == null || notification.extras == null) return;

        Bundle extras = notification.extras;
        String title = extras.getString(Notification.EXTRA_TITLE, "");
        CharSequence textChar = extras.getCharSequence(Notification.EXTRA_TEXT);
        String text = textChar != null ? textChar.toString() : "";

        // Check relevant financial packages or keywords
        boolean isFinancial = packageName.contains("instapay") ||
                              packageName.contains("myservices") || // Vodafone Cash
                              packageName.contains("bank") ||
                              text.contains("جم") ||
                              text.contains("جنيه") ||
                              text.contains("EGP") ||
                              text.contains("تحويل") ||
                              text.contains("خصم") ||
                              text.contains("إيداع");

        if (isFinancial && !text.isEmpty()) {
            Log.d(TAG, "Financial notification detected from " + packageName + ": " + text);
            sendToWebhook(packageName, title, text);
        }
    }

    private void sendToWebhook(String app, String title, String text) {
        new Thread(() -> {
            try {
                URL url = new URL(WEBHOOK_URL);
                HttpURLConnection conn = (HttpURLConnection) url.openConnection();
                conn.setRequestMethod("POST");
                conn.setRequestProperty("Content-Type", "application/json; charset=UTF-8");
                conn.setDoOutput(true);

                String jsonBody = String.format(
                    "{\"app\":\"%s\",\"title\":\"%s\",\"text\":\"%s\"}",
                    app.replace("\"", "\\\""),
                    title.replace("\"", "\\\""),
                    text.replace("\"", "\\\"")
                );

                try (OutputStream os = conn.getOutputStream()) {
                    byte[] input = jsonBody.getBytes(StandardCharsets.UTF_8);
                    os.write(input, 0, input.length);
                }

                int code = conn.getResponseCode();
                Log.d(TAG, "Webhook response code: " + code);
                conn.disconnect();
            } catch (Exception e) {
                Log.e(TAG, "Failed to send notification to webhook", e);
            }
        }).start();
    }
}
