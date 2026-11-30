import 'package:material_ui/material_ui.dart';

import '../store.dart';
import '../widgets.dart';
import 'home.dart';

class GuidesScreen extends StatefulWidget {
  const GuidesScreen({super.key});
  @override
  State<GuidesScreen> createState() => _GuidesScreenState();
}

class _GuidesScreenState extends State<GuidesScreen> {
  String kind = 'all';
  final _q = TextEditingController();

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    // A search typed on Home lands here.
    final s = StoreScope.of(context).search;
    if (s != _q.text) _q.text = s;
  }

  @override
  void dispose() {
    _q.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final store = StoreScope.of(context);
    final q = store.search.toLowerCase();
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
        padding: const EdgeInsets.only(bottom: 24),
        children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 16, 16, 8),
            child: TextField(
              controller: _q,
              decoration: InputDecoration(
                prefixIcon: const Icon(Icons.search),
                hintText: t(context, 'searchHint'),
                suffixIcon: store.search.isEmpty
                    ? null
                    : IconButton(
                        icon: const Icon(Icons.close),
                        onPressed: () => store.setSearch(''),
                      ),
              ),
              onChanged: store.setSearch,
            ),
          ),
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 4, 16, 8),
            child: Wrap(
              spacing: 8,
              runSpacing: 8,
              children: [
                for (final k in ['all', 'job', 'exam', 'scholarship'])
                  ChoiceChip(
                    label: Text(
                      k == 'all' ? t(context, 'all') : kindLabel(context, k),
                    ),
                    selected: kind == k,
                    onSelected: (_) => setState(() => kind = k),
                  ),
              ],
            ),
          ),
          if (list.isEmpty) const ListTile(title: Text('No guides match.')),
          for (final g in list)
            GuideCard(g, saved: store.isSaved('guide:${g.route}')),
        ],
      ),
    );
  }
}
