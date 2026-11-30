import 'package:material_ui/material_ui.dart';

import '../store.dart';
import '../widgets.dart';
import 'guide_page.dart';

class GuidesScreen extends StatefulWidget {
  const GuidesScreen({super.key});
  @override
  State<GuidesScreen> createState() => _GuidesScreenState();
}

class _GuidesScreenState extends State<GuidesScreen> {
  String kind = 'all';
  String query = '';

  @override
  Widget build(BuildContext context) {
    final store = StoreScope.of(context);
    final q = query.toLowerCase();
    final list = (store.feed?.guides ?? [])
        .where(
          (g) =>
              (kind == 'all' || g.kind == kind) &&
              (q.isEmpty ||
                  g.name.toLowerCase().contains(q) ||
                  g.summary.toLowerCase().contains(q)),
        )
        .toList();
    return RefreshIndicator(
      onRefresh: store.refresh,
      child: ListView(
        children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 12, 16, 4),
            child: TextField(
              decoration: const InputDecoration(
                prefixIcon: Icon(Icons.search),
                hintText: 'Search: police, SSC, NEET, scholarship…',
                border: OutlineInputBorder(),
              ),
              onChanged: (v) => setState(() => query = v),
            ),
          ),
          SingleChildScrollView(
            scrollDirection: Axis.horizontal,
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 4),
            child: Row(
              children: [
                for (final k in ['all', 'job', 'exam', 'scholarship'])
                  Padding(
                    padding: const EdgeInsets.symmetric(horizontal: 4),
                    child: ChoiceChip(
                      label: Text(
                        k == 'all' ? t(context, 'all') : kindLabel(context, k),
                      ),
                      selected: kind == k,
                      onSelected: (_) => setState(() => kind = k),
                    ),
                  ),
              ],
            ),
          ),
          if (list.isEmpty) const ListTile(title: Text('No guides match.')),
          for (final g in list)
            ListTile(
              title: Text(g.name),
              subtitle: Text(
                g.summary,
                maxLines: 2,
                overflow: TextOverflow.ellipsis,
              ),
              trailing: store.isSaved('guide:${g.route}')
                  ? const Icon(Icons.bookmark, size: 18)
                  : null,
              onTap: () => Navigator.push(
                context,
                MaterialPageRoute(builder: (_) => GuidePage(g)),
              ),
            ),
        ],
      ),
    );
  }
}
