// src/data/experience.ts

export interface Experience {
  id: string;
  title: string;
  company: string;
  location: string;
  period: string;
  description: string;
  achievements: string[];
  skills: string[];
  color: string;
  link?: string;
}

export const EXPERIENCES: Experience[] = [
  {
    id: 'cdac-patna',
    title: 'MERN Stack Training & Capstone Project',
    company: 'CDAC Patna',
    location: 'Patna, India',
    period: 'June 2025 – July 2025',
    description:
      'Completed hands-on MERN Stack training and collaborated on a Hospital Management System as a capstone project.',
    achievements: [
      'Developed backend APIs using Node.js and Express.js.',
      'Implemented authentication and role-based access.',
      'Worked with MongoDB for application data management.',
      'Collaborated on dashboard and appointment-management features.',
    ],
    skills: [
      'Node.js',
      'Express.js',
      'MongoDB',
      'React',
      'REST APIs',
      'Authentication & RBAC',
      'Git',
    ],
    color: 'from-sky-500 to-violet-500',
  },
];
