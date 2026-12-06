'use client';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2, Briefcase } from 'lucide-react';
import { toast } from 'sonner';
import api from '@/lib/api';

export default function ExperiencePage() {
  const qc = useQueryClient();
  const [company, setCompany] = useState('');
  const [position, setPosition] = useState('');
  const [location, setLocation] = useState('Patna, India');
  const [startDate, setStartDate] = useState('June 2025');
  const [endDate, setEndDate] = useState('July 2025');
  const [current, setCurrent] = useState(false);
  const [description, setDescription] = useState('');
  const [achievementsText, setAchievementsText] = useState('');
  const [techStack, setTechStack] = useState('Node.js, Express.js, MongoDB, JWT');

  const { data: items = [], isLoading } = useQuery({
    queryKey: ['experience'],
    queryFn: () => api.get('/experience').then((r) => r.data.data ?? []),
  });

  const createExp = useMutation({
    mutationFn: () =>
      api.post('/experience', {
        company: company.trim(),
        position: position.trim(),
        location: location.trim() || 'India',
        startDate: startDate.trim(),
        endDate: current ? undefined : endDate.trim(),
        current,
        description: description.trim(),
        achievements: achievementsText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        techStack: techStack
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['experience'] });
      setCompany('');
      setPosition('');
      setDescription('');
      setAchievementsText('');
      toast.success('Experience added');
    },
    onError: (e: any) => toast.error(e?.response?.data?.message ?? 'Failed to add experience'),
  });

  const deleteExp = useMutation({
    mutationFn: (id: string) => api.delete(`/experience/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['experience'] });
      toast.success('Experience deleted');
    },
    onError: (e: any) => toast.error(e?.response?.data?.message ?? 'Failed to delete experience'),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold" style={{ color: 'var(--text-1)' }}>
          Experience Management
        </h1>
        <p className="text-sm mt-0.5" style={{ color: 'var(--text-3)' }}>
          Add internships, training, work experience, and achievements
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          createExp.mutate();
        }}
        className="glass p-5 rounded-xl space-y-4"
      >
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <input
            value={position}
            onChange={(e) => setPosition(e.target.value)}
            placeholder="Role / Position (e.g. MERN Stack Trainee)"
            required
            className="px-3 py-2 rounded-lg text-sm border"
            style={{ background: 'var(--bg-2)', borderColor: 'var(--border)', color: 'var(--text-1)' }}
          />
          <input
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="Company / Organization (e.g. CDAC Patna)"
            required
            className="px-3 py-2 rounded-lg text-sm border"
            style={{ background: 'var(--bg-2)', borderColor: 'var(--border)', color: 'var(--text-1)' }}
          />
          <input
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Location (e.g. Patna, India)"
            required
            className="px-3 py-2 rounded-lg text-sm border"
            style={{ background: 'var(--bg-2)', borderColor: 'var(--border)', color: 'var(--text-1)' }}
          />
          <input
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            placeholder="Start Date"
            required
            className="px-3 py-2 rounded-lg text-sm border"
            style={{ background: 'var(--bg-2)', borderColor: 'var(--border)', color: 'var(--text-1)' }}
          />
          <input
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            placeholder="End Date"
            disabled={current}
            className="px-3 py-2 rounded-lg text-sm border disabled:opacity-50"
            style={{ background: 'var(--bg-2)', borderColor: 'var(--border)', color: 'var(--text-1)' }}
          />
          <label className="inline-flex items-center gap-2 text-xs px-2 cursor-pointer" style={{ color: 'var(--text-2)' }}>
            <input
              type="checkbox"
              checked={current}
              onChange={(e) => setCurrent(e.target.checked)}
              style={{ accentColor: 'var(--accent)' }}
            />
            Current role
          </label>
        </div>
        <input
          value={techStack}
          onChange={(e) => setTechStack(e.target.value)}
          placeholder="Technologies (comma-separated)"
          className="w-full px-3 py-2 rounded-lg text-sm border"
          style={{ background: 'var(--bg-2)', borderColor: 'var(--border)', color: 'var(--text-1)' }}
        />
        <textarea
          rows={2}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Summary of responsibilities and impact"
          required
          className="w-full px-3 py-2 rounded-lg text-sm border"
          style={{ background: 'var(--bg-2)', borderColor: 'var(--border)', color: 'var(--text-1)' }}
        />
        <textarea
          rows={3}
          value={achievementsText}
          onChange={(e) => setAchievementsText(e.target.value)}
          placeholder="Key highlights / deliverables (one per line, optional)"
          className="w-full px-3 py-2 rounded-lg text-sm border"
          style={{ background: 'var(--bg-2)', borderColor: 'var(--border)', color: 'var(--text-1)' }}
        />
        <button
          type="submit"
          disabled={createExp.isPending}
          className="px-4 py-2 rounded-lg text-sm font-medium text-white inline-flex items-center gap-1.5 disabled:opacity-50"
          style={{ background: 'var(--accent)' }}
        >
          <Plus size={15} /> Add Experience
        </button>
      </form>

      <div className="glass p-5 rounded-xl space-y-3">
        <h2 className="text-sm font-semibold flex items-center gap-2" style={{ color: 'var(--text-1)' }}>
          <Briefcase size={15} /> Entries ({items.length})
        </h2>
        {isLoading ? (
          <p className="text-sm" style={{ color: 'var(--text-3)' }}>Loading...</p>
        ) : items.length === 0 ? (
          <p className="text-sm" style={{ color: 'var(--text-3)' }}>No experience entries yet.</p>
        ) : (
          items.map((exp: any) => (
            <div
              key={exp._id}
              className="p-4 rounded-lg border flex items-start justify-between gap-4"
              style={{ borderColor: 'var(--border)', background: 'var(--bg-2)' }}
            >
              <div>
                <p className="text-sm font-semibold" style={{ color: 'var(--text-1)' }}>
                  {exp.position} — {exp.company}
                </p>
                <p className="text-xs mt-0.5" style={{ color: 'var(--text-3)' }}>
                  {exp.startDate} – {exp.current ? 'Present' : exp.endDate} · {exp.location}
                </p>
                <p className="text-xs mt-2" style={{ color: 'var(--text-2)' }}>{exp.description}</p>
              </div>
              <button
                type="button"
                onClick={() => deleteExp.mutate(exp._id)}
                className="p-1.5 rounded-md text-red-400 hover:bg-red-500/10"
                title="Delete experience entry"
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
