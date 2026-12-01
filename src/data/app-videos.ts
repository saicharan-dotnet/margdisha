// Videos shown in the mobile app's Videos tab (app/). The app plays them in YouTube's own player.
// Add the newest first. The id is the part after "v=" or "/shorts/" in the YouTube link.

export interface AppVideo {
  id: string;
  title: string;
  /** 'short' for YouTube Shorts (shown tall), 'video' for long guides. */
  kind: 'short' | 'video';
  /** Optional guide page this video explains, such as job/tg-police (the app shows a "Read the guide" button). */
  guide?: string;
}

export const YOUTUBE = {
  channelUrl: 'https://www.youtube.com/@margdishaindia',
  /** The channel ID (starts with UC). When set, the app also lists our latest uploads from YouTube's public feed. */
  channelId: 'UCyDZHdGwof1zcIkduqB_aDQ',
};

export const APP_VIDEOS: AppVideo[] = [];
