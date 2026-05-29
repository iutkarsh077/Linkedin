import { v2 as cloudinary } from "cloudinary";

function ensureConfig() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error(
      "Please define CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in .env"
    );
  }

  cloudinary.config({ cloud_name: cloudName, api_key: apiKey, api_secret: apiSecret });
  return cloudinary;
}

const FOLDERS = {
  avatar: "linkedin/avatars",
  cover: "linkedin/covers",
  post: "linkedin/posts",
};

export function isCloudinaryUrl(url) {
  if (!url) return false;
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  if (!cloudName) return false;
  return (
    url.includes("res.cloudinary.com") &&
    url.includes(`/${cloudName}/`)
  );
}

/** Extract public_id from a Cloudinary delivery URL (post images only). */
export function publicIdFromCloudinaryUrl(url) {
  if (!isCloudinaryUrl(url)) return null;
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const marker = `/image/upload/`;
  const idx = url.indexOf(marker);
  if (idx === -1) return null;

  let path = url.slice(idx + marker.length);
  path = path.replace(/^v\d+\//, "");
  path = path.replace(/\.[^/.]+$/, "");

  if (!path.startsWith("linkedin/posts")) {
    return null;
  }

  return path;
}

export async function uploadFromUrl(remoteUrl, { folder, publicId }) {
  const cld = ensureConfig();
  const result = await cld.uploader.upload(remoteUrl, {
    folder,
    public_id: publicId,
    overwrite: true,
    resource_type: "image",
  });
  return { url: result.secure_url, publicId: result.public_id };
}

export async function uploadFromBuffer(buffer, { folder, publicId }) {
  const cld = ensureConfig();
  return new Promise((resolve, reject) => {
    const stream = cld.uploader.upload_stream(
      { folder, public_id: publicId, resource_type: "image" },
      (error, result) => {
        if (error) reject(error);
        else resolve({ url: result.secure_url, publicId: result.public_id });
      }
    );
    stream.end(buffer);
  });
}

export async function uploadImage(fileBuffer, type = "post") {
  const folder = FOLDERS[type] || FOLDERS.post;
  return uploadFromBuffer(fileBuffer, { folder });
}

export async function deleteByPublicId(publicId) {
  if (!publicId) return;
  const cld = ensureConfig();
  try {
    await cld.uploader.destroy(publicId);
  } catch {
    // ignore missing assets
  }
}

export { FOLDERS };
