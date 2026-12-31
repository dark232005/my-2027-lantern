/* ============================================================
   Rock-Solid Share Link Engine + Image Compression
   1. Primary (recommended): End-to-end encrypted (AES-GCM 128)
      short link (#s=<id>.<key>) — ONLY ~82 characters total!
      Works reliably on WhatsApp, Instagram DM, iMessage, SMS,
      Android & iPhone with 3 crisp universally-compatible JPEG
      photos. The encryption key NEVER leaves the URL hash (#).
   2. Offline fallback: Self-contained binary-packed hash link
      (#w=...) that needs zero external storage.
   3. Backwards-compatible with older #w=z. / #w=r. links.
   ============================================================ */

const STORAGE_KEY = 'my2027_lantern_draft_v1';
const DPASTE_API = 'https://dpaste.com/api/';
const MAX_ENCRYPTED_RAW_BYTES = 26500; // stays comfortably inside dpaste limit
let lastShortCache = { sig: '', result: null };

export function saveDraft(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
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

/** Resize & center-crop an uploaded image File into a crisp JPEG data URL (universal iOS/Android support) */
export function compressImageFile(file, maxDim = 480, quality = 0.78) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Unsupported image format'));
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const side = Math.min(img.width, img.height);
        const sx = (img.width - side) / 2;
        const sy = (img.height - side) / 2;
        const out = Math.min(maxDim, side);
        canvas.width = out;
        canvas.height = out;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#1b1029';
        ctx.fillRect(0, 0, out, out);
        ctx.drawImage(img, sx, sy, side, side, 0, 0, out, out);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

/** Recompress any image data URL to raw JPEG bytes */
function dataUrlToJpegBytes(dataUrl, maxDim, quality) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onerror = () => reject(new Error('Image decode failed'));
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const side = Math.min(img.width, img.height);
      const sx = (img.width - side) / 2;
      const sy = (img.height - side) / 2;
      const out = Math.max(48, Math.min(maxDim, side));
      canvas.width = out;
      canvas.height = out;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#1b1029';
      ctx.fillRect(0, 0, out, out);
      ctx.drawImage(img, sx, sy, side, side, 0, 0, out, out);
      const jpegUrl = canvas.toDataURL('image/jpeg', quality);
      const b64 = jpegUrl.split(',')[1] || '';
      const bin = atob(b64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      resolve({ bytes, dataUrl: jpegUrl });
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
  const clean = b64.replace(/\s+/g, '');
  const padded = clean.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(clean.length / 4) * 4, '=');
  const binary = atob(padded);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i);
  return out;
}

function bytesToStdBase64(bytes) {
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

function stdBase64ToBytes(b64) {
  const clean = b64.replace(/\s+/g, '');
  const binary = atob(clean);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i);
  return out;
}

function wrapLines(str, width = 120) {
  const lines = [];
  for (let i = 0; i < str.length; i += width) {
    lines.push(str.slice(i, i + width));
  }
  return lines.join('\n');
}

/** Pack metadata JSON + raw JPEG photo bytes into a single compact binary envelope */
function packBinaryEnvelope(meta, photoByteArrays) {
  const metaBytes = new TextEncoder().encode(JSON.stringify(meta));
  let total = 4 + 4 + metaBytes.length + 1;
  for (const b of photoByteArrays) total += 4 + b.length;

  const out = new Uint8Array(total);
  const view = new DataView(out.buffer);
  let off = 0;
  // Magic header "L27!" (0x4C, 0x32, 0x37, 0x21)
  out[off++] = 0x4c; out[off++] = 0x32; out[off++] = 0x37; out[off++] = 0x21;
  view.setUint32(off, metaBytes.length, false); off += 4;
  out.set(metaBytes, off); off += metaBytes.length;
  out[off++] = photoByteArrays.length;
  for (const b of photoByteArrays) {
    view.setUint32(off, b.length, false); off += 4;
    out.set(b, off); off += b.length;
  }
  return out;
}

