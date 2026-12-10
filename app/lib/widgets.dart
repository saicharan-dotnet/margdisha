import 'package:material_ui/material_ui.dart';
import 'package:share_plus/share_plus.dart';
import 'package:url_launcher/url_launcher.dart';

import 'models.dart';
import 'store.dart';
import 'theme.dart';
import 'strings.dart';

/// Opens official links in the phone's browser, so the user sees the real government website.
Future<void> openLink(String url) =>
    launchUrl(Uri.parse(url), mode: LaunchMode.externalApplication);

Future<void> shareText(String text) =>
    SharePlus.instance.share(ShareParams(text: text));

String t(BuildContext context, String key) =>
    tr(key, StoreScope.of(context).language);

const _months = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];
String niceDate(String iso) {
  final d = DateTime.tryParse(iso);
  return d == null ? iso : '${d.day} ${_months[d.month - 1]} ${d.year}';
}

String ago(DateTime d) {
  final m = DateTime.now().difference(d).inMinutes;
  if (m < 60) return '${m < 1 ? 1 : m} min ago';
  if (m < 1440) return '${m ~/ 60} h ago';
  // calendar days, so it matches the Today / Yesterday / Earlier headings
  final now = DateTime.now();
  final days = DateTime(
    now.year,
    now.month,
    now.day,
  ).difference(DateTime(d.year, d.month, d.day)).inDays;
  return days <= 1 ? 'yesterday' : '$days days ago';
}

String kindLabel(BuildContext context, String kind) => t(
  context,
  kind == 'job'
      ? 'jobs'
      : kind == 'exam'
      ? 'exams'
      : 'scholarships',
);

class SectionTitle extends StatelessWidget {
  const SectionTitle(this.text, {super.key, this.trailing, this.leading});
  final String text;
  final Widget? trailing, leading;
  @override
  Widget build(BuildContext context) => Padding(
    padding: const EdgeInsets.fromLTRB(16, 20, 8, 8),
    child: Row(
      children: [
        Expanded(
          child: Text(
            text,
            style: Theme.of(context).textTheme.titleMedium
                ?.copyWith(fontWeight: FontWeight.w700),
          ),
        ),
        ?trailing,
      ],
    ),
  );
}

class DeadlineBadge extends StatelessWidget {
  const DeadlineBadge(this.alert, {super.key});
  final JobAlert alert;
  @override
  Widget build(BuildContext context) {
    final left = alert.daysLeft(DateTime.now());
    final md = context.md;
    final urgent = left <= 3;
    final text = left <= 0
        ? t(context, 'closesToday')
        : '$left ${t(context, 'daysLeft')}';
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 3),
      decoration: BoxDecoration(
        color: urgent ? md.badBg : md.warnBg,
        borderRadius: BorderRadius.circular(20),
      ),
      child: Text(
        text,
        style: TextStyle(
          fontSize: 12,
          fontWeight: FontWeight.w700,
          color: urgent ? md.bad : md.warn,
        ),
      ),
    );
  }
}

/// Repeats a soft glow, like the website's pulsing badges. Still when the phone asks for less motion.
class Pulse extends StatefulWidget {
  const Pulse({
    super.key,
    required this.builder,
    this.period = const Duration(milliseconds: 1600),
  });
  final Widget Function(BuildContext context, double t) builder;
  final Duration period;
  @override
  State<Pulse> createState() => _PulseState();
}

class _PulseState extends State<Pulse> with SingleTickerProviderStateMixin {
  late final AnimationController _c = AnimationController(
    vsync: this,
    duration: widget.period,
  );

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (MediaQuery.disableAnimationsOf(context)) {
      _c.stop();
    } else if (!_c.isAnimating) {
      _c.repeat();
    }
  }

  @override
  void dispose() {
    _c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => AnimatedBuilder(
    animation: _c,
    builder: (c, _) => widget.builder(c, _c.value),
  );
}

