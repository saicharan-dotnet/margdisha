import 'package:material_ui/material_ui.dart';
import 'package:share_plus/share_plus.dart';
import 'package:url_launcher/url_launcher.dart';

import 'models.dart';
import 'store.dart';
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
  final days = m ~/ 1440;
  return days == 1 ? 'yesterday' : '$days days ago';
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
  const SectionTitle(this.text, {super.key, this.trailing});
  final String text;
  final Widget? trailing;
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
    final urgent = left <= 3;
    final scheme = Theme.of(context).colorScheme;
    final text = left <= 0
        ? t(context, 'closesToday')
        : '$left ${t(context, 'daysLeft')}';
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
      decoration: BoxDecoration(
        color: urgent ? scheme.errorContainer : scheme.tertiaryContainer,
        borderRadius: BorderRadius.circular(20),
      ),
      child: Text(
        text,
        style: TextStyle(
          fontSize: 12,
          fontWeight: FontWeight.w600,
          color: urgent ? scheme.onErrorContainer : scheme.onTertiaryContainer,
        ),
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
