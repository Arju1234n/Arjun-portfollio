'use client';
// src/components/PortfolioApp.tsx
import { useEffect } from 'react';
import Header           from './Header';
import Hero             from './Hero';
import About            from './About';
import Experience       from './Experience';
import Education        from './Education';
import Projects         from './Projects';
import Skills           from './Skills';
import Certifications   from './Certifications';
import Resume           from './Resume';
import Contact          from './Contact';
import Footer           from './Footer';
import { ThemeProvider } from './ThemeProvider';
import CommandPalette   from './CommandPalette';
import ScrollProgress   from './ScrollProgress';
import SectionDots      from './SectionDots';
import Toast            from './Toast';
import SmoothScroll     from './animations/SmoothScroll';
import { VfxProvider }  from './3d/VfxContext';
import UniverseCanvas   from './3d/UniverseCanvas';
import NexusIntro       from './Intro/NexusIntro';
import { API_BASE_URL } from '@/lib/api';

export default function PortfolioApp() {
  useEffect(() => {
    fetch(`${API_BASE_URL}/analytics/pageview`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ path: '/', referrer: document.referrer }),
    }).catch(() => {});
  }, []);

  return (
    <ThemeProvider>
      <VfxProvider>
        <NexusIntro />
        <SmoothScroll />
        <UniverseCanvas />
        <div className="relative z-10 min-h-screen bg-transparent text-slate-100">
          <ScrollProgress />
          <SectionDots />
          <Toast />

          <Header />
          <CommandPalette />

          <main id="main-content">
            <Hero />
            <About />
            <Experience />
            <Projects />
            <Skills />
            <Education />
            <Certifications />
            <Resume />
            <Contact />
          </main>

          <Footer />
        </div>
      </VfxProvider>
    </ThemeProvider>
  );
}
