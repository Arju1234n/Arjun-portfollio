import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export interface NexusScrollState {
  scrollProgress: number;
  powerLevel: number;
}

export function initHeroTimeline(
  container: HTMLElement,
  scrollState: NexusScrollState,
  reducedMotion: boolean
): () => void {
  if (typeof window === 'undefined') return () => {};

  gsap.registerPlugin(ScrollTrigger);

  if (reducedMotion) {
    scrollState.powerLevel = 1;
    scrollState.scrollProgress = 0;
    return () => {};
  }

  const ctx = gsap.context(() => {
    // Power-on choreography for the 3D reactor & Hero typography
    gsap.fromTo(
      scrollState,
      { powerLevel: 0.15 },
      {
        powerLevel: 1,
        duration: 1.6,
        ease: 'power3.out',
      }
    );

    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

    tl.fromTo(
      '[data-nexus-headline]',
      { y: 20, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.55, stagger: 0.07, clearProps: 'transform,opacity' },
      0.06
    )
      .fromTo(
        '[data-nexus-copy]',
        { y: 14, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.5, clearProps: 'transform,opacity' },
        0.24
      )
      .fromTo(
        '[data-nexus-focus]',
        { y: 12, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.45, clearProps: 'transform,opacity' },
        0.34
      )
      .fromTo(
        '[data-nexus-actions]',
        { y: 12, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.45, clearProps: 'transform,opacity' },
        0.42
      )
      .fromTo(
        '[data-nexus-meta]',
        { y: 10, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.45, clearProps: 'transform,opacity' },
        0.5
      );

    // Non-hijacking ScrollTrigger to advance camera toward reactor on scroll
    ScrollTrigger.create({
      trigger: container,
      start: 'top top',
      end: 'bottom top',
      scrub: true,
      onUpdate: (self) => {
        scrollState.scrollProgress = self.progress;
      },
    });
  }, container);

  return () => {
    ctx.revert();
  };
}
