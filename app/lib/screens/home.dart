import 'package:material_ui/material_ui.dart';

import '../ads.dart';
import '../models.dart';
import '../store.dart';
import '../theme.dart';
import '../widgets.dart';
import 'alert_page.dart';
import 'guide_page.dart';
import 'schools.dart';
import '../config.dart';

/// Home: the website's hero with search, live job alerts (highlighted and blinking, as on the website),
/// the newest notices from official websites, and new guides.
class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key, required this.onSearch});
  final ValueChanged<String> onSearch;
  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  String region = 'all';

  @override
  Widget build(BuildContext context) {
    final store = StoreScope.of(context);
    final md = context.md;
    final feed = store.feed;
    final alerts = [...?feed?.alerts]
      ..sort((a, b) => a.expires.compareTo(b.expires));
    final notices = feed == null
        ? store.notices
        : store.notices
              .where((n) => region == 'all' || feed.regionOf(n) == region)
              .take(12)
              .toList();
    final guides = feed?.guides.take(5).toList() ?? const <Guide>[];
    final now = DateTime.now();
    final schools = [...?feed?.schools]
      ..sort((a, b) => a.monthsUntil(now).compareTo(b.monthsUntil(now)));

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
          _Hero(
            onSearch: widget.onSearch,
            alerts: alerts.length,
            guides: feed?.guides.length ?? 0,
          ),
          if (feed == null && store.loading)
            const Padding(
              padding: EdgeInsets.all(48),
              child: Center(child: CircularProgressIndicator()),
            ),
          if (alerts.isNotEmpty) ...[
            SectionTitle(t(context, 'jobAlerts')),
            for (final a in alerts)
              HotAlertCard(
                a,
                onTap: () => Navigator.push(
                  context,
                  MaterialPageRoute(builder: (_) => AlertPage(a)),
                ),
              ),
          ],
          const Center(child: BannerSlot()),
          SectionTitle(t(context, 'latestNotices'), leading: const LiveDot()),
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 0, 16, 8),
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
          if (notices.isEmpty && !store.loading)
            const ListTile(title: Text('No new notices right now.')),
          for (final n in notices)
            Card(
              child: InkWell(
                borderRadius: BorderRadius.circular(14),
                onTap: () => openLink(n.url),
                child: Padding(
                  padding: const EdgeInsets.all(14),
                  child: Row(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Row(
                              children: [
                                Container(
                                  padding: const EdgeInsets.symmetric(
                                    horizontal: 8,
                                    vertical: 2,
                                  ),
                                  decoration: BoxDecoration(
                                    color: md.brandSoft,
                                    borderRadius: BorderRadius.circular(6),
                                  ),
                                  child: Text(
                                    n.sourceName,
                                    style: TextStyle(
                                      color: md.brand,
                                      fontSize: 11.5,
                                      fontWeight: FontWeight.w700,
                                    ),
                                  ),
                                ),
                                const SizedBox(width: 8),
                                Text(
                                  ago(n.firstSeen),
                                  style: TextStyle(
                                    color: md.muted,
                                    fontSize: 12,
                                  ),
                                ),
                              ],
                            ),
                            const SizedBox(height: 8),
                            Text(
                              n.title,
                              maxLines: 3,
                              overflow: TextOverflow.ellipsis,
                              style: const TextStyle(
                                fontWeight: FontWeight.w600,
                                height: 1.35,
                              ),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(width: 8),
                      Icon(Icons.open_in_new, size: 18, color: md.muted),
                    ],
                  ),
                ),
              ),
            ),
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 4, 16, 0),
            child: Text(
              'These come straight from official websites and have not been checked by us yet.',
              style: TextStyle(fontSize: 12, color: md.muted),
            ),
          ),
          if (schools.isNotEmpty) ...[
            SectionTitle(
              t(context, 'schoolAdmissions'),
              trailing: TextButton(
                onPressed: () => Navigator.push(
                  context,
                  MaterialPageRoute(builder: (_) => const SchoolsScreen()),
                ),
                child: Text(t(context, 'seeAll')),
              ),
            ),
            for (final s in schools.take(3)) SchoolCard(s),
          ],
          Card(
            child: ListTile(
              contentPadding: const EdgeInsets.symmetric(
                horizontal: 16,
                vertical: 6,
              ),
              leading: CircleAvatar(
                backgroundColor: md.marigoldSoft,
                child: Icon(Icons.alt_route, color: md.marigoldInk),
              ),
              title: Text(
                t(context, 'whatNext'),
                style: const TextStyle(fontWeight: FontWeight.w800),
              ),
              subtitle: Text(t(context, 'whatNextSub')),
              trailing: const Icon(Icons.open_in_new, size: 18),
              onTap: () => openLink('$siteUrl/explore'),
            ),
          ),
          if (guides.isNotEmpty) ...[
            SectionTitle(t(context, 'newGuides')),
            for (final g in guides) GuideCard(g),
          ],
          const Disclaimer(),
        ],
      ),
    );
  }
}

class _Hero extends StatefulWidget {
  const _Hero({
    required this.onSearch,
    required this.alerts,
    required this.guides,
  });
  final ValueChanged<String> onSearch;
  final int alerts, guides;
  @override
  State<_Hero> createState() => _HeroState();
}

class _HeroState extends State<_Hero> {
  final _q = TextEditingController();

  @override
  void dispose() {
    _q.dispose();
    super.dispose();
  }

  void _go() => widget.onSearch(_q.text.trim());

