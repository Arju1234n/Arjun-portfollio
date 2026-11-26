// src/data/skills.ts
// Deduplicated verified technical skills across 6 core categories.

export interface SkillCategory {
  id: string;
  title: string;
  color: string;
  items: string[];
}

export const SKILL_DESCRIPTIONS: Record<string, string> = {
  React: 'Component-driven UI architecture, hooks, state management, and performance optimization.',
  'Next.js': 'App Router, SSR/RSC, API routes, metadata SEO, and production optimization.',
  JavaScript: 'Modern ES2024+, async concurrency, DOM/Web APIs, and browser performance.',
  TypeScript: 'Strict type safety, generics, discriminated unions, and shared monorepo contracts.',
  'Node.js': 'Event-driven backend services, streams, authentication, and scalable API servers.',
  'Express.js': 'Modular REST routing, middleware pipelines, rate limiting, and error handling.',
  'REST APIs': 'Versioned API design, Swagger/OpenAPI docs, pagination, and secure validation.',
  MongoDB: 'Schema modeling, indexing, aggregation pipelines, and Mongoose ODM.',
  LLMs: 'Prompt engineering, structured outputs, tool calling, and model evaluation.',
  RAG: 'Retrieval-Augmented Generation pipelines with chunking, reranking, and grounding.',
  Embeddings: 'Semantic vector representations for hybrid search and context retrieval.',
  'Vector Databases': 'Similarity indexing, metadata filtering, and low-latency vector retrieval.',
  'AI Agents': 'Autonomous multi-step tool-using agents with memory and planning loops.',
  MCP: 'Model Context Protocol servers and tool integrations for AI-native workflows.',
  AWS: 'Cloud compute, storage, IAM security, and scalable deployment patterns.',
  Docker: 'Containerized microservices, multi-stage builds, and reproducible environments.',
  'CI/CD': 'Automated linting, typechecking, testing, and deployment pipelines.',
  'C++': 'Data structures, algorithms, competitive programming, and systems fundamentals.',
};

export const SKILLS_DATA: SkillCategory[] = [
  {
    id: 'frontend',
    title: 'Frontend',
    color: '#38bdf8',
    items: ['React', 'Next.js', 'JavaScript', 'TypeScript'],
  },
  {
    id: 'backend',
    title: 'Backend',
    color: '#60a5fa',
    items: ['Node.js', 'Express.js', 'REST APIs'],
  },
  {
    id: 'database',
    title: 'Database',
    color: '#34d399',
    items: ['MongoDB'],
  },
  {
    id: 'ai',
    title: 'AI Engineering',
    color: '#8b5cf6',
    items: ['LLMs', 'RAG', 'Embeddings', 'Vector Databases', 'AI Agents', 'MCP'],
  },
  {
    id: 'cloud',
    title: 'Cloud & DevOps',
    color: '#a78bfa',
    items: ['AWS', 'Docker', 'CI/CD'],
  },
  {
    id: 'programming',
    title: 'Programming',
    color: '#22d3ee',
    items: ['C++'],
  },
];
