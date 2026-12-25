'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Pencil, Trash2, GripVertical, ExternalLink, Search, Copy, Eye, Star, Upload, X, Image as ImageIcon } from 'lucide-react';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, DragEndEvent } from '@dnd-kit/core';
import { SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy, useSortable, arrayMove } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { toast } from 'sonner';
import api from '@/lib/api';
import { Button, Input, Textarea, Modal, ConfirmDialog, EmptyState, PageHeader, Badge, TagInput } from '@/components/ui';
import { cn } from '@/lib/utils';

type Status = 'draft' | 'published' | 'archived';

const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
]);
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;

type ProjectForm = {
  title: string;
  slug: string;
  shortDescription: string;
  fullDescription: string;
  category: string;
  status: Status;
  featured: boolean;
  coverImage: string;
  gallery: string[];
  githubUrl: string;
  liveUrl: string;
  docsUrl: string;
  techStack: string[];
  features: string[];
  problemStatement: string;
  solution: string;
  myRole: string;
  challenges: string;
  learnings: string;
  metrics: { duration: string; teamSize: string };
};

const STATUS_COLOR: Record<Status, 'green' | 'gray' | 'red'> = {
  published: 'green',
  draft: 'gray',
  archived: 'red',
};

const FRONTEND_URL =
  process.env.NEXT_PUBLIC_FRONTEND_URL ??
  (process.env.NODE_ENV === 'development'
    ? 'http://localhost:3000'
    : 'https://arjun-portfollio-frontend-virid.vercel.app');

const defaultForm: ProjectForm = {
  title: '',
  slug: '',
  shortDescription: '',
  fullDescription: '',
  category: 'web',
  status: 'draft',
  featured: false,
  coverImage: '',
  gallery: [],
  githubUrl: '',
  liveUrl: '',
  docsUrl: '',
  techStack: [],
  features: [],
  problemStatement: '',
  solution: '',
  myRole: '',
  challenges: '',
  learnings: '',
  metrics: { duration: '', teamSize: '' },
};

const slugify = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const validateImageFile = (file: File): string | null => {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    return `"${file.name}" is not a supported image (use JPG, PNG, WebP, GIF, or AVIF).`;
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return `"${file.name}" exceeds the 10 MB limit.`;
  }
  return null;
};

const compactPayload = (form: ProjectForm, clearCover: boolean) => {
  const payload: any = {
    ...form,
    metrics: {
      duration: form.metrics.duration,
      teamSize: form.metrics.teamSize,
    },
  };

  for (const key of ['githubUrl', 'liveUrl', 'docsUrl']) {
    payload[key] = typeof payload[key] === 'string' ? payload[key].trim() : '';
  }
  if (clearCover) {
    delete payload.coverImage;
    payload.clearCoverImage = true;
  } else if (!payload.coverImage) {
    delete payload.coverImage;
  }
  if (!payload.slug) delete payload.slug;
  payload.gallery = form.gallery.filter(Boolean);
  return payload;
};

function toForm(project: any): ProjectForm {
  return {
    title: project.title ?? '',
    slug: project.slug ?? '',
    shortDescription: project.shortDescription ?? '',
    fullDescription: project.fullDescription ?? '',
    category: project.category ?? 'web',
    status: project.status ?? 'draft',
    featured: Boolean(project.featured),
    coverImage: project.coverImage ?? '',
    gallery: project.gallery ?? [],
    githubUrl: project.githubUrl ?? '',
    liveUrl: project.liveUrl ?? '',
    docsUrl: project.docsUrl ?? '',
    techStack: project.techStack ?? [],
    features: project.features ?? [],
    problemStatement: project.problemStatement ?? '',
    solution: project.solution ?? '',
    myRole: project.myRole ?? '',
    challenges: project.challenges ?? '',
    learnings: project.learnings ?? '',
    metrics: {
      duration: project.metrics?.duration ?? '',
      teamSize: project.metrics?.teamSize ?? '',
    },
  };
}

