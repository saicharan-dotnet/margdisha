import 'package:material_ui/material_ui.dart';

import '../config.dart';
import '../push.dart';
import '../store.dart';
import '../widgets.dart';

class SettingsScreen extends StatelessWidget {
  const SettingsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final store = StoreScope.of(context);
    return ListView(
      children: [
        SectionTitle(t(context, 'language')),
        RadioGroup<String>(
          groupValue: store.language,
          onChanged: (v) => store.setLanguage(v!),
          child: Column(
            children: [
              for (final (code, name) in [
                ('en', 'English'),
                ('te', 'తెలుగు (Telugu)'),
                ('hi', 'हिन्दी (Hindi)'),
              ])
                RadioListTile<String>(value: code, title: Text(name)),
            ],
          ),
        ),
        SectionTitle(t(context, 'alertsFor')),
        if (!Push.ready)
          const ListTile(
            leading: Icon(Icons.notifications_off_outlined),
            title: Text('Alerts are not switched on in this test version yet.'),
          ),
        for (final e in topics.entries)
          CheckboxListTile(
            title: Text(e.value),
            value: store.topics.contains(e.key),
            onChanged: !Push.ready
                ? null
                : (on) async {
                    final next = {...store.topics};
                    on == true ? next.add(e.key) : next.remove(e.key);
                    await store.setTopics(next);
                    await Push.enable(next);
                  },
          ),
        const Padding(
          padding: EdgeInsets.symmetric(horizontal: 16),
          child: Text(
            'At most a few alerts a day, never between 10 PM and 7 AM.',
            style: TextStyle(fontSize: 12),
          ),
        ),
        SectionTitle('About'),
        ListTile(
          leading: const Icon(Icons.privacy_tip_outlined),
          title: const Text('Privacy policy'),
          onTap: () => openLink(privacyUrl),
        ),
        ListTile(
          leading: const Icon(Icons.description_outlined),
          title: const Text('Terms of use'),
          onTap: () => openLink(termsUrl),
        ),
        ListTile(
          leading: const Icon(Icons.mail_outline),
          title: const Text('Contact us'),
          subtitle: const Text(contactEmail),
          onTap: () => openLink('mailto:$contactEmail'),
        ),
        ListTile(
          leading: const Icon(Icons.alt_route),
          title: Text(t(context, 'whatNext')),
          subtitle: const Text('margdisha.com/explore'),
          onTap: () => openLink('$siteUrl/explore'),
        ),
        ListTile(
          leading: const Icon(Icons.public),
          title: const Text('margdisha.com'),
          onTap: () => openLink(siteUrl),
        ),
        const Disclaimer(),
      ],
    );
  }
}
