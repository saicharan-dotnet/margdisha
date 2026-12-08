package com.margdisha.margdisha

import android.app.NotificationChannel
import android.app.NotificationManager
import android.content.ContentResolver
import android.media.AudioAttributes
import android.media.RingtoneManager
import android.net.Uri
import android.os.Build
import android.os.Bundle
import io.flutter.embedding.android.FlutterActivity
import io.flutter.embedding.engine.FlutterEngine
import io.flutter.plugin.common.MethodChannel

class MainActivity : FlutterActivity() {
    private val chime: Uri
        get() = Uri.parse("${ContentResolver.SCHEME_ANDROID_RESOURCE}://$packageName/${R.raw.margdisha_sunrise}")

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        createAlertChannel()
    }

    /**
     * "Job alerts" channel: the MargDisha "Sunrise" tune (chosen by the user, Dec 2026), vibration, and a pop-up banner (high importance). Push alerts are
     * sent to it (channel_id job_alerts_sunrise in scripts/app/push.mjs). A channel's sound can't change after
     * it is made, so a new sound needs a new channel id.
     */
    private fun createAlertChannel() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return
        val manager = getSystemService(NotificationManager::class.java) ?: return
        OLD_CHANNELS.forEach { manager.deleteNotificationChannel(it) }
        if (manager.getNotificationChannel(CHANNEL) != null) return
        val channel = NotificationChannel(CHANNEL, "Job alerts", NotificationManager.IMPORTANCE_HIGH).apply {
            description = "New government jobs, exams and last dates"
            enableVibration(true)
            vibrationPattern = longArrayOf(0, 250, 120, 250)
            enableLights(true)
            setSound(
                chime,
                AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_NOTIFICATION)
                    .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                    .build(),
            )
        }
        manager.createNotificationChannel(channel)
    }

    /** Plays the chime when an alert arrives while the app is open (Android shows no banner then). */
    override fun configureFlutterEngine(flutterEngine: FlutterEngine) {
        super.configureFlutterEngine(flutterEngine)
        MethodChannel(flutterEngine.dartExecutor.binaryMessenger, "margdisha/sound").setMethodCallHandler { call, result ->
            if (call.method == "chime") {
                try {
                    RingtoneManager.getRingtone(applicationContext, chime)?.play()
                } catch (_: Exception) {
                }
                result.success(null)
            } else {
                result.notImplemented()
            }
        }
    }

    companion object {
        const val CHANNEL = "job_alerts_sunrise"

        /** Earlier channels (their sound can't change), removed so Settings shows one "Job alerts". */
        val OLD_CHANNELS = listOf("job_alerts")
    }
}
