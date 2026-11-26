'use client';
// src/components/Footer.tsx
// Minimal single-row footer consistent with Arjun Gond identity and social links.

import { ArrowUp } from 'lucide-react';
import { SOCIAL_LINKS } from '@/data/socials';

export default function Footer() {
  return (
    <footer className="border-t border-slate-800/80 py-6 bg-slate-950/70 backdrop-blur-xl">
      <div className="container-lg">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-slate-400">
            © {new Date().getFullYear()}{' '}
            <span className="text-slate-200 font-medium">Arjun Gond</span>
            {' '}· Software Engineering, GenAI &amp; Cloud
          </p>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                window.scrollTo({ top: 0, behavior: 'smooth' });
                window.dispatchEvent(new CustomEvent('nexus:replay-intro'));
              }}
              className="font-mono text-[11px] uppercase tracking-wider text-cyan-400/80 hover:text-cyan-300 transition-colors cursor-pointer mr-1"
            >
              Replay Intro
            </button>

            {SOCIAL_LINKS.map(({ name, icon: Icon, url }) => (
              <a
                key={name}
                href={url}
                target={url.startsWith('http') ? '_blank' : undefined}
                rel={url.startsWith('http') ? 'noopener noreferrer' : undefined}
                aria-label={name}
                title={name}
                className="p-1.5 rounded-md text-slate-400 hover:text-white transition-colors"
              >
                <Icon size={15} aria-hidden="true" />
              </a>
            ))}

            <div className="w-px h-4 mx-1 bg-slate-800" aria-hidden="true" />

            <button
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              aria-label="Back to top"
              className="p-1.5 rounded-md border border-slate-800 text-slate-400 hover:text-white hover:border-sky-400/50 transition-all cursor-pointer"
            >
              <ArrowUp size={14} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