function SortableRow({ project, onEdit, onDelete, onDuplicate, onToggleFeatured, onPublish, onDraft }: any) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: project._id });
  const projectUrl = `${FRONTEND_URL}/projects/${project.slug}`;
  const thumbSrc = project.coverImage || project.gallery?.[0] || '';
  const [thumbBroken, setThumbBroken] = useState(false);

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.5 : 1 }}
      className={cn('glass-sm p-4 grid gap-3 lg:grid-cols-[28px_72px_1.5fr_110px_110px_1fr_130px_210px] items-center group', isDragging && 'ring-1 ring-[var(--accent)]')}
    >
      <button {...attributes} {...listeners} className="cursor-grab active:cursor-grabbing" style={{ color: 'var(--text-3)' }} aria-label={`Reorder ${project.title}`} title="Drag to reorder">
        <GripVertical size={16} />
      </button>
      <div className="h-14 w-full rounded-lg overflow-hidden bg-[var(--bg-3)] border border-[var(--border)] flex items-center justify-center">
        {thumbSrc && !thumbBroken ? (
          <img
            src={thumbSrc}
            alt=""
            onError={() => setThumbBroken(true)}
            className="h-full w-full object-cover"
          />
        ) : thumbBroken ? (
          <span className="text-[10px] text-amber-300 font-mono">404</span>
        ) : null}
      </div>
      <div className="min-w-0">
        <p className="text-sm font-semibold truncate" style={{ color: 'var(--text-1)' }}>{project.title}</p>
        <p className="text-xs mt-1 line-clamp-1" style={{ color: 'var(--text-3)' }}>{project.shortDescription}</p>
      </div>
      <Badge color={STATUS_COLOR[project.status as Status]}>{project.status}</Badge>
      <button onClick={() => onToggleFeatured(project)} className="inline-flex items-center gap-1 text-xs transition-colors" style={{ color: project.featured ? '#f59e0b' : 'var(--text-3)' }}>
        <Star size={13} fill={project.featured ? 'currentColor' : 'none'} />
        {project.featured ? 'Featured' : 'Feature'}
      </button>
      <div className="flex flex-wrap gap-1">
        {project.techStack?.slice(0, 4).map((t: string) => (
          <span key={t} className="text-[10px] px-1.5 py-0.5 rounded" style={{ background: 'var(--bg-3)', color: 'var(--text-3)', border: '1px solid var(--border)' }}>{t}</span>
        ))}
      </div>
      <p className="text-xs" style={{ color: 'var(--text-3)' }}>{project.updatedAt ? new Date(project.updatedAt).toLocaleDateString() : 'Not saved'}</p>
      <div className="flex items-center justify-end gap-1">
        {project.status !== 'published' ? (
          <button onClick={() => onPublish(project)} className="p-1.5 rounded-lg hover:bg-[var(--bg-3)]" style={{ color: 'var(--text-3)' }} aria-label={`Publish ${project.title}`} title="Publish">
            <Eye size={13} />
          </button>
        ) : (
          <button onClick={() => onDraft(project)} className="p-1.5 rounded-lg hover:bg-[var(--bg-3)]" style={{ color: 'var(--text-3)' }} aria-label={`Move ${project.title} to draft`} title="Move to draft">
            <X size={13} />
          </button>
        )}
        {project.slug && (
          <a href={projectUrl} target="_blank" rel="noreferrer" className="p-1.5 rounded-lg hover:bg-[var(--bg-3)]" style={{ color: 'var(--text-3)' }} aria-label={`View ${project.title}`} title="Open live page">
            <ExternalLink size={13} />
          </a>
        )}
        <button onClick={() => onDuplicate(project)} className="p-1.5 rounded-lg hover:bg-[var(--bg-3)]" style={{ color: 'var(--text-3)' }} aria-label={`Duplicate ${project.title}`} title="Duplicate project">
          <Copy size={13} />
        </button>
        <button onClick={() => onEdit(project)} className="p-1.5 rounded-lg hover:bg-[var(--bg-3)]" style={{ color: 'var(--text-3)' }} aria-label={`Edit ${project.title}`} title="Edit project & upload images">
          <Pencil size={13} />
        </button>
        <button onClick={() => onDelete(project)} className="p-1.5 rounded-lg hover:bg-[var(--bg-3)]" style={{ color: 'var(--red)' }} aria-label={`Delete ${project.title}`} title="Delete project">
          <Trash2 size={13} />
        </button>
      </div>
    </div>
  );
}

