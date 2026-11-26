'use client';
// src/components/Certifications.tsx
// 07. Certifications — Achievement Archive (database-driven; polished empty state if none exist).

import { Award, ExternalLink, ShieldCheck } from 'lucide-react';
import NexusSectionHeader from './ui/NexusSectionHeader';
import NexusHudPanel from './ui/NexusHudPanel';
import { useCertifications } from '@/hooks/usePortfolioData';

export default function Certifications() {
  const { data: certifications, loading } = useCertifications();

  return (
    <section id="certifications" className="section-pad bg-transparent relative">
      <div className="container-lg">
        <NexusSectionHeader
          index="07"
          tag="ACHIEVEMENT ARCHIVE"
          title="Certifications &"
          accentWord="Credentials"
          description="Verified credentials stored and published through the portfolio database."
        />

        {loading && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-44 border border-cyan-500/20 bg-[#030712]/65 animate-pulse"
              />
            ))}
          </div>
        )}

        {!loading && certifications.length === 0 && (
          <NexusHudPanel label="ARCHIVE_FEED // VERIFIED_CREDENTIALS">
            <div className="p-8 flex flex-col sm:flex-row sm:items-center gap-5">
              <div className="w-12 h-12 border border-cyan-400/35 bg-cyan-500/10 flex items-center justify-center text-cyan-300 flex-shrink-0">
                <Award size={22} />
              </div>
              <div>
                <p className="font-mono text-sm font-semibold text-white">
                  No certifications published yet
                </p>
                <p className="text-xs sm:text-sm text-slate-400 mt-1">
                  Only verified credentials uploaded through the Admin Dashboard are displayed in this
                  archive.
                </p>
              </div>
            </div>
          </NexusHudPanel>
        )}

        {!loading && certifications.length > 0 && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {certifications.map((c, idx) => (
              <NexusHudPanel
                key={c._id}
                enableTilt
                label={`CERT_${String(idx + 1).padStart(2, '0')} // ${c.organization.toUpperCase()}`}
                className="h-full"
              >
                <div className="p-5 flex flex-col justify-between gap-4 h-full">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-cyan-400">
                        <ShieldCheck size={13} /> {c.organization}
                      </span>
                      <span className="font-mono text-[11px] text-slate-400">{c.year}</span>
                    </div>
                    <h3 className="text-sm font-bold leading-snug text-white">{c.name}</h3>
                  </div>

                  <div className="pt-3 border-t border-cyan-500/15 flex items-center justify-between">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                      Issued {c.year}
                    </span>
                    {c.verifyUrl && (
                      <a
                        href={c.verifyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-mono text-[11px] text-cyan-300 hover:text-cyan-200"
                      >
                        Verify <ExternalLink size={11} />
                      </a>
                    )}
                  </div>
                </div>
              </NexusHudPanel>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
