import 'package:material_ui/material_ui.dart';

import '../config.dart';
import '../push.dart';
import '../store.dart';
import '../theme.dart';
import '../widgets.dart';

/// First launch only: three short pages. No sign-up: language and alert choices stay on the phone.
class WelcomeScreen extends StatefulWidget {
  const WelcomeScreen({super.key});
  @override
  State<WelcomeScreen> createState() => _WelcomeScreenState();
}

class _WelcomeScreenState extends State<WelcomeScreen> {
  final _pages = PageController();
  int page = 0;

  void _next() => _pages.nextPage(
    duration: const Duration(milliseconds: 350),
    curve: Curves.easeOutCubic,
  );

  bool _busy = false;

  /// Always goes on to Home. Turning on alerts asks the phone's permission and subscribes to the
  /// chosen topics; that can be slow or fail (no internet, Play services busy), so it never holds
  /// up the welcome screen: a few seconds at most, then the rest carries on in the background.
  Future<void> _finish({required bool alerts}) async {
    if (_busy) return;
    setState(() => _busy = true);
    final store = StoreScope.of(context);
    if (alerts) {
      try {
        await Push.enable(store.topics).timeout(const Duration(seconds: 8));
      } catch (e) {
        debugPrint('Alerts not fully turned on yet: $e');
      }
    }
    await store.markAlertsAsked();
    await store.finishOnboarding();
  }

