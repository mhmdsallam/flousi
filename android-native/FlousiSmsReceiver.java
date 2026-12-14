package com.flousi.app;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.provider.Telephony;
import android.telephony.SmsMessage;
import android.util.Log;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;

/**
 * Android BroadcastReceiver to intercept incoming Bank SMS messages in real time.
 */
public class FlousiSmsReceiver extends BroadcastReceiver {

    private static final String TAG = "FlousiSmsReceiver";
    private static final String WEBHOOK_URL = "http://192.168.1.13:3000/api/webhook/notification";

    @Override
    public void onReceive(Context context, Intent intent) {
        if (Telephony.Sms.Intents.SMS_RECEIVED_ACTION.equals(intent.getAction())) {
            SmsMessage[] messages = Telephony.Sms.Intents.getMessagesFromIntent(intent);
            if (messages != null) {
                for (SmsMessage sms : messages) {
                    String sender = sms.getDisplayOriginatingAddress();
                    String body = sms.getMessageBody();

                    Log.d(TAG, "SMS from " + sender + ": " + body);
                    sendToWebhook(sender, body);
                }
            }
        }
    }

    private void sendToWebhook(String sender, String body) {
        new Thread(() -> {
            try {
                URL url = new URL(WEBHOOK_URL);
                HttpURLConnection conn = (HttpURLConnection) url.openConnection();
                conn.setRequestMethod("POST");
                conn.setRequestProperty("Content-Type", "application/json; charset=UTF-8");
                conn.setDoOutput(true);

                String jsonBody = String.format(
                    "{\"sender\":\"%s\",\"text\":\"%s\"}",
                    sender.replace("\"", "\\\""),
                    body.replace("\"", "\\\"")
                );

                try (OutputStream os = conn.getOutputStream()) {
                    byte[] input = jsonBody.getBytes(StandardCharsets.UTF_8);
                    os.write(input, 0, input.length);
                }

                int code = conn.getResponseCode();
                Log.d(TAG, "SMS Webhook response code: " + code);
                conn.disconnect();
            } catch (Exception e) {
                Log.e(TAG, "Failed to send SMS to webhook", e);
            }
        }).start();
    }
}
