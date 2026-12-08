import 'dart:async';

import 'package:firebase_core/firebase_core.dart';
import 'package:firebase_crashlytics/firebase_crashlytics.dart';
import 'package:firebase_messaging/firebase_messaging.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter/services.dart';

import 'config.dart';

/// Push alerts through Firebase Cloud Messaging. Each alert category is a Firebase topic; the server
/// (scripts/app/push.mjs) sends to a topic, so we never store anything about the user.
class Push {
  static bool ready = false;

  /// Where a tapped alert should open: {'route': 'job/tg-police'}, {'alert': 'ap-dsc-2026'} or {'url': '...'}.
  static final opened = StreamController<Map<String, dynamic>>.broadcast();
  static Map<String, dynamic>? initial;

  /// Alerts that arrive while the app is open: {'title', 'body', ...data}. The app shows a bar at the
  /// bottom and plays the chime, because Android shows no notification for the app on screen.
  static final received = StreamController<Map<String, dynamic>>.broadcast();
  static const _sound = MethodChannel('margdisha/sound');

  static bool get configured {
    if (kIsWeb || firebaseApiKey.isEmpty || firebaseProjectId.isEmpty) {
      return false;
    }
    return defaultTargetPlatform == TargetPlatform.iOS
        ? firebaseIosAppId.isNotEmpty
        : firebaseAndroidAppId.isNotEmpty;
  }

  /// Starts Firebase if this build has its settings. Without them the app works, just without alerts.
  static Future<void> init() async {
    if (!configured) return;
    try {
      await Firebase.initializeApp(
        options: FirebaseOptions(
          apiKey: firebaseApiKey,
          appId: defaultTargetPlatform == TargetPlatform.iOS
              ? firebaseIosAppId
              : firebaseAndroidAppId,
          messagingSenderId: firebaseSenderId,
          projectId: firebaseProjectId,
          iosBundleId: 'com.margdisha.app',
        ),
      );
      FlutterError.onError =
          FirebaseCrashlytics.instance.recordFlutterFatalError;
      PlatformDispatcher.instance.onError = (e, s) {
        FirebaseCrashlytics.instance.recordError(e, s, fatal: true);
        return true;
      };
      FirebaseMessaging.onMessageOpenedApp.listen((m) => opened.add(m.data));
      // iPhone: show the banner and play the sound even when the app is open.
      await FirebaseMessaging.instance
          .setForegroundNotificationPresentationOptions(
            alert: true,
            badge: true,
            sound: true,
          );
      FirebaseMessaging.onMessage.listen((m) {
        if (defaultTargetPlatform == TargetPlatform.android) {
          _sound.invokeMethod('chime').catchError((_) {});
        }
        received.add({
          ...m.data,
          'title': m.notification?.title ?? '',
          'body': m.notification?.body ?? '',
        });
      });
      initial = (await FirebaseMessaging.instance.getInitialMessage())?.data;
      ready = true;
    } catch (e) {
      debugPrint('Firebase not started: $e');
    }
  }

  /// Asks permission (Android 13+ and iPhone need it) and subscribes to the chosen categories.
  /// The topic subscriptions run in the background: each one is a network call that can take a
  /// while on a new phone, and nobody should wait on a screen for them.
  static Future<bool> enable(Set<String> chosen) async {
    if (!ready) return false;
    final s = await FirebaseMessaging.instance.requestPermission();
    if (s.authorizationStatus == AuthorizationStatus.denied) return false;
    unawaited(sync(chosen));
    return true;
  }

  /// On every start: if alerts are allowed on this phone, sign up for the chosen topics again. A sign-up
  /// that failed before (offline, slow Play services) or was lost after a reinstall is fixed this way.
  static Future<void> resync(Set<String> chosen) async {
    if (!ready) return;
    try {
      final s = await FirebaseMessaging.instance.getNotificationSettings();
      if (s.authorizationStatus == AuthorizationStatus.authorized ||
          s.authorizationStatus == AuthorizationStatus.provisional) {
        await sync(chosen);
      }
    } catch (e) {
      debugPrint('resync: $e');
    }
  }

  /// For Settings > Alert check: is Firebase running, are notifications allowed, and this phone's code
  /// (FCM token), which lets us send a test alert to this one phone.
  static Future<({bool ready, String permission, String? token})>
  check() async {
    if (!ready) return (ready: false, permission: 'unknown', token: null);
    try {
      final s = await FirebaseMessaging.instance.getNotificationSettings();
      // ignore: deprecated_member_use
      final token = await FirebaseMessaging.instance.getToken().timeout(
        const Duration(seconds: 15),
      );
      return (
        ready: true,
        permission: s.authorizationStatus.name,
        token: token,
      );
    } catch (e) {
      return (ready: true, permission: 'error: $e', token: null);
    }
  }

  /// Subscribes to the chosen topics. One that fails (offline) is skipped; the next sync retries it.
  static Future<void> sync(Set<String> chosen) async {
    if (!ready) return;
    final m = FirebaseMessaging.instance;
    Future<void> one(Future<void> Function() f) async {
      try {
        await f().timeout(const Duration(seconds: 20));
      } catch (e) {
        debugPrint('topic: $e');
      }
    }

    for (final t in topics.keys) {
      await one(
        () => chosen.contains(t)
            ? m.subscribeToTopic(t)
            : m.unsubscribeFromTopic(t),
      );
    }
    // Everyone gets the rare "all" alerts (very big news such as a new state-wide recruitment).
    await one(() => m.subscribeToTopic('all'));
  }
}
