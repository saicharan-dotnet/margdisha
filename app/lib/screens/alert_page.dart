import 'package:material_ui/material_ui.dart';

import '../models.dart';
import '../store.dart';
import '../theme.dart';
import '../widgets.dart';
import 'guide_page.dart';

class AlertPage extends StatelessWidget {
  const AlertPage(this.alert, {super.key});
  final JobAlert alert;

  @override
  Widget build(BuildContext context) {
    final guide = alert.guide == null
        ? null
        : StoreScope.of(context).feed?.guide(alert.guide!);
    final text = Theme.of(context).textTheme;
    return Scaffold(
      appBar: AppBar(
        title: Text(t(context, 'jobAlerts')),
        actions: [
          SaveButton('alert:${alert.id}'),
          IconButton(
            tooltip: t(context, 'share'),
            icon: const Icon(Icons.share),
            onPressed: () => shareText(
              '${alert.company}\n${t(context, 'lastDate')}: ${niceDate(alert.expires)}\n'
              '${alert.guide != null ? 'https://margdisha.com/${alert.guide}' : 'https://margdisha.com'}',
            ),
          ),
        ],
      ),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          HotAlertCard(alert, full: true),
          for (final r in alert.roles)
            Container(
              margin: const EdgeInsets.only(top: 12),
              padding: const EdgeInsets.all(14),
              decoration: BoxDecoration(
                color: context.md.surface,
                border: Border.all(color: context.md.line),
                borderRadius: BorderRadius.circular(12),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    r.title,
                    style: text.titleMedium?.copyWith(
                      fontWeight: FontWeight.w800,
                    ),
                  ),
                  for (final p in r.points)
                    Padding(
                      padding: const EdgeInsets.only(top: 8),
                      child: Row(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Padding(
                            padding: const EdgeInsets.only(top: 7, right: 10),
                            child: Icon(
                              Icons.circle,
                              size: 6,
                              color: context.md.marigold,
                            ),
                          ),
                          Expanded(
                            child: Text(
                              p,
                              style: const TextStyle(height: 1.45),
                            ),
                          ),
                        ],
                      ),
                    ),
                ],
              ),
            ),
          if (alert.email != null) ...[
            const SizedBox(height: 16),
            Text(
              'Apply by email: ${alert.email}${alert.referral != null ? ' (mention ${alert.referral})' : ''}',
            ),
          ],
          const SizedBox(height: 24),
          if (alert.applyUrl != null)
            FilledButton.icon(
              onPressed: () => openLink(alert.applyUrl!.url),
              icon: const Icon(Icons.open_in_new),
              label: Text(t(context, 'apply')),
            ),
          if (guide != null) ...[
            const SizedBox(height: 8),
            OutlinedButton(
              onPressed: () => Navigator.push(
                context,
                MaterialPageRoute(builder: (_) => GuidePage(guide)),
              ),
              child: Text(t(context, 'readGuide')),
            ),
          ],
          if (alert.source != null) ...[
            const SizedBox(height: 16),
            InkWell(
              onTap: () => openLink(alert.source!.url),
              child: Text(
                'Source: ${alert.source!.label}',
                style: TextStyle(color: Theme.of(context).colorScheme.primary),
              ),
            ),
          ],
          Text(
            alert.official
                ? '\nAlways check the official notification before applying.'
                : '\nShared by the company. MargDisha is not the recruiter and never asks for money.',
            style: text.bodySmall,
          ),
          const Disclaimer(),
        ],
      ),
    );
  }
}
