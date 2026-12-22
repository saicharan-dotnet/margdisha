import 'dart:convert';

import 'package:flutter_test/flutter_test.dart';
import 'package:margdisha/screens/notifications.dart';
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

  test('today comes first, even a notice stored in UTC late last night', () {
    final now = DateTime(2026, 12, 8, 8, 25); // 8:25 AM on the phone
    final items = [
      DateTime(2026, 12, 7, 22), // yesterday 10 PM
      DateTime(2026, 12, 8), // a job alert posted today (date only)
      DateTime(
        2026,
        12,
        8,
        1,
        30,
      ).toUtc(), // today 1:30 AM, kept in UTC (7 Dec)
      DateTime(2026, 12, 8, 7), // today 7 AM
      DateTime(2026, 12, 5), // earlier
    ];
    sortByDay(items, (d) => d, now);
    expect(items.map((d) => dayGroup(d, now)).toList(), [0, 0, 0, 1, 2]);
    expect(items.first, DateTime(2026, 12, 8, 7));
  });
}
