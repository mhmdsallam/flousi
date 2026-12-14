package com.flousi.app;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import android.os.Bundle;
import android.telephony.SmsMessage;
import android.util.Log;
import java.util.Locale;

public class FlousiSmsReceiver extends BroadcastReceiver {

    private static final String TAG = "FlousiSms";

    @Override
    public void onReceive(Context context, Intent intent) {
        if (intent == null || intent.getAction() == null) return;

        if ("android.provider.Telephony.SMS_RECEIVED".equals(intent.getAction())) {
            try {
                Bundle bundle = intent.getExtras();
                if (bundle == null) return;

                Object[] pdus = (Object[]) bundle.get("pdus");
                String format = bundle.getString("format");
                if (pdus == null || pdus.length == 0) return;

                StringBuilder fullBody = new StringBuilder();
                String sender = "";

                for (Object pdu : pdus) {
                    SmsMessage message;
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                        message = SmsMessage.createFromPdu((byte[]) pdu, format);
                    } else {
                        message = SmsMessage.createFromPdu((byte[]) pdu);
                    }
                    if (message != null) {
                        if (sender.isEmpty()) {
                            sender = message.getDisplayOriginatingAddress();
                        }
                        fullBody.append(message.getDisplayMessageBody());
                    }
                }

                String combined = (sender.isEmpty() ? "" : sender + ": ") + fullBody.toString();
                Log.d(TAG, "SMS Received: " + combined);

                if (isFinancialSms(sender, combined)) {
                    Log.i(TAG, "Financial SMS detected: " + combined);
                    FlousiNotificationListener.savePendingEvent(context, combined);
                    MainActivity.onFinancialMessageReceived(combined);
                }
            } catch (Exception e) {
                Log.e(TAG, "Error parsing SMS: " + e.getMessage(), e);
            }
        }
    }

    private boolean isFinancialSms(String sender, String content) {
        String lowerSender = sender.toLowerCase(Locale.ROOT);
        String lowerContent = content.toLowerCase(Locale.ROOT);

        if (lowerSender.contains("vodafone") ||
            lowerSender.contains("vf-cash") ||
            lowerSender.contains("instapay") ||
            lowerSender.contains("orange") ||
            lowerSender.contains("etisalat") ||
            lowerSender.contains("cib") ||
            lowerSender.contains("nbe") ||
            lowerSender.contains("banquemisr") ||
            lowerSender.contains("qnb") ||
            lowerSender.contains("fawry") ||
            lowerSender.contains("telda") ||
            lowerSender.contains("bm")) {
            return true;
        }

        String[] keywords = new String[] {
            "تم استلام", "تم تحويل", "استلمت", "حولت",
            "إيداع", "ايداع", "سحب", "خصم", "شحن",
            "رصيدك الحالي", "رصيدك المتاح", "الرصيد المتبقي",
            "جنيه", "ج.م", "egp", "le",
            "transferred", "received", "credited", "debited"
        };

        for (String kw : keywords) {
            if (lowerContent.contains(kw)) {
                return true;
            }
        }

        return false;
    }
}
