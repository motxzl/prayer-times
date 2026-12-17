package com.motxzl.prayertimes

import android.Manifest
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Build
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import androidx.core.content.ContextCompat

class PrayerReminderReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        // Re-arm the same reminder for its next daily occurrence.
        PrayerAlarmScheduler.scheduleNextDay(context, intent)
        if (!canPostNotifications(context)) return

        val prayerName = intent.getStringExtra(EXTRA_PRAYER_NAME).orEmpty().ifBlank { "Prayer" }
        val prayerTime = intent.getStringExtra(EXTRA_PRAYER_TIME).orEmpty()
        val offset = intent.getIntExtra(EXTRA_OFFSET, 10)
        val sound = intent.getBooleanExtra(EXTRA_SOUND, true)
        val title = intent.getStringExtra(EXTRA_TITLE) ?: "Prayer Reminder: $prayerName"

        val openAppIntent = Intent(context, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
        }
        val openAppPendingIntent = PendingIntent.getActivity(
            context,
            0,
            openAppIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        val body = intent.getStringExtra(EXTRA_BODY) ?: if (prayerTime.isBlank()) {
            "$offset minutes until $prayerName prayer."
        } else {
            "$offset minutes until $prayerName prayer ($prayerTime)."
        }

        val channelId = if (sound) CHANNEL_ID else SILENT_CHANNEL_ID
        val notification = NotificationCompat.Builder(context, channelId)
            .setSmallIcon(R.drawable.prayer_logo)
            .setContentTitle(title)
            .setContentText(body)
            .setStyle(NotificationCompat.BigTextStyle().bigText(body))
            .setContentIntent(openAppPendingIntent)
            .setAutoCancel(true)
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setSilent(!sound)
            .build()

        NotificationManagerCompat.from(context).notify(prayerName.hashCode(), notification)
    }

    private fun canPostNotifications(context: Context): Boolean {
        val runtimePermissionGranted = Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU ||
            ContextCompat.checkSelfPermission(
                context,
                Manifest.permission.POST_NOTIFICATIONS
            ) == PackageManager.PERMISSION_GRANTED

        return runtimePermissionGranted && NotificationManagerCompat.from(context).areNotificationsEnabled()
    }

    companion object {
        const val CHANNEL_ID = "prayer_reminders"
        const val SILENT_CHANNEL_ID = "prayer_reminders_silent"
        const val EXTRA_PRAYER_NAME = "prayer_name"
        const val EXTRA_PRAYER_TIME = "prayer_time"
        const val EXTRA_OFFSET = "offset"
        const val EXTRA_SOUND = "sound"
        const val EXTRA_TITLE = "title"
        const val EXTRA_BODY = "body"
        const val EXTRA_REQUEST_CODE = "request_code"
        const val EXTRA_TRIGGER_AT = "trigger_at"
        const val EXTRA_TIMEZONE = "timezone"
    }
}
