'use client';
import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Save, Shield } from 'lucide-react';
import { toast } from 'sonner';
import api from '@/lib/api';

export default function SettingsPage() {
  const qc = useQueryClient();
  const [siteTitle, setSiteTitle] = useState('');
  const [metaDescription, setMetaDescription] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [enableTracking, setEnableTracking] = useState(true);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const { data: settings } = useQuery({
    queryKey: ['settings'],
    queryFn: () => api.get('/settings').then((r) => r.data.data ?? {}),
  });

  useEffect(() => {
    if (settings) {
      setSiteTitle(settings.seo?.metaTitle ?? settings.siteTitle ?? '');
      setMetaDescription(settings.seo?.metaDescription ?? settings.metaDescription ?? '');
      setContactEmail(settings.footer?.contactEmail ?? '');
      setEnableTracking(settings.analytics?.enableTracking ?? true);
    }
  }, [settings]);

  const saveSettings = useMutation({
    mutationFn: () =>
      api.patch('/settings', {
        seo: {
          metaTitle: siteTitle.trim(),
          metaDescription: metaDescription.trim(),
        },
        footer: {
          contactEmail: contactEmail.trim(),
        },
        analytics: {
          enableTracking,
        },
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['settings'] });
      toast.success('Settings saved');
    },
    onError: (e: any) => toast.error(e?.response?.data?.message ?? 'Failed to save settings'),
  });

  const changePassword = useMutation({
    mutationFn: () =>
      api.patch('/auth/password', { currentPassword, newPassword }),
    onSuccess: () => {
      setCurrentPassword('');
      setNewPassword('');
      toast.success('Password updated');
    },
    onError: (e: any) => toast.error(e?.response?.data?.message ?? 'Failed to update password'),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold" style={{ color: 'var(--text-1)' }}>
          Settings
        </h1>
        <p className="text-sm mt-0.5" style={{ color: 'var(--text-3)' }}>
          SEO metadata, site configuration, and admin security
        </p>
      </div>

      {/* SEO & Site Config */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          saveSettings.mutate();
        }}
        className="glass p-5 rounded-xl space-y-4"
      >
        <h2 className="text-sm font-semibold" style={{ color: 'var(--text-1)' }}>
          SEO &amp; Website Configuration
        </h2>
        <div>
          <label className="block text-xs mb-1" style={{ color: 'var(--text-3)' }}>
            Site Title
          </label>
          <input
            value={siteTitle}
            onChange={(e) => setSiteTitle(e.target.value)}
            placeholder="Arjun Gond — Software Engineer & AI Developer"
            className="w-full px-3 py-2 rounded-lg text-sm border"
            style={{ background: 'var(--bg-2)', borderColor: 'var(--border)', color: 'var(--text-1)' }}
          />
        </div>
        <div>
          <label className="block text-xs mb-1" style={{ color: 'var(--text-3)' }}>
            Meta Description
          </label>
          <textarea
            rows={3}
            value={metaDescription}
            onChange={(e) => setMetaDescription(e.target.value)}
            placeholder="Portfolio of Arjun Gond — Software Engineering, Generative AI & Cloud."
            className="w-full px-3 py-2 rounded-lg text-sm border"
            style={{ background: 'var(--bg-2)', borderColor: 'var(--border)', color: 'var(--text-1)' }}
          />
        </div>
        <div>
          <label className="block text-xs mb-1" style={{ color: 'var(--text-3)' }}>
            Public Contact Email
          </label>
          <input
            type="email"
            value={contactEmail}
            onChange={(e) => setContactEmail(e.target.value)}
            placeholder="kumararjun5230@gmail.com"
            className="w-full px-3 py-2 rounded-lg text-sm border"
            style={{ background: 'var(--bg-2)', borderColor: 'var(--border)', color: 'var(--text-1)' }}
          />
        </div>
        <label className="inline-flex items-center gap-2 text-xs cursor-pointer" style={{ color: 'var(--text-2)' }}>
          <input
            type="checkbox"
            checked={enableTracking}
            onChange={(e) => setEnableTracking(e.target.checked)}
            style={{ accentColor: 'var(--accent)' }}
          />
          Enable pageview analytics tracking
        </label>
        <div>
          <button
            type="submit"
            disabled={saveSettings.isPending}
            className="px-4 py-2 rounded-lg text-sm font-medium text-white inline-flex items-center gap-1.5 disabled:opacity-50"
            style={{ background: 'var(--accent)' }}
          >
            <Save size={15} /> Save Settings
          </button>
        </div>
      </form>

      {/* Admin Password */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          changePassword.mutate();
        }}
        className="glass p-5 rounded-xl space-y-4"
      >
        <h2 className="text-sm font-semibold flex items-center gap-2" style={{ color: 'var(--text-1)' }}>
          <Shield size={15} /> Admin Account Security
        </h2>
        <div className="grid sm:grid-cols-2 gap-3">
          <input
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            placeholder="Current Password"
            required
            className="px-3 py-2 rounded-lg text-sm border"
            style={{ background: 'var(--bg-2)', borderColor: 'var(--border)', color: 'var(--text-1)' }}
          />
          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="New Password (min 8 chars)"
            minLength={8}
            required
            className="px-3 py-2 rounded-lg text-sm border"
            style={{ background: 'var(--bg-2)', borderColor: 'var(--border)', color: 'var(--text-1)' }}
          />
        </div>
        <button
          type="submit"
          disabled={changePassword.isPending}
          className="px-4 py-2 rounded-lg text-sm font-medium text-white inline-flex items-center gap-1.5 disabled:opacity-50"
          style={{ background: 'var(--accent)' }}
        >
          Update Password
        </button>
      </form>
    </div>
  );
}
