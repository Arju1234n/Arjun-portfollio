import { Request, Response, NextFunction } from 'express';
import multer from 'multer';
import slugify from 'slugify';
import { Project } from '../models/Project';
import { AppError } from '../middleware/error';
import { env } from '../config/env';
import {
  ALLOWED_IMAGE_MIMES,
  extractCloudinaryPublicId,
  removeStoredFile,
  resolveLocalUploadPath,
  storeUploadedFile,
} from '../config/cloudinary';

function notifyFrontendRevalidate(slug?: string): void {
  if (env.NODE_ENV === 'test') return;
  const secret = env.REVALIDATE_SECRET?.trim();
  const baseUrl = env.FRONTEND_URL?.trim().replace(/\/$/, '');
  if (!secret || !baseUrl) return;

  fetch(`${baseUrl}/api/revalidate`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-revalidate-secret': secret,
    },
    body: JSON.stringify(slug ? { slug } : {}),
    signal: typeof AbortSignal !== 'undefined' && AbortSignal.timeout ? AbortSignal.timeout(4000) : undefined,
  }).catch(() => {});
}

const imageUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_IMAGE_MIMES.has(file.mimetype)) {
      return cb(
        new AppError('Only JPG, PNG, WebP, GIF, or AVIF image uploads are allowed (max 10 MB).', 400) as any,
      );
    }
    cb(null, true);
  },
});

export const uploadCoverMiddleware = imageUpload.single('image');
export const uploadGalleryMiddleware = imageUpload.array('images', 12);

const pick = (obj: any, keys: string[]) =>
  Object.fromEntries(keys.filter((k) => k in obj).map((k) => [k, obj[k]]));

const PROJECT_FIELDS = [
  'title',
  'slug',
  'shortDescription',
  'fullDescription',
  'category',
  'status',
  'featured',
  'coverImage',
  'coverImagePublicId',
  'gallery',
  'galleryPublicIds',
  'demoVideo',
  'architectureDiagram',
  'githubUrl',
  'liveUrl',
  'docsUrl',
  'techStack',
  'features',
  'problemStatement',
  'solution',
  'myRole',
  'challenges',
  'learnings',
  'metrics',
  'displayOrder',
  'publishedAt',
];

const isValidUrl = (value?: string) => {
  if (!value) return true;
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
};

function resolveDeletableTarget(urlOrPublicId?: string): string | null {
  if (!urlOrPublicId) return null;
  if (urlOrPublicId.startsWith('local:') || resolveLocalUploadPath(urlOrPublicId)) {
    return urlOrPublicId;
  }
  const cldId = extractCloudinaryPublicId(urlOrPublicId);
  if (cldId) return cldId;
  if (!urlOrPublicId.startsWith('http://') && !urlOrPublicId.startsWith('https://')) {
    return urlOrPublicId;
  }
  return null;
}

async function removeUnusedProjectMedia(excludeProjectId: string, candidates: (string | undefined)[]) {
  const unique = Array.from(new Set(candidates.filter((c): c is string => Boolean(c))));
  if (!unique.length) return;

  await Promise.allSettled(
    unique.map(async (target) => {
      const stillReferenced = await Project.exists({
        _id: { $ne: excludeProjectId },
        $or: [
          { coverImage: target },
          { coverImagePublicId: target },
          { gallery: target },
          { galleryPublicIds: target },
        ],
      });
      if (!stillReferenced) {
        await removeStoredFile(target, 'image');
      }
    }),
  );
}

const normalizeProjectPayload = (
  body: any,
  existing?: { status?: string; shortDescription?: string; fullDescription?: string },
) => {
  const payload = pick(body, PROJECT_FIELDS);
  for (const field of ['githubUrl', 'liveUrl', 'docsUrl', 'coverImage']) {
    if (typeof payload[field] === 'string') payload[field] = payload[field].trim();
    if (payload[field] === '') delete payload[field];
    if (payload[field] && !isValidUrl(payload[field])) {
      throw new AppError(`${field} must be a valid URL`, 400);
    }
  }
  if (typeof payload.title === 'string') payload.title = payload.title.trim();
  if (typeof payload.shortDescription === 'string') payload.shortDescription = payload.shortDescription.trim();
  if (typeof payload.fullDescription === 'string') payload.fullDescription = payload.fullDescription.trim();

  if (!payload.shortDescription) {
    const richSource = payload.fullDescription ?? existing?.fullDescription;
    if (typeof richSource === 'string' && richSource.trim()) {
      const clean = richSource.trim().replace(/\s+/g, ' ');
      payload.shortDescription = clean.length > 180 ? `${clean.slice(0, 177).trim()}...` : clean;
    } else if (payload.shortDescription === undefined && existing?.shortDescription) {
      payload.shortDescription = existing.shortDescription;
    } else {
      payload.shortDescription = payload.shortDescription ?? '';
    }
  }

  const effectiveStatus = payload.status ?? existing?.status ?? 'draft';
  if (effectiveStatus === 'published' && !payload.shortDescription?.trim()) {
    throw new AppError('Short Description is required before publishing a project.', 400);
  }

  if (payload.slug) payload.slug = slugify(payload.slug, { lower: true, strict: true });
  if (payload.title && !payload.slug && !existing) payload.slug = slugify(payload.title, { lower: true, strict: true });
  if (payload.status === 'published' && !payload.publishedAt) payload.publishedAt = new Date();
  return payload;
};

