'use client';
// src/components/Resume.tsx
// 08. Resume — Digital Resume Terminal (honest upload-required state when no PDF exists).

import { useState } from 'react';
import {
  Download,
  ExternalLink,
  FileText,
  Eye,
  EyeOff,
  AlertTriangle,
  UploadCloud,
} from 'lucide-react';
import Reveal from './Reveal';
import NexusSectionHeader from './ui/NexusSectionHeader';
import NexusHudPanel from './ui/NexusHudPanel';
import { useProfile, useResume } from '@/hooks/usePortfolioData';
import { API_BASE_URL } from '@/lib/api';

export default function Resume() {
  const { data: resumes, loading, error } = useResume();
  const { data: profile } = useProfile();
  const [showPreview, setShowPreview] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  const activeResume = resumes.find((r) => r.isActive) ?? resumes[0];
  const resumeUrl = activeResume?._id
    ? `${API_BASE_URL}/resume/file?v=${activeResume.version}`
    : profile.resumeUrl || '';
  const downloadUrl = activeResume?._id
    ? `${API_BASE_URL}/resume/file?download=1&v=${activeResume.version}`
    : profile.resumeUrl || '';
  const resumeName = activeResume?.fileName || '';
  const hasResume = Boolean(resumeUrl);

  const handleDownload = async () => {
    setDownloadError(null);
    if (!downloadUrl) {
      setDownloadError('No resume PDF has been uploaded yet.');
      return;
    }

    try {
      if (activeResume?._id) {
        fetch(`${API_BASE_URL}/resume/${activeResume._id}/download`, {
          method: 'POST',
        }).catch(() => {});
      }

      const res = await fetch(downloadUrl, { method: 'HEAD' }).catch(() => null);
      if (res && !res.ok) {
        throw new Error('Resume file could not be retrieved.');
      }

      const link = document.createElement('a');
      link.href = downloadUrl;
      if (resumeName) link.download = resumeName;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch {
      setDownloadError('Unable to download the resume PDF right now.');
    }
  };

  return (
    <section id="resume" className="section-pad bg-transparent relative">
      <div className="container-lg">
        <NexusSectionHeader
          index="08"
          tag="DIGITAL RESUME TERMINAL"
          title="My"
          accentWord="Resume"
          description="Explore my technical background, projects, education, and experience in one place."
        />

        <Reveal>
          <NexusHudPanel label="TERMINAL // RESUME_MODULE">
            <div className="grid md:grid-cols-[1.2fr_0.8fr]">
              {/* Left Control Deck */}
              <div className="p-6 sm:p-8 flex flex-col justify-between gap-6">
                <div className="space-y-4">
                  {/* Telemetry Status Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    <div className="border border-cyan-500/20 bg-[#050b18]/75 p-3">
                      <p className="font-mono text-[10px] uppercase tracking-widest text-slate-400">
                        Status
                      </p>
                      <p className="font-mono text-xs sm:text-sm font-semibold text-white mt-1">
                        {loading
                          ? 'Checking...'
                          : hasResume
                            ? activeResume
                              ? `Available (v${activeResume.version})`
                              : 'Available'
                            : 'Upload Required'}
                      </p>
                    </div>
                    <div className="border border-cyan-500/20 bg-[#050b18]/75 p-3">
                      <p className="font-mono text-[10px] uppercase tracking-widest text-slate-400">
                        Format
                      </p>
                      <p className="font-mono text-xs sm:text-sm font-semibold text-cyan-300 mt-1">
                        PDF
                      </p>
                    </div>
                    {resumeName && (
                      <div className="border border-cyan-500/20 bg-[#050b18]/75 p-3 col-span-2 sm:col-span-1">
                        <p className="font-mono text-[10px] uppercase tracking-widest text-slate-400">
                          File
                        </p>
                        <p className="font-mono text-xs text-slate-200 mt-1 truncate">
                          {resumeName}
                        </p>
                      </div>
                    )}
                  </div>

                  {!loading && !hasResume && (
                    <div className="flex items-start gap-3 border border-cyan-500/25 bg-cyan-950/20 p-4 text-xs sm:text-sm text-slate-300">
                      <UploadCloud size={18} className="text-cyan-400 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="font-mono text-cyan-200 font-semibold">
                          Resume PDF not uploaded yet
                        </p>
                        <p className="text-xs text-slate-400 mt-1">
                          Upload a resume PDF through the Admin Dashboard to enable live preview and
                          download. You can also request a copy via the Communication Portal below.
                        </p>
                      </div>
                    </div>
                  )}

                  {(downloadError || error) && (
                    <div className="flex items-start gap-2.5 border border-amber-400/35 bg-amber-500/10 p-3.5 text-xs text-amber-200">
                      <AlertTriangle size={15} className="flex-shrink-0 mt-0.5 text-amber-400" />
                      <span>
                        {downloadError || 'Could not reach resume API right now.'}
                      </span>
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap gap-3 pt-2">
                  {hasResume ? (
                    <>
                      <button
                        type="button"
                        onClick={handleDownload}
                        className="inline-flex items-center gap-2 px-5 py-3 bg-cyan-400 text-slate-950 font-mono text-xs font-semibold uppercase tracking-wider hover:bg-cyan-300 transition-colors cursor-pointer"
                      >
                        <Download size={14} /> Download Resume
                      </button>

                      <a
                        href={resumeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-5 py-3 border border-cyan-500/35 bg-[#050b18]/80 font-mono text-xs uppercase tracking-wider text-cyan-200 hover:border-cyan-400 transition-colors"
                      >
                        <ExternalLink size={14} /> View Resume
                      </a>

                      <button
                        type="button"
                        onClick={() => setShowPreview((p) => !p)}
                        className="inline-flex items-center gap-2 px-4 py-3 border border-cyan-500/25 font-mono text-xs uppercase tracking-wider text-slate-300 hover:border-cyan-400 hover:text-white transition-colors cursor-pointer"
                      >
                        {showPreview ? <EyeOff size={14} /> : <Eye size={14} />}
                        {showPreview ? 'Hide Preview' : 'Inline Preview'}
                      </button>
                    </>
                  ) : (
                    <a
                      href="#contact"
                      onClick={(e) => {
                        e.preventDefault();
                        document.querySelector('#contact')?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className="inline-flex items-center gap-2 px-5 py-3 border border-cyan-400/45 bg-cyan-400/10 font-mono text-xs uppercase tracking-wider text-cyan-200 hover:bg-cyan-400/20 transition-colors"
                    >
                      Request Resume via Portal
                    </a>
                  )}
                </div>
              </div>

              {/* Right Holographic Document Terminal Graphic */}
              <div className="hidden md:flex items-center justify-center p-8 border-l border-cyan-500/15 bg-[#040919]/75">
                <div className="w-full max-w-[240px] border border-cyan-500/25 bg-[#030712] p-5 space-y-4">
                  <div className="flex items-center gap-3 pb-3 border-b border-cyan-500/15">
                    <div className="w-9 h-9 border border-cyan-400/40 bg-cyan-500/15 flex items-center justify-center font-mono text-xs font-bold text-cyan-300">
                      AG
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-white">Arjun Gond</p>
                      <p className="font-mono text-[10px] text-cyan-400">Software Engineer</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    {[85, 65, 92, 55, 78].map((w, idx) => (
                      <div
                        key={idx}
                        className="h-1.5 bg-cyan-500/20"
                        style={{ width: `${w}%` }}
                      />
                    ))}
                  </div>
                  <div className="pt-2 flex items-center gap-2 font-mono text-[10px] text-slate-400">
                    <FileText size={12} className="text-cyan-400 flex-shrink-0" />
                    <span className="truncate">
                      {resumeName || (hasResume ? 'Uploaded PDF' : 'Awaiting upload')}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {showPreview && hasResume && (
              <div className="border-t border-cyan-500/20 bg-[#02040a] p-4">
                <iframe
                  src={resumeUrl}
                  title="Arjun Gond Resume Preview"
                  className="w-full h-[540px] border border-cyan-500/25 bg-white"
                />
              </div>
            )}
          </NexusHudPanel>
        </Reveal>
      </div>
    </section>
  );
}
