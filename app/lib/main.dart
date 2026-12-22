import 'dart:async';

import 'package:flutter/foundation.dart';
import 'package:material_ui/material_ui.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:url_launcher/url_launcher.dart';

import 'ads.dart';
import 'push.dart';
import 'screens/alert_page.dart';
import 'screens/guide_page.dart';
import 'screens/guides.dart';
import 'screens/home.dart';
import 'screens/notifications.dart';
import 'screens/saved.dart';
import 'screens/settings.dart';
import 'screens/videos.dart';
import 'screens/welcome.dart';
import 'store.dart';
import 'theme.dart';
import 'widgets.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await Push.init();
  final store = AppStore(await SharedPreferences.getInstance());
  await store.loadBuiltIn();
  runApp(MargDishaApp(store: store));
  unawaited(Ads.init());
  unawaited(store.refresh());
  if (store.onboarded) unawaited(Push.resync(store.topics));
}

final navigatorKey = GlobalKey<NavigatorState>();

class MargDishaApp extends StatelessWidget {
  const MargDishaApp({super.key, required this.store});
  final AppStore store;

  @override
  Widget build(BuildContext context) => StoreScope(
    store: store,
    child: MaterialApp(
      title: 'MargDisha',
      navigatorKey: navigatorKey,
      debugShowCheckedModeBanner: false,
      theme: buildTheme(Brightness.light),
      darkTheme: buildTheme(Brightness.dark),
      home: const _Start(),
    ),
  );
}

/// First launch shows the welcome pages; after that, straight to the app.
class _Start extends StatelessWidget {
  const _Start();
  @override
  Widget build(BuildContext context) =>
      StoreScope.of(context).onboarded ? const Shell() : const WelcomeScreen();
}

class Shell extends StatefulWidget {
  const Shell({super.key});
  @override
  State<Shell> createState() => _ShellState();
}

class _ShellState extends State<Shell> with WidgetsBindingObserver {
  int tab = 0;
  StreamSubscription<Map<String, dynamic>>? _sub, _live;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
    _sub = Push.opened.stream.listen(_openFromAlert);
    _live = Push.received.stream.listen(_showLive);
    if (Push.initial != null) {
      WidgetsBinding.instance.addPostFrameCallback(
        (_) => _openFromAlert(Push.initial!),
      );
    }
  }

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    _sub?.cancel();
    _live?.cancel();
    super.dispose();
  }

  /// Back in the app after a while: load the latest, so the bell shows new notices.
  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    if (state != AppLifecycleState.resumed) return;
    final store = StoreScope.of(context);
    final last = store.lastRefresh;
    if (!store.loading &&
        (last == null ||
            DateTime.now().difference(last) > const Duration(minutes: 10))) {
      store.refresh();
    }
  }

  void _openNotifications() => navigatorKey.currentState?.push(
    MaterialPageRoute(builder: (_) => const NotificationsScreen()),
  );

  /// An alert while the app is open: a bar with the title and a View button (the chime already played),
  /// and the latest list loads so the bell count goes up.
  void _showLive(Map<String, dynamic> data) {
    final store = StoreScope.of(context);
    unawaited(store.refresh());
    if (!mounted || defaultTargetPlatform == TargetPlatform.iOS) return;
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        behavior: SnackBarBehavior.floating,
        duration: const Duration(seconds: 8),
        content: Text(
          '🔔 ${data['title']}',
          maxLines: 2,
          overflow: TextOverflow.ellipsis,
        ),
        action: SnackBarAction(
          label: 'View',
          onPressed: () => _openFromAlert(data),
        ),
      ),
    );
  }

  /// Opens what a tapped push alert points to, once the feed is loaded.
  Future<void> _openFromAlert(Map<String, dynamic> data) async {
    final store = StoreScope.of(context);
    if (store.feed == null) await store.refresh();
    final feed = store.feed;
    Widget? page;
    if (data['route'] is String) {
      final g = feed?.guide(data['route'] as String);
      if (g != null) page = GuidePage(g);
    }
    if (data['alert'] is String) {
      for (final a in feed?.alerts ?? []) {
        if (a.id == data['alert']) page = AlertPage(a);
      }
    }
    if (page != null) {
      navigatorKey.currentState?.push(MaterialPageRoute(builder: (_) => page!));
    } else if (data['url'] is String) {
      await launchUrl(
        Uri.parse(data['url'] as String),
        mode: LaunchMode.externalApplication,
      );
    } else {
      // An alert about new notices with no single page: show the latest notifications.
      _openNotifications();
    }
  }

  @override
  Widget build(BuildContext context) {
    StoreScope.of(context); // rebuild when the language changes
    final pages = [
      HomeScreen(
        onSearch: (q) {
          StoreScope.of(context).setSearch(q);
          setState(() => tab = 1);
        },
      ),
      const GuidesScreen(),
      const VideosScreen(),
      const SavedScreen(),
      const SettingsScreen(),
    ];
    final titles = [
      'MargDisha',
      t(context, 'guides'),
      t(context, 'videos'),
      t(context, 'saved'),
      t(context, 'settings'),
    ];
    return Scaffold(
      appBar: AppBar(
        titleSpacing: 16,
        title: Row(
          children: [
            ClipRRect(
              borderRadius: BorderRadius.circular(9),
              child: Image.asset('assets/logo.png', width: 32, height: 32),
            ),
            const SizedBox(width: 10),
            Text(titles[tab]),
          ],
        ),
        actions: [
          NotificationBell(onTap: _openNotifications),
          const SizedBox(width: 4),
        ],
      ),
      body: IndexedStack(index: tab, children: pages),
      bottomNavigationBar: NavigationBar(
        selectedIndex: tab,
        onDestinationSelected: (i) => setState(() => tab = i),
        destinations: [
          NavigationDestination(
            icon: const Icon(Icons.home_outlined),
            selectedIcon: const Icon(Icons.home),
            label: t(context, 'home'),
          ),
          NavigationDestination(
            icon: const Icon(Icons.menu_book_outlined),
            selectedIcon: const Icon(Icons.menu_book),
            label: t(context, 'guides'),
          ),
          NavigationDestination(
            icon: const Icon(Icons.play_circle_outline),
            selectedIcon: const Icon(Icons.play_circle),
            label: t(context, 'videos'),
          ),
          NavigationDestination(
            icon: const Icon(Icons.bookmark_border),
            selectedIcon: const Icon(Icons.bookmark),
            label: t(context, 'saved'),
          ),
          NavigationDestination(
            icon: const Icon(Icons.settings_outlined),
            selectedIcon: const Icon(Icons.settings),
            label: t(context, 'settings'),
          ),
        ],
      ),
    );
  }
}