  @override
  Widget build(BuildContext context) {
    return Container(
      margin: const EdgeInsets.fromLTRB(16, 16, 16, 4),
      clipBehavior: Clip.antiAlias,
      decoration: BoxDecoration(borderRadius: BorderRadius.circular(22)),
      child: Stack(
        children: [
          Positioned.fill(
            child: Image.asset(
              'assets/hero.jpg',
              fit: BoxFit.cover,
              alignment: const Alignment(.56, 0),
            ),
          ),
          Positioned.fill(
            child: DecoratedBox(
              decoration: BoxDecoration(
                gradient: LinearGradient(
                  begin: Alignment.topCenter,
                  end: Alignment.bottomCenter,
                  colors: [
                    const Color(0xFF081626).withValues(alpha: .85),
                    const Color(0xFF081626).withValues(alpha: .55),
                    const Color(0xFF081626).withValues(alpha: .35),
                  ],
                ),
              ),
            ),
          ),
          Padding(
            padding: const EdgeInsets.fromLTRB(20, 22, 20, 20),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  t(context, 'startHere').toUpperCase(),
                  style: const TextStyle(
                    color: Color(0xFFFFD27A),
                    fontWeight: FontWeight.w800,
                    fontSize: 12,
                    letterSpacing: 1,
                  ),
                ),
                const SizedBox(height: 8),
                Text(
                  t(context, 'tagline'),
                  style: const TextStyle(
                    color: Colors.white,
                    fontSize: 25,
                    fontWeight: FontWeight.w800,
                    height: 1.2,
                    shadows: [Shadow(blurRadius: 12, color: Colors.black38)],
                  ),
                ),
                const SizedBox(height: 8),
                Text(
                  t(context, 'heroSub'),
                  style: TextStyle(
                    color: Colors.white.withValues(alpha: .9),
                    fontSize: 14,
                    height: 1.4,
                  ),
                ),
                const SizedBox(height: 14),
                Container(
                  padding: const EdgeInsets.fromLTRB(12, 4, 4, 4),
                  decoration: BoxDecoration(
                    color: Colors.white,
                    borderRadius: BorderRadius.circular(14),
                    boxShadow: const [
                      BoxShadow(
                        color: Colors.black26,
                        blurRadius: 24,
                        offset: Offset(0, 8),
                      ),
                    ],
                  ),
                  child: Row(
                    children: [
                      const Icon(Icons.search, color: Color(0xFF556461)),
                      const SizedBox(width: 6),
                      Expanded(
                        child: TextField(
                          controller: _q,
                          onSubmitted: (_) => _go(),
                          textInputAction: TextInputAction.search,
                          style: const TextStyle(color: Color(0xFF14211F)),
                          decoration: InputDecoration(
                            hintText: t(context, 'searchHint'),
                            hintStyle: const TextStyle(
                              color: Color(0xFF6B7A77),
                              fontSize: 14,
                            ),
                            filled: false,
                            isDense: true,
                            border: InputBorder.none,
                            enabledBorder: InputBorder.none,
                            focusedBorder: InputBorder.none,
                          ),
                        ),
                      ),
                      FilledButton(
                        onPressed: _go,
                        style: FilledButton.styleFrom(
                          minimumSize: const Size(0, 42),
                          padding: const EdgeInsets.symmetric(horizontal: 16),
                          backgroundColor: Md.light.brand,
                          foregroundColor: Colors.white,
                        ),
                        child: Text(t(context, 'search')),
                      ),
                    ],
                  ),
                ),
                if (widget.alerts > 0 || widget.guides > 0) ...[
                  const SizedBox(height: 14),
                  Wrap(
                    spacing: 8,
                    runSpacing: 8,
                    children: [
                      if (widget.alerts > 0)
                        _Stat(
                          '${widget.alerts} ${t(context, 'liveAlerts')}',
                          hot: true,
                        ),
                      if (widget.guides > 0)
                        _Stat('${widget.guides} ${t(context, 'guidesCount')}'),
                    ],
                  ),
                ],
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _Stat extends StatelessWidget {
  const _Stat(this.text, {this.hot = false});
  final String text;
  final bool hot;
  @override
  Widget build(BuildContext context) => Container(
    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
    decoration: BoxDecoration(
      color: Colors.white.withValues(alpha: .16),
      borderRadius: BorderRadius.circular(999),
      border: Border.all(color: Colors.white24),
    ),
    child: Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        if (hot) ...[const LiveDot(), const SizedBox(width: 6)],
        Text(
          text,
          style: const TextStyle(
            color: Colors.white,
            fontWeight: FontWeight.w700,
            fontSize: 12.5,
          ),
        ),
      ],
    ),
  );
}

/// A guide in a card, with its kind and a two-line summary.
class GuideCard extends StatelessWidget {
  const GuideCard(this.g, {super.key, this.saved = false});
  final Guide g;
  final bool saved;
  @override
  Widget build(BuildContext context) {
    final md = context.md;
    return Card(
      child: InkWell(
        borderRadius: BorderRadius.circular(14),
        onTap: () => Navigator.push(
          context,
          MaterialPageRoute(builder: (_) => GuidePage(g)),
        ),
        child: Padding(
          padding: const EdgeInsets.all(14),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  KindTag(g.kind),
                  const Spacer(),
                  if (saved) Icon(Icons.bookmark, size: 18, color: md.brand),
                ],
              ),
              const SizedBox(height: 8),
              Text(
                g.name,
                style: const TextStyle(
                  fontWeight: FontWeight.w800,
                  fontSize: 16,
                  height: 1.3,
                ),
              ),
              const SizedBox(height: 4),
              Text(
                g.summary,
                maxLines: 2,
                overflow: TextOverflow.ellipsis,
                style: TextStyle(color: md.muted, fontSize: 13.5, height: 1.4),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