/// Red "HOT JOB ALERT" pill with a blinking glow, as on margdisha.com.
class HotBadge extends StatelessWidget {
  const HotBadge({super.key, this.count});
  final int? count;
  @override
  Widget build(BuildContext context) => Pulse(
    builder: (context, v) {
      final glow = v < .5 ? v * 2 : (1 - v) * 2; // 0 → 1 → 0
      return Container(
        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
        decoration: BoxDecoration(
          color: Md.hot,
          borderRadius: BorderRadius.circular(999),
          boxShadow: [
            BoxShadow(
              color: Md.hot.withValues(alpha: .35 * glow),
              spreadRadius: 6 * glow,
            ),
          ],
        ),
        child: Text(
          '🔥 ${t(context, 'hotAlert').toUpperCase()}${count != null ? ' · $count' : ''}',
          style: const TextStyle(
            color: Colors.white,
            fontSize: 11.5,
            fontWeight: FontWeight.w800,
            letterSpacing: .5,
          ),
        ),
      );
    },
  );
}

/// Pulsing red dot for "Latest from official websites".
class LiveDot extends StatelessWidget {
  const LiveDot({super.key});
  @override
  Widget build(BuildContext context) => Pulse(
    period: const Duration(seconds: 2),
    builder: (context, v) {
      final spread = v < .7 ? v / .7 * 10 : 0.0;
      final a = v < .7 ? .6 * (1 - v / .7) : 0.0;
      return Container(
        width: 10,
        height: 10,
        decoration: BoxDecoration(
          color: const Color(0xFFE0453A),
          shape: BoxShape.circle,
          boxShadow: [
            BoxShadow(
              color: const Color(0xFFE0453A).withValues(alpha: a),
              spreadRadius: spread,
            ),
          ],
        ),
      );
    },
  );
}

/// A job alert card in the website's style: marigold border and background, hot badge, last date.
class HotAlertCard extends StatelessWidget {
  const HotAlertCard(this.alert, {super.key, this.onTap, this.full = false});
  final JobAlert alert;
  final VoidCallback? onTap;
  final bool full;
  @override
  Widget build(BuildContext context) {
    final md = context.md;
    final left = alert.daysLeft(DateTime.now());
    final when = left <= 0
        ? t(context, 'closesToday')
        : '$left ${t(context, 'daysLeft')}';
    return Container(
      margin: full
          ? EdgeInsets.zero
          : const EdgeInsets.symmetric(horizontal: 16, vertical: 6),
      decoration: BoxDecoration(
        color: md.marigoldSoft,
        border: Border.all(color: md.marigold, width: 2),
        borderRadius: BorderRadius.circular(14),
      ),
      child: Material(
        type: MaterialType.transparency,
        child: InkWell(
          borderRadius: BorderRadius.circular(12),
          onTap: onTap,
          child: Padding(
            padding: const EdgeInsets.all(14),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Wrap(
                  spacing: 10,
                  runSpacing: 8,
                  crossAxisAlignment: WrapCrossAlignment.center,
                  children: [
                    const HotBadge(),
                    Text(
                      '${t(context, 'openTill')} ${niceDate(alert.expires)} · $when',
                      style: TextStyle(
                        fontSize: 13,
                        fontWeight: FontWeight.w700,
                        color: left <= 3 ? md.bad : md.marigoldInk,
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 10),
                Text(
                  '${alert.company} · ${alert.location}',
                  style: TextStyle(
                    fontSize: full ? 22 : 17,
                    fontWeight: FontWeight.w800,
                    color: md.text,
                    height: 1.25,
                  ),
                ),
                if (!full && alert.roles.isNotEmpty) ...[
                  const SizedBox(height: 6),
                  Text(
                    alert.roles.first.points.isNotEmpty
                        ? alert.roles.first.points.first
                        : alert.roles.first.title,
                    maxLines: 2,
                    overflow: TextOverflow.ellipsis,
                    style: TextStyle(color: md.muted, fontSize: 13.5),
                  ),
                  const SizedBox(height: 8),
                  Row(
                    children: [
                      Text(
                        'View details',
                        style: TextStyle(
                          color: md.brand,
                          fontWeight: FontWeight.w700,
                        ),
                      ),
                      Icon(Icons.chevron_right, color: md.brand, size: 20),
                    ],
                  ),
                ],
              ],
            ),
          ),
        ),
      ),
    );
  }
}

/// All live job alerts in one marigold box (like the website): a header with the count and
/// Open all / Close all, then one short row per alert that opens in place to show its details.
class HotAlertsBox extends StatefulWidget {
  const HotAlertsBox(this.alerts, {super.key, required this.onOpenPage});
  final List<JobAlert> alerts;
  final ValueChanged<JobAlert> onOpenPage;
  @override
  State<HotAlertsBox> createState() => _HotAlertsBoxState();
}

class _HotAlertsBoxState extends State<HotAlertsBox> {
  final Set<String> open = {};

