'use client';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2, Cpu } from 'lucide-react';
import { toast } from 'sonner';
import api from '@/lib/api';

export default function SkillsPage() {
  const qc = useQueryClient();
  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [percentage, setPercentage] = useState(85);
  const [newCatName, setNewCatName] = useState('');

  const { data: categories = [] } = useQuery({
    queryKey: ['skill-categories'],
    queryFn: () => api.get('/skills/categories').then((r) => r.data.data ?? []),
  });

  const { data: skills = [], isLoading } = useQuery({
    queryKey: ['skills'],
    queryFn: () => api.get('/skills').then((r) => r.data.data ?? []),
  });

  const createCategory = useMutation({
    mutationFn: (catName: string) =>
      api.post('/skills/categories', { name: catName, emoji: '⚡' }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['skill-categories'] });
      setNewCatName('');
      toast.success('Category created');
    },
    onError: () => toast.error('Failed to create category'),
  });

  const createSkill = useMutation({
    mutationFn: () =>
      api.post('/skills', {
        name,
        categoryId: categoryId || categories[0]?._id,
        percentage: Number(percentage),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['skills'] });
      setName('');
      toast.success('Skill added');
    },
    onError: () => toast.error('Failed to add skill'),
  });

  const deleteSkill = useMutation({
    mutationFn: (id: string) => api.delete(`/skills/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['skills'] });
      toast.success('Skill deleted');
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold" style={{ color: 'var(--text-1)' }}>
          Skills Management
        </h1>
        <p className="text-sm mt-0.5" style={{ color: 'var(--text-3)' }}>
          Manage skill categories and technical proficiencies
        </p>
      </div>

      {/* Add Category */}
      <div className="glass p-5 rounded-xl space-y-3">
        <h2 className="text-sm font-semibold" style={{ color: 'var(--text-1)' }}>
          Create Category
        </h2>
        <div className="flex flex-wrap gap-3">
          <input
            value={newCatName}
            onChange={(e) => setNewCatName(e.target.value)}
            placeholder="e.g. AI Engineering"
            className="flex-1 min-w-[200px] px-3 py-2 rounded-lg text-sm border"
            style={{ background: 'var(--bg-2)', borderColor: 'var(--border)', color: 'var(--text-1)' }}
          />
          <button
            type="button"
            disabled={!newCatName.trim() || createCategory.isPending}
            onClick={() => createCategory.mutate(newCatName.trim())}
            className="px-4 py-2 rounded-lg text-sm font-medium text-white flex items-center gap-1.5 disabled:opacity-50"
            style={{ background: 'var(--accent)' }}
          >
            <Plus size={15} /> Add Category
          </button>
        </div>
      </div>

      {/* Add Skill */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!name.trim()) return;
          createSkill.mutate();
        }}
        className="glass p-5 rounded-xl grid sm:grid-cols-4 gap-3 items-end"
      >
        <div>
          <label className="block text-xs mb-1" style={{ color: 'var(--text-3)' }}>
            Skill Name
          </label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Next.js"
            required
            className="w-full px-3 py-2 rounded-lg text-sm border"
            style={{ background: 'var(--bg-2)', borderColor: 'var(--border)', color: 'var(--text-1)' }}
          />
        </div>
        <div>
          <label className="block text-xs mb-1" style={{ color: 'var(--text-3)' }}>
            Category
          </label>
          <select
            value={categoryId || categories[0]?._id || ''}
            onChange={(e) => setCategoryId(e.target.value)}
            className="w-full px-3 py-2 rounded-lg text-sm border"
            style={{ background: 'var(--bg-2)', borderColor: 'var(--border)', color: 'var(--text-1)' }}
          >
            {categories.map((c: any) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs mb-1" style={{ color: 'var(--text-3)' }}>
            Proficiency ({percentage}%)
          </label>
          <input
            type="number"
            min={10}
            max={100}
            value={percentage}
            onChange={(e) => setPercentage(Number(e.target.value))}
            className="w-full px-3 py-2 rounded-lg text-sm border"
            style={{ background: 'var(--bg-2)', borderColor: 'var(--border)', color: 'var(--text-1)' }}
          />
        </div>
        <button
          type="submit"
          disabled={createSkill.isPending || categories.length === 0}
          className="px-4 py-2 rounded-lg text-sm font-medium text-white flex items-center justify-center gap-1.5 disabled:opacity-50"
          style={{ background: 'var(--accent)' }}
        >
          <Plus size={15} /> Add Skill
        </button>
      </form>

      {/* Skills List */}
      <div className="glass p-5 rounded-xl">
        <h2 className="text-sm font-semibold mb-4 flex items-center gap-2" style={{ color: 'var(--text-1)' }}>
          <Cpu size={15} /> Configured Skills ({skills.length})
        </h2>
        {isLoading ? (
          <p className="text-sm" style={{ color: 'var(--text-3)' }}>Loading...</p>
        ) : skills.length === 0 ? (
          <p className="text-sm" style={{ color: 'var(--text-3)' }}>No skills added yet.</p>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {skills.map((s: any) => (
              <div
                key={s._id}
                className="p-3.5 rounded-lg border flex items-center justify-between"
                style={{ borderColor: 'var(--border)', background: 'var(--bg-2)' }}
              >
                <div>
                  <p className="text-sm font-medium" style={{ color: 'var(--text-1)' }}>{s.name}</p>
                  <p className="text-xs" style={{ color: 'var(--text-3)' }}>
                    {s.categoryId?.name ?? 'General'} · {s.percentage}%
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => deleteSkill.mutate(s._id)}
                  className="p-1.5 rounded-md text-red-400 hover:bg-red-500/10"
                  title="Delete skill"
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
