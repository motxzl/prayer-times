package com.motxzl.prayertimes

import android.app.AlarmManager
import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.text.format.DateFormat
import android.widget.RemoteViews
import java.time.Instant
import java.time.LocalDate
import java.time.ZoneId
import java.time.ZonedDateTime
import java.time.format.DateTimeFormatter
import java.time.format.FormatStyle
import java.util.Date

/**
 * AppWidgetProvider for displaying prayer times on the home screen.
 *
 * The widget reads the times the app last synced. MainActivity's
 * AndroidAppBridge.savePrayerWidgetData writes them to the "prayer_schedule"
 * SharedPreferences file, so the widget always shows the same location and
 * calculation method as the app.
 *
 * The widget also asks the system to refresh it at the next prayer time and at
 * midnight, because updatePeriodMillis alone is unreliable (it is batched in
 * Doze and can be hours late).
 */
class PrayerWidgetProvider : AppWidgetProvider() {

    override fun onReceive(context: Context, intent: Intent) {
        super.onReceive(context, intent)

        when (intent.action) {
            ACTION_REFRESH_WIDGET,
            Intent.ACTION_TIME_CHANGED,
            Intent.ACTION_TIMEZONE_CHANGED,
            Intent.ACTION_DATE_CHANGED -> updateAllWidgets(context)
        }
    }

    override fun onUpdate(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetIds: IntArray
    ) {
        for (appWidgetId in appWidgetIds) {
            updateAppWidget(context, appWidgetManager, appWidgetId)
        }
        scheduleNextRefresh(context)
    }

    override fun onEnabled(context: Context) {
        super.onEnabled(context)
        scheduleNextRefresh(context)
    }

    override fun onDisabled(context: Context) {
        super.onDisabled(context)
        cancelNextRefresh(context)
    }

    private fun updateAppWidget(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetId: Int
    ) {
        val views = RemoteViews(context.packageName, R.layout.prayer_widget_layout)
        val schedule = PrayerScheduleManager.getPrayerTimes(context)

        views.setTextViewText(R.id.prayer_fajr_time, schedule.fajr)
        views.setTextViewText(R.id.prayer_dhuhr_time, schedule.dhuhr)
        views.setTextViewText(R.id.prayer_asr_time, schedule.asr)
        views.setTextViewText(R.id.prayer_maghrib_time, schedule.maghrib)
        views.setTextViewText(R.id.prayer_isha_time, schedule.isha)

        highlightCurrentPrayer(views, schedule.currentPrayer())
        views.setTextViewText(R.id.widget_last_update, lastUpdateLabel(context, schedule))
        setupClickListeners(context, views)

        appWidgetManager.updateAppWidget(appWidgetId, views)
    }

