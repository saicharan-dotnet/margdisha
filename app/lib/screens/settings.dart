import 'package:flutter/services.dart';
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
        ListTile(
          leading: const Icon(Icons.notifications_active_outlined),
          title: const Text('Alert check'),
          subtitle: const Text('See if alerts can reach this phone'),
          onTap: () => _alertCheck(context, store),
        ),
        ListTile(
          leading: const Icon(Icons.send_outlined),
          title: const Text('Join our Telegram channel'),
          subtitle: const Text('Every new alert, also on Telegram: t.me/margdisha'),
          onTap: () => openLink(telegramUrl),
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

  /// Shows whether alerts can reach this phone, signs up for the chosen topics again, and offers the
  /// phone's code so a test alert can be sent to this phone alone.
  Future<void> _alertCheck(BuildContext context, AppStore store) async {
    showDialog<void>(
      context: context,
      builder: (_) => const Center(child: CircularProgressIndicator()),
    );
    final c = await Push.check();
    if (c.ready && c.permission == 'authorized') {
      await Push.resync(store.topics);
    }
    if (!context.mounted) return;
    Navigator.pop(context);
    final ok = c.ready && c.permission == 'authorized' && c.token != null;
    await showDialog<void>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: Text(
          ok ? 'Alerts can reach this phone' : 'Alerts may not arrive',
        ),
        content: SingleChildScrollView(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            mainAxisSize: MainAxisSize.min,
            children: [
              Text('Firebase: ${c.ready ? 'on' : 'off in this build'}'),
              Text('Notifications allowed: ${c.permission}'),
              Text('Phone code: ${c.token == null ? 'none' : 'yes'}'),
              Text('Topics: ${store.topics.join(', ')}, all'),
              if (c.permission == 'denied')
                const Padding(
                  padding: EdgeInsets.only(top: 8),
                  child: Text(
                    'Turn on notifications for MargDisha in your phone Settings > Apps.',
                  ),
                ),
            ],
          ),
        ),
        actions: [
          if (c.token != null)
            TextButton(
              onPressed: () {
                Clipboard.setData(ClipboardData(text: c.token!));
                ScaffoldMessenger.of(context).showSnackBar(
                  const SnackBar(content: Text('Phone code copied')),
                );
              },
              child: const Text('Copy phone code'),
            ),
          if (c.token != null)
            TextButton(
              onPressed: () => shareText(c.token!),
              child: const Text('Share'),
            ),
          TextButton(
            onPressed: () => Navigator.pop(ctx),
            child: const Text('OK'),
          ),
        ],
      ),
    );
  }
}
