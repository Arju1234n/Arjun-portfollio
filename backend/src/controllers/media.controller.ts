import fs from 'fs';
import { Request, Response, NextFunction } from 'express';
import multer from 'multer';
import {
  ALLOWED_IMAGE_MIMES,
  ALLOWED_PDF_MIMES,
  getCloudinaryPrivateDownloadUrl,
  inferResourceTypeFromUrl,
  removeStoredFile,
  resolveLocalUploadPath,
  storeUploadedFile,
} from '../config/cloudinary';
import { Profile } from '../models/Profile';
import { Resume } from '../models/Resume';
import { MediaFile } from '../models/MediaFile';
import { AppError } from '../middleware/error';

const CANONICAL_RESUME_FOLDER = 'portfolio/resume';
const CANONICAL_RESUME_PUBLIC_ID = 'arjun-gond-resume.pdf';

const resumeUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const isPdfMime = ALLOWED_PDF_MIMES.has(file.mimetype);
    const isPdfExt = file.originalname.toLowerCase().endsWith('.pdf');
    if (!isPdfMime && !isPdfExt) {
      return cb(new AppError('Only PDF files are allowed for resume uploads (max 10 MB).', 400) as any);
    }
    cb(null, true);
  },
});

const generalUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_IMAGE_MIMES.has(file.mimetype) && !ALLOWED_PDF_MIMES.has(file.mimetype)) {
      return cb(new AppError('Only image or PDF uploads are allowed (max 20 MB).', 400) as any);
    }
    cb(null, true);
  },
});

export const uploadMiddleware = resumeUpload.single('file');
export const uploadMiddlewares = generalUpload.array('files', 10);

// ── Resume ────────────────────────────────────────────────────────────────────

/** POST /resume/upload */
export async function uploadResume(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.file) throw new AppError('No PDF file uploaded', 400);

    // Always overwrite the canonical resume asset to avoid accumulating duplicate PDFs on Cloudinary
    const result = await storeUploadedFile(req, req.file, CANONICAL_RESUME_FOLDER, {
      resource_type: 'raw',
      public_id: CANONICAL_RESUME_PUBLIC_ID,
      overwrite: true,
      invalidate: true,
    });

    const hasExistingRef = Boolean(await Resume.exists({ publicId: result.publicId }));

    let resume;
    try {
      const lastVersion = await Resume.findOne().sort({ version: -1 });
      const version = (lastVersion?.version ?? 0) + 1;
      await Resume.updateMany({}, { isActive: false });

      resume = await Resume.create({
        fileUrl: result.url,
        fileName: req.file.originalname,
        publicId: result.publicId,
        version,
        isActive: true,
        uploadedBy: req.user!.id,
      });
    } catch (dbErr) {
      if (!hasExistingRef) {
        await removeStoredFile(result.publicId, 'raw');
      }
      throw dbErr;
    }

    res.status(201).json({ success: true, data: resume });
  } catch (err) {
    next(err);
  }
}

/** GET /resume */
export async function listResumes(_req: Request, res: Response, next: NextFunction) {
  try {
    const resumes = await Resume.find().sort({ version: -1 }).populate('uploadedBy', 'name');
    res.json({ success: true, data: resumes });
  } catch (err) {
    next(err);
  }
}

