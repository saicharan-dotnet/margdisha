import 'package:material_ui/material_ui.dart';

import '../store.dart';
import '../theme.dart';
import '../widgets.dart';
import 'alert_page.dart';
import 'home.dart';

class SavedScreen extends StatelessWidget {
  const SavedScreen({super.key});
  @override
  Widget build(BuildContext context) {
    final store = StoreScope.of(context);
    final feed = store.feed;
    final guides = [
      for (final g in feed?.guides ?? [])
        if (store.isSaved('guide:${g.route}')) g,
    ];
    final alerts = [
      for (final a in feed?.alerts ?? [])
        if (store.isSaved('alert:${a.id}')) a,
    ];
    if (guides.isEmpty && alerts.isEmpty) {
      return Center(
        child: Padding(
          padding: const EdgeInsets.all(32),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Icon(Icons.bookmark_border, size: 56, color: context.md.brand),
              const SizedBox(height: 12),
              Text(
                t(context, 'nothingSaved'),
                textAlign: TextAlign.center,
                style: TextStyle(color: context.md.muted),
              ),
            ],
          ),
        ),
      );
    }
    return ListView(
      padding: const EdgeInsets.symmetric(vertical: 10),
      children: [
        for (final a in alerts)
          HotAlertCard(
            a,
            onTap: () => Navigator.push(
              context,
              MaterialPageRoute(builder: (_) => AlertPage(a)),
            ),
          ),
        for (final g in guides) GuideCard(g, saved: true),
      ],
    );
  }
}
