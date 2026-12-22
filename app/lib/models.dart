/// Data shown in the app. It comes from margdisha.com/app/feed.json (guides, job alerts, videos)
/// and from Supabase (official notices collected from government websites).
library;

class Section {
  final String heading;
  final List<String> paragraphs;
  final List<String> list;
  Section(this.heading, this.paragraphs, this.list);
  factory Section.fromJson(Map<String, dynamic> j) =>
      Section(j['h'] as String? ?? '', _strings(j['p']), _strings(j['list']));
}

class Guide {
  final String route, kind, name, summary, updated;
  final List<Section> sections;
  final List<(String, String)> faq;
  Guide({
    required this.route,
    required this.kind,
    required this.name,
    required this.summary,
    required this.updated,
    required this.sections,
    required this.faq,
  });
  factory Guide.fromJson(Map<String, dynamic> j) => Guide(
    route: j['route'] as String,
    kind: j['kind'] as String? ?? 'job',
    name: j['name'] as String? ?? '',
    summary: j['summary'] as String? ?? '',
    updated: j['updated'] as String? ?? '',
    sections: (j['sections'] as List? ?? [])
        .map((s) => Section.fromJson(s as Map<String, dynamic>))
        .toList(),
    faq: (j['faq'] as List? ?? [])
        .map((f) => ((f as List)[0] as String, f[1] as String))
        .toList(),
  );
  String get url => 'https://margdisha.com/$route';
}

class Link {
  final String label, url;
  Link(this.label, this.url);
  static Link? fromJson(dynamic j) => j is Map
      ? Link(j['label'] as String? ?? '', j['url'] as String? ?? '')
      : null;
}

class AlertRole {
  final String title;
  final List<String> points;
  AlertRole(this.title, this.points);
}

class JobAlert {
  final String id, company, location, posted, expires;
  final List<AlertRole> roles;
  final Link? applyUrl, source;
  final String? email, referral, guide;
  final bool official;
  JobAlert({
    required this.id,
    required this.company,
    required this.location,
    required this.posted,
    required this.expires,
    required this.roles,
    this.applyUrl,
    this.source,
    this.email,
    this.referral,
    this.guide,
    this.official = false,
  });
  factory JobAlert.fromJson(Map<String, dynamic> j) => JobAlert(
    id: j['id'] as String,
    company: j['company'] as String? ?? '',
    location: j['location'] as String? ?? '',
    posted: j['posted'] as String? ?? '',
    expires: j['expires'] as String? ?? '',
    roles: (j['roles'] as List? ?? [])
        .map(
          (r) => AlertRole(r['title'] as String? ?? '', _strings(r['points'])),
        )
        .toList(),
    applyUrl: Link.fromJson(j['applyUrl']),
    source: Link.fromJson(j['source']),
    email: j['email'] as String?,
    referral: j['referral'] as String?,
    guide: j['guide'] as String?,
    official: j['official'] == true,
  );

  /// Days left to apply, counting the last date itself (0 = closes today).
  int daysLeft(DateTime today) =>
      DateTime.parse(expires)
          .difference(DateTime(today.year, today.month, today.day))
          .inDays;
}

class Video {
  final String id, title, kind;
  final String? guide;
  Video(this.id, this.title, this.kind, [this.guide]);
  factory Video.fromJson(Map<String, dynamic> j) => Video(
    j['id'] as String,
    j['title'] as String? ?? '',
    j['kind'] as String? ?? 'video',
    j['guide'] as String?,
  );
  String get thumbnail => 'https://i.ytimg.com/vi/$id/hqdefault.jpg';
  String get watchUrl => kind == 'short'
      ? 'https://www.youtube.com/shorts/$id'
      : 'https://www.youtube.com/watch?v=$id';
}

class Notice {
  final int id;
  final String url, title, sourceId, sourceName, area;
  final DateTime firstSeen;
  Notice({
    required this.id,
    required this.url,
    required this.title,
    required this.sourceId,
    required this.sourceName,
    required this.area,
    required this.firstSeen,
  });
  factory Notice.fromJson(Map<String, dynamic> j) => Notice(
    id: (j['id'] as num).toInt(),
    url: j['url'] as String,
    title: j['title'] as String,
    sourceId: j['source_id'] as String? ?? '',
    sourceName: j['source_name'] as String? ?? '',
    area: j['area'] as String? ?? 'job',
    // stored in UTC; shown and grouped by the phone's own day (IST)
    firstSeen:
        DateTime.tryParse(j['first_seen'] as String? ?? '')?.toLocal() ??
        DateTime.now(),
  );
}