  @override
  Widget build(BuildContext context) {
    final md = context.md;
    final alerts = widget.alerts;
    final allOpen = alerts.every((a) => open.contains(a.id));
    return Container(
      margin: const EdgeInsets.symmetric(horizontal: 16, vertical: 6),
      padding: const EdgeInsets.all(10),
      decoration: BoxDecoration(
        color: md.marigoldSoft,
        border: Border.all(color: md.marigold, width: 2),
        borderRadius: BorderRadius.circular(14),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Row(
            children: [
              Padding(
                padding: const EdgeInsets.all(6),
                child: HotBadge(count: alerts.length),
              ),
              const Spacer(),
              if (alerts.length > 1)
                OutlinedButton(
                  style: OutlinedButton.styleFrom(
                    foregroundColor: md.marigoldInk,
                    backgroundColor: md.surface,
                    side: BorderSide(color: md.marigold),
                    shape: const StadiumBorder(),
                    visualDensity: VisualDensity.compact,
                  ),
                  onPressed: () => setState(() {
                    if (allOpen) {
                      open.clear();
                    } else {
                      open.addAll(alerts.map((a) => a.id));
                    }
                  }),
                  child: Text(
                    '${t(context, allOpen ? 'closeAll' : 'openAll')} ${allOpen ? '▴' : '▾'}',
                    style: const TextStyle(fontWeight: FontWeight.w700),
                  ),
                ),
            ],
          ),
          for (final a in alerts)
            _AlertRow(
              a,
              open: open.contains(a.id),
              onToggle: () => setState(
                () => open.contains(a.id) ? open.remove(a.id) : open.add(a.id),
              ),
              onOpenPage: () => widget.onOpenPage(a),
            ),
        ],
      ),
    );
  }
}

class _AlertRow extends StatelessWidget {
  const _AlertRow(
    this.alert, {
    required this.open,
    required this.onToggle,
    required this.onOpenPage,
  });
  final JobAlert alert;
  final bool open;
  final VoidCallback onToggle, onOpenPage;

  @override
  Widget build(BuildContext context) {
    final md = context.md;
    final left = alert.daysLeft(DateTime.now());
    final soon = left <= 3;
    final when = left <= 0
        ? t(context, 'closesToday')
        : '$left ${t(context, 'daysLeft')}';
    return Container(
      margin: const EdgeInsets.only(top: 8),
      decoration: BoxDecoration(
        color: md.surface,
        border: Border.all(color: open ? md.marigold : md.line),
        borderRadius: BorderRadius.circular(10),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Material(
            type: MaterialType.transparency,
            child: InkWell(
              borderRadius: BorderRadius.circular(10),
              onTap: onToggle,
              child: Padding(
                padding: const EdgeInsets.fromLTRB(12, 10, 8, 10),
                child: Row(
                  children: [
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            alert.company,
                            style: TextStyle(
                              fontSize: 15,
                              fontWeight: FontWeight.w800,
                              color: md.text,
                              height: 1.25,
                            ),
                          ),
                          const SizedBox(height: 2),
                          Text(
                            alert.location,
                            style: TextStyle(fontSize: 12.5, color: md.muted),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(width: 8),
                    Container(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 10,
                        vertical: 3,
                      ),
                      decoration: BoxDecoration(
                        color: soon ? md.bad : md.marigoldSoft,
                        borderRadius: BorderRadius.circular(999),
                      ),
                      child: Text(
                        when,
                        style: TextStyle(
                          fontSize: 12,
                          fontWeight: FontWeight.w800,
                          color: soon ? Colors.white : md.marigoldInk,
                        ),
                      ),
                    ),
                    AnimatedRotation(
                      turns: open ? .5 : 0,
                      duration: const Duration(milliseconds: 200),
                      child: Icon(Icons.expand_more, color: md.marigoldInk),
                    ),
                  ],
                ),
              ),
            ),
          ),
          if (open)
            Padding(
              padding: const EdgeInsets.fromLTRB(12, 0, 12, 12),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    '${t(context, 'openTill')} ${niceDate(alert.expires)}',
                    style: TextStyle(
                      fontSize: 13,
                      fontWeight: FontWeight.w700,
                      color: md.marigoldInk,
                    ),
                  ),
                  for (final r in alert.roles)
                    Container(
                      width: double.infinity,
                      margin: const EdgeInsets.only(top: 8),
                      padding: const EdgeInsets.all(10),
                      decoration: BoxDecoration(
                        border: Border.all(color: md.line),
                        borderRadius: BorderRadius.circular(10),
                      ),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            r.title,
                            style: const TextStyle(fontWeight: FontWeight.w800),
                          ),
                          for (final p in r.points)
                            Padding(
                              padding: const EdgeInsets.only(top: 4),
                              child: Text(
                                '• $p',
                                style: const TextStyle(
                                  fontSize: 13.5,
                                  height: 1.4,
                                ),
                              ),
                            ),
                        ],
                      ),
                    ),
                  const SizedBox(height: 10),
                  Wrap(
                    spacing: 8,
                    runSpacing: 8,
                    children: [
                      if (alert.applyUrl != null)
                        FilledButton.icon(
                          onPressed: () => openLink(alert.applyUrl!.url),
                          icon: const Icon(Icons.open_in_new, size: 18),
                          label: Text(t(context, 'apply')),
                        ),
                      OutlinedButton(
                        onPressed: onOpenPage,
                        child: Text(t(context, 'fullDetails')),
                      ),
                    ],
                  ),
                ],
              ),
            ),
        ],
      ),
    );
  }
}

