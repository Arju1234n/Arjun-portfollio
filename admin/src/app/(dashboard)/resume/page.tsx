'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FileText, Upload, CheckCircle2, Trash2, Award, Plus, Link2, ExternalLink } from 'lucide-react';
import { toast } from 'sonner';
import api from '@/lib/api';

const MAX_PDF_BYTES = 10 * 1024 * 1024;

export default function ResumeAndCredentialsPage() {
  const qc = useQueryClient();
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [fallbackUrl, setFallbackUrl] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const uploadingRef = useRef(false);

  const [certName, setCertName] = useState('');
  const [certOrg, setCertOrg] = useState('');
  const [certYear, setCertYear] = useState(new Date().getFullYear());
  const [certVerifyUrl, setCertVerifyUrl] = useState('');

  const { data: resumes = [], isLoading: resumesLoading } = useQuery({
    queryKey: ['resumes'],
    queryFn: () => api.get('/resume').then((r) => r.data.data ?? []),
  });

  const { data: profile } = useQuery({
    queryKey: ['public-profile'],
    queryFn: () => api.get('/profile').then((r) => r.data.data ?? {}),
  });

  const { data: certs = [], isLoading: certsLoading } = useQuery({
    queryKey: ['certifications'],
    queryFn: () => api.get('/certifications').then((r) => r.data.data ?? []),
  });

  useEffect(() => {
    if (profile?.resumeUrl !== undefined) {
      setFallbackUrl(profile.resumeUrl ?? '');
    }
  }, [profile?.resumeUrl]);

  const activeResume = useMemo(
    () => resumes.find((r: any) => r.isActive) ?? resumes[0] ?? null,
    [resumes]
  );

  const apiRoot = (api.defaults.baseURL ?? '').replace(/\/$/, '');

  const handleSelectPdf = (file: File | null) => {
    if (!file) {
      setPdfFile(null);
      return;
    }
    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    if (!isPdf) {
      toast.error('Only PDF files (.pdf) are allowed for resume uploads.');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }
    if (file.size > MAX_PDF_BYTES) {
      toast.error('Resume PDF must be 10 MB or smaller.');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }
    setPdfFile(file);
  };

  const uploadPdf = useMutation({
    mutationFn: async () => {
      if (!pdfFile) throw new Error('Select a PDF file first');
      const body = new FormData();
      body.append('file', pdfFile);
      setUploadProgress(0);
      return api.post('/resume/upload', body, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (evt) => {
          const pct = evt.total ? Math.round((evt.loaded / evt.total) * 100) : 50;
          setUploadProgress(pct);
        },
      });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['resumes'] });
      setPdfFile(null);
      setUploadProgress(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      toast.success('Resume PDF uploaded and activated');
    },
    onError: (e: unknown) => {
      setUploadProgress(null);
      const msg =
        (e as { response?: { data?: { message?: string } }; message?: string })?.response?.data
          ?.message ??
        (e instanceof Error ? e.message : 'Failed to upload resume');
      toast.error(msg);
    },
    onSettled: () => {
      uploadingRef.current = false;
    },
  });

  const handleUploadClick = () => {
    if (!pdfFile || uploadPdf.isPending || uploadingRef.current) return;
    uploadingRef.current = true;
    uploadPdf.mutate();
  };

  const saveDirectResumeUrl = useMutation({
    mutationFn: () => api.put('/profile', { resumeUrl: fallbackUrl.trim() }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['public-profile'] });
      toast.success(fallbackUrl.trim() ? 'Resume PDF URL saved' : 'Resume PDF URL cleared');
    },
    onError: (e: unknown) => {
      const msg =
        (e as { response?: { data?: { message?: string } } })?.response?.data?.message ??
        'Failed to save resume URL';
      toast.error(msg);
    },
  });

  const activateResume = useMutation({
    mutationFn: (id: string) => api.patch(`/resume/${id}/activate`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['resumes'] });
      toast.success('Active resume updated');
    },
    onError: () => toast.error('Failed to activate resume'),
  });

  const deleteResume = useMutation({
    mutationFn: (id: string) => api.delete(`/resume/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['resumes'] });
      toast.success('Resume deleted');
    },
    onError: () => toast.error('Failed to delete resume'),
  });

  const addCert = useMutation({
    mutationFn: () =>
      api.post('/certifications', {
        name: certName.trim(),
        organization: certOrg.trim(),
        year: Number(certYear),
        ...(certVerifyUrl.trim() ? { verifyUrl: certVerifyUrl.trim() } : {}),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['certifications'] });
      setCertName('');
      setCertOrg('');
      setCertVerifyUrl('');
      toast.success('Certification added');
    },
    onError: (e: unknown) => {
      const msg =
        (e as { response?: { data?: { message?: string } } })?.response?.data?.message ??
        'Failed to add certification';
      toast.error(msg);
    },
  });

  const deleteCert = useMutation({
    mutationFn: (id: string) => api.delete(`/certifications/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['certifications'] });
      toast.success('Certification deleted');
    },
    onError: () => toast.error('Failed to delete certification'),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold" style={{ color: 'var(--text-1)' }}>
          Resume &amp; Credentials
        </h1>
        <p className="text-sm mt-0.5" style={{ color: 'var(--text-3)' }}>
          Manage downloadable resume PDFs and verified certifications displayed on the portfolio
        </p>
      </div>

      {/* Current Resume Status Banner */}
      <div className="glass p-4 rounded-xl flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="p-2.5 rounded-lg" style={{ background: 'var(--bg-2)', border: '1px solid var(--border)' }}>
            <FileText size={16} style={{ color: 'var(--accent-2)' }} />
          </div>
          <div className="min-w-0">
            <p className="text-xs uppercase tracking-wider" style={{ color: 'var(--text-3)' }}>
              Active Portfolio Resume
            </p>
            <p className="text-sm font-semibold truncate" style={{ color: 'var(--text-1)' }}>
              {resumesLoading
                ? 'Checking resume status...'
                : activeResume
                  ? `${activeResume.fileName} (v${activeResume.version}) · Active`
                  : profile?.resumeUrl
                    ? `Fallback URL configured`
                    : 'No resume uploaded yet'}
            </p>
          </div>
        </div>
        {(activeResume || profile?.resumeUrl) && (
          <a
            href={
              activeResume
                ? `${apiRoot}/resume/${activeResume._id}/file?v=${activeResume.version}`
                : profile.resumeUrl
            }
            target="_blank"
            rel="noreferrer"
            className="px-3 py-1.5 rounded-lg text-xs border inline-flex items-center gap-1.5"
            style={{ borderColor: 'var(--border)', color: 'var(--text-1)', background: 'var(--bg-2)' }}
          >
            <ExternalLink size={13} /> Preview Current PDF
          </a>
        )}
      </div>

      {/* Direct Resume URL + Upload */}
      <div className="grid lg:grid-cols-2 gap-5">
        <div className="glass p-5 rounded-xl space-y-4">
          <h2 className="text-sm font-semibold flex items-center gap-2" style={{ color: 'var(--text-1)' }}>
            <Upload size={15} /> {activeResume ? 'Replace Resume PDF (Cloudinary)' : 'Upload Resume PDF (Cloudinary)'}
          </h2>
          <p className="text-xs" style={{ color: 'var(--text-3)' }}>
            Uploads overwrite the canonical <code>portfolio/resume/arjun-gond-resume.pdf</code> asset cleanly without duplicate files.
          </p>
          <label
            className="flex items-center gap-2 px-3 py-2.5 rounded-lg border cursor-pointer text-sm"
            style={{ background: 'var(--bg-2)', borderColor: 'var(--border)', color: 'var(--text-2)' }}
          >
            <FileText size={15} />
            <span className="truncate">{pdfFile ? `${pdfFile.name} (${(pdfFile.size / 1024).toFixed(0)} KB)` : 'Choose PDF file (max 10 MB)...'}</span>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/pdf,.pdf"
              className="hidden"
              onChange={(e) => handleSelectPdf(e.target.files?.[0] ?? null)}
            />
          </label>

          {uploadProgress !== null && (
            <div className="space-y-1">
              <div className="flex justify-between text-xs" style={{ color: 'var(--text-3)' }}>
                <span>Uploading PDF...</span>
                <span>{uploadProgress}%</span>
              </div>
              <div className="w-full h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--bg-3)' }}>
                <div
                  className="h-full transition-all duration-150"
                  style={{ width: `${uploadProgress}%`, background: 'var(--accent)' }}
                />
              </div>
            </div>
          )}

          <button
            type="button"
            disabled={!pdfFile || uploadPdf.isPending}
            onClick={handleUploadClick}
            className="px-4 py-2 rounded-lg text-sm font-medium text-white inline-flex items-center gap-1.5 disabled:opacity-50"
            style={{ background: 'var(--accent)' }}
          >
            <Upload size={14} /> {uploadPdf.isPending ? 'Uploading...' : activeResume ? 'Replace & Activate' : 'Upload & Activate'}
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveDirectResumeUrl.mutate();
          }}
          className="glass p-5 rounded-xl space-y-4"
        >
          <h2 className="text-sm font-semibold flex items-center gap-2" style={{ color: 'var(--text-1)' }}>
            <Link2 size={15} /> Direct Resume PDF URL (Profile Fallback)
          </h2>
          <p className="text-xs" style={{ color: 'var(--text-3)' }}>
            Used only when no uploaded Resume PDF is active. Saving does not upload files.
          </p>
          <input
            type="url"
            value={fallbackUrl}
            onChange={(e) => setFallbackUrl(e.target.value)}
            placeholder="https://example.com/arjun-gond-resume.pdf"
            className="w-full px-3 py-2 rounded-lg text-sm border"
            style={{ background: 'var(--bg-2)', borderColor: 'var(--border)', color: 'var(--text-1)' }}
          />
          <button
            type="submit"
            disabled={saveDirectResumeUrl.isPending}
            className="px-4 py-2 rounded-lg text-sm font-medium text-white inline-flex items-center gap-1.5 disabled:opacity-50"
            style={{ background: 'var(--accent)' }}
          >
            {saveDirectResumeUrl.isPending ? 'Saving...' : 'Save Direct URL'}
          </button>
        </form>
      </div>

      {/* Uploaded Resume Versions */}
      <div className="glass p-5 rounded-xl space-y-3">
        <h2 className="text-sm font-semibold" style={{ color: 'var(--text-1)' }}>
          Resume Versions ({resumes.length})
        </h2>
        {resumesLoading ? (
          <p className="text-sm" style={{ color: 'var(--text-3)' }}>Loading...</p>
        ) : resumes.length === 0 ? (
          <p className="text-sm" style={{ color: 'var(--text-3)' }}>No uploaded resume PDFs yet.</p>
        ) : (
          <div className="space-y-2.5">
            {resumes.map((r: any) => (
              <div
                key={r._id}
                className="p-3.5 rounded-lg border flex flex-wrap items-center justify-between gap-3"
                style={{ borderColor: r.isActive ? 'var(--accent)' : 'var(--border)', background: 'var(--bg-2)' }}
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-medium" style={{ color: 'var(--text-1)' }}>
                      {r.fileName} (v{r.version})
                    </p>
                    <span
                      className="text-[10px] px-2 py-0.5 rounded-full font-medium border"
                      style={
                        String(r.publicId ?? '').startsWith('local:')
                          ? { borderColor: 'rgba(245,158,11,0.45)', color: '#fbbf24', background: 'rgba(245,158,11,0.1)' }
                          : { borderColor: 'rgba(34,197,94,0.4)', color: '#4ade80', background: 'rgba(34,197,94,0.1)' }
                      }
                    >
                      {String(r.publicId ?? '').startsWith('local:')
                        ? 'Local storage (add CLOUDINARY_* on Render)'
                        : 'Cloudinary'}
                    </span>
                  </div>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--text-3)' }}>
                    Downloads: {r.downloadCount ?? 0} {r.isActive ? '· Active' : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <a
                    href={`${apiRoot}/resume/${r._id}/file?v=${r.version}`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-2.5 py-1.5 rounded-md text-xs border inline-flex items-center gap-1"
                    style={{ borderColor: 'var(--border)', color: 'var(--text-1)' }}
                  >
                    <ExternalLink size={12} /> View
                  </a>
                  {!r.isActive && (
                    <button
                      type="button"
                      onClick={() => activateResume.mutate(r._id)}
                      disabled={activateResume.isPending}
                      className="px-2.5 py-1.5 rounded-md text-xs border inline-flex items-center gap-1 disabled:opacity-50"
                      style={{ borderColor: 'var(--border)', color: 'var(--text-1)' }}
                    >
                      <CheckCircle2 size={13} /> Activate
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => deleteResume.mutate(r._id)}
                    disabled={deleteResume.isPending}
                    className="p-1.5 rounded-md text-red-400 hover:bg-red-500/10 disabled:opacity-50"
                    title="Delete resume"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Certifications Management */}
      <div className="glass p-5 rounded-xl space-y-4">
        <h2 className="text-sm font-semibold flex items-center gap-2" style={{ color: 'var(--text-1)' }}>
          <Award size={15} /> Certifications ({certs.length})
        </h2>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            addCert.mutate();
          }}
          className="grid sm:grid-cols-4 gap-3 items-end"
        >
          <input
            value={certName}
            onChange={(e) => setCertName(e.target.value)}
            placeholder="Certificate Name"
            required
            className="px-3 py-2 rounded-lg text-sm border"
            style={{ background: 'var(--bg-2)', borderColor: 'var(--border)', color: 'var(--text-1)' }}
          />
          <input
            value={certOrg}
            onChange={(e) => setCertOrg(e.target.value)}
            placeholder="Organization"
            required
            className="px-3 py-2 rounded-lg text-sm border"
            style={{ background: 'var(--bg-2)', borderColor: 'var(--border)', color: 'var(--text-1)' }}
          />
          <input
            type="number"
            min={2015}
            max={2035}
            value={certYear}
            onChange={(e) => setCertYear(Number(e.target.value))}
            required
            className="px-3 py-2 rounded-lg text-sm border"
            style={{ background: 'var(--bg-2)', borderColor: 'var(--border)', color: 'var(--text-1)' }}
          />
          <input
            type="url"
            value={certVerifyUrl}
            onChange={(e) => setCertVerifyUrl(e.target.value)}
            placeholder="Verify URL (optional)"
            className="px-3 py-2 rounded-lg text-sm border"
            style={{ background: 'var(--bg-2)', borderColor: 'var(--border)', color: 'var(--text-1)' }}
          />
          <button
            type="submit"
            disabled={addCert.isPending}
            className="sm:col-span-4 w-fit px-4 py-2 rounded-lg text-sm font-medium text-white inline-flex items-center gap-1.5"
            style={{ background: 'var(--accent)' }}
          >
            <Plus size={15} /> Add Certification
          </button>
        </form>

        {!certsLoading && certs.length > 0 && (
          <div className="grid sm:grid-cols-2 gap-3 pt-2">
            {certs.map((c: any) => (
              <div
                key={c._id}
                className="p-3.5 rounded-lg border flex items-center justify-between gap-3"
                style={{ borderColor: 'var(--border)', background: 'var(--bg-2)' }}
              >
                <div>
                  <p className="text-sm font-semibold" style={{ color: 'var(--text-1)' }}>{c.name}</p>
                  <p className="text-xs" style={{ color: 'var(--text-3)' }}>
                    {c.organization} · {c.year}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => deleteCert.mutate(c._id)}
                  className="p-1.5 rounded-md text-red-400 hover:bg-red-500/10"
                  title="Delete certification"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
