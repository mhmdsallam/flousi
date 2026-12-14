package com.flousi.app;

import android.app.Notification;
import android.content.Context;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.service.notification.NotificationListenerService;
import android.service.notification.StatusBarNotification;
import android.util.Log;
import java.util.Locale;

public class FlousiNotificationListener extends NotificationListenerService {

    private static final String TAG = "FlousiNotif";
    private static final String PREFS_NAME = "FlousiPendingEvents";
    private static final String KEY_PENDING = "pending_messages";

    @Override
    public void onNotificationPosted(StatusBarNotification sbn) {
        if (sbn == null || sbn.getNotification() == null) return;

        try {
            String pkg = sbn.getPackageName();
            if (pkg == null) pkg = "";

            // Ignore our own notifications
            if (pkg.equals(getPackageName())) return;

            Notification notification = sbn.getNotification();
            Bundle extras = notification.extras;
            if (extras == null) return;

            CharSequence titleCs = extras.getCharSequence(Notification.EXTRA_TITLE);
            CharSequence textCs = extras.getCharSequence(Notification.EXTRA_TEXT);
            CharSequence bigTextCs = extras.getCharSequence(Notification.EXTRA_BIG_TEXT);

            String title = titleCs != null ? titleCs.toString() : "";
            String text = textCs != null ? textCs.toString() : "";
            String bigText = bigTextCs != null ? bigTextCs.toString() : "";

            String body = !bigText.isEmpty() ? bigText : text;
            if (title.isEmpty() && body.isEmpty()) return;

            String combined = (title + " - " + body).trim();
            Log.d(TAG, "Notification received from " + pkg + ": " + combined);

            if (isFinancialNotification(pkg, combined)) {
                Log.i(TAG, "Financial notification detected! Forwarding to Flousi Web: " + combined);
                savePendingEvent(this, combined);
                MainActivity.onFinancialMessageReceived(combined);
            }
        } catch (Exception e) {
            Log.e(TAG, "Error handling notification: " + e.getMessage(), e);
        }
    }

    private boolean isFinancialNotification(String pkg, String content) {
        String lowerPkg = pkg.toLowerCase(Locale.ROOT);
        String lowerContent = content.toLowerCase(Locale.ROOT);

        // Check well-known Egyptian financial app packages
        if (lowerPkg.contains("instapay") ||
            lowerPkg.contains("vodafone") ||
            lowerPkg.contains("orange") ||
            lowerPkg.contains("etisalat") ||
            lowerPkg.contains("cib") ||
            lowerPkg.contains("nbe") ||
            lowerPkg.contains("banquemisr") ||
            lowerPkg.contains("qnb") ||
            lowerPkg.contains("telda") ||
            lowerPkg.contains("klivvr") ||
            lowerPkg.contains("fawry") ||
            lowerPkg.contains("telecomegypt")) {
            return true;
        }

        // Keywords detection in Arabic & English
        String[] keywords = new String[] {
            "instapay", "إنستاباي", "انستاباي",
            "vodafone cash", "فودافون كاش",
            "orange cash", "أورنج كاش", "اورنج كاش",
            "etisalat cash", "اتصالات كاش",
            "we pay", "وي باي",
            "تم استلام", "تم تحويل", "استلمت", "حولت",
            "إيداع", "ايداع", "سحب", "خصم", "شحن",
            "رصيدك الحالي", "رصيدك المتاح", "الرصيد المتبقي",
            "جنيه", "ج.م", "egp", "le",
            "transferred", "received", "credited", "debited",
            "fawry", "فوري", "البنك الأهلي", "بنك مصر", "cib"
        };

        for (String kw : keywords) {
            if (lowerContent.contains(kw)) {
                return true;
            }
        }

        return false;
    }

    public static synchronized void savePendingEvent(Context context, String message) {
        try {
            SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
            String existing = prefs.getString(KEY_PENDING, "");
            String updated = existing.isEmpty() ? message : existing + "###FLOUSI_SPLIT###" + message;
            prefs.edit().putString(KEY_PENDING, updated).apply();
        } catch (Exception e) {
            Log.e(TAG, "Error saving pending event", e);
        }
    }

    public static synchronized String popPendingEvents(Context context) {
        try {
            SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
            String existing = prefs.getString(KEY_PENDING, "");
            if (!existing.isEmpty()) {
                prefs.edit().remove(KEY_PENDING).apply();
            }
            return existing;
        } catch (Exception e) {
            Log.e(TAG, "Error popping pending events", e);
            return "";
        }
    }
}
