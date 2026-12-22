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
    ];
    final now = DateTime.now();
    sortByDay(items, (i) => i.when, now);
    final names = [
      t(context, 'today'),
      t(context, 'yesterday'),
      t(context, 'earlier'),
    ];
    String group(DateTime d) => names[dayGroup(d, now)];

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

/// 0 today, 1 yesterday, 2 earlier, by the phone's own calendar day.
int dayGroup(DateTime when, DateTime now) {
  final d = when.toLocal();
  final days = DateTime(
    now.year,
    now.month,
    now.day,
  ).difference(DateTime(d.year, d.month, d.day)).inDays;
  return days <= 0
      ? 0
      : days == 1
      ? 1
      : 2;
}

/// Today first, then yesterday, then earlier; newest first inside each. Job alerts carry only a
/// date (midnight), so sorting by time alone could put today's alert under yesterday's notices.
void sortByDay<T>(List<T> items, DateTime Function(T) when, DateTime now) =>
    items.sort((a, b) {
      final g = dayGroup(when(a), now).compareTo(dayGroup(when(b), now));
      return g != 0 ? g : when(b).compareTo(when(a));
    });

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
