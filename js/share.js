/* ============================================================
   100% Serverless Share Link Engine + Image Compression
   Encodes the entire surprise (names, wishes, promises, note,
   and 3 compressed photos) directly inside the URL hash #w=...
   Uses native gzip CompressionStream when available!
   ============================================================ */

const STORAGE_KEY = 'my2027_lantern_draft_v1';

export function saveDraft(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Quota exceeded — save without photos
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...data, photos: [] }));
    } catch { /* ignore */ }
  }
}

export function loadDraft() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

/** Resize & compress an uploaded image File into a crisp lightweight data URL */
export function compressImageFile(file, maxDim = 360, quality = 0.62) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image'));
      img.onload = () => {
        const canvas = document.createElement('canvas');
        // Square center-crop for gorgeous polaroid framing
        const side = Math.min(img.width, img.height);
        const sx = (img.width - side) / 2;
        const sy = (img.height - side) / 2;
        const out = Math.min(maxDim, side);
        canvas.width = out;
        canvas.height = out;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, sx, sy, side, side, 0, 0, out, out);
        // Prefer webp when supported for much smaller share links
        let dataUrl = canvas.toDataURL('image/webp', quality);
        if (!dataUrl.startsWith('data:image/webp')) {
          dataUrl = canvas.toDataURL('image/jpeg', quality);
        }
        resolve(dataUrl);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

/** Recompress an existing data URL smaller for sharing */
function shrinkDataUrl(dataUrl, maxDim = 240, quality = 0.5) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onerror = () => resolve(dataUrl);
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const side = Math.min(img.width, img.height);
      const sx = (img.width - side) / 2;
      const sy = (img.height - side) / 2;
      const out = Math.min(maxDim, side);
      canvas.width = out;
      canvas.height = out;
      canvas.getContext('2d').drawImage(img, sx, sy, side, side, 0, 0, out, out);
      let url = canvas.toDataURL('image/webp', quality);
      if (!url.startsWith('data:image/webp')) url = canvas.toDataURL('image/jpeg', quality);
      resolve(url);
    };
    img.src = dataUrl;
  });
}

function bytesToBase64Url(bytes) {
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToBytes(b64) {
  const padded = b64.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(b64.length / 4) * 4, '=');
  const binary = atob(padded);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i);
  return out;
}

async function encodePayload(obj) {
  const json = JSON.stringify(obj);
  const raw = new TextEncoder().encode(json);
  if (typeof CompressionStream === 'function') {
    const cs = new CompressionStream('gzip');
    const writer = cs.writable.getWriter();
    writer.write(raw);
    writer.close();
    const compressed = new Uint8Array(await new Response(cs.readable).arrayBuffer());
    return 'z.' + bytesToBase64Url(compressed);
  }
  return 'r.' + bytesToBase64Url(raw);
}

async function decodePayload(str) {
  if (str.startsWith('z.') && typeof DecompressionStream === 'function') {
    const bytes = base64UrlToBytes(str.slice(2));
    const ds = new DecompressionStream('gzip');
    const writer = ds.writable.getWriter();
    writer.write(bytes);
    writer.close();
    const raw = new Uint8Array(await new Response(ds.readable).arrayBuffer());
    return JSON.parse(new TextDecoder().decode(raw));
  }
  if (str.startsWith('r.')) {
    const bytes = base64UrlToBytes(str.slice(2));
    return JSON.parse(new TextDecoder().decode(bytes));
  }
  // Legacy fallback
  const bytes = base64UrlToBytes(str);
  return JSON.parse(new TextDecoder().decode(bytes));
}

export async function buildShareUrl(data, includePhotos = true) {
  const base = window.location.origin + window.location.pathname;
  const payload = {
    v: 1,
    r: (data.recipient || '').slice(0, 28),
    s: (data.sender || '').slice(0, 28),
    b: data.vibe || 'romantic',
    w: (data.wishes || []).slice(0, 3).map((x) => String(x).slice(0, 80)),
    p: (data.promises || []).slice(0, 3).map((x) => String(x).slice(0, 80)),
    n: (data.customNote || '').slice(0, 320),
    i: [],
  };

  if (includePhotos && Array.isArray(data.photos) && data.photos.length > 0) {
    // Auto-shrink photos so the full link stays reliable on mobile browsers
    const shrunk = await Promise.all(
      data.photos.slice(0, 3).map((src) => shrinkDataUrl(src, 220, 0.46))
    );
    payload.i = shrunk;
  }

  const encoded = await encodePayload(payload);
  return {
    url: `${base}#w=${encoded}`,
    byteLen: encoded.length,
    hasPhotos: payload.i.length > 0,
  };
}

export async function readSharedFromHash() {
  const hash = window.location.hash || '';
  if (!hash.startsWith('#w=')) return null;
  try {
    const encoded = hash.slice(3);
    const obj = await decodePayload(encoded);
    if (!obj || typeof obj !== 'object') return null;
    return {
      recipient: String(obj.r || 'You').slice(0, 28),
      sender: String(obj.s || 'Someone special').slice(0, 28),
      vibe: ['romantic', 'friend', 'family'].includes(obj.b) ? obj.b : 'romantic',
      wishes: Array.isArray(obj.w) && obj.w.length === 3 ? obj.w.map((x) => String(x).slice(0, 80)) : null,
      promises: Array.isArray(obj.p) && obj.p.length === 3 ? obj.p.map((x) => String(x).slice(0, 80)) : null,
      customNote: typeof obj.n === 'string' ? obj.n.slice(0, 320) : '',
      photos: Array.isArray(obj.i) ? obj.i.filter((u) => typeof u === 'string' && u.startsWith('data:image/')).slice(0, 3) : [],
    };
  } catch {
    return null;
  }
}
