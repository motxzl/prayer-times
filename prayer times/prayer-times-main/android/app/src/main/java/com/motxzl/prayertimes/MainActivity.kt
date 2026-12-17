package com.motxzl.prayertimes

import android.Manifest
import android.app.AlarmManager
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.ActivityNotFoundException
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.view.ViewGroup
import android.webkit.GeolocationPermissions
import android.webkit.JavascriptInterface
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Toast
import androidx.activity.addCallback
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AppCompatActivity
import androidx.core.app.NotificationManagerCompat
import androidx.core.content.ContextCompat
import androidx.webkit.WebViewAssetLoader
import org.json.JSONArray

class MainActivity : AppCompatActivity() {
    private lateinit var assetLoader: WebViewAssetLoader
    private lateinit var webView: WebView

    private var pendingGeoOrigin: String? = null
    private var pendingGeoCallback: GeolocationPermissions.Callback? = null

    private val notificationPermissionLauncher =
        registerForActivityResult(ActivityResultContracts.RequestPermission()) { granted ->
            if (!granted) {
                Toast.makeText(this, R.string.notification_permission_denied, Toast.LENGTH_LONG).show()
            }
            webView.evaluateJavascript(
                "window.onPrayerTimesAndroidNotificationPermissionResult?.($granted); if (window.updateAlertsBadge) window.updateAlertsBadge();",
                null
            )
        }

