import { randomBytes } from "node:crypto";
import { v2 as cloudinary } from "cloudinary";
import { env } from "../config/env";
import { AppError } from "../middleware/errors";
import { logger } from "./logger";

const MAX_BYTES = 8 * 1024 * 1024; // 8 MB per image

const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};

/**
 * Checks whether all required Cloudinary credentials are present in environment config.
 */
function ensureCloudinaryConfigured(): { cloudName: string; apiKey: string; apiSecret: string } {
  const cloudName = env.CLOUDINARY_CLOUD_NAME;
  const apiKey = env.CLOUDINARY_API_KEY;
  const apiSecret = env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    throw new AppError(501, "Image upload storage is not configured", "storage_not_configured");
  }

  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  });

  return { cloudName, apiKey, apiSecret };
}

/**
 * Generates a short-lived signed Cloudinary upload payload so the client
 * can POST the image directly to Cloudinary without passing binary data through Express.
 */
export async function presignImageUpload(userId: string, contentType: string, sizeBytes: number) {
  try {
    if (!(contentType in ALLOWED_TYPES)) {
      throw new AppError(400, "Unsupported image content type", "invalid_content_type");
    }
    if (sizeBytes <= 0 || sizeBytes > MAX_BYTES) {
      throw new AppError(400, `Image size must be between 1 byte and ${MAX_BYTES} bytes`, "file_too_large");
    }

    const { cloudName, apiKey, apiSecret } = ensureCloudinaryConfigured();
    const timestamp = Math.round(Date.now() / 1000);
    const folder = `romingooo/trips/${userId}`;
    const publicId = `${Date.now()}-${randomBytes(6).toString("hex")}`;

    // Sign the exact upload parameters; Cloudinary rejects any upload whose params differ
    const paramsToSign = {
      folder,
      public_id: publicId,
      timestamp,
    };
    const signature = cloudinary.utils.api_sign_request(paramsToSign, apiSecret);

    return {
      provider: "cloudinary" as const,
      uploadUrl: `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
      fields: {
        api_key: apiKey,
        timestamp,
        signature,
        folder,
        public_id: publicId,
      },
      // Expected CDN URL prefix once uploaded
      expectedBaseUrl: `https://res.cloudinary.com/${cloudName}/image/upload/`,
    };
  } catch (error) {
    if (error instanceof AppError) throw error;
    logger.error({ err: error, userId }, "presignImageUpload unexpected failure");
    throw new AppError(500, "Failed to prepare image upload signature", "storage_error");
  }
}


// export function isOwnMediaUrl(url: string): boolean {
//   const cloudName = env.CLOUDINARY_CLOUD_NAME;
//   if (!cloudName) return false;
//   return url.startsWith(`https://res.cloudinary.com/${cloudName}/image/upload/`);
// }

/**
 * Verifies that a media URL submitted to POST /trips/:id/media genuinely originates
 * from this application's Cloudinary account and the uploading creator's folder.
 */
// export function isOwnMediaUrl(url: string, userId?: string): boolean {
//   const cloudName = env.CLOUDINARY_CLOUD_NAME;
//   if (!cloudName) return false;
//   const prefix = `https://res.cloudinary.com/${cloudName}/image/upload/`;
//   if (!url.startsWith(prefix)) return false;
//   if (userId && !url.includes(`/romingooo/trips/${userId}/`)) return false;
//   return true;
// }
/**
 * Now its can support the external Url also such as (Upsplash,etc)
 */
export function isOwnMediaUrl(url: string, userId?: string): boolean {
  const cloudName = env.CLOUDINARY_CLOUD_NAME;
  if (cloudName) {
    const prefix = `https://res.cloudinary.com/${cloudName}/image/upload/`;
    if (url.startsWith(prefix)) {
      if (userId && !url.includes(`/romingooo/trips/${userId}/`)) return false;
      return true;
    }
  }
  // Allow valid external https image URLs if creator pastes a direct link
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}


/**
 * Extracts the Cloudinary public_id from a delivery URL and deletes the asset
 * from Cloudinary on a best-effort basis so deleted trip photos don't waste quota.
 */
export async function deleteUploadedImage(url: string): Promise<void> {
  try {
    const cloudName = env.CLOUDINARY_CLOUD_NAME;
    const apiKey = env.CLOUDINARY_API_KEY;
    const apiSecret = env.CLOUDINARY_API_SECRET;
    if (!cloudName || !apiKey || !apiSecret) return;

    // Example URL: https://res.cloudinary.com/<cloud>/image/upload/v1796123456/romingooo/trips/<userId>/<file>.jpg
    const marker = `/image/upload/`;
    const idx = url.indexOf(marker);
    if (idx === -1) return;

    const afterUpload = url.slice(idx + marker.length);
    // Strip optional version prefix (e.g. "v1796123456/") and file extension (e.g. ".jpg")
    const withoutVersion = afterUpload.replace(/^v\d+\//, "");
    const publicId = withoutVersion.replace(/\.[^/.]+$/, "");
    if (!publicId) return;

    cloudinary.config({ cloud_name: cloudName, api_key: apiKey, api_secret: apiSecret, secure: true });
    await cloudinary.uploader.destroy(publicId, { resource_type: "image" });
  } catch (err) {
    logger.warn({ err, url }, "Failed to delete removed media asset from Cloudinary");
  }
}


// import { randomUUID } from "node:crypto";
// import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
// import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
// import { env, storageConfigured } from "../config/env";
// import { AppError } from "../middleware/errors";

// const EXT: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

// let s3: S3Client | undefined;
// function client(): S3Client {
//   s3 ??= new S3Client({
//     region: "auto",
//     endpoint: `https://${env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
//     credentials: { accessKeyId: env.R2_ACCESS_KEY_ID!, secretAccessKey: env.R2_SECRET_ACCESS_KEY! },
//   });
//   return s3;
// }

// export interface PresignedUpload {
//   uploadUrl: string;
//   publicUrl: string;
//   method: "PUT";
//   headers: Record<string, string>;
//   expiresInSec: number;
// }

// /**
//  * Creates a short-lived URL the browser can PUT an image to directly, so image bytes never
//  * pass through this API. The key is random and namespaced by user.
//  */
// export async function presignImageUpload(userId: string, contentType: string, sizeBytes: number): Promise<PresignedUpload> {
//   if (!storageConfigured) throw new AppError(501, "Image storage is not configured", "storage_not_configured");
//   const key = `trips/${userId}/${randomUUID()}.${EXT[contentType] ?? "bin"}`;
//   const expiresInSec = 300;
//   const uploadUrl = await getSignedUrl(
//     client(),
//     new PutObjectCommand({ Bucket: env.R2_BUCKET!, Key: key, ContentType: contentType, ContentLength: sizeBytes }),
//     { expiresIn: expiresInSec },
//   );
//   const base = env.R2_PUBLIC_BASE_URL!.replace(/\/+$/, "");
//   return { uploadUrl, publicUrl: `${base}/${key}`, method: "PUT", headers: { "Content-Type": contentType }, expiresInSec };
// }

// /** Only URLs under our public bucket address may be attached to a trip. */
// export function isOwnMediaUrl(url: string): boolean {
//   if (!storageConfigured) return false;
//   return url.startsWith(`${env.R2_PUBLIC_BASE_URL!.replace(/\/+$/, "")}/`);
// }
