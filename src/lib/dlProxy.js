// Download link wrapper. Set DL_WORKER to '' to serve files straight from storage.
const DL_WORKER = 'https://xmarket.zynqui.workers.dev';

export function dlLink(signedUrl, name) {
  if (!DL_WORKER || !signedUrl) return signedUrl;
  return DL_WORKER + '/dl?u=' + encodeURIComponent(signedUrl) + '&n=' + encodeURIComponent(name || 'download');
}
