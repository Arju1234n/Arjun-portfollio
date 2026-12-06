'use client';
import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { User, Lock, Save, Globe } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import api from '@/lib/api';
import { Button, Input, Textarea, PageHeader } from '@/components/ui';

const pwSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8, 'At least 8 characters'),
  confirmPassword: z.string(),
}).refine((d) => d.newPassword === d.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
});

type PwForm = z.infer<typeof pwSchema>;

export default function ProfilePage() {
  const qc = useQueryClient();
  const { user, fetchMe } = useAuthStore();
  const [name, setName] = useState(user?.name ?? '');
  const [savingProfile, setSavingProfile] = useState(false);

  // Public portfolio identity profile
  const [pubName, setPubName] = useState('Arjun Gond');
  const [headline, setHeadline] = useState('');
  const [location, setLocation] = useState('');
  const [bio, setBio] = useState('');
  const [available, setAvailable] = useState(true);
  const [github, setGithub] = useState('');
  const [linkedin, setLinkedin] = useState('');
  const [twitter, setTwitter] = useState('');

  const { data: publicProfile } = useQuery({
    queryKey: ['public-profile'],
    queryFn: () => api.get('/profile').then((r) => r.data.data ?? {}),
  });

  useEffect(() => {
    if (user?.name) setName(user.name);
  }, [user?.name]);

  useEffect(() => {
    if (publicProfile) {
      setPubName(publicProfile.name ?? 'Arjun Gond');
      setHeadline(publicProfile.headline ?? '');
      setLocation(publicProfile.location ?? '');
      setBio(publicProfile.bio ?? '');
      setAvailable(Boolean(publicProfile.available));
      setGithub(publicProfile.socials?.github ?? '');
      setLinkedin(publicProfile.socials?.linkedin ?? '');
      setTwitter(publicProfile.socials?.twitter ?? '');
    }
  }, [publicProfile]);

  const { register, handleSubmit, formState: { errors }, reset } = useForm<PwForm>({
    resolver: zodResolver(pwSchema),
  });

  const changePwMut = useMutation({
    mutationFn: (d: PwForm) =>
      api.patch('/auth/password', {
        currentPassword: d.currentPassword,
        newPassword: d.newPassword,
      }),
    onSuccess: () => {
      toast.success('Password changed. All sessions invalidated.');
      reset();
    },
    onError: (e: any) => toast.error(e?.response?.data?.message ?? 'Failed'),
  });

  const savePublicProfileMut = useMutation({
    mutationFn: () =>
      api.put('/profile', {
        name: pubName.trim(),
        headline: headline.trim(),
        location: location.trim(),
        bio: bio.trim(),
        available,
        socials: {
          github: github.trim(),
          linkedin: linkedin.trim(),
          twitter: twitter.trim(),
        },
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['public-profile'] });
      toast.success('Public portfolio profile updated');
    },
    onError: (e: any) => toast.error(e?.response?.data?.message ?? 'Failed to save portfolio profile'),
  });

  const saveProfile = async () => {
    setSavingProfile(true);
    try {
      await api.patch('/auth/profile', { name: name.trim() });
      await fetchMe();
      toast.success('Admin account updated');
    } catch (e: any) {
      toast.error(e?.response?.data?.message ?? 'Failed');
    } finally {
      setSavingProfile(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <PageHeader title="My Profile" description="Manage your admin account and public portfolio profile" />

      {/* Admin Account */}
      <div className="glass p-6 space-y-4">
        <div className="flex items-center gap-3 mb-2">
          <div
            className="w-12 h-12 rounded-full flex items-center justify-center text-xl font-bold"
            style={{ background: 'var(--accent-bg)', color: 'var(--accent-2)', border: '1px solid var(--accent-border)' }}
          >
            {user?.name?.[0]?.toUpperCase() ?? 'A'}
          </div>
          <div>
            <p className="text-sm font-semibold" style={{ color: 'var(--text-1)' }}>{user?.name}</p>
            <p className="text-xs capitalize" style={{ color: 'var(--text-3)' }}>{user?.role?.replace('_', ' ')}</p>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--text-3)' }}>Display Name</label>
          <div className="relative">
            <User size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-3)' }} />
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 text-sm rounded-lg outline-none"
              style={{ background: 'var(--bg-2)', border: '1px solid var(--border)', color: 'var(--text-1)' }}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--text-3)' }}>Email (read-only)</label>
          <input
            value={user?.email ?? ''}
            disabled
            className="w-full px-3 py-2.5 text-sm rounded-lg opacity-50"
            style={{ background: 'var(--bg-2)', border: '1px solid var(--border)', color: 'var(--text-1)' }}
          />
        </div>

        <Button onClick={saveProfile} loading={savingProfile} icon={<Save size={13} />} id="save-profile-btn">
          Save Account Name
        </Button>
      </div>

      {/* Public Portfolio Identity */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          savePublicProfileMut.mutate();
        }}
        className="glass p-6 space-y-4"
      >
        <h2 className="text-sm font-semibold flex items-center gap-2" style={{ color: 'var(--text-1)' }}>
          <Globe size={15} /> Public Portfolio Profile
        </h2>
        <div className="grid sm:grid-cols-2 gap-3">
          <Input label="Name" id="pub-name" value={pubName} onChange={(e) => setPubName(e.target.value)} />
          <Input label="Location" id="pub-loc" value={location} onChange={(e) => setLocation(e.target.value)} />
        </div>
        <Input label="Headline" id="pub-headline" value={headline} onChange={(e) => setHeadline(e.target.value)} />
        <Textarea label="Bio" id="pub-bio" rows={3} value={bio} onChange={(e) => setBio(e.target.value)} />
        <div className="grid sm:grid-cols-3 gap-3">
          <Input label="GitHub URL" id="pub-gh" value={github} onChange={(e) => setGithub(e.target.value)} />
          <Input label="LinkedIn URL" id="pub-li" value={linkedin} onChange={(e) => setLinkedin(e.target.value)} />
          <Input label="X URL" id="pub-x" value={twitter} onChange={(e) => setTwitter(e.target.value)} />
        </div>
        <label className="inline-flex items-center gap-2 text-xs cursor-pointer" style={{ color: 'var(--text-2)' }}>
          <input
            type="checkbox"
            checked={available}
            onChange={(e) => setAvailable(e.target.checked)}
            style={{ accentColor: 'var(--accent)' }}
          />
          Open to Software Engineering &amp; freelance opportunities
        </label>
        <div>
          <Button type="submit" loading={savePublicProfileMut.isPending} icon={<Save size={13} />}>
            Save Public Profile
          </Button>
        </div>
      </form>

      {/* Change password */}
      <form onSubmit={handleSubmit((d) => changePwMut.mutate(d))} className="glass p-6 space-y-4">
        <h2 className="text-sm font-semibold" style={{ color: 'var(--text-1)' }}>Change Password</h2>
        <Input label="Current Password" id="curr-pw" type="password" error={errors.currentPassword?.message} {...register('currentPassword')} icon={<Lock size={13} />} />
        <Input label="New Password" id="new-pw" type="password" error={errors.newPassword?.message} {...register('newPassword')} icon={<Lock size={13} />} />
        <Input label="Confirm New Password" id="confirm-pw" type="password" error={errors.confirmPassword?.message} {...register('confirmPassword')} icon={<Lock size={13} />} />
        <p className="text-xs" style={{ color: 'var(--text-3)' }}>⚠️ Changing your password will log out all other sessions.</p>
        <Button type="submit" loading={changePwMut.isPending} icon={<Lock size={13} />} id="change-pw-btn">Change Password</Button>
      </form>
    </div>
  );
}
