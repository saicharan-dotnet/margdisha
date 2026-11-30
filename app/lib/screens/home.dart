import 'package:material_ui/material_ui.dart';

import '../ads.dart';
import '../models.dart';
import '../store.dart';
import '../widgets.dart';
import 'alert_page.dart';
import 'guide_page.dart';

/// Home: live job alerts with their last dates, the newest notices from official websites, and new guides.
class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});
  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  String region = 'all';

  @override
  Widget build(BuildContext context) {
    final store = StoreScope.of(context);
    final feed = store.feed;
    final alerts = [...?feed?.alerts]
      ..sort((a, b) => a.expires.compareTo(b.expires));
    final notices = feed == null
        ? store.notices
        : store.notices
              .where((n) => region == 'all' || feed.regionOf(n) == region)
              .take(15)
              .toList();
    final guides = feed?.guides.take(5).toList() ?? const <Guide>[];

    return RefreshIndicator(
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
          if (feed == null && store.loading)
            const Padding(
              padding: EdgeInsets.all(48),
              child: Center(child: CircularProgressIndicator()),
            ),
          if (alerts.isNotEmpty) ...[
            SectionTitle(t(context, 'jobAlerts')),
            for (final a in alerts) _AlertTile(a),
          ],
          const Center(child: BannerSlot()),
          SectionTitle(t(context, 'latestNotices')),
          SingleChildScrollView(
            scrollDirection: Axis.horizontal,
            padding: const EdgeInsets.symmetric(horizontal: 12),
            child: Row(
              children: [
                for (final (k, label) in [
                  ('all', t(context, 'all')),
                  ('tg', 'Telangana'),
                  ('ap', 'Andhra Pradesh'),
                  ('central', 'Central'),
                ])
                  Padding(
                    padding: const EdgeInsets.symmetric(horizontal: 4),
                    child: ChoiceChip(
                      label: Text(label),
                      selected: region == k,
                      onSelected: (_) => setState(() => region = k),
                    ),
                  ),
              ],
            ),
          ),
          if (notices.isEmpty && !store.loading)
            const ListTile(title: Text('No new notices right now.')),
          for (final n in notices.take(15))
            ListTile(
              title: Text(
                n.title,
                maxLines: 3,
                overflow: TextOverflow.ellipsis,
              ),
              subtitle: Text('${n.sourceName} · ${ago(n.firstSeen)}'),
              trailing: const Icon(Icons.open_in_new, size: 18),
              onTap: () => openLink(n.url),
            ),
          const Padding(
            padding: EdgeInsets.symmetric(horizontal: 16),
            child: Text(
              'These come straight from official websites and have not been checked by us yet.',
              style: TextStyle(fontSize: 12),
            ),
          ),
          if (guides.isNotEmpty) ...[
            SectionTitle(t(context, 'newGuides')),
            for (final g in guides)
              ListTile(
                title: Text(g.name),
                subtitle: Text(
                  g.summary,
                  maxLines: 2,
                  overflow: TextOverflow.ellipsis,
                ),
                onTap: () => Navigator.push(
                  context,
                  MaterialPageRoute(builder: (_) => GuidePage(g)),
                ),
              ),
          ],
          const Disclaimer(),
        ],
      ),
    );
  }
}

class _AlertTile extends StatelessWidget {
  const _AlertTile(this.alert);
  final JobAlert alert;
  @override
  Widget build(BuildContext context) => Card(
    margin: const EdgeInsets.symmetric(horizontal: 12, vertical: 4),
    child: ListTile(
      title: Text(
        alert.company,
        style: const TextStyle(fontWeight: FontWeight.w600),
      ),
      subtitle: Padding(
        padding: const EdgeInsets.only(top: 6),
        child: Wrap(
          spacing: 8,
          runSpacing: 4,
          crossAxisAlignment: WrapCrossAlignment.center,
          children: [
            DeadlineBadge(alert),
            Text(
              '${alert.location} · ${t(context, 'lastDate')} ${niceDate(alert.expires)}',
            ),
          ],
        ),
      ),
      onTap: () => Navigator.push(
        context,
        MaterialPageRoute(builder: (_) => AlertPage(alert)),
      ),
    ),
  );
}