/** GET /projects */
export async function listProjects(req: Request, res: Response, next: NextFunction) {
  try {
    const { status, featured, page = '1', limit = '20', search, category, tech } = req.query as Record<string, string>;
    const filter: any = {};
    if (status) filter.status = status;
    if (featured) filter.featured = featured === 'true';
    if (category) filter.category = category;
    if (tech) filter.techStack = { $in: tech.split(',').map((t) => new RegExp(`^${t.trim()}$`, 'i')) };
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { shortDescription: { $regex: search, $options: 'i' } },
        { techStack: { $regex: search, $options: 'i' } },
      ];
    }

    const safePage = Math.max(parseInt(page, 10) || 1, 1);
    const safeLimit = Math.min(Math.max(parseInt(limit, 10) || 20, 1), 100);
    const skip = (safePage - 1) * safeLimit;
    const [items, total] = await Promise.all([
      Project.find(filter).sort({ displayOrder: 1, createdAt: -1 }).skip(skip).limit(safeLimit),
      Project.countDocuments(filter),
    ]);
    res.json({
      success: true,
      data: items,
      meta: { page: safePage, limit: safeLimit, total, totalPages: Math.ceil(total / safeLimit) },
    });
  } catch (err) {
    next(err);
  }
}

/** GET /projects/featured */
export async function listFeaturedProjects(req: Request, res: Response, next: NextFunction) {
  try {
    const limit = Math.min(Math.max(parseInt(String(req.query.limit ?? '6'), 10) || 6, 1), 24);
    const items = await Project.find({ status: 'published', featured: true })
      .sort({ displayOrder: 1, createdAt: -1 })
      .limit(limit);
    res.json({ success: true, data: items });
  } catch (err) {
    next(err);
  }
}

/** GET /projects/slug/:slug */
export async function getPublishedProjectBySlug(req: Request, res: Response, next: NextFunction) {
  try {
    const project = await Project.findOne({ slug: req.params.slug, status: 'published' });
    if (!project) throw new AppError('Project not found', 404);
    res.json({ success: true, data: project });
  } catch (err) {
    next(err);
  }
}

/** POST /projects */
export async function createProject(req: Request, res: Response, next: NextFunction) {
  try {
    const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
    if (!title) throw new AppError('Title is required', 400);
    const payload = normalizeProjectPayload(req.body);
    const slug = payload.slug || slugify(title, { lower: true, strict: true });
    const existing = await Project.exists({ slug });
    if (existing) throw new AppError('Project slug already exists', 409);
    if (payload.coverImage && !payload.coverImagePublicId) {
      payload.coverImagePublicId = resolveDeletableTarget(payload.coverImage) ?? undefined;
    }
    const count = await Project.countDocuments();
    const project = await Project.create({ ...payload, title, slug, displayOrder: payload.displayOrder ?? count });
    notifyFrontendRevalidate(project.slug);
    res.status(201).json({ success: true, data: project });
  } catch (err) {
    next(err);
  }
}

/** GET /projects/:id */
export async function getProject(req: Request, res: Response, next: NextFunction) {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) throw new AppError('Project not found', 404);
    res.json({ success: true, data: project });
  } catch (err) {
    next(err);
  }
}

