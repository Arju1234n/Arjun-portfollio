/**
 * Seed script — creates the initial super admin user and verified base content documents.
 * Run once: npm run seed
 */
import dotenv from 'dotenv';
dotenv.config();

import { connectDB, disconnectDB } from '../config/db';
import { User } from '../models/User';
import { HeroContent, AboutContent } from '../models/Content';
import { SkillCategory, Skill } from '../models/Skill';
import { Experience } from '../models/Experience';
import { Education } from '../models/Education';
import { SiteSettings } from '../models/SiteSettings';
import { env } from '../config/env';

async function seed() {
  await connectDB();
  console.log('🌱 Seeding database...');

  // Super admin
  const existing = await User.findOne({ email: env.ADMIN_EMAIL });
  if (!existing) {
    await User.create({
      name: env.ADMIN_NAME,
      email: env.ADMIN_EMAIL,
      password: env.ADMIN_PASSWORD,
      role: 'super_admin',
    });
    console.log(`✅ Created super admin: ${env.ADMIN_EMAIL}`);
  } else {
    console.log(`ℹ️  Super admin already exists: ${env.ADMIN_EMAIL}`);
  }

  // Hero singleton
  const hero = await HeroContent.findOne();
  if (!hero) {
    await HeroContent.create({
      name: 'Arjun Gond',
      tagline: 'Building the Future with Code & AI.',
      roles: ['Software Engineer', 'Generative AI & Agents', 'Cloud & Full-Stack'],
      bio: "I'm a Computer Science Engineering student passionate about Software Engineering, Generative AI and Cloud Technologies. I enjoy turning ideas into real-world products.",
      location: 'Bihar, India',
      openToWork: false,
      stats: [],
      socialLinks: [
        { platform: 'GitHub', url: 'https://github.com/Arju1234n', icon: 'github' },
        { platform: 'LinkedIn', url: 'https://www.linkedin.com/in/arjun-k-35990b21b/', icon: 'linkedin' },
        { platform: 'X', url: 'https://x.com/ArjunGondDev', icon: 'twitter' },
        { platform: 'Email', url: 'mailto:kumararjun5230@gmail.com', icon: 'mail' },
      ],
    });
    console.log('✅ Created Hero content');
  }

  // About singleton
  const about = await AboutContent.findOne();
  if (!about) {
    await AboutContent.create({
      bio: "Hi, I'm Arjun Gond — a final-year B.Tech Computer Science Engineering student at Government Engineering College, Bhojpur (2023–2027), focused on Software Engineering, Generative AI, and Cloud & DevOps.",
      technicalPhilosophy: 'Clean architecture, strong backend reliability, and practical AI-native user experiences.',
      careerGoals: 'Building scalable software products, Generative AI systems, and reliable cloud deployments.',
      learningJourney: 'Generative AI & AI Agents (RAG, MCP), Cloud & DevOps (AWS, Docker, CI/CD), Distributed Systems & REST APIs, TypeScript & Next.js',
      timeline: [
        { year: '2023', event: 'Started B.Tech in Computer Science Engineering at Government Engineering College, Bhojpur.' },
        { year: '2024', event: 'Built full-stack web applications using React, Node.js, Express, and MongoDB.' },
        { year: 'Jun 2025', event: 'Completed MERN Stack Training at CDAC Patna and delivered Hospital Management System capstone.' },
        { year: 'Now', event: 'Final-year CSE student engineering AI-native applications, LLM/RAG workflows, and cloud deployments.' },
      ],
    });
    console.log('✅ Created About content');
  }

  // Experience
  const expCount = await Experience.countDocuments();
  if (expCount === 0) {
    await Experience.create({
      company: 'CDAC Patna',
      position: 'MERN Stack Training & Capstone Project',
      location: 'Patna, India',
      startDate: 'June 2025',
      endDate: 'July 2025',
      current: false,
      description: 'Completed hands-on MERN Stack training and collaborated on a Hospital Management System as a capstone project.',
      achievements: [
        'Developed backend APIs using Node.js and Express.js.',
        'Implemented authentication and role-based access.',
        'Worked with MongoDB for application data management.',
        'Collaborated on dashboard and appointment-management features.',
      ],
      techStack: ['MongoDB', 'Express.js', 'React', 'Node.js', 'REST APIs', 'Authentication & RBAC', 'Git'],
      color: 'from-sky-500 to-violet-500',
      displayOrder: 0,
    });
    console.log('✅ Created Experience entries');
  }

  // Education
  const eduCount = await Education.countDocuments();
  if (eduCount === 0) {
    await Education.create([
      {
        institution: 'Government Engineering College, Bhojpur',
        degree: 'B.Tech — Computer Science & Engineering',
        field: 'Computer Science Engineering',
        location: 'Bhojpur, Bihar, India',
        startYear: '2023',
        endYear: '2027',
        current: true,
        description: 'Final-year B.Tech Computer Science Engineering student studying algorithms, database management systems, operating systems, and software engineering.',
        relevantCourses: [
          'Data Structures & Algorithms',
          'Database Management Systems',
          'Operating Systems',
          'Computer Networks',
          'Software Engineering',
        ],
        displayOrder: 0,
      },
    ]);
    console.log('✅ Created Education entries');
  }

  // Skill Categories
  const catCount = await SkillCategory.countDocuments();
  const categories: Record<string, any> = {};
  if (catCount === 0) {
    const cats = await SkillCategory.create([
      { name: 'Frontend', emoji: '⚡', color: '#38bdf8', displayOrder: 0 },
      { name: 'Backend', emoji: '⚙️', color: '#60a5fa', displayOrder: 1 },
      { name: 'Database', emoji: '💾', color: '#34d399', displayOrder: 2 },
      { name: 'AI Engineering', emoji: '🤖', color: '#8b5cf6', displayOrder: 3 },
      { name: 'Cloud & DevOps', emoji: '☁️', color: '#a78bfa', displayOrder: 4 },
      { name: 'Programming', emoji: '🧩', color: '#22d3ee', displayOrder: 5 },
    ]);
    cats.forEach((c: any) => { categories[c.name] = c._id; });
    console.log('✅ Created Skill Categories');
  } else {
    const cats = await SkillCategory.find();
    cats.forEach((c: any) => { categories[c.name] = c._id; });
  }

  // Skills (deduplicated)
  const skillCount = await Skill.countDocuments();
  if (skillCount === 0) {
    await Skill.create([
      { categoryId: categories['Frontend'], name: 'React', level: 'advanced', percentage: 85, displayOrder: 0 },
      { categoryId: categories['Frontend'], name: 'Next.js', level: 'advanced', percentage: 80, displayOrder: 1 },
      { categoryId: categories['Frontend'], name: 'JavaScript', level: 'advanced', percentage: 88, displayOrder: 2 },
      { categoryId: categories['Frontend'], name: 'TypeScript', level: 'intermediate', percentage: 80, displayOrder: 3 },
      { categoryId: categories['Backend'], name: 'Node.js', level: 'advanced', percentage: 85, displayOrder: 0 },
      { categoryId: categories['Backend'], name: 'Express.js', level: 'advanced', percentage: 85, displayOrder: 1 },
      { categoryId: categories['Backend'], name: 'REST APIs', level: 'advanced', percentage: 85, displayOrder: 2 },
      { categoryId: categories['Database'], name: 'MongoDB', level: 'advanced', percentage: 82, displayOrder: 0 },
      { categoryId: categories['AI Engineering'], name: 'LLMs', level: 'intermediate', percentage: 80, displayOrder: 0 },
      { categoryId: categories['AI Engineering'], name: 'RAG', level: 'intermediate', percentage: 78, displayOrder: 1 },
      { categoryId: categories['AI Engineering'], name: 'Embeddings', level: 'intermediate', percentage: 75, displayOrder: 2 },
      { categoryId: categories['AI Engineering'], name: 'Vector Databases', level: 'intermediate', percentage: 75, displayOrder: 3 },
      { categoryId: categories['AI Engineering'], name: 'AI Agents', level: 'intermediate', percentage: 80, displayOrder: 4 },
      { categoryId: categories['AI Engineering'], name: 'MCP', level: 'intermediate', percentage: 75, displayOrder: 5 },
      { categoryId: categories['Cloud & DevOps'], name: 'AWS', level: 'intermediate', percentage: 72, displayOrder: 0 },
      { categoryId: categories['Cloud & DevOps'], name: 'Docker', level: 'intermediate', percentage: 75, displayOrder: 1 },
      { categoryId: categories['Cloud & DevOps'], name: 'CI/CD', level: 'intermediate', percentage: 75, displayOrder: 2 },
      { categoryId: categories['Programming'], name: 'C++', level: 'advanced', percentage: 82, displayOrder: 0 },
    ]);
    console.log('✅ Created Skills');
  }

  // Site settings singleton
  const settings = await SiteSettings.findOne();
  if (!settings) {
    await SiteSettings.create({});
    console.log('✅ Created Site Settings');
  }

  console.log('✅ Seed complete');
  await disconnectDB();
  process.exit(0);
}

seed().catch((err) => { console.error('Seed failed:', err); process.exit(1); });
