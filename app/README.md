# MargDisha mobile app

One Flutter app for Android and iPhone. It shows the same guides, job alerts and official notices as
margdisha.com, plays our YouTube videos, sends push alerts and shows AdMob ads.

Plan (30 Nov 2026): publish on **Google Play** first. The App Store comes later, once AdSense income
covers Apple's yearly fee; until then the iPhone version is built and tested only on the iPhone simulator.

## Where the data comes from

| What | Source | How it reaches the app |
| --- | --- | --- |
| Guides | `src/data/articles/` | The website build writes `dist/app/feed.json` (served at margdisha.com/app/feed.json) |
| Job alerts | `src/data/hot-alerts.ts` | Same feed; expired alerts are left out |
| Videos | `src/data/app-videos.ts` | Same feed. Set `YOUTUBE.channelId` to also list the latest uploads automatically |
| Official notices | Supabase `official_notices` | Read directly with the public read key |

So adding a guide, alert or video to the website also adds it to the app. No app update is needed.

## Builds

`.github/workflows/app.yml` builds on every change to `app/`, and can be started by hand (Actions >
Mobile app > Run workflow). Each run's page has two downloads under **Artifacts**:

- `margdisha-android-<n>`: `app-release.apk` (install on any Android phone for testing) and
  `app-release.aab` (the file Google Play wants).
- `margdisha-ios-simulator-<n>`: the iPhone simulator build.

## Turning things on (no code changes needed)

Add these under GitHub > Settings > Secrets and variables > Actions.

**1. Push alerts (Firebase, free).** In console.firebase.google.com create the project "MargDisha", then
add an Android app with package name `com.margdisha.app` (and later an iOS app with bundle ID
`com.margdisha.app`). From Project settings copy these into **Variables**:
`FIREBASE_API_KEY`, `FIREBASE_PROJECT_ID`, `FIREBASE_SENDER_ID` (Cloud Messaging sender ID),
`FIREBASE_ANDROID_APP_ID`, `FIREBASE_IOS_APP_ID`.
Then Project settings > Service accounts > Generate new private key, and paste the whole JSON file into
the **secret** `FIREBASE_SERVICE_ACCOUNT`. This lets our GitHub jobs send alerts.

Alerts are sent automatically for new main exam notices (notices job), new job alerts and new guides
(`app-push.yml`), at most 3 at a time and never between 10 PM and 7 AM IST. To send one by hand:
Actions > App push alerts > Run workflow.

**2. Ads (AdMob, free).** Done 1 Dec 2026: app ID `ca-app-pub-2694177666042316~4939240441`, banner `…/1929933725`, interstitial `…/9878586830` are the defaults in `.github/workflows/app.yml` (variables below override them). `public/app-ads.txt` authorises the publisher ID. In admob.google.com add the Android app, create a Banner and an Interstitial ad
unit, and set the **variables** `ADMOB_APP_ID_ANDROID`, `ADMOB_BANNER_ANDROID`,
`ADMOB_INTERSTITIAL_ANDROID` (and the `_IOS` ones later). Until then the app shows Google's test ads. Even after, only the Google Play build (App Bundle) uses the real IDs; test APKs keep test ads so nobody taps a real ad on a test phone.
Never tap real ads on our own phones.

**3. Release signing (needed for Google Play).** Create an upload key once, on any computer with Java:

```
keytool -genkey -v -keystore upload-keystore.jks -keyalg RSA -keysize 2048 -validity 10000 -alias upload
```

Keep the file and passwords somewhere safe: **losing them means we can never update the app.** Then add
the **secrets** `ANDROID_KEYSTORE_BASE64` (output of `base64 -w0 upload-keystore.jks`),
`ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS` (`upload`) and `ANDROID_KEY_PASSWORD`.

## Running it on a computer

Install Flutter 3.50, then from this folder: `flutter pub get`, `flutter run` (with an Android phone or
emulator connected), `flutter test`, `flutter analyze`.

## Store rules kept in the app

- Says on every page that MargDisha is not a government website, and links each notice to its official source.
- No sign-in, so no account deletion is needed; the privacy policy (margdisha.com/privacy) covers the app.
- Ads never sit on or next to the video player; one full-screen ad at most every 4 minutes, never on app open.
- Videos play in YouTube's own player, with "Open in YouTube".
- The Android app ID `com.margdisha.app` can never change after the first Play upload.
