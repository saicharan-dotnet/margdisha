/// App settings. Nothing here is secret: the Supabase key is the same public read key the website uses.
///
/// Values marked "--dart-define" are passed at build time by .github/workflows/app.yml from GitHub
/// secrets and variables, so the code needs no change when the Firebase and AdMob accounts are ready.
library;

const siteUrl = 'https://margdisha.com';
const feedUrl = '$siteUrl/app/feed.json';
const privacyUrl = '$siteUrl/privacy';
const termsUrl = '$siteUrl/terms';
const contactEmail = 'contact@margdisha.com';

const supabaseUrl = 'https://rimsuaeqnxntgfmbicyb.supabase.co';
const supabaseKey = 'sb_publishable_DsgrdpIRi7RHuOwtqi6RWw_vC7uRw91';

// Firebase (push alerts and crash reports). Empty until the Firebase project exists: the app then
// runs without alerts and says so in Settings.
const firebaseApiKey = String.fromEnvironment('FIREBASE_API_KEY');
const firebaseProjectId = String.fromEnvironment('FIREBASE_PROJECT_ID');
const firebaseSenderId = String.fromEnvironment('FIREBASE_SENDER_ID');
const firebaseAndroidAppId = String.fromEnvironment('FIREBASE_ANDROID_APP_ID');
const firebaseIosAppId = String.fromEnvironment('FIREBASE_IOS_APP_ID');

// AdMob ad units. Empty = Google's official test ads, which are safe to show and click while testing.
const _bannerAndroid = String.fromEnvironment('ADMOB_BANNER_ANDROID');
const _bannerIos = String.fromEnvironment('ADMOB_BANNER_IOS');
const _interAndroid = String.fromEnvironment('ADMOB_INTERSTITIAL_ANDROID');
const _interIos = String.fromEnvironment('ADMOB_INTERSTITIAL_IOS');

String bannerUnit(bool ios) => ios
    ? (_bannerIos.isEmpty
          ? 'ca-app-pub-3940256099942544/2934735716'
          : _bannerIos)
    : (_bannerAndroid.isEmpty
          ? 'ca-app-pub-3940256099942544/6300978111'
          : _bannerAndroid);
String interstitialUnit(bool ios) => ios
    ? (_interIos.isEmpty ? 'ca-app-pub-3940256099942544/4411468910' : _interIos)
    : (_interAndroid.isEmpty
          ? 'ca-app-pub-3940256099942544/1033173712'
          : _interAndroid);

/// Alert categories. Each is a Firebase topic the phone subscribes to.
const topics = <String, String>{
  'tg': 'Telangana jobs',
  'ap': 'Andhra Pradesh jobs',
  'central': 'Central jobs (SSC, RRB, UPSC, banks)',
  'exams': 'Entrance exams',
  'scholarships': 'Scholarships',
};
