import fs from 'fs';
import path from 'path';
import type { Request } from 'express';
import { v2 as cloudinaryV2 } from 'cloudinary';
import streamifier from 'streamifier';
import { env } from './env';
import type { CloudinaryUploadResult } from '../types';

export const UPLOADS_ROOT = path.resolve(process.cwd(), 'uploads');

export const ALLOWED_IMAGE_MIMES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
]);

export const ALLOWED_PDF_MIMES = new Set(['application/pdf']);

/** Configure Cloudinary SDK only when real credentials are supplied */
if (isCloudinaryConfigured()) {
  cloudinaryV2.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

export { cloudinaryV2 };

export function isCloudinaryConfigured(): boolean {
  const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = env;
  return Boolean(
    CLOUDINARY_CLOUD_NAME &&
      !CLOUDINARY_CLOUD_NAME.startsWith('your-') &&
      CLOUDINARY_API_KEY &&
      !CLOUDINARY_API_KEY.startsWith('your-') &&
      CLOUDINARY_API_SECRET &&
      !CLOUDINARY_API_SECRET.startsWith('your-')
  );
}

/**
 * Extracts a Cloudinary `public_id` from a standard delivery URL.
 * Preserves file extensions for `raw` assets (which include extensions in `public_id`).
 */
export function extractCloudinaryPublicId(url?: string): string | null {
  if (!url || !url.includes('res.cloudinary.com') || !url.includes('/upload/')) return null;
  const isRaw = url.includes('/raw/upload/');
  const [, rawTail] = url.split('/upload/');
  if (!rawTail) return null;
  const withoutQuery = rawTail.split('?')[0] ?? rawTail;
  const withoutVersion = withoutQuery.replace(/^v\d+\//, '');
  return isRaw ? withoutVersion : withoutVersion.replace(/\.[a-zA-Z0-9]+$/, '');
}

/**
 * Infers the Cloudinary resource type from a delivery URL or explicit fallback.
 */
export function inferResourceTypeFromUrl(
  urlOrId: string,
  fallback: 'image' | 'video' | 'raw' = 'image',
): 'image' | 'video' | 'raw' {
  if (urlOrId.includes('/raw/upload/') || urlOrId.toLowerCase().endsWith('.pdf')) return 'raw';
  if (urlOrId.includes('/video/upload/')) return 'video';
  if (urlOrId.includes('/image/upload/')) return 'image';
  return fallback;
}

/**
 * Uploads a Buffer to Cloudinary using a readable stream (avoids temp files).
 */
export function uploadToCloudinary(
  buffer: Buffer,
  folder: string,
  options: Record<string, unknown> = {},
): Promise<CloudinaryUploadResult> {
  const hasExplicitPublicId =
    typeof options.public_id === 'string' && options.public_id.length > 0;
  const isOverwrite = Boolean(options.overwrite);

  return new Promise((resolve, reject) => {
    const uploadStream = cloudinaryV2.uploader.upload_stream(
      {
        folder,
        resource_type: 'auto',
        use_filename: !hasExplicitPublicId,
        unique_filename: !hasExplicitPublicId,
        overwrite: isOverwrite,
        ...(isOverwrite ? { invalidate: true } : {}),
        ...options,
      },
      (error, result) => {
        if (error) {
          reject(new Error(`Cloudinary upload failed: ${error.message}`));
          return;
        }
        if (!result) {
          reject(new Error('Cloudinary upload returned no result'));
          return;
        }
        resolve(result as unknown as CloudinaryUploadResult);
      },
    );

    streamifier.createReadStream(buffer).pipe(uploadStream);
  });
}

/**
 * Deletes a resource from Cloudinary by its public_id.
 */
export async function deleteFromCloudinary(
  publicId: string,
  resourceType: 'image' | 'video' | 'raw' = 'image',
): Promise<void> {
  await cloudinaryV2.uploader.destroy(publicId, { resource_type: resourceType });
}

/**
 * Generates a short-lived signed Cloudinary download URL (backend use only).
 */
export function getCloudinaryPrivateDownloadUrl(
  publicId: string,
  resourceType: 'image' | 'raw' = 'raw',
): string | null {
  if (!isCloudinaryConfigured() || !publicId || publicId.startsWith('local:')) return null;
  return cloudinaryV2.utils.private_download_url(publicId, '', {
    resource_type: resourceType,
    type: 'upload',
  });
}

function sanitizeSegment(segment: string): string {
  return segment.replace(/[^a-zA-Z0-9._-]/g, '_');
}

function resolveRequestOrigin(req: Request): string {
  const protoHeader = req.headers['x-forwarded-proto'];
  const proto =
    (Array.isArray(protoHeader) ? protoHeader[0] : protoHeader)?.split(',')[0]?.trim() ||
    req.protocol ||
    'http';
  const host = req.get('host') || `localhost:${env.PORT}`;
  return `${proto}://${host}`;
}

export function resolveLocalUploadPath(publicIdOrUrl?: string): string | null {
  if (!publicIdOrUrl) return null;
  let relLocal: string | null = null;
  if (publicIdOrUrl.startsWith('local:')) {
    relLocal = publicIdOrUrl.slice('local:'.length);
  } else if (publicIdOrUrl.includes('/uploads/')) {
    relLocal = publicIdOrUrl.split('/uploads/')[1]?.split('?')[0] ?? null;
  }
  if (!relLocal) return null;
  const target = path.resolve(UPLOADS_ROOT, relLocal);
  if (!target.startsWith(UPLOADS_ROOT + path.sep)) return null;
  return target;
}

export interface StoredFileResult {
  url: string;
  publicId: string;
  bytes: number;
  width?: number;
  height?: number;
}

export interface StoreUploadOptions {
  resource_type?: 'image' | 'video' | 'raw' | 'auto';
  public_id?: string;
  overwrite?: boolean;
  invalidate?: boolean;
}

/**
 * Stores an uploaded file in Cloudinary when configured, or falls back cleanly
 * to local `backend/uploads/` storage served via Express `/uploads`.
 */
export async function storeUploadedFile(
  req: Request,
  file: Express.Multer.File,
  folder: string,
  options: StoreUploadOptions = {},
): Promise<StoredFileResult> {
  if (isCloudinaryConfigured()) {
    const res = await uploadToCloudinary(file.buffer, folder, {
      ...options,
      ...(options.overwrite ? { invalidate: options.invalidate ?? true } : {}),
    });
    return {
      url: res.secure_url,
      publicId: res.public_id,
      bytes: res.bytes,
      width: res.width,
      height: res.height,
    };
  }

  const safeFolder = folder
    .replace(/^portfolio\//, '')
    .split('/')
    .map(sanitizeSegment)
    .filter(Boolean)
    .join('/');

  const ext = path.extname(file.originalname || '').toLowerCase();
  const baseName = options.public_id
    ? sanitizeSegment(options.public_id)
    : `${Date.now()}_${sanitizeSegment(path.basename(file.originalname || 'file', ext))}`;
  const fileName = ext && !baseName.endsWith(ext) ? `${baseName}${ext}` : baseName;

  const relPath = safeFolder ? `${safeFolder}/${fileName}` : fileName;
  const targetDir = path.resolve(UPLOADS_ROOT, safeFolder);
  const targetFile = path.resolve(UPLOADS_ROOT, relPath);

  if (!targetFile.startsWith(UPLOADS_ROOT + path.sep)) {
    throw new Error('Invalid upload target path');
  }

  await fs.promises.mkdir(targetDir, { recursive: true });
  await fs.promises.writeFile(targetFile, file.buffer);

  return {
    url: `${resolveRequestOrigin(req)}/uploads/${relPath}`,
    publicId: `local:${relPath}`,
    bytes: file.size,
  };
}

/**
 * Removes a file from local storage (`local:...` or `/uploads/...` URL) or Cloudinary.
 */
export async function removeStoredFile(
  publicIdOrUrl?: string,
  resourceType: 'image' | 'video' | 'raw' = 'image',
): Promise<void> {
  if (!publicIdOrUrl) return;

  const localTarget = resolveLocalUploadPath(publicIdOrUrl);
  if (localTarget) {
    await fs.promises.unlink(localTarget).catch(() => {});
    return;
  }

  if (isCloudinaryConfigured()) {
    const publicId = extractCloudinaryPublicId(publicIdOrUrl) ?? publicIdOrUrl;
    if (!publicId || publicId.startsWith('http://') || publicId.startsWith('https://')) {
      return;
    }
    const effectiveType = inferResourceTypeFromUrl(publicIdOrUrl, resourceType);
    await deleteFromCloudinary(publicId, effectiveType).catch(() => {});
  }
}
