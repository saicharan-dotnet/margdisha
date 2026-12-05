import 'dart:convert';

import 'package:flutter/services.dart' show rootBundle;
import 'package:http/http.dart' as http;
import 'package:material_ui/material_ui.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'config.dart';
import 'models.dart';

/// Loads the feed and notices, keeps a copy on the phone for offline use, and holds the
/// user's saved items and settings. Everything stays on the phone; nothing is sent to us.
class AppStore extends ChangeNotifier {
  AppStore(this._prefs, {http.Client? client})
    : _http = client ?? http.Client() {
    final cached = _prefs.getString(_kFeed);
    if (cached != null) feed = _tryFeed(cached);
    final notices = _prefs.getString(_kNotices);
    if (notices != null) this.notices = _tryNotices(notices);
    saved = (_prefs.getStringList(_kSaved) ?? []).toSet();
    language = _prefs.getString(_kLang) ?? 'en';
    topics = (_prefs.getStringList(_kTopics) ?? defaultTopics).toSet();
    alertsAsked = _prefs.getBool(_kAsked) ?? false;
    onboarded = _prefs.getBool(_kOnboarded) ?? false;
    final seen = _prefs.getString(_kSeen);
    noticesSeen = seen == null ? null : DateTime.tryParse(seen);
  }

  static const _kFeed = 'feed',
      _kNotices = 'notices',
      _kSaved = 'saved',
      _kLang = 'lang',
      _kTopics = 'topics',
      _kAsked = 'alertsAsked',
      _kOnboarded = 'onboarded',
      _kSeen = 'noticesSeen';
  static const defaultTopics = ['tg', 'ap', 'central'];

  final SharedPreferences _prefs;
  final http.Client _http;

  Feed? feed;
  List<Notice> notices = const [];
  Set<String> saved = {};
  String language = 'en';
  Set<String> topics = {};
  bool alertsAsked = false;
  bool onboarded = false;
  bool loading = false;
  DateTime? lastRefresh;

  /// When the user last opened the Notifications page (null: never).
  DateTime? noticesSeen;

  /// Not seen yet: newer than the last visit to Notifications. Before the first visit, the last day's.
  bool isUnseen(DateTime firstSeen) => firstSeen.isAfter(
    noticesSeen ?? DateTime.now().subtract(const Duration(days: 1)),
  );

  /// Job alerts posted after the last visit (the date only, so the same day counts as seen).
  bool isAlertUnseen(JobAlert a) {
    final p = DateTime.tryParse(a.posted);
    if (p == null) return false;
    final s = noticesSeen ?? DateTime.now().subtract(const Duration(days: 1));
    return p.isAfter(DateTime(s.year, s.month, s.day));
  }

  /// The number on the bell.
  int get unseenCount =>
      notices.where((n) => isUnseen(n.firstSeen)).length +
      (feed?.alerts.where(isAlertUnseen).length ?? 0);

  Future<void> markNoticesSeen() async {
    noticesSeen = DateTime.now();
    await _prefs.setString(_kSeen, noticesSeen!.toIso8601String());
    notifyListeners();
  }

  /// Text typed in the Home search box; the Guides tab filters by it.
  String search = '';
  void setSearch(String q) {
    search = q;
    notifyListeners();
  }

  String? error;

  /// Fetches the latest feed and notices. Keeps showing the saved copy if the phone is offline.
  /// First launch or no internet yet: show the copy of the feed built into the app, so guides and
  /// job alerts are there straight away. The live feed replaces it as soon as it loads.
  Future<void> loadBuiltIn() async {
    if (feed != null) return;
    try {
      feed = _tryFeed(await rootBundle.loadString('assets/feed.json'));
      notifyListeners();
    } catch (_) {}
  }

  Future<void> refresh() async {
    loading = true;
    error = null;
    notifyListeners();
    try {
      final r = await _http
          .get(Uri.parse(feedUrl))
          .timeout(const Duration(seconds: 20));
      if (r.statusCode == 200) {
        final f = _tryFeed(r.body);
        if (f != null) {
          feed = f;
          await _prefs.setString(_kFeed, r.body);
        }
      } else if (feed == null) {
        error = 'Could not load (error ${r.statusCode}).';
      }
      final n = await _http
          .get(
            Uri.parse(
              '$supabaseUrl/rest/v1/official_notices?select=id,url,title,source_id,source_name,area,first_seen&status=neq.ignored&order=first_seen.desc&limit=60',
            ),
            headers: {
              'apikey': supabaseKey,
              'Authorization': 'Bearer $supabaseKey',
            },
          )
          .timeout(const Duration(seconds: 20));
      if (n.statusCode == 200) {
        final list = _tryNotices(n.body);
        if (list.isNotEmpty) {
          notices = list;
          await _prefs.setString(_kNotices, n.body);
        }
      }
    } catch (_) {
      error = feed == null
          ? 'No internet connection. Connect and pull down to try again.'
          : 'Offline: showing what was saved on your phone.';
    }
    loading = false;
    lastRefresh = DateTime.now();
    notifyListeners();
  }

  bool isSaved(String key) => saved.contains(key);
  Future<void> toggleSaved(String key) async {
    saved.contains(key) ? saved.remove(key) : saved.add(key);
    await _prefs.setStringList(_kSaved, saved.toList());
    notifyListeners();
  }

  Future<void> setLanguage(String code) async {
    language = code;
    await _prefs.setString(_kLang, code);
    notifyListeners();
  }

  Future<void> setTopics(Set<String> t) async {
    topics = t;
    await _prefs.setStringList(_kTopics, t.toList());
    notifyListeners();
  }

  Future<void> finishOnboarding() async {
    onboarded = true;
    await _prefs.setBool(_kOnboarded, true);
    notifyListeners();
  }

  Future<void> markAlertsAsked() async {
    alertsAsked = true;
    await _prefs.setBool(_kAsked, true);
  }

  Feed? _tryFeed(String body) {
    try {
      return Feed.fromJson(jsonDecode(body) as Map<String, dynamic>);
    } catch (_) {
      return null;
    }
  }

  List<Notice> _tryNotices(String body) {
    try {
      return (jsonDecode(body) as List)
          .map((e) => Notice.fromJson(e as Map<String, dynamic>))
          .toList();
    } catch (_) {
      return const [];
    }
  }
}

/// Gives every screen access to the store.
class StoreScope extends InheritedNotifier<AppStore> {
  const StoreScope({super.key, required AppStore store, required super.child})
    : super(notifier: store);
  static AppStore of(BuildContext context) =>
      context.dependOnInheritedWidgetOfExactType<StoreScope>()!.notifier!;
}
