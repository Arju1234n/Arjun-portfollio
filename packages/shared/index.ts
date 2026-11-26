// Shared TypeScript interfaces across frontend, backend, and admin

export type ProjectStatus = 'draft' | 'published' | 'archived';

export interface ProjectDTO {
  _id: string;
  title: string;
  slug: string;
  shortDescription: string;
  fullDescription: string;
  category: string;
  status: ProjectStatus;
  featured: boolean;
  coverImage?: string;
  gallery?: string[];
  githubUrl?: string;
  liveUrl?: string;
  docsUrl?: string;
  techStack: string[];
  features?: string[];
  problemStatement?: string;
  solution?: string;
  myRole?: string;
  challenges?: string;
  learnings?: string;
  metrics?: Record<string, string>;
  displayOrder: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProfileDTO {
  name: string;
  headline: string;
  bio: string;
  avatar?: string;
  location?: string;
  available?: boolean;
  resumeUrl?: string;
  socials?: {
    github?: string;
    linkedin?: string;
    twitter?: string;
    email?: string;
  };
}

export interface SkillDTO {
  _id: string;
  name: string;
  category: string;
  percentage: number;
  icon?: string;
  displayOrder: number;
}

export interface ExperienceDTO {
  _id: string;
  company: string;
  position: string;
  location: string;
  startDate: string;
  endDate?: string;
  current: boolean;
  description: string;
  achievements: string[];
  techStack: string[];
  companyUrl?: string;
  displayOrder: number;
}

export interface EducationDTO {
  _id: string;
  degree: string;
  institution: string;
  location: string;
  startDate: string;
  endDate?: string;
  current: boolean;
  description: string;
  achievements?: string[];
  relevantCourses?: string[];
  displayOrder: number;
}

export interface ContactMessageDTO {
  _id: string;
  name: string;
  email: string;
  subject?: string;
  message: string;
  read: boolean;
  createdAt: string;
}
