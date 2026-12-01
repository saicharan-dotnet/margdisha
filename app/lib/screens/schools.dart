import 'package:material_ui/material_ui.dart';

import '../config.dart';
import '../models.dart';
import '../store.dart';
import '../theme.dart';
import '../widgets.dart';

/// School admissions (Navodaya, Sainik, Kendriya Vidyalaya, residential schools): when the forms
/// usually open, who can apply and the official website, as on the website's Schools page.
class SchoolsScreen extends StatelessWidget {
  const SchoolsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final store = StoreScope.of(context);
    final now = DateTime.now();
    final list = [...?store.feed?.schools]
      ..sort((a, b) => a.monthsUntil(now).compareTo(b.monthsUntil(now)));
    return Scaffold(
      appBar: AppBar(title: Text(t(context, 'schoolAdmissions'))),
      body: ListView(
        padding: const EdgeInsets.only(bottom: 24),
        children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 12, 16, 4),
            child: Text(
              'When the forms usually open, based on past years. Dates change every year, so always check the official website.',
              style: TextStyle(color: context.md.muted, fontSize: 13),
            ),
          ),
          if (list.isEmpty)
            const ListTile(
              title: Text('Pull down on Home to load school admissions.'),
            ),
          for (final s in list) SchoolCard(s, expanded: true),
          ListTile(
            leading: const Icon(Icons.public),
            title: const Text('See school admissions on our website'),
            trailing: const Icon(Icons.open_in_new, size: 18),
            onTap: () => openLink('$siteUrl/schools'),
          ),
          const Disclaimer(),
        ],
      ),
    );
  }
}

class SchoolCard extends StatelessWidget {
  const SchoolCard(this.s, {super.key, this.expanded = false});
  final SchoolEntry s;
  final bool expanded;

  @override
  Widget build(BuildContext context) {
    final md = context.md;
    final n = s.monthsUntil(DateTime.now());
    final (label, fg, bg) = n == 0
        ? ('Forms usually open now', md.ok, md.okBg)
        : n <= 2
        ? ('Opens in about $n month${n == 1 ? '' : 's'}', md.warn, md.warnBg)
        : n == 99
        ? ('No fixed time', md.muted, md.surface2)
        : ('Opens in about $n months', md.muted, md.surface2);
    return Card(
      child: InkWell(
        borderRadius: BorderRadius.circular(14),
        onTap: expanded ? null : () => _open(context),
        child: Padding(
          padding: const EdgeInsets.all(14),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Wrap(
                spacing: 8,
                runSpacing: 6,
                children: [
                  _Tag(label, fg, bg),
                  _Tag(s.state ?? s.sector, md.brand, md.brandSoft),
                ],
              ),
              const SizedBox(height: 8),
              Text(
                s.school,
                style: const TextStyle(
                  fontWeight: FontWeight.w800,
                  fontSize: 16,
                  height: 1.3,
                ),
              ),
              const SizedBox(height: 4),
              Text(
                '${s.joins} · ${s.window}',
                style: TextStyle(color: md.muted, fontSize: 13.5),
              ),
              if (expanded) ...[
                const SizedBox(height: 8),
                Text(s.who, style: const TextStyle(height: 1.4)),
                if (s.selection.isNotEmpty) ...[
                  const SizedBox(height: 6),
                  Text(
                    'Selection: ${s.selection}',
                    style: TextStyle(color: md.muted, height: 1.4),
                  ),
                ],
                if (s.steps.isNotEmpty) ...[
                  const SizedBox(height: 8),
                  const Text(
                    'How to apply',
                    style: TextStyle(fontWeight: FontWeight.w700),
                  ),
                  for (final (i, step) in s.steps.indexed)
                    Padding(
                      padding: const EdgeInsets.only(top: 4),
                      child: Text(
                        '${i + 1}. $step',
                        style: const TextStyle(height: 1.4),
                      ),
                    ),
                ],
                const SizedBox(height: 10),
                FilledButton.tonalIcon(
                  onPressed: () => openLink(s.url),
                  icon: const Icon(Icons.open_in_new, size: 18),
                  label: const Text('Official website'),
                ),
              ],
            ],
          ),
        ),
      ),
    );
  }

  void _open(BuildContext context) => Navigator.push(
    context,
    MaterialPageRoute(builder: (_) => const SchoolsScreen()),
  );
}

class _Tag extends StatelessWidget {
  const _Tag(this.text, this.fg, this.bg);
  final String text;
  final Color fg, bg;
  @override
  Widget build(BuildContext context) => Container(
    padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
    decoration: BoxDecoration(
      color: bg,
      borderRadius: BorderRadius.circular(6),
    ),
    child: Text(
      text,
      style: TextStyle(color: fg, fontSize: 11.5, fontWeight: FontWeight.w700),
    ),
  );
}
