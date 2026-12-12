import { supabase } from './supabase';

export const IMG_BUCKET = 'xmarket-images';
const CLD_PRESETS = { avatars: 'xmarket_user_profile', posts: 'xmarket_creator_upload', reviews: 'xmarket_reviews' };

// Shrinks and re-draws the picture as JPEG (also removes hidden data such as GPS). src: File, Blob or data URL.
export function shrinkImage(src, { max = 1600, quality = 0.82, square = 0 } = {}) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const obj = typeof src === 'string' ? '' : URL.createObjectURL(src);
    img.onload = () => {
      if (obj) URL.revokeObjectURL(obj);
      const nw = img.naturalWidth, nh = img.naturalHeight;
      let sx = 0, sy = 0, sw = nw, sh = nh;
      if (square) { sw = sh = Math.min(nw, nh); sx = (nw - sw) / 2; sy = (nh - sh) / 2; }
      const k = Math.min(1, (square || max) / Math.max(sw, sh));
      const w = Math.max(1, Math.round(sw * k)), h = Math.max(1, Math.round(sh * k));
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, w, h);
      x.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
      c.toBlob((b) => (b ? resolve(b) : reject(new Error('Could not process the image'))), 'image/jpeg', quality);
    };
    img.onerror = () => { if (obj) URL.revokeObjectURL(obj); reject(new Error('Could not read the image')); };
    img.src = obj || src;
  });
}

const rid = () => (window.crypto && window.crypto.randomUUID ? window.crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2, 10));

// Uploads to the public images bucket at <folder>/<user id>/<random>.jpg and returns the public link.
export async function uploadImage(src, folder, opts = {}) {
  const { onProgress, ...shrink } = opts;
  const tick = (n) => { if (onProgress) onProgress(n); };
  const { data: s } = await supabase.auth.getSession();
  const uid = s && s.session && s.session.user && s.session.user.id;
  if (!uid) throw new Error('Please sign in again.');
  tick(5);
  const blob = await shrinkImage(src, shrink);
  if (blob.size > 5 * 1024 * 1024) throw new Error('Image is still too large');
  tick(40);
  const preset = CLD_PRESETS[folder];
  if (preset) {
    const fd = new FormData();
    fd.append('file', blob, rid() + '.jpg');
    fd.append('upload_preset', preset);
    const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 60000);
    let up;
    try { up = await fetch('https://api.cloudinary.com/v1_1/bvw3okdf/image/upload', { method: 'POST', body: fd, signal: ctl.signal }); }
    catch (e) { throw new Error('Upload timed out. Try again.'); }
    finally { clearTimeout(to); }
    const j = await up.json().catch(() => ({}));
    if (!up.ok || !j.secure_url) throw new Error((j.error && j.error.message) || 'Upload failed. Try again.');
    tick(100);
    return j.secure_url;
  }
  const path = folder + '/' + uid + '/' + rid() + '.jpg';
  const job = supabase.storage.from(IMG_BUCKET).upload(path, blob, { contentType: 'image/jpeg', cacheControl: '31536000', upsert: false });
  const timeout = new Promise((_, rej) => setTimeout(() => rej(new Error('Upload timed out. Try again.')), 60000));
  const { error } = await Promise.race([job, timeout]);
  if (error) throw new Error(error.message || 'Upload failed. Try again.');
  tick(100);
  return supabase.storage.from(IMG_BUCKET).getPublicUrl(path).data.publicUrl;
}