function unpackBinaryEnvelope(bytes) {
  if (bytes.length < 9) throw new Error('Invalid envelope');
  if (bytes[0] !== 0x4c || bytes[1] !== 0x32 || bytes[2] !== 0x37 || bytes[3] !== 0x21) {
    throw new Error('Bad magic');
  }
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let off = 4;
  const metaLen = view.getUint32(off, false); off += 4;
  if (off + metaLen > bytes.length) throw new Error('Corrupt meta');
  const meta = JSON.parse(new TextDecoder().decode(bytes.subarray(off, off + metaLen)));
  off += metaLen;

  const photoCount = bytes[off++];
  const photos = [];
  for (let i = 0; i < photoCount && i < 3; i++) {
    if (off + 4 > bytes.length) break;
    const len = view.getUint32(off, false); off += 4;
    if (off + len > bytes.length) break;
    const imgBytes = bytes.subarray(off, off + len);
    off += len;
    photos.push(`data:image/jpeg;base64,${bytesToStdBase64(imgBytes)}`);
  }

  return normalizeShared({ ...meta, i: photos });
}

function normalizeShared(obj) {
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
}

function makeMeta(data) {
  return {
    v: 2,
    r: (data.recipient || '').slice(0, 28),
    s: (data.sender || '').slice(0, 28),
    b: data.vibe || 'romantic',
    w: (data.wishes || []).slice(0, 3).map((x) => String(x).slice(0, 80)),
    p: (data.promises || []).slice(0, 3).map((x) => String(x).slice(0, 80)),
    n: (data.customNote || '').slice(0, 320),
  };
}

/** Adaptively compress up to 3 photos so total binary payload fits cleanly within byteBudget */
async function packAdaptivePhotos(photos, byteBudget) {
  const valid = (photos || []).filter((u) => typeof u === 'string' && u.startsWith('data:image/')).slice(0, 3);
  if (valid.length === 0) return [];

  const ladders = [
    { dim: 360, q: 0.72 },
    { dim: 320, q: 0.64 },
    { dim: 280, q: 0.56 },
    { dim: 240, q: 0.48 },
    { dim: 200, q: 0.44 },
    { dim: 160, q: 0.40 },
    { dim: 130, q: 0.36 },
  ];

  let last = [];
  for (const step of ladders) {
    try {
      const results = await Promise.all(valid.map((src) => dataUrlToJpegBytes(src, step.dim, step.q)));
      const byteArrs = results.map((r) => r.bytes);
      last = byteArrs;
      const total = byteArrs.reduce((sum, b) => sum + b.length + 4, 0);
      if (total <= byteBudget) return byteArrs;
    } catch {
      // try next step
    }
  }
  return last;
}

/** Encrypt bytes with a fresh AES-GCM 128-bit key (random 12-byte IV prepended) */
async function encryptBytes(plainBytes) {
  const key = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 128 }, true, ['encrypt', 'decrypt']);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const cipher = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, plainBytes));
  const rawKey = new Uint8Array(await crypto.subtle.exportKey('raw', key));
  const combined = new Uint8Array(iv.length + cipher.length);
  combined.set(iv, 0);
  combined.set(cipher, iv.length);
  return {
    combined,
    keyB64: bytesToBase64Url(rawKey),
  };
}

async function decryptBytes(combined, keyB64) {
  const rawKey = base64UrlToBytes(keyB64);
  const key = await crypto.subtle.importKey('raw', rawKey, { name: 'AES-GCM' }, false, ['decrypt']);
  const iv = combined.subarray(0, 12);
  const cipher = combined.subarray(12);
  const plain = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, cipher));
  return plain;
}

/** Upload encrypted ciphertext to dpaste.com (365-day expiry, zero-knowledge) */
async function uploadEncryptedBlob(combinedBytes) {
  const content = wrapLines(bytesToStdBase64(combinedBytes), 120);
  const body = new URLSearchParams({
    content,
    syntax: 'text',
    expiry_days: '365',
  });

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 14000);
  try {
    const res = await fetch(DPASTE_API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
      signal: controller.signal,
    });
    if (!res.ok) throw new Error(`Upload failed (${res.status})`);
    const text = (await res.text()).trim();
    // Response is like https://dpaste.com/DKH4MAJRE
    const match = text.match(/dpaste\.com\/([A-Za-z0-9]+)/);
    if (!match) throw new Error('Unexpected paste response');
    return match[1];
  } finally {
    clearTimeout(timer);
  }
}

async function fetchEncryptedBlob(id) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const res = await fetch(`https://dpaste.com/${encodeURIComponent(id)}.txt`, { signal: controller.signal });
    if (!res.ok) throw new Error(`Could not load lantern (${res.status})`);
    const text = await res.text();
    return stdBase64ToBytes(text);
  } finally {
    clearTimeout(timer);
  }
}