  @override
  void dispose() {
    _pages.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final md = context.md;
    return Scaffold(
      backgroundColor: md.bg,
      body: Stack(
        children: [
          PageView(
            controller: _pages,
            onPageChanged: (i) => setState(() => page = i),
            children: [_intro(context), _language(context), _alerts(context)],
          ),
          Positioned(
            left: 0,
            right: 0,
            bottom: 24,
            child: SafeArea(
              child: Row(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  for (var i = 0; i < 3; i++)
                    AnimatedContainer(
                      duration: const Duration(milliseconds: 250),
                      margin: const EdgeInsets.symmetric(horizontal: 4),
                      width: page == i ? 22 : 8,
                      height: 8,
                      decoration: BoxDecoration(
                        color: page == i ? md.brand : md.line,
                        borderRadius: BorderRadius.circular(8),
                      ),
                    ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _intro(BuildContext context) => Stack(
    children: [
      Positioned.fill(
        child: Image.asset(
          'assets/hero.jpg',
          fit: BoxFit.cover,
          alignment: const Alignment(.56, 0),
        ),
      ),
      Positioned.fill(
        child: DecoratedBox(
          decoration: BoxDecoration(
            gradient: LinearGradient(
              begin: Alignment.topCenter,
              end: Alignment.bottomCenter,
              colors: [
                const Color(0xFF081626).withValues(alpha: .25),
                const Color(0xFF081626).withValues(alpha: .55),
                const Color(0xFF081626).withValues(alpha: .95),
              ],
            ),
          ),
        ),
      ),
      SafeArea(
        child: Padding(
          padding: const EdgeInsets.fromLTRB(24, 24, 24, 64),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              ClipRRect(
                borderRadius: BorderRadius.circular(18),
                child: Image.asset('assets/logo.png', width: 72, height: 72),
              ),
              const Spacer(),
              Text(
                t(context, 'welcome'),
                style: const TextStyle(
                  color: Colors.white,
                  fontSize: 32,
                  fontWeight: FontWeight.w800,
                  height: 1.15,
                ),
              ),
              const SizedBox(height: 12),
              Text(
                t(context, 'welcomeSub'),
                style: TextStyle(
                  color: Colors.white.withValues(alpha: .9),
                  fontSize: 16,
                  height: 1.45,
                ),
              ),
              const SizedBox(height: 16),
              Row(
                children: [
                  const Icon(
                    Icons.verified,
                    color: Color(0xFFFFD27A),
                    size: 20,
                  ),
                  const SizedBox(width: 8),
                  Text(
                    t(context, 'noSignup'),
                    style: const TextStyle(
                      color: Color(0xFFFFD27A),
                      fontWeight: FontWeight.w700,
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 24),
              FilledButton(onPressed: _next, child: Text(t(context, 'next'))),
            ],
          ),
        ),
      ),
    ],
  );

  Widget _language(BuildContext context) {
    final store = StoreScope.of(context);
    final md = context.md;
    return SafeArea(
      child: Padding(
        padding: const EdgeInsets.fromLTRB(24, 32, 24, 64),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Icon(Icons.translate, size: 40, color: md.brand),
            const SizedBox(height: 16),
            Text(
              t(context, 'chooseLanguage'),
              style: const TextStyle(fontSize: 28, fontWeight: FontWeight.w800),
            ),
            const SizedBox(height: 24),
            for (final (code, name, sample) in [
              ('en', 'English', 'Menus in English'),
              ('te', 'తెలుగు', 'Menus in Telugu'),
              ('hi', 'हिन्दी', 'Menus in Hindi'),
            ])
              Padding(
                padding: const EdgeInsets.only(bottom: 12),
                child: _ChoiceTile(
                  selected: store.language == code,
                  title: name,
                  subtitle: sample,
                  onTap: () => store.setLanguage(code),
                ),
              ),
            const Spacer(),
            FilledButton(onPressed: _next, child: Text(t(context, 'next'))),
          ],
        ),
      ),
    );
  }

  Widget _alerts(BuildContext context) {
    final store = StoreScope.of(context);
    final md = context.md;
    return SafeArea(
      child: Padding(
        padding: const EdgeInsets.fromLTRB(24, 32, 24, 64),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Pulse(
              builder: (context, v) {
                final g = v < .5 ? v * 2 : (1 - v) * 2;
                return Container(
                  padding: const EdgeInsets.all(12),
                  decoration: BoxDecoration(
                    color: md.marigoldSoft,
                    shape: BoxShape.circle,
                    boxShadow: [
                      BoxShadow(
                        color: md.marigold.withValues(alpha: .35 * g),
                        spreadRadius: 8 * g,
                      ),
                    ],
                  ),
                  child: Icon(
                    Icons.notifications_active,
                    size: 32,
                    color: md.marigoldInk,
                  ),
                );
              },
            ),
            const SizedBox(height: 16),
            Text(
              t(context, 'neverMiss'),
              style: const TextStyle(fontSize: 28, fontWeight: FontWeight.w800),
            ),
            const SizedBox(height: 8),
            Text(
              t(context, 'neverMissSub'),
              style: TextStyle(color: md.muted, fontSize: 15, height: 1.4),
            ),
            const SizedBox(height: 20),
            Wrap(
              spacing: 8,
              runSpacing: 8,
              children: [
                for (final e in topics.entries)
                  FilterChip(
                    label: Text(e.value),
                    labelStyle: TextStyle(
                      fontWeight: FontWeight.w600,
                      color: store.topics.contains(e.key) ? Colors.white : null,
                    ),
                    checkmarkColor: Colors.white,
                    selected: store.topics.contains(e.key),
                    onSelected: (on) {
                      final next = {...store.topics};
                      on ? next.add(e.key) : next.remove(e.key);
                      store.setTopics(next);
                    },
                  ),
              ],
            ),
            const Spacer(),
            FilledButton.icon(
              onPressed: _busy ? null : () => _finish(alerts: true),
              icon: _busy
                  ? const SizedBox(
                      width: 18,
                      height: 18,
                      child: CircularProgressIndicator(strokeWidth: 2),
                    )
                  : const Icon(Icons.notifications_active_outlined),
              label: Text(
                Push.ready
                    ? t(context, 'turnOnAlerts')
                    : t(context, 'getStarted'),
              ),
            ),
            const SizedBox(height: 4),
            Center(
              child: TextButton(
                onPressed: _busy ? null : () => _finish(alerts: false),
                child: Text(t(context, 'later')),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _ChoiceTile extends StatelessWidget {
  const _ChoiceTile({
    required this.selected,
    required this.title,
    required this.subtitle,
    required this.onTap,
  });
  final bool selected;
  final String title, subtitle;
  final VoidCallback onTap;
  @override
  Widget build(BuildContext context) {
    final md = context.md;
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(14),
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 200),
        padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 16),
        decoration: BoxDecoration(
          color: selected ? md.brandSoft : md.surface,
          border: Border.all(
            color: selected ? md.brand : md.line,
            width: selected ? 2 : 1,
          ),
          borderRadius: BorderRadius.circular(14),
        ),
        child: Row(
          children: [
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    title,
                    style: const TextStyle(
                      fontSize: 20,
                      fontWeight: FontWeight.w800,
                    ),
                  ),
                  Text(subtitle, style: TextStyle(color: md.muted)),
                ],
              ),
            ),
            Icon(
              selected ? Icons.check_circle : Icons.circle_outlined,
              color: selected ? md.brand : md.line,
            ),
          ],
        ),
      ),
    );
  }
}
