import { Request, Response, NextFunction } from 'express';
import multer from 'multer';
import { Profile } from '../models/Profile';
import { profileSchema } from '../validators/schemas';
import { AppError } from '../middleware/error';
import {
  ALLOWED_IMAGE_MIMES,
  extractCloudinaryPublicId,
  removeStoredFile,
  storeUploadedFile,
} from '../config/cloudinary';

const avatarUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_IMAGE_MIMES.has(file.mimetype)) {
      return cb(
        new AppError('Only JPG, PNG, WebP, GIF, or AVIF avatar images are allowed (max 5 MB).', 400) as any,
      );
    }
    cb(null, true);
  },
});

export const uploadAvatarMiddleware = avatarUpload.single('image');

/** GET /api/v1/profile */
export async function getProfile(_req: Request, res: Response, next: NextFunction) {
  try {
    let profile = await Profile.findOne();
    if (!profile) {
      profile = await Profile.create({});
    }
    res.json({ success: true, data: profile });
  } catch (err) {
    next(err);
  }
}

/** PUT /api/v1/profile */
export async function updateProfile(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = profileSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(
        parsed.error.errors.map((e) => e.message).join(', '),
        400,
      );
    }

    let profile = await Profile.findOne();
    const previousAvatarUrl = profile?.avatar ?? '';
    const previousAvatarTarget =
      profile?.avatarPublicId || extractCloudinaryPublicId(profile?.avatar) || profile?.avatar || '';

    const data: Record<string, any> = { ...parsed.data };
    if (data.avatar === '') {
      data.avatarPublicId = '';
    } else if (
      typeof data.avatar === 'string' &&
      data.avatar !== previousAvatarUrl &&
      !data.avatarPublicId
    ) {
      data.avatarPublicId = extractCloudinaryPublicId(data.avatar) ?? '';
    }

    if (!profile) {
      profile = await Profile.create(data);
    } else {
      Object.assign(profile, data);
      await profile.save();
    }

    if (
      previousAvatarTarget &&
      typeof data.avatar === 'string' &&
      (data.avatar === '' ||
        (data.avatar !== previousAvatarUrl && data.avatarPublicId !== previousAvatarTarget))
    ) {
      await removeStoredFile(previousAvatarTarget, 'image');
    }

    res.json({ success: true, data: profile });
  } catch (err) {
    next(err);
  }
}

/** POST /api/v1/profile/avatar */
export async function uploadProfileAvatar(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.file) throw new AppError('No avatar image uploaded', 400);

    let profile = await Profile.findOne();
    if (!profile) profile = await Profile.create({});

    const previousTarget =
      profile.avatarPublicId || extractCloudinaryPublicId(profile.avatar) || profile.avatar || '';

    // Overwrite single deterministic avatar asset in `portfolio/profile`
    const result = await storeUploadedFile(req, req.file, 'portfolio/profile', {
      resource_type: 'image',
      public_id: 'profile-avatar',
      overwrite: true,
      invalidate: true,
    });

    try {
      profile.avatar = result.url;
      profile.avatarPublicId = result.publicId;
      await profile.save();
    } catch (dbErr) {
      if (previousTarget !== result.publicId) {
        await removeStoredFile(result.publicId, 'image');
      }
      throw dbErr;
    }

    if (previousTarget && previousTarget !== result.publicId) {
      await removeStoredFile(previousTarget, 'image');
    }

    res.status(200).json({ success: true, data: { url: result.url, publicId: result.publicId, profile } });
  } catch (err) {
    next(err);
  }
}
