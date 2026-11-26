// src/data/navigation.ts
// Single source of truth for navigation items:
// Home | About | Experience | Projects | Skills | Certifications | Resume | Contact
import { Home, User, Briefcase, FolderKanban, Wrench, Award, FileText, Mail } from 'lucide-react';

export const NAV_ITEMS = [
  { id: 'home',           label: 'Home',           href: '#home',           icon: Home },
  { id: 'about',          label: 'About',          href: '#about',          icon: User },
  { id: 'experience',     label: 'Experience',     href: '#experience',     icon: Briefcase },
  { id: 'projects',       label: 'Projects',       href: '#projects',       icon: FolderKanban },
  { id: 'skills',         label: 'Skills',         href: '#skills',         icon: Wrench },
  { id: 'certifications', label: 'Certifications', href: '#certifications', icon: Award },
  { id: 'resume',         label: 'Resume',         href: '#resume',         icon: FileText },
  { id: 'contact',        label: 'Contact',        href: '#contact',        icon: Mail },
] as const;

export type NavItem = (typeof NAV_ITEMS)[number];

export const COLOR_TO_GRADIENT: Record<string, string> = {
  home: 'from-sky-400 to-violet-500',
  about: 'from-violet-400 to-sky-500',
  experience: 'from-sky-400 to-cyan-400',
  projects: 'from-cyan-400 to-violet-500',
  skills: 'from-violet-500 to-sky-400',
  certifications: 'from-amber-400 to-orange-500',
  resume: 'from-sky-400 to-indigo-500',
  contact: 'from-violet-500 to-fuchsia-500',
};

export const SECTION_IDS = NAV_ITEMS.map((i) => i.id);
