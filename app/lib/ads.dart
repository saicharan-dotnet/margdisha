import 'package:flutter/foundation.dart';
import 'package:google_mobile_ads/google_mobile_ads.dart';
import 'package:material_ui/material_ui.dart';

import 'config.dart';

/// AdMob ads. Rules we follow (AdMob and YouTube policies):
/// - never on top of or next to the video player,
/// - banners sit apart from buttons so nobody taps them by mistake,
/// - at most one full-screen ad every 4 minutes, only when leaving a guide, never on app open.
class Ads {
  static bool enabled = false;
  static bool get _ios => defaultTargetPlatform == TargetPlatform.iOS;

  static Future<void> init() async {
    if (kIsWeb) return;
    // Google's consent form for users in Europe and the UK (it shows nothing elsewhere).
    final params = ConsentRequestParameters();
    ConsentInformation.instance.requestConsentInfoUpdate(params, () {
      ConsentForm.loadAndShowConsentFormIfRequired((_) {});
    }, (_) {});
    await MobileAds.instance.initialize();
    enabled = true;
  }

  static InterstitialAd? _inter;
  static DateTime _lastShown = DateTime.fromMillisecondsSinceEpoch(0);

  static void preloadInterstitial() {
    if (!enabled || _inter != null) return;
    InterstitialAd.load(
      adUnitId: interstitialUnit(_ios),
      request: const AdRequest(),
      adLoadCallback: InterstitialAdLoadCallback(
        onAdLoaded: (ad) => _inter = ad,
        onAdFailedToLoad: (_) => _inter = null,
      ),
    );
  }

  /// Called when the reader leaves a guide page.
  static void maybeShowInterstitial() {
    final ad = _inter;
    if (ad == null ||
        DateTime.now().difference(_lastShown) < const Duration(minutes: 4)) {
      return;
    }
    _inter = null;
    _lastShown = DateTime.now();
    ad.fullScreenContentCallback = FullScreenContentCallback(
      onAdDismissedFullScreenContent: (a) {
        a.dispose();
        preloadInterstitial();
      },
      onAdFailedToShowFullScreenContent: (a, _) => a.dispose(),
    );
    ad.show();
  }
}

/// A standard 320x50 banner, labelled and spaced away from buttons. Shows nothing if no ad loads.
class BannerSlot extends StatefulWidget {
  const BannerSlot({super.key});
  @override
  State<BannerSlot> createState() => _BannerSlotState();
}

class _BannerSlotState extends State<BannerSlot> {
  BannerAd? _ad;
  bool _loaded = false;

  @override
  void initState() {
    super.initState();
    if (!Ads.enabled) return;
    _ad = BannerAd(
      adUnitId: bannerUnit(Ads._ios),
      size: AdSize.banner,
      request: const AdRequest(),
      listener: BannerAdListener(
        onAdLoaded: (_) => setState(() => _loaded = true),
        onAdFailedToLoad: (ad, _) => ad.dispose(),
      ),
    )..load();
  }

  @override
  void dispose() {
    _ad?.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    if (!_loaded || _ad == null) return const SizedBox.shrink();
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 16),
      child: Column(
        children: [
          Text('Advertisement', style: Theme.of(context).textTheme.labelSmall),
          const SizedBox(height: 4),
          SizedBox(width: 320, height: 50, child: AdWidget(ad: _ad!)),
        ],
      ),
    );
  }
}