export default function ProjectsPage() {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [modal, setModal] = useState<'create' | 'edit' | null>(null);
  const [editTarget, setEditTarget] = useState<any>(null);
  const [deleteTarget, setDeleteTarget] = useState<any>(null);
  const [form, setForm] = useState<ProjectForm>(defaultForm);
  const [slugTouched, setSlugTouched] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{ title?: string; shortDescription?: string }>({});
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [clearCover, setClearCover] = useState(false);
  const [galleryFiles, setGalleryFiles] = useState<File[]>([]);
  const [uploadStatus, setUploadStatus] = useState<{ label: string; progress: number } | null>(null);
  const [brokenUrls, setBrokenUrls] = useState<Record<string, boolean>>({});

  const submittingRef = useRef(false);
  const coverInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  const coverPreviewUrl = useMemo(
    () => (coverFile ? URL.createObjectURL(coverFile) : null),
    [coverFile]
  );

  useEffect(() => {
    return () => {
      if (coverPreviewUrl) URL.revokeObjectURL(coverPreviewUrl);
    };
  }, [coverPreviewUrl]);

  const galleryPreviewUrls = useMemo(
    () => galleryFiles.map((file) => ({ file, url: URL.createObjectURL(file) })),
    [galleryFiles]
  );

  useEffect(() => {
    return () => {
      galleryPreviewUrls.forEach((item) => URL.revokeObjectURL(item.url));
    };
  }, [galleryPreviewUrls]);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['projects', search, statusFilter],
    queryFn: () => api.get('/projects', { params: { search: search || undefined, status: statusFilter || undefined, limit: 100 } }).then(r => r.data.data),
  });

  const projects = useMemo<any[]>(() => data ?? [], [data]);

  const dashboard = useMemo(() => ({
    total: projects.length,
    published: projects.filter(p => p.status === 'published').length,
    draft: projects.filter(p => p.status === 'draft').length,
    featured: projects.filter(p => p.featured).length,
  }), [projects]);

  // Only uploads files when new local image selections were queued
  const uploadSelectedImages = async (projectId: string) => {
    if (coverFile) {
      const body = new FormData();
      body.append('image', coverFile);
      setUploadStatus({ label: `Uploading cover image (${coverFile.name})...`, progress: 0 });
      await api.post(`/projects/${projectId}/cover-image`, body, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (evt) => {
          const pct = evt.total ? Math.round((evt.loaded / evt.total) * 100) : 50;
          setUploadStatus({ label: `Uploading cover image (${coverFile.name})...`, progress: pct });
        },
      });
    }
    if (galleryFiles.length) {
      const body = new FormData();
      galleryFiles.forEach(file => body.append('images', file));
      setUploadStatus({ label: `Uploading ${galleryFiles.length} gallery image(s)...`, progress: 0 });
      await api.post(`/projects/${projectId}/gallery-images`, body, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (evt) => {
          const pct = evt.total ? Math.round((evt.loaded / evt.total) * 100) : 50;
          setUploadStatus({ label: `Uploading ${galleryFiles.length} gallery image(s)...`, progress: pct });
        },
      });
    }
    setUploadStatus(null);
  };

  const resetMediaSelections = () => {
    setCoverFile(null);
    setClearCover(false);
    setGalleryFiles([]);
    setUploadStatus(null);
    setBrokenUrls({});
    if (coverInputRef.current) coverInputRef.current.value = '';
    if (galleryInputRef.current) galleryInputRef.current.value = '';
  };

  const createMut = useMutation({
    mutationFn: async (d: ProjectForm) => {
      const created = await api.post('/projects', compactPayload(d, clearCover)).then(r => r.data.data);
      if (coverFile || galleryFiles.length > 0) {
        try {
          await uploadSelectedImages(created._id);
        } catch (uploadErr: any) {
          setUploadStatus(null);
          qc.invalidateQueries({ queryKey: ['projects'] });
          setModal('edit');
          setEditTarget(created);
          setForm(toForm(created));
          throw new Error(
            `Project saved, but image upload failed: ${uploadErr?.response?.data?.message ?? uploadErr?.message ?? 'Upload failed'}`
          );
        }
      }
      return created;
    },
    onSuccess: () => {
      toast.success('Project created');
      qc.invalidateQueries({ queryKey: ['projects'] });
      setModal(null);
      resetMediaSelections();
    },
    onError: (e: any) => {
      setUploadStatus(null);
      toast.error(e?.response?.data?.message ?? e?.message ?? 'Failed to create project');
    },
    onSettled: () => {
      submittingRef.current = false;
    },
  });

  const updateMut = useMutation({
    mutationFn: async ({ id, d }: any) => {
      const updated = await api.patch(`/projects/${id}`, compactPayload(d, clearCover)).then(r => r.data.data);
      if (coverFile || galleryFiles.length > 0) {
        try {
          await uploadSelectedImages(id);
        } catch (uploadErr: any) {
          setUploadStatus(null);
          qc.invalidateQueries({ queryKey: ['projects'] });
          setEditTarget(updated);
          setForm(toForm(updated));
          throw new Error(
            `Project details saved, but image upload failed: ${uploadErr?.response?.data?.message ?? uploadErr?.message ?? 'Upload failed'}`
          );
        }
      }
      return updated;
    },
    onSuccess: () => {
      toast.success('Project updated');
      qc.invalidateQueries({ queryKey: ['projects'] });
      setModal(null);
      resetMediaSelections();
    },
    onError: (e: any) => {
      setUploadStatus(null);
      toast.error(e?.response?.data?.message ?? e?.message ?? 'Failed to update project');
    },
    onSettled: () => {
      submittingRef.current = false;
    },
  });

  const uploadCoverNowMut = useMutation({
    mutationFn: async () => {
      if (!editTarget?._id || !coverFile) throw new Error('Select a cover image first');
      const body = new FormData();
      body.append('image', coverFile);
      setUploadStatus({ label: `Uploading cover image (${coverFile.name})...`, progress: 0 });
      const res = await api.post(`/projects/${editTarget._id}/cover-image`, body, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (evt) => {
          const pct = evt.total ? Math.round((evt.loaded / evt.total) * 100) : 50;
          setUploadStatus({ label: `Uploading cover image (${coverFile.name})...`, progress: pct });
        },
      });
      return res.data.data;
    },
    onSuccess: (data) => {
      setUploadStatus(null);
      setCoverFile(null);
      setClearCover(false);
      if (coverInputRef.current) coverInputRef.current.value = '';
      if (data?.url) {
        setForm((f) => ({ ...f, coverImage: data.url }));
        setBrokenUrls((b) => ({ ...b, [data.url]: false }));
      }
      if (data?.project) setEditTarget(data.project);
      qc.invalidateQueries({ queryKey: ['projects'] });
      toast.success('Cover image uploaded to Cloudinary');
    },
    onError: (e: any) => {
      setUploadStatus(null);
      toast.error(e?.response?.data?.message ?? e?.message ?? 'Cover upload failed');
    },
  });

  const uploadGalleryNowMut = useMutation({
    mutationFn: async () => {
      if (!editTarget?._id || !galleryFiles.length) throw new Error('Select gallery images first');
      const body = new FormData();
      galleryFiles.forEach((file) => body.append('images', file));
      setUploadStatus({ label: `Uploading ${galleryFiles.length} gallery image(s)...`, progress: 0 });
      const res = await api.post(`/projects/${editTarget._id}/gallery-images`, body, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (evt) => {
          const pct = evt.total ? Math.round((evt.loaded / evt.total) * 100) : 50;
          setUploadStatus({ label: `Uploading ${galleryFiles.length} gallery image(s)...`, progress: pct });
        },
      });
      return res.data.data;
    },
    onSuccess: (data) => {
      setUploadStatus(null);
      setGalleryFiles([]);
      if (galleryInputRef.current) galleryInputRef.current.value = '';
      const uploadedUrls: string[] = Array.isArray(data?.urls) ? data.urls : [];
      if (uploadedUrls.length > 0) {
        setForm((f) => ({
          ...f,
          gallery: Array.from(new Set([...f.gallery, ...uploadedUrls])),
        }));
      } else if (Array.isArray(data?.project?.gallery)) {
        setForm((f) => ({ ...f, gallery: data.project.gallery }));
      }
      if (data?.project) setEditTarget(data.project);
      qc.invalidateQueries({ queryKey: ['projects'] });
      toast.success('Gallery screenshots uploaded to Cloudinary');
    },
    onError: (e: any) => {
      setUploadStatus(null);
      toast.error(e?.response?.data?.message ?? e?.message ?? 'Gallery upload failed');
    },
  });

  const deleteMut = useMutation({
    mutationFn: (id: string) => api.delete(`/projects/${id}`),
    onSuccess: () => { toast.success('Project deleted'); qc.invalidateQueries({ queryKey: ['projects'] }); setDeleteTarget(null); },
    onError: (e: any) => toast.error(e?.response?.data?.message ?? 'Failed to delete project'),
  });

  const duplicateMut = useMutation({
    mutationFn: (project: any) => {
      const next = toForm(project);
      next.title = `${next.title} Copy`;
      next.slug = '';
      next.status = 'draft';
      next.featured = false;
      return api.post('/projects', compactPayload(next, false));
    },
    onSuccess: () => { toast.success('Project duplicated'); qc.invalidateQueries({ queryKey: ['projects'] }); },
    onError: (e: any) => toast.error(e?.response?.data?.message ?? 'Failed to duplicate project'),
  });

  const quickMut = useMutation({
    mutationFn: ({ id, action, data: body }: any) => api.patch(`/projects/${id}/${action}`, body ?? {}),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['projects'] }),
    onError: (e: any) => toast.error(e?.response?.data?.message ?? 'Action failed'),
  });

  const reorderMut = useMutation({
    mutationFn: (order: any[]) => api.post('/projects/reorder', { order }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['projects'] }),
    onError: (e: any) => toast.error(e?.response?.data?.message ?? 'Failed to reorder projects'),
  });

  const openCreate = () => {
    setForm(defaultForm);
    setSlugTouched(false);
    setFieldErrors({});
    setEditTarget(null);
    resetMediaSelections();
    setModal('create');
  };

  const openEdit = (p: any) => {
    setForm(toForm(p));
    setSlugTouched(Boolean(p.slug));
    setFieldErrors({});
    setEditTarget(p);
    resetMediaSelections();
    setModal('edit');
  };

  const handleCoverFileSelect = (file: File | null) => {
    if (!file) {
      setCoverFile(null);
      return;
    }
    const err = validateImageFile(file);
    if (err) {
      toast.error(err);
      if (coverInputRef.current) coverInputRef.current.value = '';
      return;
    }
    setClearCover(false);
    setCoverFile(file);
  };

  const handleGalleryFileSelect = (files: File[]) => {
    if (!files.length) return;
    const valid: File[] = [];
    for (const f of files) {
      const err = validateImageFile(f);
      if (err) toast.error(err);
      else valid.push(f);
    }
    if (valid.length) {
      setGalleryFiles((prev) => [...prev, ...valid].slice(0, 12));
    }
    if (galleryInputRef.current) galleryInputRef.current.value = '';
  };

  const save = (status?: Status) => {
    if (
      submittingRef.current ||
      createMut.isPending ||
      updateMut.isPending ||
      uploadCoverNowMut.isPending ||
      uploadGalleryNowMut.isPending
    ) {
      return;
    }

    const nextStatus = status ?? form.status;
    const errors: { title?: string; shortDescription?: string } = {};
    if (!form.title.trim()) errors.title = 'Project title is required.';
    if (
      nextStatus === 'published' &&
      !form.shortDescription.trim() &&
      !form.fullDescription.trim()
    ) {
      errors.shortDescription = 'Short description is required before publishing.';
    }
    if (Object.keys(errors).length) {
      setFieldErrors(errors);
      toast.error(errors.title ?? errors.shortDescription ?? 'Please fill required fields.');
      return;
    }

    submittingRef.current = true;
    setFieldErrors({});
    const payload = status ? { ...form, status } : form;
    if (modal === 'create') createMut.mutate(payload);
    else updateMut.mutate({ id: editTarget._id, d: payload });
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id || !data) return;
    const oldIdx = data.findIndex((p: any) => p._id === active.id);
    const newIdx = data.findIndex((p: any) => p._id === over.id);
    const reordered = arrayMove(data, oldIdx, newIdx);
    reorderMut.mutate(reordered.map((p: any, i: number) => ({ id: p._id, displayOrder: i })));
  };

  const busy = createMut.isPending || updateMut.isPending || uploadCoverNowMut.isPending || uploadGalleryNowMut.isPending;
  const activeCoverPreview = coverPreviewUrl || (!clearCover ? form.coverImage : '');

  return (
    <div className="space-y-5">
      <PageHeader
        title="Projects"
        description={`${dashboard.total} projects total`}
        action={<Button icon={<Plus size={14} />} onClick={openCreate} id="create-project-btn">Add Project</Button>}
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ['Total Projects', dashboard.total],
          ['Published', dashboard.published],
          ['Draft', dashboard.draft],
          ['Featured', dashboard.featured],
        ].map(([label, value]) => (
          <div key={label} className="glass-sm p-4">
            <p className="text-xs uppercase tracking-wider" style={{ color: 'var(--text-3)' }}>{label}</p>
            <p className="text-2xl font-bold mt-1" style={{ color: 'var(--text-1)' }}>{value}</p>
          </div>
        ))}
      </div>

      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-3)' }} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search projects"
            className="w-full pl-9 pr-4 py-2 text-sm rounded-lg outline-none"
            style={{ background: 'var(--bg-2)', border: '1px solid var(--border)', color: 'var(--text-1)' }} />
        </div>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
          className="px-3 py-2 text-sm rounded-lg outline-none"
          style={{ background: 'var(--bg-2)', border: '1px solid var(--border)', color: 'var(--text-2)' }}>
          <option value="">All Status</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      {isLoading ? (
        <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton h-20 rounded-xl" />)}</div>
      ) : isError ? (
        <div className="glass rounded-xl p-6 flex items-center justify-between gap-4 border border-red-500/30">
          <p className="text-sm text-red-300">Unable to reach backend API to load projects.</p>
          <Button variant="outline" onClick={() => refetch()}>Retry</Button>
        </div>
      ) : projects.length === 0 ? (
        <div className="glass rounded-xl">
          <EmptyState title="No projects yet" description="Create your first project to start feeding the portfolio API." action={<Button icon={<Plus size={14} />} onClick={openCreate}>Add Project</Button>} />
        </div>
      ) : (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={projects.map(p => p._id)} strategy={verticalListSortingStrategy}>
            <div className="space-y-2">
              {projects.map(p => (
                <SortableRow
                  key={p._id}
                  project={p}
                  onEdit={openEdit}
                  onDelete={setDeleteTarget}
                  onDuplicate={(project: any) => duplicateMut.mutate(project)}
                  onToggleFeatured={(project: any) => quickMut.mutate({ id: project._id, action: 'featured', data: { featured: !project.featured } })}
                  onPublish={(project: any) => quickMut.mutate({ id: project._id, action: 'publish' })}
                  onDraft={(project: any) => quickMut.mutate({ id: project._id, action: 'draft' })}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      )}

      <Modal open={!!modal} onClose={() => { if (!busy) setModal(null); }} title={modal === 'create' ? 'Add Project' : 'Edit Project'} size="xl">
        <div className="space-y-5">
          <section className="grid gap-3 md:grid-cols-2">
            <Input
              label="Title *"
              id="project-title"
              error={fieldErrors.title}
              value={form.title}
              onChange={(e) => {
                const title = e.target.value;
                setFieldErrors((fe) => ({ ...fe, title: undefined }));
                setForm((f) => ({
                  ...f,
                  title,
                  slug: slugTouched ? f.slug : slugify(title),
                }));
              }}
              placeholder="My Project"
            />
            <Input
              label="Slug"
              id="project-slug"
              value={form.slug}
              onChange={(e) => {
                setSlugTouched(Boolean(e.target.value));
                setForm((f) => ({ ...f, slug: slugify(e.target.value) }));
              }}
              placeholder="my-project"
            />
            <Input label="Category" id="project-category" placeholder="e.g. AI / Full-Stack" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} />
            <div className="space-y-1.5">
              <label className="text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--text-3)' }}>Status</label>
              <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value as Status }))}
                className="w-full px-3 py-2.5 text-sm rounded-lg outline-none"
                style={{ background: 'var(--bg-2)', border: '1px solid var(--border)', color: 'var(--text-1)' }}>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="archived">Archived</option>
              </select>
            </div>
          </section>

          <Textarea
            label="Short Description *"
            id="project-short-desc"
            error={fieldErrors.shortDescription}
            placeholder="1–2 sentence summary displayed on portfolio project cards"
            value={form.shortDescription}
            onChange={(e) => {
              setFieldErrors((fe) => ({ ...fe, shortDescription: undefined }));
              setForm((f) => ({ ...f, shortDescription: e.target.value }));
            }}
            rows={2}
          />
          <Textarea label="Rich Description" id="project-full-desc" placeholder="Detailed overview (optional; used as fallback summary if Short Description is left blank)" value={form.fullDescription} onChange={e => setForm(f => ({ ...f, fullDescription: e.target.value }))} rows={5} />

          <section className="grid gap-3 md:grid-cols-3">
            <Input label="GitHub URL" id="project-github" value={form.githubUrl} onChange={e => setForm(f => ({ ...f, githubUrl: e.target.value }))} placeholder="https://github.com/..." />
            <Input label="Live Demo URL" id="project-live" value={form.liveUrl} onChange={e => setForm(f => ({ ...f, liveUrl: e.target.value }))} placeholder="https://..." />
            <Input label="Documentation URL" id="project-docs" value={form.docsUrl} onChange={e => setForm(f => ({ ...f, docsUrl: e.target.value }))} placeholder="https://..." />
          </section>

          <section className="grid gap-4 md:grid-cols-2">
            {/* Cover Image with Preview */}
            <div className="space-y-2.5">
              <label className="text-xs font-medium uppercase tracking-wider flex items-center gap-1.5" style={{ color: 'var(--text-3)' }}>
                <ImageIcon size={13} /> Cover Image
              </label>

              {activeCoverPreview && (
                <div className="relative rounded-lg overflow-hidden border border-[var(--border)] bg-[var(--bg-2)]">
                  {brokenUrls[activeCoverPreview] ? (
                    <div className="w-full h-36 flex flex-col items-center justify-center gap-1 px-4 text-center text-xs text-amber-300">
                      <span>Previous file missing (404) — upload a replacement below</span>
                    </div>
                  ) : (
                    <img
                      src={activeCoverPreview}
                      alt="Cover preview"
                      onError={() => setBrokenUrls((b) => ({ ...b, [activeCoverPreview]: true }))}
                      className="w-full h-36 object-cover"
                    />
                  )}
                  <div className="flex items-center justify-between px-2.5 py-1.5 text-[11px]" style={{ background: 'var(--bg-3)', color: 'var(--text-2)' }}>
                    <span className="truncate">
                      {coverFile ? `New: ${coverFile.name}` : brokenUrls[activeCoverPreview] ? 'Expired local upload' : 'Existing image (reused unless replaced)'}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        if (coverFile) {
                          setCoverFile(null);
                          if (coverInputRef.current) coverInputRef.current.value = '';
                        } else {
                          setForm((f) => ({ ...f, coverImage: '' }));
                          setClearCover(true);
                        }
                      }}
                      className="text-red-400 hover:underline ml-2 flex-shrink-0"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap gap-2 items-center">
                <label className="flex-1 min-w-44 flex items-center gap-2 px-3 py-2.5 rounded-lg cursor-pointer" style={{ background: 'var(--bg-2)', border: '1px solid var(--border)', color: 'var(--text-2)' }}>
                  <Upload size={14} />
                  <span className="text-sm truncate">{coverFile ? coverFile.name : activeCoverPreview ? 'Replace cover image' : 'Upload cover image'}</span>
                  <input
                    ref={coverInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                    className="hidden"
                    onChange={e => handleCoverFileSelect(e.target.files?.[0] ?? null)}
                  />
                </label>
                {modal === 'edit' && coverFile && (
                  <Button
                    size="sm"
                    loading={uploadCoverNowMut.isPending}
                    onClick={() => uploadCoverNowMut.mutate()}
                  >
                    Upload Cover Now
                  </Button>
                )}
              </div>
              {coverFile && modal === 'create' && (
                <p className="text-[11px]" style={{ color: 'var(--accent-2)' }}>
                  Selected for upload — click Publish or Save Project below to finish.
                </p>
              )}
              <Input
                label="Or Cover URL"
                id="project-cover-url"
                value={form.coverImage}
                onChange={e => {
                  setClearCover(false);
                  setForm(f => ({ ...f, coverImage: e.target.value }));
                }}
                placeholder="https://res.cloudinary.com/..."
              />
            </div>

            {/* Gallery Images with Preview */}
            <div className="space-y-2.5">
              <label className="text-xs font-medium uppercase tracking-wider flex items-center gap-1.5" style={{ color: 'var(--text-3)' }}>
                <ImageIcon size={13} /> Gallery Images
              </label>
              <div className="flex flex-wrap gap-2 items-center">
                <label className="flex-1 min-w-44 flex items-center gap-2 px-3 py-2.5 rounded-lg cursor-pointer" style={{ background: 'var(--bg-2)', border: '1px solid var(--border)', color: 'var(--text-2)' }}>
                  <Upload size={14} />
                  <span className="text-sm">{galleryFiles.length ? `${galleryFiles.length} new selected` : 'Add gallery images'}</span>
                  <input
                    ref={galleryInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                    multiple
                    className="hidden"
                    onChange={e => handleGalleryFileSelect(Array.from(e.target.files ?? []))}
                  />
                </label>
                {modal === 'edit' && galleryFiles.length > 0 && (
                  <Button
                    size="sm"
                    loading={uploadGalleryNowMut.isPending}
                    onClick={() => uploadGalleryNowMut.mutate()}
                  >
                    Upload Gallery Now
                  </Button>
                )}
              </div>
              {galleryFiles.length > 0 && modal === 'create' && (
                <p className="text-[11px]" style={{ color: 'var(--accent-2)' }}>
                  {galleryFiles.length} screenshot(s) queued — click Publish or Save Project below to finish.
                </p>
              )}

              {(form.gallery.length > 0 || galleryPreviewUrls.length > 0) && (
                <div className="grid grid-cols-3 gap-2">
                  {form.gallery.map((url, index) => (
                    <div key={`${url}-${index}`} className="relative group rounded-lg overflow-hidden border border-[var(--border)] bg-[var(--bg-2)]">
                      {brokenUrls[url] ? (
                        <div className="w-full h-16 flex items-center justify-center px-1 text-center text-[10px] text-amber-300">
                          Missing (404)
                        </div>
                      ) : (
                        <img
                          src={url}
                          alt=""
                          onError={() => setBrokenUrls((b) => ({ ...b, [url]: true }))}
                          className="w-full h-16 object-cover"
                        />
                      )}
                      <button
                        type="button"
                        onClick={() => setForm(f => ({ ...f, gallery: f.gallery.filter((_, i) => i !== index) }))}
                        className="absolute top-1 right-1 p-0.5 rounded bg-black/75 text-red-400 hover:text-red-300"
                        aria-label="Remove existing gallery image"
                      >
                        <X size={12} />
                      </button>
                    </div>
                  ))}
                  {galleryPreviewUrls.map((item, index) => (
                    <div key={item.url} className="relative group rounded-lg overflow-hidden border border-[var(--accent)] bg-[var(--bg-2)]">
                      <img src={item.url} alt="" className="w-full h-16 object-cover" />
                      <span className="absolute bottom-0.5 left-1 text-[9px] px-1 rounded bg-black/75 text-sky-300">New</span>
                      <button
                        type="button"
                        onClick={() => setGalleryFiles(files => files.filter((_, i) => i !== index))}
                        className="absolute top-1 right-1 p-0.5 rounded bg-black/75 text-red-400 hover:text-red-300"
                        aria-label="Remove selected gallery file"
                      >
                        <X size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          {uploadStatus && (
            <div className="space-y-1.5 p-3 rounded-lg border border-[var(--border)]" style={{ background: 'var(--bg-2)' }}>
              <div className="flex justify-between text-xs" style={{ color: 'var(--text-2)' }}>
                <span className="truncate">{uploadStatus.label}</span>
                <span>{uploadStatus.progress}%</span>
              </div>
              <div className="w-full h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--bg-3)' }}>
                <div
                  className="h-full transition-all duration-150"
                  style={{ width: `${uploadStatus.progress}%`, background: 'var(--accent)' }}
                />
              </div>
            </div>
          )}

          <section className="grid gap-4 md:grid-cols-2">
            <TagInput label="Tech Stack" tags={form.techStack} onChange={techStack => setForm(f => ({ ...f, techStack }))} placeholder="React, Node.js" />
            <TagInput label="Features" tags={form.features} onChange={features => setForm(f => ({ ...f, features }))} placeholder="Authentication, Dashboard" />
          </section>

          <section className="grid gap-3 md:grid-cols-2">
            <Textarea label="Problem" value={form.problemStatement} onChange={e => setForm(f => ({ ...f, problemStatement: e.target.value }))} rows={3} />
            <Textarea label="Solution" value={form.solution} onChange={e => setForm(f => ({ ...f, solution: e.target.value }))} rows={3} />
            <Textarea label="My Role" value={form.myRole} onChange={e => setForm(f => ({ ...f, myRole: e.target.value }))} rows={3} />
            <Textarea label="Challenges" value={form.challenges} onChange={e => setForm(f => ({ ...f, challenges: e.target.value }))} rows={3} />
            <Textarea label="Learnings" value={form.learnings} onChange={e => setForm(f => ({ ...f, learnings: e.target.value }))} rows={3} className="md:col-span-2" />
          </section>

          <section className="grid gap-3 md:grid-cols-2">
            <Input label="Duration" value={form.metrics.duration} onChange={e => setForm(f => ({ ...f, metrics: { ...f.metrics, duration: e.target.value } }))} placeholder="4 weeks" />
            <Input label="Team Size" value={form.metrics.teamSize} onChange={e => setForm(f => ({ ...f, metrics: { ...f.metrics, teamSize: e.target.value } }))} placeholder="Solo" />
          </section>

          <label className="flex items-center gap-2.5 cursor-pointer">
            <input type="checkbox" checked={form.featured} onChange={e => setForm(f => ({ ...f, featured: e.target.checked }))} className="w-4 h-4 rounded" style={{ accentColor: 'var(--accent)' }} />
            <span className="text-sm" style={{ color: 'var(--text-2)' }}>Featured project</span>
          </label>

          <div className="flex flex-wrap gap-3 justify-end pt-2">
            <Button variant="ghost" onClick={() => setModal(null)} disabled={busy}>Cancel</Button>
            <Button variant="outline" onClick={() => save('draft')} loading={busy}>Save Draft</Button>
            <Button onClick={() => save('published')} loading={busy}>Publish</Button>
            <Button onClick={() => save()} loading={busy}>Save Project</Button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteMut.mutate(deleteTarget._id)}
        loading={deleteMut.isPending}
        title="Delete Project"
        message={`Are you sure you want to delete "${deleteTarget?.title}"? This will delete its MongoDB record and Cloudinary project images.`}
      />
    </div>
  );
}
