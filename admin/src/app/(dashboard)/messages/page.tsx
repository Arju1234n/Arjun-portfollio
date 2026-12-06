'use client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Mail, CheckCheck, Trash2, AlertTriangle, ExternalLink } from 'lucide-react';
import { toast } from 'sonner';
import api from '@/lib/api';

export default function MessagesPage() {
  const qc = useQueryClient();

  const { data: messages = [], isLoading, error } = useQuery({
    queryKey: ['messages'],
    queryFn: () => api.get('/messages').then((r) => r.data.data ?? []),
  });

  const markRead = useMutation({
    mutationFn: (id: string) => api.patch(`/messages/${id}/read`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['messages'] });
      toast.success('Marked as read');
    },
    onError: (e: any) => toast.error(e?.response?.data?.message ?? 'Failed to mark message as read'),
  });

  const deleteMsg = useMutation({
    mutationFn: (id: string) => api.delete(`/messages/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['messages'] });
      toast.success('Message deleted');
    },
    onError: (e: any) => toast.error(e?.response?.data?.message ?? 'Failed to delete message'),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold" style={{ color: 'var(--text-1)' }}>
          Messages &amp; Freelance Leads
        </h1>
        <p className="text-sm mt-0.5" style={{ color: 'var(--text-3)' }}>
          View contact inquiries and freelance project requests from the portfolio
        </p>
      </div>

      <div className="glass p-5 rounded-xl space-y-3">
        <h2 className="text-sm font-semibold flex items-center gap-2" style={{ color: 'var(--text-1)' }}>
          <Mail size={15} /> Inbox ({messages.length})
        </h2>

        {error && (
          <div className="p-3 rounded-lg border border-red-500/30 bg-red-500/10 text-xs text-red-300 flex items-center gap-2">
            <AlertTriangle size={14} /> Unable to load messages from server.
          </div>
        )}

        {isLoading ? (
          <p className="text-sm" style={{ color: 'var(--text-3)' }}>Loading...</p>
        ) : messages.length === 0 ? (
          <p className="text-sm" style={{ color: 'var(--text-3)' }}>No messages yet.</p>
        ) : (
          <div className="space-y-3">
            {messages.map((m: any) => (
              <div
                key={m._id}
                className="p-4 rounded-lg border flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                style={{
                  borderColor: m.read ? 'var(--border)' : 'var(--accent)',
                  background: 'var(--bg-2)',
                }}
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-semibold" style={{ color: 'var(--text-1)' }}>
                      {m.name}
                    </p>
                    <span className="text-xs" style={{ color: 'var(--text-3)' }}>
                      ({m.email})
                    </span>
                    {!m.read && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-sky-500/20 text-sky-400 font-medium">
                        New
                      </span>
                    )}
                    {m.projectType && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-violet-500/15 text-violet-300 font-medium">
                        {m.projectType}
                      </span>
                    )}
                    {m.budget && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 font-medium">
                        {m.budget}
                      </span>
                    )}
                    {m.timeline && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 font-medium">
                        {m.timeline}
                      </span>
                    )}
                  </div>
                  {m.subject && (
                    <p className="text-xs font-medium" style={{ color: 'var(--accent)' }}>
                      {m.subject}
                    </p>
                  )}
                  <p className="text-sm whitespace-pre-line" style={{ color: 'var(--text-2)' }}>
                    {m.message}
                  </p>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  <a
                    href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject || 'Portfolio Inquiry'}`)}`}
                    className="px-2.5 py-1.5 rounded-md text-xs font-medium border inline-flex items-center gap-1"
                    style={{ borderColor: 'var(--border)', color: 'var(--text-1)' }}
                  >
                    <ExternalLink size={12} /> Reply
                  </a>
                  {!m.read && (
                    <button
                      type="button"
                      onClick={() => markRead.mutate(m._id)}
                      className="px-2.5 py-1.5 rounded-md text-xs font-medium border flex items-center gap-1"
                      style={{ borderColor: 'var(--border)', color: 'var(--text-1)' }}
                    >
                      <CheckCheck size={13} /> Mark read
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => deleteMsg.mutate(m._id)}
                    className="p-1.5 rounded-md text-red-400 hover:bg-red-500/10"
                    title="Delete message"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
