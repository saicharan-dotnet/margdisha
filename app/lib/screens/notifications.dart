import 'package:material_ui/material_ui.dart';

import '../models.dart';
import '../store.dart';
import '../theme.dart';
import '../widgets.dart';
import 'alert_page.dart';

/// Notifications: the newest job alerts and official notices, newest first, grouped by day.
/// Opened from the bell at the top. What came in since the last visit is marked new; opening the
/// page clears the number on the bell. It loads the latest list every time it opens.
class NotificationsScreen extends StatefulWidget {
  const NotificationsScreen({super.key});
  @override
  State<NotificationsScreen> createState() => _NotificationsScreenState();
}

class _NotificationsScreenState extends State<NotificationsScreen> {
  String region = 'all';

  /// The last visit before this one, so items stay marked new while the page is open.
  DateTime? before;
  bool started = false;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (started) return;
    started = true;
    final store = StoreScope.of(context);
    before =
        store.noticesSeen ?? DateTime.now().subtract(const Duration(days: 1));
    WidgetsBinding.instance.addPostFrameCallback((_) async {
      await store.refresh();
      await store.markNoticesSeen();
    });
  }

  bool _isNew(DateTime d) => before != null && d.isAfter(before!);

  @override
  Widget build(BuildContext context) {
    final store = StoreScope.of(context);
    final md = context.md;
    final feed = store.feed;
    final items = <_Item>[
      for (final a in feed?.alerts ?? <JobAlert>[])
        if (DateTime.tryParse(a.posted) != null &&
            (region == 'all' || _alertRegion(a) == region))
          _Item(DateTime.parse(a.posted), alert: a),
      for (final n in store.notices)
        if (region == 'all' || (feed?.regionOf(n) ?? 'central') == region)
          _Item(n.firstSeen, notice: n),
    ]..sort((a, b) => b.when.compareTo(a.when));

    final now = DateTime.now();
    final today = DateTime(now.year, now.month, now.day);
    String group(DateTime d) {
      final day = DateTime(d.year, d.month, d.day);
      if (!day.isBefore(today)) return t(context, 'today');
      if (!day.isBefore(today.subtract(const Duration(days: 1)))) {
        return t(context, 'yesterday');
      }
      return t(context, 'earlier');
    }

    final children = <Widget>[];
    String? last;
    for (final it in items) {
      final g = group(it.when);
      if (g != last) {
        children.add(SectionTitle(g));
        last = g;
      }
      if (it.alert != null) {
        final a = it.alert!;
        children.add(
          HotAlertCard(
            a,
            onTap: () => Navigator.push(
              context,
              MaterialPageRoute(builder: (_) => AlertPage(a)),
            ),
          ),
        );
      } else {
        children.add(NoticeCard(it.notice!, isNew: _isNew(it.when)));
      }
    }

    return Scaffold(
      appBar: AppBar(title: Text(t(context, 'notifications'))),
      body: RefreshIndicator(
        onRefresh: store.refresh,
        child: ListView(
          padding: const EdgeInsets.only(bottom: 24),
          children: [
            if (store.error != null)
              MaterialBanner(
                content: Text(store.error!),
                actions: [
                  TextButton(
                    onPressed: store.refresh,
                    child: const Text('Try again'),
                  ),
                ],
              ),
            if (store.loading) const LinearProgressIndicator(minHeight: 2),
            Padding(
              padding: const EdgeInsets.fromLTRB(16, 12, 16, 0),
              child: Wrap(
                spacing: 8,
                runSpacing: 8,
                children: [
                  for (final (k, label) in [
                    ('all', t(context, 'all')),
                    ('tg', 'Telangana'),
                    ('ap', 'Andhra Pradesh'),
                    ('central', 'Central'),
                  ])
                    ChoiceChip(
                      label: Text(label),
                      selected: region == k,
                      onSelected: (_) => setState(() => region = k),
                    ),
                ],
              ),
            ),
            if (items.isEmpty && !store.loading)
              Padding(
                padding: const EdgeInsets.all(32),
                child: Column(
                  children: [
                    Icon(Icons.notifications_none, size: 48, color: md.muted),
                    const SizedBox(height: 12),
                    Text(
                      t(context, 'noNotifications'),
                      textAlign: TextAlign.center,
                      style: TextStyle(color: md.muted),
                    ),
                  ],
                ),
              ),
            ...children,
            if (items.isNotEmpty)
              Padding(
                padding: const EdgeInsets.fromLTRB(16, 8, 16, 0),
                child: Text(
                  'Notices come straight from official websites and have not been checked by us yet. Always read the official notification.',
                  style: TextStyle(fontSize: 12, color: md.muted),
                ),
              ),
          ],
        ),
      ),
    );
  }

  /// Job alerts carry a place name, not a source: Telangana / Andhra Pradesh, else central.
  String _alertRegion(JobAlert a) {
    final s = '${a.location} ${a.company}'.toLowerCase();
    if (s.contains('telangana') || RegExp(r'\b(tg|ts)').hasMatch(s)) {
      return 'tg';
    }
    if (s.contains('andhra') || RegExp(r'\bap').hasMatch(s)) return 'ap';
    return 'central';
  }
}

class _Item {
  _Item(this.when, {this.alert, this.notice});
  final DateTime when;
  final JobAlert? alert;
  final Notice? notice;
}

/// The bell at the top right, with the number of new notifications.
class NotificationBell extends StatelessWidget {
  const NotificationBell({super.key, required this.onTap});
  final VoidCallback onTap;
  @override
  Widget build(BuildContext context) {
    final n = StoreScope.of(context).unseenCount;
    return IconButton(
      tooltip: t(context, 'notifications'),
      onPressed: onTap,
      icon: Badge(
        isLabelVisible: n > 0,
        label: Text(n > 99 ? '99+' : '$n'),
        backgroundColor: const Color(0xFFE0453A),
        child: Icon(
          n > 0 ? Icons.notifications_active : Icons.notifications_none,
        ),
      ),
    );
  }
}
