package com.motxzl.prayertimes

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent

/** Restores the user's daily prayer alarms after Android restarts. */
class BootReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        if (intent.action == Intent.ACTION_BOOT_COMPLETED ||
            intent.action == Intent.ACTION_MY_PACKAGE_REPLACED) {
            PrayerAlarmScheduler.restoreAfterReboot(context)
        }
    }
}
