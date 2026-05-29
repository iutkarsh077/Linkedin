const TTL_MS = 60 * 60 * 1000;
const uploads = new Map();

function key(userId, url) {
  return `${userId}:${url}`;
}

function pruneExpired() {
  const now = Date.now();
  for (const [k, entry] of uploads) {
    if (entry.expiresAt <= now) {
      uploads.delete(k);
    }
  }
}

export function registerPendingUpload(userId, url, publicId) {
  if (!userId || !url || !publicId) return;
  pruneExpired();
  uploads.set(key(userId, url), {
    publicId,
    expiresAt: Date.now() + TTL_MS,
  });
}

export function consumePendingUpload(userId, url) {
  if (!userId || !url) return null;
  const entry = uploads.get(key(userId, url));
  if (!entry || entry.expiresAt <= Date.now()) {
    uploads.delete(key(userId, url));
    return null;
  }
  uploads.delete(key(userId, url));
  return entry.publicId;
}
