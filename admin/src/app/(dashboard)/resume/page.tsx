'use client';
import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FileText, Upload, CheckCircle2, Trash2, Award, Plus, Link2 } from 'lucide-react';
import { toast } from 'sonner';
import api from '@/lib/api';

export default function ResumeAndCredentialsPage() {
  const qc = useQueryClient();
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [fallbackUrl, setFallbackUrl] = useState('');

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

  const uploadPdf = useMutation({
    mutationFn: async () => {
      if (!pdfFile) throw new Error('Select a PDF file first');
      const body = new FormData();
      body.append('file', pdfFile);
      return api.post('/resume/upload', body, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['resumes'] });
      setPdfFile(null);
      toast.success('Resume PDF uploaded and activated');
    },
    onError: (e: unknown) => {
      const msg =
        (e as { response?: { data?: { message?: string } }; message?: string })?.response?.data
          ?.message ??
        (e instanceof Error ? e.message : 'Failed to upload resume');
      toast.error(msg);
    },
  });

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

      {/* Direct Resume URL + Upload */}
      <div className="grid lg:grid-cols-2 gap-5">
        <div className="glass p-5 rounded-xl space-y-4">
          <h2 className="text-sm font-semibold flex items-center gap-2" style={{ color: 'var(--text-1)' }}>
            <Upload size={15} /> Upload Resume PDF
          </h2>
          <label
            className="flex items-center gap-2 px-3 py-2.5 rounded-lg border cursor-pointer text-sm"
            style={{ background: 'var(--bg-2)', borderColor: 'var(--border)', color: 'var(--text-2)' }}
          >
            <FileText size={15} />
            <span className="truncate">{pdfFile ? pdfFile.name : 'Choose PDF file...'}</span>
            <input
              type="file"
              accept="application/pdf"
              className="hidden"
              onChange={(e) => setPdfFile(e.target.files?.[0] ?? null)}
            />
          </label>
          <button
            type="button"
            disabled={!pdfFile || uploadPdf.isPending}
            onClick={() => uploadPdf.mutate()}
            className="px-4 py-2 rounded-lg text-sm font-medium text-white inline-flex items-center gap-1.5 disabled:opacity-50"
            style={{ background: 'var(--accent)' }}
          >
            <Upload size={14} /> {uploadPdf.isPending ? 'Uploading...' : 'Upload & Activate'}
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
                  <p className="text-sm font-medium" style={{ color: 'var(--text-1)' }}>
                    {r.fileName} (v{r.version})
                  </p>
                  <p className="text-xs" style={{ color: 'var(--text-3)' }}>
                    Downloads: {r.downloadCount ?? 0} {r.isActive ? '· Active' : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {!r.isActive && (
                    <button
                      type="button"
                      onClick={() => activateResume.mutate(r._id)}
                      className="px-2.5 py-1.5 rounded-md text-xs border inline-flex items-center gap-1"
                      style={{ borderColor: 'var(--border)', color: 'var(--text-1)' }}
                    >
                      <CheckCircle2 size={13} /> Activate
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => deleteResume.mutate(r._id)}
                    className="p-1.5 rounded-md text-red-400 hover:bg-red-500/10"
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
