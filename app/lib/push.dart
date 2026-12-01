import 'dart:async';

import 'package:firebase_core/firebase_core.dart';
import 'package:firebase_crashlytics/firebase_crashlytics.dart';
import 'package:firebase_messaging/firebase_messaging.dart';
import 'package:flutter/foundation.dart';

import 'config.dart';

/// Push alerts through Firebase Cloud Messaging. Each alert category is a Firebase topic; the server
/// (scripts/app/push.mjs) sends to a topic, so we never store anything about the user.
class Push {
  static bool ready = false;

  /// Where a tapped alert should open: {'route': 'job/tg-police'}, {'alert': 'ap-dsc-2026'} or {'url': '...'}.
  static final opened = StreamController<Map<String, dynamic>>.broadcast();
  static Map<String, dynamic>? initial;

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
      initial = (await FirebaseMessaging.instance.getInitialMessage())?.data;
      ready = true;
    } catch (e) {
      debugPrint('Firebase not started: $e');
    }
  }

  /// Asks permission (Android 13+ and iPhone need it) and subscribes to the chosen categories.
  static Future<bool> enable(Set<String> chosen) async {
    if (!ready) return false;
    final s = await FirebaseMessaging.instance.requestPermission();
    if (s.authorizationStatus == AuthorizationStatus.denied) return false;
    await sync(chosen);
    return true;
  }

  static Future<void> sync(Set<String> chosen) async {
    if (!ready) return;
    final m = FirebaseMessaging.instance;
    for (final t in topics.keys) {
      chosen.contains(t)
          ? await m.subscribeToTopic(t)
          : await m.unsubscribeFromTopic(t);
    }
    // Everyone gets the rare "all" alerts (very big news such as a new state-wide recruitment).
    await m.subscribeToTopic('all');
  }
}
