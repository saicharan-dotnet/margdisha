import 'package:http/http.dart' as http;
import 'package:material_ui/material_ui.dart';
import 'package:youtube_player/youtube_player.dart';

import '../models.dart';
import '../store.dart';
import '../theme.dart';
import '../widgets.dart';
import 'guide_page.dart';

/// Our YouTube videos. They play in YouTube's own player (views count on the channel), with
/// "Open in YouTube" for subscribing and comments. No ads are placed on or near the player.
class VideosScreen extends StatefulWidget {
  const VideosScreen({super.key});
  @override
  State<VideosScreen> createState() => _VideosScreenState();
}

class _VideosScreenState extends State<VideosScreen> {
  List<Video> latest = [];
  String? loadedFor;

  /// Latest uploads from YouTube's public channel feed (no key needed), when the channel ID is set.
  Future<void> _loadLatest(String channelId) async {
    loadedFor = channelId;
    try {
      final r = await http.get(
        Uri.parse(
          'https://www.youtube.com/feeds/videos.xml?channel_id=$channelId',
        ),
      );
      if (r.statusCode != 200) return;
      final out = <Video>[];
      for (final m in RegExp(r'<entry>([\s\S]*?)</entry>').allMatches(r.body)) {
        final e = m.group(1)!;
        final id = RegExp(r'<yt:videoId>([^<]+)</yt:videoId>')
            .firstMatch(e)
            ?.group(1);
        final title =
            RegExp(r'<title>([^<]*)</title>').firstMatch(e)?.group(1) ?? '';
        final short = e.contains('/shorts/');
        if (id != null) {
          out.add(Video(id, _unescape(title), short ? 'short' : 'video'));
        }
      }
      if (mounted) setState(() => latest = out);
    } catch (_) {}
  }

  @override
  Widget build(BuildContext context) {
    final feed = StoreScope.of(context).feed;
    if (feed != null &&
        feed.channelId.isNotEmpty &&
        loadedFor != feed.channelId) {
      _loadLatest(feed.channelId);
    }
    final picked = feed?.videos ?? const <Video>[];
    final ids = picked.map((v) => v.id).toSet();
    final all = [...picked, ...latest.where((v) => !ids.contains(v.id))];
    final md = context.md;
    return ListView(
      padding: const EdgeInsets.only(bottom: 24),
      children: [
        Container(
          margin: const EdgeInsets.fromLTRB(16, 16, 16, 8),
          padding: const EdgeInsets.all(18),
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(18),
            gradient: const LinearGradient(
              colors: [Color(0xFF0E5A52), Color(0xFF0B3F3A)],
              begin: Alignment.topLeft,
              end: Alignment.bottomRight,
            ),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  ClipRRect(
                    borderRadius: BorderRadius.circular(12),
                    child: Image.asset(
                      'assets/logo.png',
                      width: 48,
                      height: 48,
                    ),
                  ),
                  const SizedBox(width: 12),
                  const Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          'MargDisha on YouTube',
                          style: TextStyle(
                            color: Colors.white,
                            fontWeight: FontWeight.w800,
                            fontSize: 17,
                          ),
                        ),
                        Text(
                          '@margdishaindia',
                          style: TextStyle(
                            color: Color(0xFFCDE7E2),
                            fontSize: 13,
                          ),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 10),
              const Text(
                'Job alerts as Shorts every day, and full guides for TG, AP and central exams.',
                style: TextStyle(color: Colors.white, height: 1.4),
              ),
              const SizedBox(height: 14),
              FilledButton.icon(
                onPressed: () => openLink(
                  '${feed?.channelUrl ?? 'https://www.youtube.com/@margdishaindia'}?sub_confirmation=1',
                ),
                style: FilledButton.styleFrom(
                  backgroundColor: const Color(0xFFE0453A),
                  foregroundColor: Colors.white,
                ),
                icon: const Icon(Icons.play_arrow_rounded),
                label: Text(t(context, 'subscribe')),
              ),
            ],
          ),
        ),
        if (all.isEmpty)
          Padding(
            padding: const EdgeInsets.all(24),
            child: Text(
              'New videos appear here. Meanwhile, open our channel to watch them all.',
              textAlign: TextAlign.center,
              style: TextStyle(color: md.muted),
            ),
          ),
        for (final v in all)
          ListTile(
            contentPadding: const EdgeInsets.symmetric(
              horizontal: 16,
              vertical: 6,
            ),
            leading: ClipRRect(
              borderRadius: BorderRadius.circular(6),
              child: Image.network(
                v.thumbnail,
                width: 112,
                height: 63,
                fit: BoxFit.cover,
                errorBuilder: (_, _, _) => const SizedBox(
                  width: 112,
                  height: 63,
                  child: Icon(Icons.play_circle_outline),
                ),
              ),
            ),
            title: Text(v.title, maxLines: 2, overflow: TextOverflow.ellipsis),
            subtitle: Text(v.kind == 'short' ? 'Short' : 'Video'),
            onTap: () => Navigator.push(
              context,
              MaterialPageRoute(builder: (_) => VideoPage(v)),
            ),
          ),
      ],
    );
  }
}

class VideoPage extends StatefulWidget {
  const VideoPage(this.video, {super.key});
  final Video video;
  @override
  State<VideoPage> createState() => _VideoPageState();
}

class _VideoPageState extends State<VideoPage> {
  late final YoutubePlayerController controller =
      YoutubePlayerController.fromVideoId(
        videoId: widget.video.id,
        autoPlay: true,
      );

  @override
  void dispose() {
    controller.close();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final v = widget.video;
    final guide = v.guide == null
        ? null
        : StoreScope.of(context).feed?.guide(v.guide!);
    final player = YoutubePlayer(
      controller: controller,
      aspectRatio: v.kind == 'short' ? 9 / 16 : 16 / 9,
    );
    return Scaffold(
      appBar: AppBar(title: Text(t(context, 'videos'))),
      body: ListView(
        children: [
          if (v.kind == 'short')
            Center(
              child: SizedBox(
                height: MediaQuery.sizeOf(context).height * 0.6,
                child: player,
              ),
            )
          else
            player,
          Padding(
            padding: const EdgeInsets.all(16),
            child: Text(
              v.title,
              style: Theme.of(context).textTheme.titleMedium,
            ),
          ),
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16),
            child: Wrap(
              spacing: 8,
              runSpacing: 8,
              children: [
                OutlinedButton.icon(
                  onPressed: () => openLink(v.watchUrl),
                  icon: const Icon(Icons.open_in_new),
                  label: Text(t(context, 'openYoutube')),
                ),
                OutlinedButton.icon(
                  onPressed: () => shareText('${v.title}\n${v.watchUrl}'),
                  icon: const Icon(Icons.share),
                  label: Text(t(context, 'share')),
                ),
                if (guide != null)
                  FilledButton(
                    onPressed: () => Navigator.push(
                      context,
                      MaterialPageRoute(builder: (_) => GuidePage(guide)),
                    ),
                    child: Text(t(context, 'readGuide')),
                  ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

String _unescape(String s) => s
    .replaceAll('&amp;', '&')
    .replaceAll('&quot;', '"')
    .replaceAll('&#39;', "'")
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>');