/** PATCH /projects/:id */
export async function updateProject(req: Request, res: Response, next: NextFunction) {
  try {
    const previous = await Project.findById(req.params.id);
    if (!previous) throw new AppError('Project not found', 404);

    const clearCover = req.body?.clearCoverImage === true || req.body?.coverImage === null;
    const clearedFields: Record<string, 1> = {};
    for (const field of ['githubUrl', 'liveUrl', 'docsUrl'] as const) {
      if (
        req.body?.[field] === null ||
        (typeof req.body?.[field] === 'string' && req.body[field].trim() === '')
      ) {
        clearedFields[field] = 1;
      }
    }
    if (clearCover) {
      clearedFields.coverImage = 1;
      clearedFields.coverImagePublicId = 1;
    }

    const updates = normalizeProjectPayload(req.body, {
      status: previous.status,
      shortDescription: previous.shortDescription,
      fullDescription: previous.fullDescription,
    });

    if (updates.slug) {
      const existing = await Project.exists({ slug: updates.slug, _id: { $ne: req.params.id } });
      if (existing) throw new AppError('Project slug already exists', 409);
    }

    const updateDoc: Record<string, any> = { ...updates };

    // Preserve coverImagePublicId when coverImage URL has not changed
    if (clearCover) {
      delete updateDoc.coverImage;
      delete updateDoc.coverImagePublicId;
    } else if (typeof updates.coverImage === 'string') {
      if (updates.coverImage === previous.coverImage) {
        delete updateDoc.coverImagePublicId;
      } else {
        updateDoc.coverImagePublicId = resolveDeletableTarget(updates.coverImage) ?? '';
      }
    }

    // Keep galleryPublicIds aligned with retained gallery URLs
    if (Array.isArray(updates.gallery)) {
      const prevIds = previous.galleryPublicIds ?? [];
      updateDoc.galleryPublicIds = updates.gallery.map((url: string) => {
        const idx = previous.gallery.indexOf(url);
        if (idx >= 0 && prevIds[idx]) return prevIds[idx];
        return resolveDeletableTarget(url) ?? '';
      });
    }

    const mongoUpdate: any =
      Object.keys(clearedFields).length > 0
        ? { $set: updateDoc, $unset: clearedFields }
        : updateDoc;

    const project = await Project.findByIdAndUpdate(req.params.id, mongoUpdate, {
      new: true,
      runValidators: true,
    });
    if (!project) throw new AppError('Project not found', 404);

    // Delete replaced or removed assets ONLY after MongoDB save succeeds
    const cleanupCandidates: (string | undefined)[] = [];
    if (clearCover || (typeof updates.coverImage === 'string' && previous.coverImage && previous.coverImage !== updates.coverImage)) {
      cleanupCandidates.push(
        previous.coverImagePublicId || resolveDeletableTarget(previous.coverImage) || undefined,
      );
    }
    if (Array.isArray(updates.gallery)) {
      const nextGallery = new Set(updates.gallery);
      previous.gallery.forEach((url, idx) => {
        if (!nextGallery.has(url)) {
          cleanupCandidates.push(previous.galleryPublicIds?.[idx] || resolveDeletableTarget(url) || undefined);
        }
      });
    }
    if (cleanupCandidates.length) {
      await removeUnusedProjectMedia(String(req.params.id), cleanupCandidates);
    }

    notifyFrontendRevalidate(project.slug);
    res.json({ success: true, data: project });
  } catch (err) {
    next(err);
  }
}

export const replaceProject = updateProject;

/** DELETE /projects/:id */
export async function deleteProject(req: Request, res: Response, next: NextFunction) {
  try {
    const project = await Project.findByIdAndDelete(req.params.id);
    if (!project) throw new AppError('Project not found', 404);
    const targets: (string | undefined)[] = [
      project.coverImagePublicId || resolveDeletableTarget(project.coverImage) || undefined,
      ...project.gallery.map((u, idx) => project.galleryPublicIds?.[idx] || resolveDeletableTarget(u) || undefined),
    ];
    await removeUnusedProjectMedia(String(req.params.id), targets);
    notifyFrontendRevalidate(project.slug);
    res.json({ success: true, message: 'Project deleted' });
  } catch (err) {
    next(err);
  }
}

/** POST /projects/reorder */
export async function reorderProjects(req: Request, res: Response, next: NextFunction) {
  try {
    const { order }: { order: { id: string; displayOrder: number }[] } = req.body;
    await Promise.all(order.map(({ id, displayOrder }) => Project.findByIdAndUpdate(id, { displayOrder })));
    notifyFrontendRevalidate();
    res.json({ success: true, message: 'Reordered' });
  } catch (err) {
    next(err);
  }
}

export async function publishProject(req: Request, res: Response, next: NextFunction) {
  try {
    const project = await Project.findByIdAndUpdate(
      req.params.id,
      { status: 'published', publishedAt: new Date() },
      { new: true },
    );
    if (!project) throw new AppError('Project not found', 404);
    notifyFrontendRevalidate(project.slug);
    res.json({ success: true, data: project });
  } catch (err) {
    next(err);
  }
}

