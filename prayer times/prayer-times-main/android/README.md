# PrayerTimes Android APK

The Android app packages the web experience inside a native Android shell. The complete UI is bundled into the APK, so Vercel is not required to load the app itself.

## Offline and online behavior

- The interface, styles, fonts, scripts, icons, and feature pages are bundled as local Android assets.
- The app restores the saved prayer schedule immediately when offline.
- When online, it preloads the current and following month's prayer calendars for the selected location and calculation settings.
- The live countdown continues locally from the cached calendar, including across a month boundary when the next month was synced.
- When connectivity returns, the app refreshes today's schedule and renews the calendar cache.
- GPS and Qibla location use Android/browser location and device orientation permissions.
- Prayer reminders use Android AlarmManager and native notifications, so they can fire after the app is closed. Each reminder schedules its next daily occurrence, and saved reminders are restored after device reboot. Android may defer inexact alarms under battery restrictions.
- The Android home-screen widget reads the latest synced prayer times saved by the app and refreshes when the schedule is updated.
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

## Offline limitation

The device must successfully sync the selected location and calculation method at least once while online. The app then keeps the current and next month cached. A newly selected location or calculation method needs an initial sync before its offline calendar is available. Android can defer inexact alarms because of battery optimization. The home-screen widget needs one successful app sync before it can show real prayer times.
