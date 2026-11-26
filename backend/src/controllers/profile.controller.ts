import { Request, Response, NextFunction } from 'express';
import { Profile } from '../models/Profile';
import { profileSchema } from '../validators/schemas';
import { AppError } from '../middleware/error';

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
        400
      );
    }

    let profile = await Profile.findOne();
    if (!profile) {
      profile = await Profile.create(parsed.data);
    } else {
      Object.assign(profile, parsed.data);
      await profile.save();
    }

    res.json({ success: true, data: profile });
  } catch (err) {
    next(err);
  }
}
