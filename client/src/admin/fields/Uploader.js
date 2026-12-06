import { api } from '../../lib/api.js';

export async function uploadFile(file, kind = 'image') {
  const form = new FormData();
  form.append('file', file);
  return api(`/admin/uploads?kind=${kind}`, { method: 'POST', form });
}

/** Removes a file that was uploaded in this session but never saved. */
export function discardUpload(asset) {
  if (asset?.publicId) api('/admin/uploads', { method: 'DELETE', body: { publicId: asset.publicId } }).catch(() => {});
}
