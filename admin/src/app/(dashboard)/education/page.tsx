'use client';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2, GraduationCap } from 'lucide-react';
import { toast } from 'sonner';
import api from '@/lib/api';

export default function EducationPage() {
  const qc = useQueryClient();
  const [degree, setDegree] = useState('');
  const [field, setField] = useState('Computer Science Engineering');
  const [institution, setInstitution] = useState('');
  const [location, setLocation] = useState('Bhojpur, Bihar, India');
  const [startYear, setStartYear] = useState('2023');
  const [endYear, setEndYear] = useState('2027');
  const [current, setCurrent] = useState(true);
  const [description, setDescription] = useState('');

  const { data: items = [], isLoading } = useQuery({
    queryKey: ['education'],
    queryFn: () => api.get('/education').then((r) => r.data.data ?? []),
  });

  const createEdu = useMutation({
    mutationFn: () =>
      api.post('/education', {
        degree: degree.trim(),
        field: field.trim() || 'Computer Science Engineering',
        institution: institution.trim(),
        location: location.trim() || 'Bhojpur, Bihar, India',
        startYear: startYear.trim(),
        endYear: endYear.trim(),
        current,
        description: description.trim(),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['education'] });
      setDegree('');
      setInstitution('');
      setDescription('');
      toast.success('Education entry added');
    },
    onError: (e: any) => toast.error(e?.response?.data?.message ?? 'Failed to add education'),
  });

  const deleteEdu = useMutation({
    mutationFn: (id: string) => api.delete(`/education/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['education'] });
      toast.success('Education entry deleted');
    },
    onError: (e: any) => toast.error(e?.response?.data?.message ?? 'Failed to delete education'),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold" style={{ color: 'var(--text-1)' }}>
          Education Management
        </h1>
        <p className="text-sm mt-0.5" style={{ color: 'var(--text-3)' }}>
          Manage academic degrees, institutions, and study periods
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          createEdu.mutate();
        }}
        className="glass p-5 rounded-xl space-y-4"
      >
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <input
            value={degree}
            onChange={(e) => setDegree(e.target.value)}
            placeholder="Degree (e.g. Bachelor of Technology)"
            required
            className="px-3 py-2 rounded-lg text-sm border"
            style={{ background: 'var(--bg-2)', borderColor: 'var(--border)', color: 'var(--text-1)' }}
          />
          <input
            value={field}
            onChange={(e) => setField(e.target.value)}
            placeholder="Field of Study (e.g. Computer Science Engineering)"
            required
            className="px-3 py-2 rounded-lg text-sm border"
            style={{ background: 'var(--bg-2)', borderColor: 'var(--border)', color: 'var(--text-1)' }}
          />
          <input
            value={institution}
            onChange={(e) => setInstitution(e.target.value)}
            placeholder="Institution (e.g. Government Engineering College, Bhojpur)"
            required
            className="px-3 py-2 rounded-lg text-sm border"
            style={{ background: 'var(--bg-2)', borderColor: 'var(--border)', color: 'var(--text-1)' }}
          />
          <input
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Location (e.g. Bhojpur, Bihar, India)"
            required
            className="px-3 py-2 rounded-lg text-sm border"
            style={{ background: 'var(--bg-2)', borderColor: 'var(--border)', color: 'var(--text-1)' }}
          />
          <input
            value={startYear}
            onChange={(e) => setStartYear(e.target.value)}
            placeholder="Start Year"
            required
            className="px-3 py-2 rounded-lg text-sm border"
            style={{ background: 'var(--bg-2)', borderColor: 'var(--border)', color: 'var(--text-1)' }}
          />
          <input
            value={endYear}
            onChange={(e) => setEndYear(e.target.value)}
            placeholder="Graduation Year (or Present)"
            className="px-3 py-2 rounded-lg text-sm border"
            style={{ background: 'var(--bg-2)', borderColor: 'var(--border)', color: 'var(--text-1)' }}
          />
        </div>
        <label className="inline-flex items-center gap-2 text-xs cursor-pointer" style={{ color: 'var(--text-2)' }}>
          <input
            type="checkbox"
            checked={current}
            onChange={(e) => setCurrent(e.target.checked)}
            style={{ accentColor: 'var(--accent)' }}
          />
          Currently enrolled
        </label>
        <textarea
          rows={2}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Focus areas and coursework"
          required
          className="w-full px-3 py-2 rounded-lg text-sm border"
          style={{ background: 'var(--bg-2)', borderColor: 'var(--border)', color: 'var(--text-1)' }}
        />
        <button
          type="submit"
          disabled={createEdu.isPending}
          className="px-4 py-2 rounded-lg text-sm font-medium text-white inline-flex items-center gap-1.5 disabled:opacity-50"
          style={{ background: 'var(--accent)' }}
        >
          <Plus size={15} /> Add Education
        </button>
      </form>

      <div className="glass p-5 rounded-xl space-y-3">
        <h2 className="text-sm font-semibold flex items-center gap-2" style={{ color: 'var(--text-1)' }}>
          <GraduationCap size={15} /> Entries ({items.length})
        </h2>
        {isLoading ? (
          <p className="text-sm" style={{ color: 'var(--text-3)' }}>Loading...</p>
        ) : items.length === 0 ? (
          <p className="text-sm" style={{ color: 'var(--text-3)' }}>No education entries yet.</p>
        ) : (
          items.map((edu: any) => (
            <div
              key={edu._id}
              className="p-4 rounded-lg border flex items-start justify-between gap-4"
              style={{ borderColor: 'var(--border)', background: 'var(--bg-2)' }}
            >
              <div>
                <p className="text-sm font-semibold" style={{ color: 'var(--text-1)' }}>
                  {edu.degree}{edu.field ? ` — ${edu.field}` : ''}
                </p>
                <p className="text-xs mt-0.5" style={{ color: 'var(--text-3)' }}>
                  {edu.institution} · {edu.startYear ?? edu.startDate} – {edu.endYear ?? edu.endDate ?? 'Present'}
                  {edu.location ? ` · ${edu.location}` : ''}
                </p>
                {edu.description && (
                  <p className="text-xs mt-2" style={{ color: 'var(--text-2)' }}>{edu.description}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => deleteEdu.mutate(edu._id)}
                className="p-1.5 rounded-md text-red-400 hover:bg-red-500/10"
                title="Delete education entry"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
