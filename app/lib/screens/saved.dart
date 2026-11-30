import 'package:material_ui/material_ui.dart';

import '../store.dart';
import '../widgets.dart';
import 'alert_page.dart';
import 'guide_page.dart';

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
          child: Text(t(context, 'nothingSaved'), textAlign: TextAlign.center),
        ),
      );
    }
    return ListView(
      children: [
        for (final a in alerts)
          ListTile(
            leading: const Icon(Icons.work_outline),
            title: Text(a.company),
            subtitle: Text('${t(context, 'lastDate')} ${niceDate(a.expires)}'),
            onTap: () => Navigator.push(
              context,
              MaterialPageRoute(builder: (_) => AlertPage(a)),
            ),
          ),
        for (final g in guides)
          ListTile(
            leading: const Icon(Icons.menu_book_outlined),
            title: Text(g.name),
            subtitle: Text(kindLabel(context, g.kind)),
            onTap: () => Navigator.push(
              context,
              MaterialPageRoute(builder: (_) => GuidePage(g)),
            ),
          ),
      ],
    );
  }
}