/// Small coloured tag for a guide's kind (Govt jobs, Exams, Scholarships).
class KindTag extends StatelessWidget {
  const KindTag(this.kind, {super.key});
  final String kind;
  @override
  Widget build(BuildContext context) {
    final c = context.md.kind(kind);
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
      decoration: BoxDecoration(
        color: c.withValues(alpha: .12),
        borderRadius: BorderRadius.circular(6),
      ),
      child: Text(
        kindLabel(context, kind),
        style: TextStyle(color: c, fontSize: 11.5, fontWeight: FontWeight.w700),
      ),
    );
  }
}

class SaveButton extends StatelessWidget {
  const SaveButton(this.saveKey, {super.key});
  final String saveKey;
  @override
  Widget build(BuildContext context) {
    final store = StoreScope.of(context);
    final on = store.isSaved(saveKey);
    return IconButton(
      tooltip: on ? 'Remove from saved' : 'Save',
      icon: Icon(on ? Icons.bookmark : Icons.bookmark_border),
      onPressed: () => store.toggleSaved(saveKey),
    );
  }
}

class Disclaimer extends StatelessWidget {
  const Disclaimer({super.key});
  @override
  Widget build(BuildContext context) => Padding(
    padding: const EdgeInsets.all(16),
    child: Text(
      t(context, 'notAffiliated'),
      style: Theme.of(context).textTheme.bodySmall,
    ),
  );
}

/// One notice from an official website. [isNew]: not seen yet in the Notifications page.
class NoticeCard extends StatelessWidget {
  const NoticeCard(this.n, {super.key, this.isNew = false});
  final Notice n;
  final bool isNew;
  @override
  Widget build(BuildContext context) {
    final md = context.md;
    return Card(
      shape: isNew
          ? RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(14),
              side: BorderSide(color: md.brand, width: 1.4),
            )
          : null,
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
                        if (isNew) ...[
                          Container(
                            width: 8,
                            height: 8,
                            decoration: const BoxDecoration(
                              color: Color(0xFFE0453A),
                              shape: BoxShape.circle,
                            ),
                          ),
                          const SizedBox(width: 6),
                        ],
                        Flexible(
                          child: Container(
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
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                              style: TextStyle(
                                color: md.brand,
                                fontSize: 11.5,
                                fontWeight: FontWeight.w700,
                              ),
                            ),
                          ),
                        ),
                        const SizedBox(width: 8),
                        Text(
                          ago(n.firstSeen),
                          style: TextStyle(color: md.muted, fontSize: 12),
                        ),
                      ],
                    ),
                    const SizedBox(height: 8),
                    Text(
                      n.title,
                      maxLines: 3,
                      overflow: TextOverflow.ellipsis,
                      style: TextStyle(
                        fontWeight: isNew ? FontWeight.w700 : FontWeight.w600,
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
    );
  }
}