class Feed {
  final DateTime generated;
  final String channelUrl, channelId;
  final List<Video> videos;
  final List<JobAlert> alerts;
  final List<Guide> guides;
  final List<SchoolEntry> schools;
  final Map<String, Set<String>> stateSources;
  Feed({
    required this.generated,
    required this.channelUrl,
    required this.channelId,
    required this.videos,
    required this.alerts,
    required this.guides,
    this.schools = const [],
    required this.stateSources,
  });
  factory Feed.fromJson(Map<String, dynamic> j) {
    final yt = j['youtube'] as Map<String, dynamic>? ?? {};
    final st = j['stateSources'] as Map<String, dynamic>? ?? {};
    return Feed(
      generated:
          DateTime.tryParse(j['generated'] as String? ?? '') ?? DateTime.now(),
      channelUrl:
          yt['channelUrl'] as String? ??
          'https://www.youtube.com/@margdishaindia',
      channelId: yt['channelId'] as String? ?? '',
      videos: (yt['videos'] as List? ?? [])
          .map((v) => Video.fromJson(v as Map<String, dynamic>))
          .toList(),
      // Never show a job alert whose last date has passed (a saved or built-in feed can be old).
      alerts: (j['alerts'] as List? ?? [])
          .map((a) => JobAlert.fromJson(a as Map<String, dynamic>))
          .where(
            (a) =>
                DateTime.tryParse(a.expires) == null ||
                a.daysLeft(DateTime.now()) >= 0,
          )
          .toList(),
      guides: (j['guides'] as List? ?? [])
          .map((g) => Guide.fromJson(g as Map<String, dynamic>))
          .toList(),
      schools: (j['schools'] as List? ?? [])
          .map((e) => SchoolEntry.fromJson(e as Map<String, dynamic>))
          .toList(),
      stateSources: {
        for (final e in st.entries) e.key: _strings(e.value).toSet(),
      },
    );
  }
  Guide? guide(String route) {
    for (final g in guides) {
      if (g.route == route) return g;
    }
    return null;
  }

  /// 'tg', 'ap' or 'central' for a notice, from the website's list of state boards.
  String regionOf(Notice n) {
    for (final e in stateSources.entries) {
      if (e.value.contains(n.sourceId)) return e.key;
    }
    if (n.sourceId.startsWith('tg') || n.sourceId.startsWith('ts')) return 'tg';
    if (n.sourceId.startsWith('ap')) return 'ap';
    return 'central';
  }
}

List<String> _strings(dynamic v) =>
    v is List ? v.map((e) => e.toString()).toList() : const [];

/// When a school's admission forms usually open (from the website's Schools page). Planning
/// guidance only: dates change every year, so each entry links to the official website.
class SchoolEntry {
  final String id, school, sector, joins, who, selection, url;
  final String? state;
  final int formsFrom, formsTo;
  final bool irregular;
  final List<String> steps;
  SchoolEntry({
    required this.id,
    required this.school,
    required this.sector,
    required this.joins,
    required this.who,
    required this.selection,
    required this.url,
    this.state,
    required this.formsFrom,
    required this.formsTo,
    this.irregular = false,
    this.steps = const [],
  });
  factory SchoolEntry.fromJson(Map<String, dynamic> j) => SchoolEntry(
    id: j['id'] as String? ?? '',
    school: j['school'] as String? ?? '',
    sector: j['sector'] as String? ?? '',
    joins: j['joins'] as String? ?? '',
    who: j['who'] as String? ?? '',
    selection: j['selection'] as String? ?? '',
    url: j['url'] as String? ?? '',
    state: j['state'] as String?,
    formsFrom: (j['formsFrom'] as num?)?.toInt() ?? 1,
    formsTo: (j['formsTo'] as num?)?.toInt() ?? 1,
    irregular: j['irregular'] == true,
    steps: _strings(j['steps']),
  );

  bool _inWindow(int m) => formsFrom <= formsTo
      ? m >= formsFrom && m <= formsTo
      : m >= formsFrom || m <= formsTo;

  /// Months until the forms usually open (0 = open now, 99 = no fixed time).
  int monthsUntil(DateTime now) {
    if (irregular) return 99;
    final m = now.month;
    return _inWindow(m) ? 0 : (formsFrom - m + 12) % 12;
  }

  static const _months = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ];

  /// "Usually Nov to Jan".
  String get window => irregular
      ? 'Only when seats are notified'
      : formsFrom == formsTo
      ? 'Usually in ${_months[formsFrom - 1]}'
      : 'Usually ${_months[formsFrom - 1]} to ${_months[formsTo - 1]}';
}