/** Legacy JSON decoder for backwards compatibility with older #w=z. / #w=r. links */
async function decodeLegacyPayload(str) {
  if (str.startsWith('z.') && typeof DecompressionStream === 'function') {
    const bytes = base64UrlToBytes(str.slice(2));
    const ds = new DecompressionStream('gzip');
    const writer = ds.writable.getWriter();
    writer.write(bytes);
    writer.close();
    const raw = new Uint8Array(await new Response(ds.readable).arrayBuffer());
    return normalizeShared(JSON.parse(new TextDecoder().decode(raw)));
  }
  if (str.startsWith('r.')) {
    const bytes = base64UrlToBytes(str.slice(2));
    return normalizeShared(JSON.parse(new TextDecoder().decode(bytes)));
  }
  const bytes = base64UrlToBytes(str);
  return normalizeShared(JSON.parse(new TextDecoder().decode(bytes)));
}

/**
 * Create a shareable link.
 * mode = 'short' (default): ~82-char end-to-end encrypted link with crisp 3 JPEG photos!
 * mode = 'offline': self-contained binary #w=b. hash link (zero external storage).
 */
export async function buildShareUrl(data, mode = 'short') {
  const base = window.location.origin + window.location.pathname;
  const meta = makeMeta(data);
  const hasAnyPhotos = Array.isArray(data.photos) && data.photos.length > 0;

  // Primary: encrypted short link (~82 chars, survives WhatsApp / IG / iMessage / SMS!)
  if (mode === 'short' && window.crypto && window.crypto.subtle) {
    const sig = JSON.stringify({
      meta,
      photos: (data.photos || []).slice(0, 3).map((p) => `${p.length}:${p.slice(-24)}`),
    });
    if (lastShortCache.sig === sig && lastShortCache.result) {
      return lastShortCache.result;
    }
    try {
      const photoBytes = await packAdaptivePhotos(data.photos, MAX_ENCRYPTED_RAW_BYTES - 1200);
      const envelope = packBinaryEnvelope(meta, photoBytes);
      const { combined, keyB64 } = await encryptBytes(envelope);
      const id = await uploadEncryptedBlob(combined);
      const result = {
        url: `${base}#s=${id}.${keyB64}`,
        byteLen: combined.length,
        hasPhotos: photoBytes.length > 0,
        photoCount: photoBytes.length,
        isShort: true,
        fallback: false,
      };
      lastShortCache = { sig, result };
      return result;
    } catch {
      // Automatically fall back to self-contained inline #w=b. link below
    }
  }

  // Fallback / Offline self-contained link (binary-packed single base64url — 30% smaller than old double-base64!)
  const photoBytes = hasAnyPhotos ? await packAdaptivePhotos(data.photos, 12000) : [];
  const envelope = packBinaryEnvelope(meta, photoBytes);
  const encoded = 'b.' + bytesToBase64Url(envelope);
  return {
    url: `${base}#w=${encoded}`,
    byteLen: encoded.length,
    hasPhotos: photoBytes.length > 0,
    photoCount: photoBytes.length,
    isShort: false,
    fallback: mode === 'short',
  };
}

/** Read shared surprise from URL hash (#s=... short encrypted link OR #w=... inline link) */
export async function readSharedFromHash() {
  const hash = window.location.hash || '';

  // New E2E-encrypted short link: #s=<id>.<key>
  if (hash.startsWith('#s=')) {
    const token = hash.slice(3);
    const dotIdx = token.indexOf('.');
    if (dotIdx === -1) return { error: 'This lantern link looks incomplete.' };
    const id = token.slice(0, dotIdx);
    const keyB64 = token.slice(dotIdx + 1);
    if (!/^[A-Za-z0-9]+$/.test(id) || !keyB64) {
      return { error: 'This lantern link looks invalid.' };
    }
    try {
      const combined = await fetchEncryptedBlob(id);
      const plain = await decryptBytes(combined, keyB64);
      const decoded = unpackBinaryEnvelope(plain);
      if (!decoded) return { error: 'Could not read this lantern.' };
      return decoded;
    } catch {
      return { error: 'Could not load this lantern link. Please ask the sender to resend it.' };
    }
  }

  // Inline hash link (#w=b. binary OR legacy #w=z. / #w=r.)
  if (hash.startsWith('#w=')) {
    const encoded = hash.slice(3);
    try {
      if (encoded.startsWith('b.')) {
        return unpackBinaryEnvelope(base64UrlToBytes(encoded.slice(2)));
      }
      return await decodeLegacyPayload(encoded);
    } catch {
      return { error: 'This link was cut short by the messaging app. Ask the sender to send the Short Link instead!' };
    }
  }

  return null;
}
