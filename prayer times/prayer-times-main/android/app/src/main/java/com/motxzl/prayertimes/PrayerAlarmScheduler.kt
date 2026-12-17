package com.motxzl.prayertimes

import android.app.AlarmManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import org.json.JSONArray
import java.util.Calendar

/** Schedules the next occurrence of each daily prayer reminder. */
object PrayerAlarmScheduler {
    private const val PREFS = "prayer_schedule"
    private const val KEY_REMINDERS = "reminders_json"
    private const val REQUEST_CODE_BASE = 7100
    private const val MAX_REMINDERS = 8

    fun schedule(context: Context, remindersJson: String, persist: Boolean = true) {
        cancel(context, clearSaved = false)
        if (persist) {
            context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
                .edit().putString(KEY_REMINDERS, remindersJson).apply()
        }

        val reminders = runCatching { JSONArray(remindersJson) }.getOrNull() ?: return
        val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as AlarmManager
        val now = System.currentTimeMillis()
        var adjustedPastReminders = false

        for (index in 0 until minOf(reminders.length(), MAX_REMINDERS)) {
            val reminder = reminders.optJSONObject(index) ?: continue
            var triggerAt = reminder.optLong("triggerAt", 0L)
            if (triggerAt <= 0L) continue
            if (triggerAt <= now) {
                val zone = runCatching {
                    java.time.ZoneId.of(reminder.optString("timezone").ifBlank {
                        java.time.ZoneId.systemDefault().id
                    })
                }.getOrDefault(java.time.ZoneId.systemDefault())
                var next = java.time.Instant.ofEpochMilli(triggerAt).atZone(zone).plusDays(1)
                while (next.toInstant().toEpochMilli() <= now) next = next.plusDays(1)
                triggerAt = next.toInstant().toEpochMilli()
                reminder.put("triggerAt", triggerAt)
                adjustedPastReminders = true
            }

            val intent = Intent(context, PrayerReminderReceiver::class.java).apply {
                putExtra(PrayerReminderReceiver.EXTRA_PRAYER_NAME, reminder.optString("name"))
                putExtra(PrayerReminderReceiver.EXTRA_PRAYER_TIME, reminder.optString("time"))
                putExtra(PrayerReminderReceiver.EXTRA_OFFSET, reminder.optInt("offset", 10))
                putExtra(PrayerReminderReceiver.EXTRA_SOUND, reminder.optBoolean("sound", true))
                putExtra(PrayerReminderReceiver.EXTRA_REQUEST_CODE, REQUEST_CODE_BASE + index)
                putExtra(PrayerReminderReceiver.EXTRA_TRIGGER_AT, triggerAt)
                putExtra(PrayerReminderReceiver.EXTRA_TIMEZONE, reminder.optString("timezone"))
            }
            val pendingIntent = PendingIntent.getBroadcast(
                context,
                REQUEST_CODE_BASE + index,
                intent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            alarmManager.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, triggerAt, pendingIntent)
        }
        if (adjustedPastReminders) {
            context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
                .edit().putString(KEY_REMINDERS, reminders.toString()).apply()
        }
    }

    fun cancel(context: Context, clearSaved: Boolean = true) {
        if (clearSaved) {
            context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
                .edit().remove(KEY_REMINDERS).apply()
        }
        val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as AlarmManager
        for (index in 0 until MAX_REMINDERS) {
            val pendingIntent = PendingIntent.getBroadcast(
                context,
                REQUEST_CODE_BASE + index,
                Intent(context, PrayerReminderReceiver::class.java),
                PendingIntent.FLAG_NO_CREATE or PendingIntent.FLAG_IMMUTABLE
            ) ?: continue
            alarmManager.cancel(pendingIntent)
            pendingIntent.cancel()
        }
    }

    fun restoreAfterReboot(context: Context) {
        val json = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
            .getString(KEY_REMINDERS, null) ?: return
        schedule(context, json, persist = false)
    }

    fun scheduleNextDay(context: Context, source: Intent) {
        val requestCode = source.getIntExtra(PrayerReminderReceiver.EXTRA_REQUEST_CODE, -1)
        val previousTrigger = source.getLongExtra(PrayerReminderReceiver.EXTRA_TRIGGER_AT, 0L)
        if (requestCode < REQUEST_CODE_BASE || requestCode >= REQUEST_CODE_BASE + MAX_REMINDERS ||
            previousTrigger <= 0L) return

        val zone = runCatching {
            java.time.ZoneId.of(source.getStringExtra(PrayerReminderReceiver.EXTRA_TIMEZONE)
                ?.takeIf { it.isNotBlank() } ?: java.time.ZoneId.systemDefault().id)
        }.getOrDefault(java.time.ZoneId.systemDefault())
        val nextTrigger = runCatching {
            var next = java.time.Instant.ofEpochMilli(previousTrigger).atZone(zone).plusDays(1)
            while (next.toInstant().toEpochMilli() <= System.currentTimeMillis()) {
                next = next.plusDays(1)
            }
            next.toInstant().toEpochMilli()
        }.getOrElse { previousTrigger + 86_400_000L }
        val nextIntent = Intent(context, PrayerReminderReceiver::class.java).apply {
            putExtras(source)
            putExtra(PrayerReminderReceiver.EXTRA_TRIGGER_AT, nextTrigger)
        }
        val pendingIntent = PendingIntent.getBroadcast(
            context,
            requestCode,
            nextIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
        val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as AlarmManager
        alarmManager.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, nextTrigger, pendingIntent)

        // Keep the persisted schedule in sync so a later reboot restores the
        // next occurrence rather than the already-fired original alarm.
        val prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
        val saved = runCatching { JSONArray(prefs.getString(KEY_REMINDERS, "[]")) }.getOrNull()
        val index = requestCode - REQUEST_CODE_BASE
        val reminder = saved?.optJSONObject(index)
        if (reminder != null) {
            reminder.put("triggerAt", nextTrigger)
            prefs.edit().putString(KEY_REMINDERS, saved.toString()).apply()
        }
    }
}
