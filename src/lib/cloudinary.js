import { uploadImage } from './upload';
const CLOUD = 'bvw3okdf';
export const REVIEW_PHOTO_RE = new RegExp('^https://res\\.cloudinary\\.com/' + CLOUD + '/image/upload/');

// Small, fast version of a stored photo (resize + automatic format and quality).
const SB_RE = /^https:\/\/[a-z0-9]+\.supabase\.co\/storage\/v1\/object\/public\/xmarket-images\//;
export function cld(url, t) {
  if (url && SB_RE.test(url)) return url;
  if (!url || !REVIEW_PHOTO_RE.test(url)) return '';
  return url.replace('/image/upload/', '/image/upload/' + t + '/');
}

export async function uploadReviewPhoto(file) {
  return uploadImage(file, 'reviews', { max: 1200, quality: 0.82 });
}