/** GET /resume/file and GET /resume/:id/file — reliably serves/downloads latest active PDF */
export async function serveResumeFile(req: Request, res: Response, next: NextFunction) {
  try {
    const resume = req.params.id
      ? await Resume.findById(req.params.id)
      : (await Resume.findOne({ isActive: true }).sort({ version: -1 })) ??
        (await Resume.findOne().sort({ version: -1 }));

    const isDownload = req.query.download === '1' || req.query.download === 'true';

    let targetUrl = resume?.fileUrl ?? '';
    let fileName = resume?.fileName || 'Arjun-Gond-Resume.pdf';
    const publicId = resume?.publicId ?? '';

    if (!targetUrl) {
      const profile = await Profile.findOne().lean();
      if (profile?.resumeUrl) {
        targetUrl = profile.resumeUrl;
        fileName = 'Arjun-Gond-Resume.pdf';
      }
    }

    if (!targetUrl) {
      throw new AppError('No resume PDF has been uploaded yet', 404);
    }

    const safeFileName = fileName.replace(/["\r\n]/g, '');
    res.removeHeader('X-Frame-Options');
    res.removeHeader('Content-Security-Policy');
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `${isDownload ? 'attachment' : 'inline'}; filename="${safeFileName}"`,
    );

    const localPath = resolveLocalUploadPath(publicId || targetUrl);
    if (localPath && fs.existsSync(localPath)) {
      if (req.method === 'HEAD') {
        const stat = await fs.promises.stat(localPath);
        res.setHeader('Content-Length', String(stat.size));
        res.status(200).end();
        return;
      }
      res.sendFile(localPath);
      return;
    }

    let upstream = await fetch(targetUrl);
    if ((upstream.status === 401 || upstream.status === 403) && publicId) {
      const resType = inferResourceTypeFromUrl(targetUrl, 'raw') === 'image' ? 'image' : 'raw';
      const signedUrl = getCloudinaryPrivateDownloadUrl(publicId, resType);
      if (signedUrl) {
        upstream = await fetch(signedUrl);
      }
    }

    if (!upstream.ok) {
      throw new AppError('Resume PDF could not be retrieved from storage', 502);
    }

    const len = upstream.headers.get('content-length');
    if (len) res.setHeader('Content-Length', len);

    if (req.method === 'HEAD') {
      res.status(200).end();
      return;
    }

    const buffer = Buffer.from(await upstream.arrayBuffer());
    res.status(200).send(buffer);
  } catch (err) {
    next(err);
  }
}

/** PATCH /resume/:id/activate */
export async function activateResume(req: Request, res: Response, next: NextFunction) {
  try {
    const existing = await Resume.findById(req.params.id);
    if (!existing) throw new AppError('Resume not found', 404);
    await Resume.updateMany({}, { isActive: false });
    const resume = await Resume.findByIdAndUpdate(req.params.id, { isActive: true }, { new: true });
    res.json({ success: true, data: resume });
  } catch (err) {
    next(err);
  }
}

/** DELETE /resume/:id */
export async function deleteResume(req: Request, res: Response, next: NextFunction) {
  try {
    const resume = await Resume.findById(req.params.id);
    if (!resume) throw new AppError('Resume not found', 404);

    await resume.deleteOne();

    if (resume.isActive) {
      const latest = await Resume.findOne().sort({ version: -1 });
      if (latest) {
        await Resume.findByIdAndUpdate(latest._id, { isActive: true });
      }
    }

    const stillReferenced = Boolean(await Resume.exists({ publicId: resume.publicId }));
    if (!stillReferenced) {
      await removeStoredFile(resume.publicId, inferResourceTypeFromUrl(resume.fileUrl, 'raw'));
    }

    res.json({ success: true, message: 'Deleted' });
  } catch (err) {
    next(err);
  }
}

/** POST /resume/:id/download — increment counter */
export async function trackDownload(req: Request, res: Response, next: NextFunction) {
  try {
    await Resume.findByIdAndUpdate(req.params.id, { $inc: { downloadCount: 1 } });
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
}

// ── Media Library ─────────────────────────────────────────────────────────────

/** POST /media/upload */
export async function uploadMedia(req: Request, res: Response, next: NextFunction) {
  try {
    const files = req.files as Express.Multer.File[];
    if (!files?.length) throw new AppError('No files uploaded', 400);
    const { folder = 'general' } = req.body;

    const settled = await Promise.allSettled(
      files.map(async (file) => {
        const isImage = file.mimetype.startsWith('image/');
        const result = await storeUploadedFile(req, file, `portfolio/${folder}`, {
          resource_type: isImage ? 'image' : 'raw',
        });
        try {
          return await MediaFile.create({
            url: result.url,
            publicId: result.publicId,
            name: file.originalname,
            folder,
            type: isImage ? 'image' : file.mimetype === 'application/pdf' ? 'pdf' : 'document',
            size: result.bytes,
            width: result.width,
            height: result.height,
            uploadedBy: req.user!.id,
          });
        } catch (dbErr) {
          await removeStoredFile(result.publicId, isImage ? 'image' : 'raw');
          throw dbErr;
        }
      }),
    );

    const created = settled
      .filter((r): r is PromiseFulfilledResult<any> => r.status === 'fulfilled')
      .map((r) => r.value);
    const failed = settled.find((r) => r.status === 'rejected') as PromiseRejectedResult | undefined;

    if (failed) {
      await Promise.allSettled(
        created.map(async (doc) => {
          await removeStoredFile(doc.publicId, doc.type === 'image' ? 'image' : 'raw');
          await doc.deleteOne().catch(() => {});
        }),
      );
      throw failed.reason;
    }

    res.status(201).json({ success: true, data: created });
  } catch (err) {
    next(err);
  }
}

/** GET /media */
export async function listMedia(req: Request, res: Response, next: NextFunction) {
  try {
    const { folder, type, search, page = '1', limit = '30' } = req.query as Record<string, string>;
    const filter: any = {};
    if (folder) filter.folder = folder;
    if (type) filter.type = type;
    if (search) filter.name = { $regex: search, $options: 'i' };

    const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);
    const [items, total] = await Promise.all([
      MediaFile.find(filter).sort({ createdAt: -1 }).skip(skip).limit(parseInt(limit, 10)),
      MediaFile.countDocuments(filter),
    ]);
    res.json({
      success: true,
      data: items,
      meta: {
        page: parseInt(page, 10),
        limit: parseInt(limit, 10),
        total,
        totalPages: Math.ceil(total / parseInt(limit, 10)),
      },
    });
  } catch (err) {
    next(err);
  }
}

/** DELETE /media/:id */
export async function deleteMedia(req: Request, res: Response, next: NextFunction) {
  try {
    const media = await MediaFile.findById(req.params.id);
    if (!media) throw new AppError('Media not found', 404);
    await media.deleteOne();
    await removeStoredFile(media.publicId, media.type === 'image' ? 'image' : 'raw');
    res.json({ success: true, message: 'Deleted' });
  } catch (err) {
    next(err);
  }
}
