# PrayerTimes Android APK

The Android app packages the web experience inside a native Android shell. The complete UI is bundled into the APK, so Vercel is not required to load the app itself.

## Offline and online behavior

- The interface, styles, fonts, scripts, icons, and feature pages are bundled as local Android assets.
- Today's last successfully synced prayer schedule is restored immediately from local storage when offline.
- The live countdown continues locally using the saved schedule.
- When connectivity returns, the app refreshes prayer times from Aladhan.
- GPS and Qibla location use Android/browser location and device orientation permissions.
- Prayer reminders use Android AlarmManager and native notifications, so they can fire after the app is closed. Android may defer inexact alarms under battery restrictions.
- Web/PWA install prompts and browser service-worker registration are disabled inside the APK.

## Build locally

Open this `android/` folder in Android Studio with JDK 17 and Android SDK Platform 34 installed.

Or install Gradle 8.7 and run from this directory:

```bash
gradle assembleDebug
```

The APK is generated at:

`app/build/outputs/apk/debug/app-debug.apk`

## Automated APK build

The repository workflow `.github/workflows/android-apk.yml` builds a debug APK on pushes to the Android offline-first feature branch and uploads it as a downloadable workflow artifact.

## Current offline limitation

Offline prayer times require at least one successful sync for the current date and selected location/calculation settings. If the date changes while the device remains offline, connect once to refresh the new day's schedule. The next reliability improvement is a preloaded monthly calendar for longer offline periods.
