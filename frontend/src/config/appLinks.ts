/** App store + deep link URLs — set in Netlify env when links are ready */
export const APP_STORE_URL =
  import.meta.env.VITE_APP_STORE_URL ?? '';

export const PLAY_STORE_URL =
  import.meta.env.VITE_PLAY_STORE_URL ?? '';

export const APP_DEEP_LINK_BASE =
  import.meta.env.VITE_APP_DEEP_LINK_BASE ?? 'vyro://challenge';

export const APP_DOWNLOAD_URL =
  import.meta.env.VITE_APP_DOWNLOAD_URL ?? '/register';

export function getChallengeJoinLink(challengeId: string): string {
  const mobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
  if (mobile) {
    return `${APP_DEEP_LINK_BASE}/${challengeId}`;
  }
  return `${APP_DOWNLOAD_URL}?challenge=${encodeURIComponent(challengeId)}`;
}

export function getPrimaryDownloadUrl(): string {
  if (/iPhone|iPad|iPod/i.test(navigator.userAgent) && APP_STORE_URL) {
    return APP_STORE_URL;
  }
  if (/Android/i.test(navigator.userAgent) && PLAY_STORE_URL) {
    return PLAY_STORE_URL;
  }
  return APP_STORE_URL || PLAY_STORE_URL || APP_DOWNLOAD_URL;
}
