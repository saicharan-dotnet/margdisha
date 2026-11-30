import 'package:material_ui/material_ui.dart';

import '../ads.dart';
import '../models.dart';
import '../theme.dart';
import '../widgets.dart';

/// A written guide, shown natively so it reads well and works offline once loaded.
class GuidePage extends StatefulWidget {
  const GuidePage(this.guide, {super.key});
  final Guide guide;
  @override
  State<GuidePage> createState() => _GuidePageState();
}

class _GuidePageState extends State<GuidePage> {
  @override
  void initState() {
    super.initState();
    Ads.preloadInterstitial();
  }

  @override
  void dispose() {
    Ads.maybeShowInterstitial();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final g = widget.guide;
    final text = Theme.of(context).textTheme;
    return Scaffold(
      appBar: AppBar(
        title: Text(kindLabel(context, g.kind)),
        actions: [
          SaveButton('guide:${g.route}'),
          IconButton(
            tooltip: t(context, 'share'),
            icon: const Icon(Icons.share),
            onPressed: () => shareText('${g.name}\n${g.url}'),
          ),
        ],
      ),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Align(alignment: Alignment.centerLeft, child: KindTag(g.kind)),
          const SizedBox(height: 10),
          Text(
            g.name,
            style: text.headlineSmall?.copyWith(
              fontWeight: FontWeight.w800,
              height: 1.2,
            ),
          ),
          const SizedBox(height: 12),
          Container(
            padding: const EdgeInsets.all(14),
            decoration: BoxDecoration(
              color: context.md.brandSoft,
              borderRadius: BorderRadius.circular(12),
            ),
            child: Text(
              g.summary,
              style: text.bodyLarge?.copyWith(height: 1.45),
            ),
          ),
          const SizedBox(height: 8),
          Row(
            children: [
              Icon(Icons.verified_outlined, size: 16, color: context.md.ok),
              const SizedBox(width: 6),
              Text(
                'Last checked ${niceDate(g.updated)}',
                style: text.bodySmall?.copyWith(color: context.md.muted),
              ),
            ],
          ),
          for (final (i, s) in g.sections.indexed) ...[
            const SizedBox(height: 20),
            Text(
              s.heading,
              style: text.titleMedium?.copyWith(
                fontWeight: FontWeight.w800,
                color: context.md.brand,
              ),
            ),
            for (final p in s.paragraphs)
              Padding(
                padding: const EdgeInsets.only(top: 8),
                child: Text(p, style: text.bodyMedium?.copyWith(height: 1.5)),
              ),
            for (final l in s.list)
              Padding(
                padding: const EdgeInsets.only(top: 8),
                child: Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Padding(
                      padding: const EdgeInsets.only(top: 8, right: 10),
                      child: Icon(
                        Icons.circle,
                        size: 6,
                        color: context.md.marigold,
                      ),
                    ),
                    Expanded(
                      child: Text(
                        l,
                        style: text.bodyMedium?.copyWith(height: 1.5),
                      ),
                    ),
                  ],
                ),
              ),
            // One banner part-way through, between sections and away from buttons.
            if (i == 1) const Center(child: BannerSlot()),
          ],
          if (g.faq.isNotEmpty) ...[
            const SizedBox(height: 20),
            Text(
              'Questions',
              style: text.titleMedium?.copyWith(fontWeight: FontWeight.w700),
            ),
            for (final (q, a) in g.faq)
              ExpansionTile(
                tilePadding: EdgeInsets.zero,
                title: Text(q),
                children: [Text(a), const SizedBox(height: 8)],
              ),
          ],
          const SizedBox(height: 16),
          OutlinedButton.icon(
            onPressed: () => openLink(g.url),
            icon: const Icon(Icons.public),
            label: const Text('Open on margdisha.com'),
          ),
          const Disclaimer(),
        ],
      ),
    );
  }
}
