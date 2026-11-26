'use client';
// src/components/Header.tsx
// Floating glassmorphic navigation:
// Home | About | Experience | Projects | Skills | Certifications | Resume | Contact

import { useState, useEffect, useCallback } from 'react';
import { Menu, X, Command } from 'lucide-react';
import { NAV_ITEMS } from '@/data/navigation';

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState('home');

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const ids = NAV_ITEMS.map((i) => i.id);
    const observers: IntersectionObserver[] = [];

    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      const obs = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) setActiveId(id);
        },
        { threshold: 0.25 }
      );
      obs.observe(el);
      observers.push(obs);
    });

    return () => observers.forEach((o) => o.disconnect());
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const close = (e: MouseEvent) => {
      if (!(e.target as HTMLElement).closest('header')) setMenuOpen(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [menuOpen]);

  const scrollTo = useCallback((href: string) => {
    setMenuOpen(false);
    const el = document.querySelector(href);
    el?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  const openCmd = useCallback(() => {
    const mac = /mac/i.test(navigator.userAgent);
    window.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'k', metaKey: mac, ctrlKey: !mac, bubbles: true })
    );
  }, []);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 flex justify-center pt-4 px-4 pointer-events-none">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-4 focus:z-[200] focus:px-4 focus:py-2 focus:rounded-lg focus:text-sm focus:font-medium focus:pointer-events-auto"
        style={{ background: 'var(--accent)', color: '#05070e' }}
      >
        Skip to main content
      </a>

      <nav
        aria-label="Main navigation"
        className={`
          pointer-events-auto w-full max-w-5xl flex items-center justify-between
          px-3.5 h-12 rounded-full border transition-all duration-300
          ${scrolled
            ? 'bg-slate-950/80 backdrop-blur-2xl border-slate-700/60 shadow-[0_8px_32px_rgba(0,0,0,0.6)]'
            : 'bg-slate-950/45 backdrop-blur-xl border-slate-800/60'}
        `}
      >
        {/* Brand */}
        <button
          onClick={() => scrollTo('#home')}
          className="flex items-center gap-2 flex-shrink-0 focus:outline-none cursor-pointer"
          aria-label="Go to top"
        >
          <div
            className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-slate-950 flex-shrink-0"
            style={{ background: 'linear-gradient(135deg, #38bdf8, #8b5cf6)' }}
          >
            AG
          </div>
          <span className="hidden lg:block text-sm font-semibold tracking-tight text-slate-100">
            Arjun Gond
          </span>
        </button>

        {/* Desktop Links */}
        <div className="hidden md:flex items-center gap-0.5">
          {NAV_ITEMS.map((item) => {
            const isActive = activeId === item.id;
            return (
              <button
                key={item.id}
                onClick={() => scrollTo(item.href)}
                className={`px-2.5 py-1.5 rounded-full text-xs font-medium transition-all duration-200 cursor-pointer ${
                  isActive
                    ? 'bg-sky-400/15 text-sky-300 border border-sky-400/30'
                    : 'text-slate-300 hover:text-white hover:bg-white/5 border border-transparent'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          <button
            onClick={openCmd}
            aria-label="Open command palette"
            className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-mono border border-slate-700/70 bg-slate-900/70 text-slate-300 hover:border-sky-400/50 transition-colors cursor-pointer"
          >
            <Command size={11} />
            <span>K</span>
          </button>

          <button
            onClick={() => setMenuOpen((o) => !o)}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden p-2 rounded-full text-slate-200 hover:bg-white/10 transition-colors cursor-pointer"
          >
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div className="md:hidden pointer-events-auto absolute top-18 left-4 right-4 rounded-2xl border border-slate-700/60 bg-slate-950/92 backdrop-blur-2xl p-3 shadow-2xl">
          <div className="grid grid-cols-2 gap-1.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeId === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => scrollTo(item.href)}
                  className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                    isActive
                      ? 'bg-sky-400/15 text-sky-300 border border-sky-400/30'
                      : 'text-slate-300 hover:bg-white/5 border border-transparent'
                  }`}
                >
                  <Icon size={14} />
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
}
