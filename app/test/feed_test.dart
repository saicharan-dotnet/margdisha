import 'dart:convert';
import 'dart:io';

import 'package:flutter_test/flutter_test.dart';
import 'package:margdisha/models.dart';

/// The app must read the feed the website builds (dist/app/feed.json). This test uses a small sample
/// with the same shape; if the website build has run, it also checks the real file.
void main() {
  const sample = '''
{"version":1,"generated":"2026-12-01T00:00:00Z",
 "youtube":{"channelUrl":"https://www.youtube.com/@margdishaindia","channelId":"","videos":[{"id":"abc123","title":"TG Police guide","kind":"video","guide":"job/tg-police"}]},
 "stateSources":{"tg":["tgpsc","tgprb"],"ap":["appsc"]},
 "alerts":[{"id":"x","company":"APPSC Group-II","location":"Andhra Pradesh","posted":"2026-11-30","expires":"2026-12-11",
   "roles":[{"title":"Posts","points":["720 posts"]}],"applyUrl":{"label":"APPSC","url":"https://portal-psc.ap.gov.in/"},"official":true,"guide":"job/ap-group2"}],
 "guides":[{"route":"job/tg-police","kind":"job","name":"TG Police","summary":"How it works","updated":"2026-11-29",
   "sections":[{"h":"Who","p":["Para"],"list":["One","Two"]}],"faq":[["Q?","A."]]}]}''';

  test('reads the feed', () {
    final f = Feed.fromJson(jsonDecode(sample) as Map<String, dynamic>);
    expect(f.guides.single.sections.single.list, ['One', 'Two']);
    expect(f.guides.single.faq.single.$1, 'Q?');
    expect(f.alerts.single.daysLeft(DateTime(2026, 12, 1)), 10);
    expect(f.alerts.single.daysLeft(DateTime(2026, 12, 11, 23)), 0);
    expect(f.videos.single.watchUrl, 'https://www.youtube.com/watch?v=abc123');
    expect(f.guide('job/tg-police')?.name, 'TG Police');
  });

  test('labels notices by state', () {
    final f = Feed.fromJson(jsonDecode(sample) as Map<String, dynamic>);
    Notice n(String src) => Notice(
      id: 1,
      url: 'https://x',
      title: 't',
      sourceId: src,
      sourceName: '',
      area: 'job',
      firstSeen: DateTime(2026),
    );
    expect(f.regionOf(n('tgprb')), 'tg');
    expect(f.regionOf(n('appsc')), 'ap');
    expect(f.regionOf(n('ssc')), 'central');
  });

  test('reads the real website feed when it has been built', () {
    final file = File('../dist/app/feed.json');
    if (!file.existsSync()) return;
    final f = Feed.fromJson(
      jsonDecode(file.readAsStringSync()) as Map<String, dynamic>,
    );
    expect(f.guides, isNotEmpty);
    for (final g in f.guides) {
      expect(g.sections, isNotEmpty, reason: g.route);
    }
  });
}