    private val locationPermissionLauncher =
        registerForActivityResult(ActivityResultContracts.RequestMultiplePermissions()) { permissions ->
            val granted =
                permissions[Manifest.permission.ACCESS_FINE_LOCATION] == true ||
                    permissions[Manifest.permission.ACCESS_COARSE_LOCATION] == true

            val origin = pendingGeoOrigin
            if (origin != null) {
                pendingGeoCallback?.invoke(origin, granted, false)
            }

            if (!granted) {
                Toast.makeText(this, R.string.location_permission_denied, Toast.LENGTH_LONG).show()
            }

            clearPendingGeoRequest()
        }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        assetLoader = WebViewAssetLoader.Builder()
            .addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler(this))
            .build()

        webView = WebView(this).apply {
            layoutParams = ViewGroup.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT
            )
        }

        setContentView(webView)
        createNotificationChannel()
        configureWebView()

        onBackPressedDispatcher.addCallback(this) {
            if (webView.canGoBack()) {
                webView.goBack()
            } else {
                finish()
            }
        }

        if (savedInstanceState == null) {
            webView.loadUrl(APP_URL)
        } else {
            webView.restoreState(savedInstanceState)
        }
    }

    override fun onPause() {
        webView.onPause()
        super.onPause()
    }

    override fun onResume() {
        super.onResume()
        webView.onResume()
    }

    override fun onSaveInstanceState(outState: Bundle) {
        webView.saveState(outState)
        super.onSaveInstanceState(outState)
    }

    override fun onDestroy() {
        clearPendingGeoRequest()
        webView.apply {
            stopLoading()
            webChromeClient = null
            webViewClient = WebViewClient()
            removeJavascriptInterface("AndroidApp")
            destroy()
        }
        super.onDestroy()
    }

    private fun configureWebView() {
        WebView.setWebContentsDebuggingEnabled(BuildConfig.DEBUG)

        webView.addJavascriptInterface(AndroidAppBridge(), "AndroidApp")

        webView.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            databaseEnabled = true
            setGeolocationEnabled(true)
            loadsImagesAutomatically = true
            cacheMode = WebSettings.LOAD_DEFAULT
            mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
            allowFileAccess = false
            allowContentAccess = false
            builtInZoomControls = false
            displayZoomControls = false
            setSupportZoom(false)
            mediaPlaybackRequiresUserGesture = false
            userAgentString = "$userAgentString PrayerTimesAndroidApp/1.0"

            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                safeBrowsingEnabled = true
            }
        }

        webView.webViewClient = object : WebViewClient() {
            override fun shouldInterceptRequest(
                view: WebView,
                request: WebResourceRequest
            ) = assetLoader.shouldInterceptRequest(request.url)
                ?: super.shouldInterceptRequest(view, request)

            override fun shouldOverrideUrlLoading(
                view: WebView,
                request: WebResourceRequest
            ): Boolean {
                if (!request.isForMainFrame) {
                    return false
                }

                val url = request.url
                val isAppAssetUrl = url.scheme == "https" && url.host == APP_ASSET_HOST
                if (isAppAssetUrl) {
                    return false
                }

                return openExternal(url)
            }
        }

        webView.webChromeClient = object : WebChromeClient() {
            override fun onGeolocationPermissionsShowPrompt(
                origin: String?,
                callback: GeolocationPermissions.Callback?
            ) {
                if (origin.isNullOrBlank() || callback == null) {
                    return
                }

                if (hasLocationPermission()) {
                    callback.invoke(origin, true, false)
                    return
                }

                pendingGeoOrigin = origin
                pendingGeoCallback = callback
                locationPermissionLauncher.launch(
                    arrayOf(
                        Manifest.permission.ACCESS_FINE_LOCATION,
                        Manifest.permission.ACCESS_COARSE_LOCATION
                    )
                )
            }
        }
    }

    private fun hasLocationPermission(): Boolean {
        val fineGranted = ContextCompat.checkSelfPermission(
            this,
            Manifest.permission.ACCESS_FINE_LOCATION
        ) == PackageManager.PERMISSION_GRANTED
        val coarseGranted = ContextCompat.checkSelfPermission(
            this,
            Manifest.permission.ACCESS_COARSE_LOCATION
        ) == PackageManager.PERMISSION_GRANTED

        return fineGranted || coarseGranted
    }

    private fun clearPendingGeoRequest() {
        pendingGeoOrigin = null
        pendingGeoCallback = null
    }

    private fun openExternal(uri: Uri): Boolean {
        return try {
            startActivity(Intent(Intent.ACTION_VIEW, uri))
            true
        } catch (_: ActivityNotFoundException) {
            Toast.makeText(this, R.string.external_browser_missing, Toast.LENGTH_SHORT).show()
            true
        }
    }

    private fun hasNotificationPermission(): Boolean {
        val runtimePermissionGranted = Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU ||
            ContextCompat.checkSelfPermission(
                this,
                Manifest.permission.POST_NOTIFICATIONS
            ) == PackageManager.PERMISSION_GRANTED

        return runtimePermissionGranted && NotificationManagerCompat.from(this).areNotificationsEnabled()
    }

    private fun requestNotificationPermission(): Boolean {
        if (hasNotificationPermission()) return true

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            runOnUiThread {
                notificationPermissionLauncher.launch(Manifest.permission.POST_NOTIFICATIONS)
            }
            // The JavaScript bridge waits for the permission-result callback.
            return true
        }

        // On older Android versions notifications are controlled from app settings.
        return false
    }

    private fun createNotificationChannel() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return

        val manager = getSystemService(NotificationManager::class.java)
        val soundChannel = NotificationChannel(
            PrayerReminderReceiver.CHANNEL_ID,
            getString(R.string.notification_channel_name),
            NotificationManager.IMPORTANCE_HIGH
        ).apply {
            description = getString(R.string.notification_channel_description)
        }
        val silentChannel = NotificationChannel(
            PrayerReminderReceiver.SILENT_CHANNEL_ID,
            getString(R.string.notification_channel_name) + " (Silent)",
            NotificationManager.IMPORTANCE_HIGH
        ).apply {
            description = getString(R.string.notification_channel_description)
            setSound(null, null)
        }

        manager.createNotificationChannel(soundChannel)
        manager.createNotificationChannel(silentChannel)
    }

    private fun schedulePrayerReminders(remindersJson: String) {
        PrayerAlarmScheduler.schedule(this, remindersJson)
    }

    private fun cancelPrayerReminders() {
        PrayerAlarmScheduler.cancel(this)
    }

    private fun showTestNotification() {
        val intent = Intent(this, PrayerReminderReceiver::class.java).apply {
            putExtra(PrayerReminderReceiver.EXTRA_TITLE, getString(R.string.test_notification_title))
            putExtra(PrayerReminderReceiver.EXTRA_BODY, getString(R.string.test_notification_body))
            putExtra(PrayerReminderReceiver.EXTRA_SOUND, true)
        }
        sendBroadcast(intent)
    }

    private inner class AndroidAppBridge {
        @JavascriptInterface
        fun isAndroidApp(): Boolean = true

        @JavascriptInterface
        fun areNotificationsAllowed(): Boolean = hasNotificationPermission()

        @JavascriptInterface
        fun requestNotifications(): Boolean = requestNotificationPermission()

        @JavascriptInterface
        fun schedulePrayerReminders(remindersJson: String) {
            this@MainActivity.schedulePrayerReminders(remindersJson)
        }

        @JavascriptInterface
        fun cancelPrayerReminders() {
            this@MainActivity.cancelPrayerReminders()
        }

        @JavascriptInterface
        fun showTestNotification() {
            this@MainActivity.showTestNotification()
        }

        @JavascriptInterface
        fun savePrayerWidgetData(dataJson: String) {
            val data = runCatching { org.json.JSONObject(dataJson) }.getOrNull() ?: return
            this@MainActivity.getSharedPreferences("prayer_schedule", Context.MODE_PRIVATE).edit()
                .putString("fajr", data.optString("Fajr"))
                .putString("dhuhr", data.optString("Dhuhr"))
                .putString("asr", data.optString("Asr"))
                .putString("maghrib", data.optString("Maghrib"))
                .putString("isha", data.optString("Isha"))
                .putString("city", data.optString("city"))
                .putString("timezone", data.optString("timezone"))
                .putLong("updated_at", System.currentTimeMillis())
                .apply()
            runOnUiThread { PrayerWidgetProvider.updateAllWidgets(this@MainActivity) }
        }
    }

    companion object {
        private const val APP_ASSET_HOST = "appassets.androidplatform.net"
        private const val APP_URL = "https://$APP_ASSET_HOST/assets/index.html"
    }
}
