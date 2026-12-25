import request from 'supertest';
import jwt from 'jsonwebtoken';

// Ensure isolated test environment BEFORE importing app/env
process.env.NODE_ENV = 'test';
process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017/arjunos_test';
process.env.JWT_ACCESS_SECRET = 'test-access-secret-min-32-chars-long';
process.env.JWT_REFRESH_SECRET = 'test-refresh-secret-min-32-chars-long';
process.env.ADMIN_EMAIL = 'admin@arjunos.dev';
process.env.ADMIN_PASSWORD = 'Admin@123456';
process.env.CLOUDINARY_CLOUD_NAME = 'test-cloud';
process.env.CLOUDINARY_API_KEY = '1234567890';
process.env.CLOUDINARY_API_SECRET = 'test-api-secret';

import app from '../app';
import * as cloudinaryConfig from '../config/cloudinary';
import { User } from '../models/User';
import { Project } from '../models/Project';
import { Resume } from '../models/Resume';
import { Profile } from '../models/Profile';
import { SiteSettings } from '../models/SiteSettings';

describe('Cloudinary Media Lifecycle & No-Duplicate Uploads (Scenarios 1–7)', () => {
  const adminToken = jwt.sign(
    { id: 'admin_1', email: 'admin@arjunos.dev', role: 'super_admin' },
    process.env.JWT_ACCESS_SECRET!,
  );

  let uploadSpy: jest.SpyInstance;
  let removeSpy: jest.SpyInstance;
  let privateUrlSpy: jest.SpyInstance;
  let originalFetch: typeof global.fetch;

  beforeAll(() => {
    originalFetch = global.fetch;
  });

  afterAll(() => {
    global.fetch = originalFetch;
  });

  beforeEach(() => {
    jest.restoreAllMocks();
    global.fetch = originalFetch;

    jest.spyOn(User, 'findById').mockReturnValue({
      select: jest.fn().mockResolvedValue({
        _id: 'admin_1',
        email: 'admin@arjunos.dev',
        role: 'super_admin',
        isActive: true,
      }),
    } as any);

    let uploadCounter = 0;
    uploadSpy = jest
      .spyOn(cloudinaryConfig, 'storeUploadedFile')
      .mockImplementation(async (_req, file, folder, options = {}) => {
        uploadCounter += 1;
        const pid = options.public_id
          ? `${folder}/${options.public_id}`
          : `${folder}/asset_${uploadCounter}`;
        const ext = options.resource_type === 'raw' ? '' : '.png';
        return {
          url: `https://res.cloudinary.com/test-cloud/${options.resource_type === 'raw' ? 'raw' : 'image'}/upload/v${1000 + uploadCounter}/${pid}${ext}`,
          publicId: pid,
          bytes: file.size || 128,
        };
      });

    removeSpy = jest
      .spyOn(cloudinaryConfig, 'removeStoredFile')
      .mockResolvedValue(undefined);

    privateUrlSpy = jest
      .spyOn(cloudinaryConfig, 'getCloudinaryPrivateDownloadUrl')
      .mockReturnValue('https://api.cloudinary.com/v1_1/test-cloud/raw/download?signature=ok');
  });

  it('Scenario 1, 2, 3, 4: creates project with cover image, edits text without re-uploading, and replaces image with post-DB cleanup', async () => {
    const projectStore: any = {
      _id: 'proj_1',
      title: 'AI Pipeline',
      slug: 'ai-pipeline',
      shortDescription: 'Initial description',
      fullDescription: '',
      status: 'draft',
      coverImage: undefined as string | undefined,
      coverImagePublicId: undefined as string | undefined,
      gallery: ['https://res.cloudinary.com/test-cloud/image/upload/v1/portfolio/projects/keep-gallery-0.png'] as string[],
      galleryPublicIds: ['portfolio/projects/keep-gallery-0'] as string[],
    };

    jest.spyOn(Project, 'exists').mockResolvedValue(null);
    jest.spyOn(Project, 'countDocuments').mockResolvedValue(0);
    jest.spyOn(Project, 'create').mockImplementation(async (doc: any) => {
      Object.assign(projectStore, doc);
      return projectStore;
    });
    jest.spyOn(Project, 'findById').mockImplementation((() => Promise.resolve({ ...projectStore })) as any);
    jest.spyOn(Project, 'findByIdAndUpdate').mockImplementation(((_id: any, update: any) => {
      Object.assign(projectStore, update?.$set ?? update);
      if (update?.$unset) {
        for (const key of Object.keys(update.$unset)) {
          delete projectStore[key];
        }
      }
      return Promise.resolve({ ...projectStore });
    }) as any);

    // 1. Create project + upload initial cover image
    const createRes = await request(app)
      .post('/api/v1/projects')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ title: 'AI Pipeline', shortDescription: 'Initial description', status: 'published' });

    expect(createRes.status).toBe(201);

    const pngBuf = Buffer.from('89504e470d0a1a0a0000000d49484452', 'hex');
    const coverRes1 = await request(app)
      .post('/api/v1/projects/proj_1/cover-image')
      .set('Authorization', `Bearer ${adminToken}`)
      .attach('image', pngBuf, { filename: 'cover1.png', contentType: 'image/png' });

    expect(coverRes1.status).toBe(201);
    expect(uploadSpy).toHaveBeenCalledTimes(1);
    expect(uploadSpy.mock.calls[0][2]).toBe('portfolio/projects');
    expect(coverRes1.body.data.url).toContain('res.cloudinary.com/test-cloud');
    expect(coverRes1.body.data.publicId).toContain('portfolio/projects/ai-pipeline-cover-');
    expect(projectStore.coverImagePublicId).toBe(coverRes1.body.data.publicId);
    expect(removeSpy).not.toHaveBeenCalled();

    const firstUrl = projectStore.coverImage!;
    const firstPublicId = projectStore.coverImagePublicId!;

    // 2 & 3. Edit project details WITHOUT changing the image -> 0 uploads, 0 deletes
    uploadSpy.mockClear();
    const patchRes = await request(app)
      .patch('/api/v1/projects/proj_1')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        title: 'AI Pipeline v2',
        shortDescription: 'Updated summary without image change',
        coverImage: firstUrl,
      });

    expect(patchRes.status).toBe(200);
    expect(uploadSpy).not.toHaveBeenCalled();
    expect(removeSpy).not.toHaveBeenCalled();
    expect(patchRes.body.data.coverImage).toBe(firstUrl);
    expect(patchRes.body.data.coverImagePublicId).toBe(firstPublicId);

    // 4. Replace cover image -> uploads new image, updates DB, then deletes old publicId
    const coverRes2 = await request(app)
      .post('/api/v1/projects/proj_1/cover-image')
      .set('Authorization', `Bearer ${adminToken}`)
      .attach('image', pngBuf, { filename: 'cover2.png', contentType: 'image/png' });

    expect(coverRes2.status).toBe(201);
    expect(uploadSpy).toHaveBeenCalledTimes(1);
    expect(projectStore.coverImage).toBe(coverRes2.body.data.url);
    expect(projectStore.coverImagePublicId).toBe(coverRes2.body.data.publicId);
    expect(projectStore.gallery).toEqual([
      'https://res.cloudinary.com/test-cloud/image/upload/v1/portfolio/projects/keep-gallery-0.png',
    ]);
    expect(removeSpy).toHaveBeenCalledTimes(1);
    expect(removeSpy).toHaveBeenCalledWith(firstPublicId, 'image');
  });

  it('Scenario 5 & 6: saves settings without touching resume, overwrites canonical resume PDF, and serves latest PDF', async () => {
    const settingsDoc: any = {
      seo: { metaTitle: 'Arjun', metaDescription: 'Portfolio' },
      footer: { contactEmail: 'a@b.com' },
      analytics: { enableTracking: true },
      navigation: [],
      markModified: jest.fn(),
      save: jest.fn().mockResolvedValue(true),
    };
    jest.spyOn(SiteSettings, 'findOne').mockResolvedValue(settingsDoc);

    // 5. Save portfolio settings -> 0 uploads
    const settingsRes = await request(app)
      .patch('/api/v1/settings')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ seo: { metaTitle: 'Arjun Gond Portfolio' } });

    expect(settingsRes.status).toBe(200);
    expect(uploadSpy).not.toHaveBeenCalled();
    expect(removeSpy).not.toHaveBeenCalled();

    // 6. Upload + replace resume twice using deterministic ID & overwrite: true
    const resumesDb: any[] = [];
    jest.spyOn(Resume, 'exists').mockImplementation(((query: any) =>
      Promise.resolve(resumesDb.some((r) => r.publicId === query.publicId) ? { _id: 'existing' } : null)
    ) as any);
    jest.spyOn(Resume, 'findOne').mockImplementation((filter?: any) => ({
      sort: jest.fn().mockImplementation(async () => {
        const list = filter?.isActive
          ? resumesDb.filter((r) => r.isActive)
          : resumesDb;
        return [...list].sort((a, b) => b.version - a.version)[0] ?? null;
      }),
    }) as any);
    jest.spyOn(Resume, 'updateMany').mockImplementation((() => {
      resumesDb.forEach((r) => { r.isActive = false; });
      return Promise.resolve({ modifiedCount: resumesDb.length });
    }) as any);
    jest.spyOn(Resume, 'create').mockImplementation(async (doc: any) => {
      const created = { _id: `res_${resumesDb.length + 1}`, ...doc };
      resumesDb.push(created);
      return created;
    });

    const pdfBuf = Buffer.from('%PDF-1.4\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF');
    const up1 = await request(app)
      .post('/api/v1/resume/upload')
      .set('Authorization', `Bearer ${adminToken}`)
      .attach('file', pdfBuf, { filename: 'resume-v1.pdf', contentType: 'application/pdf' });

    const up2 = await request(app)
      .post('/api/v1/resume/upload')
      .set('Authorization', `Bearer ${adminToken}`)
      .attach('file', pdfBuf, { filename: 'resume-v2.pdf', contentType: 'application/pdf' });

    expect(up1.status).toBe(201);
    expect(up2.status).toBe(201);
    expect(uploadSpy).toHaveBeenCalledTimes(2);
    expect(uploadSpy.mock.calls[0][2]).toBe('portfolio/resume');
    expect(uploadSpy.mock.calls[0][3]).toMatchObject({
      resource_type: 'raw',
      public_id: 'arjun-gond-resume.pdf',
      overwrite: true,
      invalidate: true,
    });
    expect(up2.body.data.version).toBe(2);
    expect(up2.body.data.publicId).toBe('portfolio/resume/arjun-gond-resume.pdf');

    // Download endpoint handles direct Cloudinary 401 via backend private download URL & streams latest PDF
    global.fetch = jest.fn(async (url: any) => {
      if (String(url).includes('res.cloudinary.com')) {
        return new Response(null, { status: 401 });
      }
      return new Response(pdfBuf, {
        status: 200,
        headers: { 'content-type': 'application/pdf', 'content-length': String(pdfBuf.length) },
      });
    }) as any;

    const dlRes = await request(app).get('/api/v1/resume/file?download=1&v=2');
    expect(dlRes.status).toBe(200);
    expect(dlRes.headers['content-type']).toContain('application/pdf');
    expect(dlRes.headers['content-security-policy']).toBeUndefined();
    expect(dlRes.headers['content-disposition']).toContain('attachment');
    expect(dlRes.headers['content-disposition']).toContain('resume-v2.pdf');
    expect(privateUrlSpy).toHaveBeenCalledTimes(1);
  });

  it('Scenario 7: rejects invalid files and rolls back Cloudinary uploads if DB save or batch upload fails', async () => {
    const pngBuf = Buffer.from('89504e470d0a1a0a0000000d49484452', 'hex');

    // Invalid file type checks
    const badImage = await request(app)
      .post('/api/v1/projects/proj_fail/cover-image')
      .set('Authorization', `Bearer ${adminToken}`)
      .attach('image', Buffer.from('not-an-image'), { filename: 'bad.exe', contentType: 'application/octet-stream' });
    expect(badImage.status).toBe(400);

    const badPdf = await request(app)
      .post('/api/v1/resume/upload')
      .set('Authorization', `Bearer ${adminToken}`)
      .attach('file', pngBuf, { filename: 'image.png', contentType: 'image/png' });
    expect(badPdf.status).toBe(400);
    expect(uploadSpy).not.toHaveBeenCalled();

    // DB update failure after successful Cloudinary cover upload -> must delete newly uploaded file!
    jest.spyOn(Project, 'findById').mockResolvedValue({
      _id: 'proj_fail',
      slug: 'fail-proj',
      coverImage: 'https://res.cloudinary.com/test-cloud/image/upload/v1/portfolio/projects/old-keep.png',
      coverImagePublicId: 'portfolio/projects/old-keep',
    } as any);
    jest.spyOn(Project, 'findByIdAndUpdate').mockRejectedValue(new Error('Simulated MongoDB failure'));

    const dbFailRes = await request(app)
      .post('/api/v1/projects/proj_fail/cover-image')
      .set('Authorization', `Bearer ${adminToken}`)
      .attach('image', pngBuf, { filename: 'new.png', contentType: 'image/png' });

    expect(dbFailRes.status).toBe(500);
    expect(uploadSpy).toHaveBeenCalledTimes(1);
    expect(removeSpy).toHaveBeenCalledTimes(1);
    // Rollback must delete the NEW asset, never the old retained asset
    expect(removeSpy.mock.calls[0][0]).toContain('portfolio/projects/fail-proj-cover-');
    expect(removeSpy.mock.calls[0][0]).not.toBe('portfolio/projects/old-keep');

    // Partial gallery upload failure -> rolls back succeeded item
    uploadSpy.mockReset();
    removeSpy.mockReset();
    uploadSpy
      .mockResolvedValueOnce({
        url: 'https://res.cloudinary.com/test-cloud/image/upload/v9/portfolio/projects/fail-proj-gallery-1.png',
        publicId: 'portfolio/projects/fail-proj-gallery-1',
        bytes: 16,
      })
      .mockRejectedValueOnce(new Error('Cloudinary timeout'));

    const batchFailRes = await request(app)
      .post('/api/v1/projects/proj_fail/gallery-images')
      .set('Authorization', `Bearer ${adminToken}`)
      .attach('images', pngBuf, { filename: 'g1.png', contentType: 'image/png' })
      .attach('images', pngBuf, { filename: 'g2.png', contentType: 'image/png' });

    expect(batchFailRes.status).toBe(502);
    expect(removeSpy).toHaveBeenCalledWith('portfolio/projects/fail-proj-gallery-1', 'image');

    // Profile PUT without file never triggers upload
    jest.spyOn(Profile, 'findOne').mockResolvedValue({
      name: 'Arjun Gond',
      avatar: 'https://res.cloudinary.com/test-cloud/image/upload/v1/portfolio/profile/profile-avatar.png',
      avatarPublicId: 'portfolio/profile/profile-avatar',
      save: jest.fn().mockResolvedValue(true),
    } as any);
    uploadSpy.mockClear();
    const profRes = await request(app)
      .put('/api/v1/profile')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ headline: 'Full-Stack & AI Engineer' });
    expect(profRes.status).toBe(200);
    expect(uploadSpy).not.toHaveBeenCalled();
  });

  it('Scenario 8: sets no-store cache headers on /api/v1 and unsets cleared project URLs on PATCH', async () => {
    const projectStore: any = {
      _id: 'proj_clear',
      title: 'Clearable Links',
      slug: 'clearable-links',
      shortDescription: 'Summary',
      fullDescription: '',
      status: 'published',
      githubUrl: 'https://github.com/test/repo',
      liveUrl: 'https://example.com/demo',
      docsUrl: 'https://example.com/docs',
      gallery: [],
      galleryPublicIds: [],
    };

    jest.spyOn(Project, 'find').mockReturnValue({
      sort: jest.fn().mockReturnValue({
        skip: jest.fn().mockReturnValue({
          limit: jest.fn().mockResolvedValue([projectStore]),
        }),
      }),
    } as any);
    jest.spyOn(Project, 'countDocuments').mockResolvedValue(1);
    jest.spyOn(Project, 'findById').mockResolvedValue({ ...projectStore } as any);
    jest.spyOn(Project, 'findByIdAndUpdate').mockImplementation(((_id: any, update: any) => {
      Object.assign(projectStore, update?.$set ?? update);
      if (update?.$unset) {
        for (const key of Object.keys(update.$unset)) {
          delete projectStore[key];
        }
      }
      return Promise.resolve({ ...projectStore });
    }) as any);

    const listRes = await request(app).get('/api/v1/projects?status=published');
    expect(listRes.status).toBe(200);
    expect(listRes.headers['cache-control']).toContain('no-store');
    expect(listRes.headers.etag).toBeUndefined();

    const clearRes = await request(app)
      .patch('/api/v1/projects/proj_clear')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        githubUrl: '',
        liveUrl: '',
        docsUrl: '',
      });

    expect(clearRes.status).toBe(200);
    expect(clearRes.body.data.githubUrl).toBeUndefined();
    expect(clearRes.body.data.liveUrl).toBeUndefined();
    expect(clearRes.body.data.docsUrl).toBeUndefined();
  });
});