export async function draftProject(req: Request, res: Response, next: NextFunction) {
  try {
    const project = await Project.findByIdAndUpdate(req.params.id, { status: 'draft' }, { new: true });
    if (!project) throw new AppError('Project not found', 404);
    notifyFrontendRevalidate(project.slug);
    res.json({ success: true, data: project });
  } catch (err) {
    next(err);
  }
}

export async function toggleFeaturedProject(req: Request, res: Response, next: NextFunction) {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) throw new AppError('Project not found', 404);
    project.featured = typeof req.body.featured === 'boolean' ? req.body.featured : !project.featured;
    await project.save();
    notifyFrontendRevalidate(project.slug);
    res.json({ success: true, data: project });
  } catch (err) {
    next(err);
  }
}

/** POST /projects/:id/view */
export async function incrementView(req: Request, res: Response, next: NextFunction) {
  try {
    await Project.findByIdAndUpdate(req.params.id, { $inc: { viewCount: 1 } });
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
}

/** POST /projects/:id/cover-image */
export async function uploadCoverImage(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.file) throw new AppError('No image uploaded', 400);
    const previous = await Project.findById(req.params.id);
    if (!previous) throw new AppError('Project not found', 404);

    // 1. Upload new cover image to `portfolio/projects`
    const result = await storeUploadedFile(req, req.file, 'portfolio/projects', {
      resource_type: 'image',
      public_id: `${previous.slug}-cover-${Date.now()}`,
    });

    // 2. Persist new URL + publicId in MongoDB; rollback newly uploaded asset on DB error
    let project;
    try {
      project = await Project.findByIdAndUpdate(
        req.params.id,
        { coverImage: result.url, coverImagePublicId: result.publicId },
        { new: true },
      );
      if (!project) throw new AppError('Project not found', 404);
    } catch (dbErr) {
      await removeStoredFile(result.publicId, 'image');
      throw dbErr;
    }

    // 3. Delete previous cover image ONLY after DB update succeeded and no other project uses it
    const oldTarget =
      previous.coverImagePublicId || resolveDeletableTarget(previous.coverImage) || undefined;
    if (oldTarget && oldTarget !== result.publicId) {
      await removeUnusedProjectMedia(String(req.params.id), [oldTarget]);
    }

    notifyFrontendRevalidate(project.slug);
    res.status(201).json({
      success: true,
      data: { url: result.url, publicId: result.publicId, project },
    });
  } catch (err) {
    next(err);
  }
}

/** POST /projects/:id/gallery-images */
export async function uploadGalleryImages(req: Request, res: Response, next: NextFunction) {
  try {
    const files = req.files as Express.Multer.File[];
    if (!files?.length) throw new AppError('No images uploaded', 400);

    const existingProject = await Project.findById(req.params.id);
    if (!existingProject) throw new AppError('Project not found', 404);

    const ts = Date.now();
    const settled = await Promise.allSettled(
      files.map((file, idx) =>
        storeUploadedFile(req, file, 'portfolio/projects', {
          resource_type: 'image',
          public_id: `${existingProject.slug}-gallery-${ts}-${idx}`,
        }),
      ),
    );

    const uploaded = settled
      .filter((r): r is PromiseFulfilledResult<Awaited<ReturnType<typeof storeUploadedFile>>> => r.status === 'fulfilled')
      .map((r) => r.value);
    const failed = settled.find((r) => r.status === 'rejected') as PromiseRejectedResult | undefined;

    if (failed) {
      // Prevent orphaned partial uploads if any file in the batch failed
      await Promise.allSettled(uploaded.map((item) => removeStoredFile(item.publicId, 'image')));
      throw new AppError(
        failed.reason instanceof Error ? failed.reason.message : 'Gallery image upload failed',
        502,
      );
    }

    const urls = uploaded.map((item) => item.url);
    const publicIds = uploaded.map((item) => item.publicId);

    let project;
    try {
      project = await Project.findByIdAndUpdate(
        req.params.id,
        {
          $push: {
            gallery: { $each: urls },
            galleryPublicIds: { $each: publicIds },
          },
        },
        { new: true },
      );
      if (!project) throw new AppError('Project not found', 404);
    } catch (dbErr) {
      await Promise.allSettled(publicIds.map((pid) => removeStoredFile(pid, 'image')));
      throw dbErr;
    }

    notifyFrontendRevalidate(project.slug);
    res.status(201).json({ success: true, data: { urls, publicIds, project } });
  } catch (err) {
    next(err);
  }
}