    private fun setupClickListeners(context: Context, views: RemoteViews) {
        val openAppIntent = Intent(context, MainActivity::class.java)
        val openAppPendingIntent = PendingIntent.getActivity(
            context,
            0,
            openAppIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        val refreshIntent = Intent(context, PrayerWidgetProvider::class.java).apply {
            action = ACTION_REFRESH_WIDGET
        }
        val refreshPendingIntent = PendingIntent.getBroadcast(
            context,
            1,
            refreshIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        views.setOnClickPendingIntent(R.id.prayer_widget_container, openAppPendingIntent)
        views.setOnClickPendingIntent(R.id.widget_refresh_btn, refreshPendingIntent)
    }

    /**
     * Puts the rounded chip back on every row and paints the current prayer
     * green. setBackgroundColor(0) used to wipe the chip drawable for good.
     */
    private fun highlightCurrentPrayer(views: RemoteViews, currentPrayer: String) {
        views.setInt(R.id.prayer_fajr_item, "setBackgroundResource", R.drawable.widget_chip_background)
        views.setInt(R.id.prayer_dhuhr_item, "setBackgroundResource", R.drawable.widget_chip_background)
        views.setInt(R.id.prayer_asr_item, "setBackgroundResource", R.drawable.widget_chip_background)
        views.setInt(R.id.prayer_maghrib_item, "setBackgroundResource", R.drawable.widget_chip_background)
        views.setInt(R.id.prayer_isha_item, "setBackgroundResource", R.drawable.widget_chip_background)

        val currentItem = when (currentPrayer) {
            "Fajr" -> R.id.prayer_fajr_item
            "Dhuhr" -> R.id.prayer_dhuhr_item
            "Asr" -> R.id.prayer_asr_item
            "Maghrib" -> R.id.prayer_maghrib_item
            "Isha" -> R.id.prayer_isha_item
            else -> 0
        }

        if (currentItem != 0) {
            views.setInt(currentItem, "setBackgroundResource", R.drawable.widget_chip_highlight)
        }
    }

    /**
     * "Updated:" used to print the current clock time, so the widget claimed to
     * be fresh even when it was showing yesterday's times. Now it prints the
     * moment the app last synced.
     */
    private fun lastUpdateLabel(context: Context, schedule: PrayerTimesSchedule): String {
        if (!schedule.hasData() || schedule.updatedAt <= 0L) {
            return context.getString(R.string.widget_waiting_for_sync)
        }

        val zone = schedule.zone()
        val updated = Instant.ofEpochMilli(schedule.updatedAt).atZone(zone)
        val time = DateFormat.getTimeFormat(context).format(Date(schedule.updatedAt))
        val label = if (updated.toLocalDate() == LocalDate.now(zone)) {
            time
        } else {
            val date = updated.format(DateTimeFormatter.ofLocalizedDate(FormatStyle.SHORT))
            "$date $time"
        }
        return context.getString(R.string.last_update, label)
    }

    private fun scheduleNextRefresh(context: Context) {
        val schedule = PrayerScheduleManager.getPrayerTimes(context)
        val zone = schedule.zone()
        val now = ZonedDateTime.now(zone)

        val triggerAt = if (!schedule.hasData()) {
            now.plusMinutes(30).toInstant().toEpochMilli()
        } else {
            nextRefreshAt(schedule, now)
        }

        val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as AlarmManager
        alarmManager.setAndAllowWhileIdle(
            AlarmManager.RTC_WAKEUP,
            triggerAt,
            refreshAlarmIntent(context)
        )
    }

    /** Next prayer time today, or 00:05 tomorrow when today's prayers are done. */
    private fun nextRefreshAt(schedule: PrayerTimesSchedule, now: ZonedDateTime): Long {
        val zone = schedule.zone()
        val todayStart = now.toLocalDate().atStartOfDay(zone)
        val cutoff = now.plusSeconds(30)

        var nextMillis = Long.MAX_VALUE
        for (minutes in schedule.prayerMinutes()) {
            val at = todayStart.plusMinutes(minutes.toLong())
            if (at.isAfter(cutoff)) {
                val millis = at.toInstant().toEpochMilli()
                if (millis < nextMillis) nextMillis = millis
            }
        }

        val midnightMillis = now.toLocalDate().plusDays(1)
            .atStartOfDay(zone)
            .plusMinutes(5)
            .toInstant()
            .toEpochMilli()

        return minOf(nextMillis, midnightMillis)
    }

    private fun cancelNextRefresh(context: Context) {
        val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as AlarmManager
        val pendingIntent = PendingIntent.getBroadcast(
            context,
            REQUEST_REFRESH_ALARM,
            Intent(context, PrayerWidgetProvider::class.java).apply { action = ACTION_REFRESH_WIDGET },
            PendingIntent.FLAG_NO_CREATE or PendingIntent.FLAG_IMMUTABLE
        ) ?: return
        alarmManager.cancel(pendingIntent)
        pendingIntent.cancel()
    }

    private fun refreshAlarmIntent(context: Context): PendingIntent {
        val intent = Intent(context, PrayerWidgetProvider::class.java).apply {
            action = ACTION_REFRESH_WIDGET
        }
        return PendingIntent.getBroadcast(
            context,
            REQUEST_REFRESH_ALARM,
            intent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
    }

    companion object {
        private const val ACTION_REFRESH_WIDGET = "com.motxzl.prayertimes.action.REFRESH_WIDGET"
        private const val REQUEST_REFRESH_ALARM = 2

        fun updateAllWidgets(context: Context) {
            val appWidgetManager = AppWidgetManager.getInstance(context)
            val componentName = ComponentName(context, PrayerWidgetProvider::class.java)
            val appWidgetIds = appWidgetManager.getAppWidgetIds(componentName)
            if (appWidgetIds.isNotEmpty()) {
                PrayerWidgetProvider().onUpdate(context, appWidgetManager, appWidgetIds)
            }
        }
    }
}

/**
 * Prayer times as the app last synced them, plus when it synced them.
 */
data class PrayerTimesSchedule(
    val fajr: String,
    val dhuhr: String,
    val asr: String,
    val maghrib: String,
    val isha: String,
    val timezone: String,
    val updatedAt: Long
) {
    fun hasData(): Boolean = prayerMinutes().isNotEmpty()

    fun zone(): ZoneId = runCatching { ZoneId.of(timezone) }
        .getOrDefault(ZoneId.systemDefault())

    fun prayerMinutes(): List<Int> = listOf(fajr, dhuhr, asr, maghrib, isha)
        .mapNotNull { minutesOfDay(it) }

    /** Name of the prayer whose time has most recently passed, or "" when empty. */
    fun currentPrayer(): String {
        val entries = listOf(
            "Fajr" to fajr,
            "Dhuhr" to dhuhr,
            "Asr" to asr,
            "Maghrib" to maghrib,
            "Isha" to isha
        ).mapNotNull { (name, raw) ->
            minutesOfDay(raw)?.let { name to it }
        }

        if (entries.isEmpty()) return ""

        val now = ZonedDateTime.now(zone())
        val nowMinutes = now.hour * 60 + now.minute
        return entries.lastOrNull { it.second <= nowMinutes }?.first ?: entries.last().first
    }

    companion object {
        /** "05:13", "05:13 (EET)" and "5:13 PM" all become minutes after midnight. */
        fun minutesOfDay(raw: String?): Int? {
            val value = raw?.trim().orEmpty()
            if (value.isEmpty()) return null

            val head = value.substringBefore(" ").trim()
            val parts = head.split(":")
            var hour = parts.getOrNull(0)?.toIntOrNull() ?: return null
            val minute = parts.getOrNull(1)?.toIntOrNull() ?: return null

            val upper = value.uppercase()
            if (upper.contains("PM") && hour < 12) hour += 12
            if (upper.contains("AM") && hour == 12) hour = 0

            if (hour !in 0..23 || minute !in 0..59) return null
            return hour * 60 + minute
        }
    }
}

/** Reads the last schedule synced by the main app. */
object PrayerScheduleManager {
    private const val PREFS = "prayer_schedule"
    private const val EMPTY_TIME = "--:--"

    fun getPrayerTimes(context: Context): PrayerTimesSchedule {
        val prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
        return PrayerTimesSchedule(
            fajr = prefs.getString("fajr", null) ?: EMPTY_TIME,
            dhuhr = prefs.getString("dhuhr", null) ?: EMPTY_TIME,
            asr = prefs.getString("asr", null) ?: EMPTY_TIME,
            maghrib = prefs.getString("maghrib", null) ?: EMPTY_TIME,
            isha = prefs.getString("isha", null) ?: EMPTY_TIME,
            timezone = prefs.getString("timezone", null)?.takeIf { it.isNotBlank() }
                ?: ZoneId.systemDefault().id,
            updatedAt = prefs.getLong("updated_at", 0L)
        )
    }
}