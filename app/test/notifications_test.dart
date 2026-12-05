import 'dart:convert';

import 'package:flutter_test/flutter_test.dart';
import 'package:margdisha/store.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// The bell counts what came in since the user last opened Notifications, and opening it clears the count.
void main() {
  String notices(List<Duration> ages) => jsonEncode([
    for (final (i, a) in ages.indexed)
      {
        'id': i,
        'url': 'https://example.gov.in/$i',
        'title': 'Notice $i',
        'source_id': 'appsc',
        'source_name': 'APPSC',
        'area': 'job',
        'first_seen': DateTime.now().subtract(a).toUtc().toIso8601String(),
      },
  ]);

  test('counts the last day before the first visit', () async {
    SharedPreferences.setMockInitialValues({
      'notices': notices([
        const Duration(hours: 1),
        const Duration(hours: 5),
        const Duration(days: 3),
      ]),
    });
    final store = AppStore(await SharedPreferences.getInstance());
    expect(store.unseenCount, 2);
    await store.markNoticesSeen();
    expect(store.unseenCount, 0);
  });

  test('counts only notices newer than the last visit', () async {
    SharedPreferences.setMockInitialValues({
      'notices': notices([
        const Duration(minutes: 10),
        const Duration(hours: 3),
      ]),
      'noticesSeen': DateTime.now()
          .subtract(const Duration(hours: 1))
          .toIso8601String(),
    });
    final store = AppStore(await SharedPreferences.getInstance());
    expect(store.unseenCount, 1);
  });
}
