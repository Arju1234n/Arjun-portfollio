// src/data/education.ts

export interface Education {
  id: string;
  degree: string;
  institution: string;
  location: string;
  period: string;
  description: string;
  relevantCourses: string[];
}

export const EDUCATION_DATA: Education[] = [
  {
    id: 'gec-bhojpur',
    degree: 'B.Tech — Computer Science & Engineering',
    institution: 'Government Engineering College, Bhojpur',
    location: 'Bhojpur, Bihar, India',
    period: '2023–2027',
    description:
      'Final-year undergraduate Computer Science & Engineering program focused on software engineering fundamentals, algorithms, systems, and database management.',
    relevantCourses: [
      'Data Structures & Algorithms',
      'Database Management Systems',
      'Operating Systems',
      'Computer Networks',
      'Software Engineering',
    ],
  },
];
