import 'dart:async';

import 'package:material_ui/material_ui.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:url_launcher/url_launcher.dart';

import 'ads.dart';
import 'push.dart';
import 'screens/alert_page.dart';
import 'screens/guide_page.dart';
import 'screens/guides.dart';
import 'screens/home.dart';
import 'screens/saved.dart';
import 'screens/settings.dart';
import 'screens/videos.dart';
import 'store.dart';
import 'theme.dart';
import 'widgets.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await Push.init();
  final store = AppStore(await SharedPreferences.getInstance());
  runApp(MargDishaApp(store: store));
  unawaited(Ads.init());
  unawaited(store.refresh());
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
      home: const Shell(),
    ),
  );
}

class Shell extends StatefulWidget {
  const Shell({super.key});
  @override
  State<Shell> createState() => _ShellState();
}

class _ShellState extends State<Shell> {
  int tab = 0;
  StreamSubscription<Map<String, dynamic>>? _sub;

  @override
  void initState() {
    super.initState();
    _sub = Push.opened.stream.listen(_openFromAlert);
    if (Push.initial != null) {
      WidgetsBinding.instance.addPostFrameCallback(
        (_) => _openFromAlert(Push.initial!),
      );
    }
    WidgetsBinding.instance.addPostFrameCallback((_) => _askForAlerts());
  }

  @override
  void dispose() {
    _sub?.cancel();
    super.dispose();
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
    }
  }

  /// First launch: explain alerts before the phone's own permission prompt appears.
  Future<void> _askForAlerts() async {
    final store = StoreScope.of(context);
    if (!Push.ready || store.alertsAsked) return;
    final yes = await showDialog<bool>(
      context: context,
      builder: (c) => AlertDialog(
        title: const Text('Get job alerts?'),
        content: const Text(
          'We send an alert when a new government job, exam or scholarship notice is out, '
          'for Telangana, Andhra Pradesh and central jobs. You can change this any time in Settings.',
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(c, false),
            child: const Text('Not now'),
          ),
          FilledButton(
            onPressed: () => Navigator.pop(c, true),
            child: const Text('Yes, send alerts'),
          ),
        ],
      ),
    );
    await store.markAlertsAsked();
    if (yes == true) await Push.enable(store.topics);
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
