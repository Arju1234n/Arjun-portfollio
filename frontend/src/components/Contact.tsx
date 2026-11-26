'use client';
// src/components/Contact.tsx
// 09. Freelancing & Contact — Futuristic Communication Portal.

import React, { useState } from 'react';
import {
  Mail,
  MapPin,
  Send,
  Copy,
  Check,
  Github,
  Linkedin,
  Twitter,
  Code2,
  Bot,
  Plug,
  Server,
  Cloud,
  Radio,
} from 'lucide-react';
import NexusSectionHeader from './ui/NexusSectionHeader';
import NexusHudPanel from './ui/NexusHudPanel';
import { SOCIAL_LINKS } from '@/data/socials';
import { API_BASE_URL } from '@/lib/api';

const SERVICES = [
  {
    title: 'Full-Stack Web Development',
    icon: Code2,
    desc: 'Next.js, React, TypeScript, and scalable full-stack web architecture.',
  },
  {
    title: 'AI-Powered Applications',
    icon: Bot,
    desc: 'Custom LLM interfaces, intelligent workflows, and practical AI products.',
  },
  {
    title: 'GenAI Integration',
    icon: Plug,
    desc: 'RAG pipelines, embeddings, vector search, AI Agents, and MCP tools.',
  },
  {
    title: 'Backend API Development',
    icon: Server,
    desc: 'Node.js, Express.js, MongoDB, JWT auth, validation, and REST APIs.',
  },
  {
    title: 'Cloud Deployment',
    icon: Cloud,
    desc: 'Docker containerization, CI/CD pipelines, and production hosting.',
  },
];

const PROJECT_TYPES = [
  'Full-Stack Web Development',
  'AI-Powered Application',
  'GenAI Integration',
  'Backend API Development',
  'Cloud Deployment',
];

const BUDGET_RANGES_INR = [
  'Under ₹25,000',
  '₹25,000 – ₹75,000',
  '₹75,000 – ₹2,00,000',
  '₹2,00,000+',
  'Let’s Discuss',
];

const TIMELINES = ['2–4 Weeks', '1–2 Months', '3+ Months', 'Flexible'];

const INPUT_CLS =
  'w-full px-3.5 py-2.5 border border-cyan-500/25 bg-[#050b18]/85 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400 focus:shadow-[0_0_16px_rgba(56,189,248,0.18)] transition-all';

export default function Contact() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    subject: '',
    projectType: PROJECT_TYPES[0],
    budget: BUDGET_RANGES_INR[1],
    timeline: TIMELINES[0],
    message: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitStatus, setSubmitStatus] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = 'Name is required.';
    if (!/[^\s@]+@[^\s@]+\.[^\s@]+/.test(form.email)) e.email = 'Valid email is required.';
    if (form.message.trim().length < 10)
      e.message = 'Please describe your project (at least 10 characters).';
    setErrors(e);
    return !Object.keys(e).length;
  };

  const onChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));
    setErrors((p) => ({ ...p, [name]: '' }));
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitStatus(null);
    if (!validate()) return;
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        subject: form.subject.trim() || `${form.projectType} Inquiry`,
      };
      const res = await fetch(`${API_BASE_URL}/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      const text = data.success
        ? "Inquiry transmitted! I'll reply soon."
        : (data.message ?? data.error ?? 'Transmission failed.');
      setSubmitStatus({ type: data.success ? 'success' : 'error', message: text });
      window.dispatchEvent(
        new CustomEvent('toast', {
          detail: { text, type: data.success ? 'success' : 'error' },
        })
      );
      if (data.success) {
        setForm({
          name: '',
          email: '',
          subject: '',
          projectType: PROJECT_TYPES[0],
          budget: BUDGET_RANGES_INR[1],
          timeline: TIMELINES[0],
          message: '',
        });
      }
    } catch {
      const msg = 'Unable to reach the communication server. Please try again or email directly.';
      setSubmitStatus({ type: 'error', message: msg });
      window.dispatchEvent(new CustomEvent('toast', { detail: { text: msg, type: 'error' } }));
    } finally {
      setSubmitting(false);
    }
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText('kumararjun5230@gmail.com');
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore
    }
  };

  const socials = [
    {
      name: 'GitHub',
      icon: Github,
      href: SOCIAL_LINKS.find((s) => s.name === 'GitHub')?.url ?? 'https://github.com/Arju1234n',
    },
    {
      name: 'LinkedIn',
      icon: Linkedin,
      href:
        SOCIAL_LINKS.find((s) => s.name === 'LinkedIn')?.url ??
        'https://www.linkedin.com/in/arjun-k-35990b21b/',
    },
    {
      name: 'X',
      icon: Twitter,
      href: SOCIAL_LINKS.find((s) => s.name === 'X')?.url ?? 'https://x.com/ArjunGondDev',
    },
    { name: 'Email', icon: Mail, href: 'mailto:kumararjun5230@gmail.com' },
  ];

  return (
    <section id="contact" className="section-pad bg-transparent relative">
      <div className="container-lg">
        <NexusSectionHeader
          index="09"
          tag="COMMUNICATION PORTAL"
          title="Have an Idea?"
          accentWord="Let's Build It."
          description="I'm open to freelance projects, technical collaborations, and opportunities to build useful software products. Whether you need a full-stack application or an AI-powered solution, let's discuss your idea."
        />

        {/* Freelance Services Matrix */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3 mb-8">
          {SERVICES.map(({ title, icon: Icon, desc }) => (
            <NexusHudPanel key={title} className="p-4 h-full">
              <div className="w-9 h-9 border border-cyan-400/35 bg-cyan-500/10 flex items-center justify-center text-cyan-300 mb-3">
                <Icon size={17} />
              </div>
              <h3 className="text-sm font-semibold text-white mb-1">{title}</h3>
              <p className="text-xs text-slate-400 leading-relaxed">{desc}</p>
            </NexusHudPanel>
          ))}
        </div>

        {/* Portal Grid */}
        <div className="grid lg:grid-cols-[0.82fr_1.18fr] gap-6 items-start">
          {/* Direct Channels */}
          <NexusHudPanel label="COMMS_CHANNELS // DIRECT_LINK">
            <div className="p-6 space-y-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 border border-cyan-400/35 bg-cyan-500/10 flex items-center justify-center text-cyan-300">
                  <Radio size={18} />
                </div>
                <div>
                  <p className="font-mono text-xs uppercase tracking-wider text-cyan-300">
                    Direct Transmission
                  </p>
                  <p className="text-xs text-slate-400">
                    Freelance inquiries &amp; engineering roles
                  </p>
                </div>
              </div>

              <div className="space-y-3 pt-2 border-t border-cyan-500/15">
                <div className="flex items-center justify-between gap-2 border border-cyan-500/20 bg-[#050b18]/75 p-3">
                  <a
                    href="mailto:kumararjun5230@gmail.com"
                    className="flex items-center gap-2 text-xs sm:text-sm text-slate-200 hover:text-cyan-300 truncate"
                  >
                    <Mail size={14} className="text-cyan-400 flex-shrink-0" />
                    <span className="truncate">kumararjun5230@gmail.com</span>
                  </a>
                  <button
                    type="button"
                    onClick={copyEmail}
                    className="font-mono text-[11px] text-cyan-300 hover:text-white inline-flex items-center gap-1 cursor-pointer flex-shrink-0"
                  >
                    {copied ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                    {copied ? 'COPIED' : 'COPY'}
                  </button>
                </div>

                <div className="flex items-center gap-2 border border-cyan-500/20 bg-[#050b18]/75 p-3 text-xs sm:text-sm text-slate-300">
                  <MapPin size={14} className="text-cyan-400 flex-shrink-0" />
                  <span>Bihar, India</span>
                </div>
              </div>

              <div className="pt-2">
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-slate-400 mb-2.5">
                  Network Nodes
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {socials.map(({ name, icon: Icon, href }) => (
                    <a
                      key={name}
                      href={href}
                      target={href.startsWith('http') ? '_blank' : undefined}
                      rel={href.startsWith('http') ? 'noopener noreferrer' : undefined}
                      className="flex items-center gap-2 px-3 py-2 border border-cyan-500/20 bg-[#050b18]/75 font-mono text-xs text-slate-200 hover:border-cyan-400 hover:text-cyan-200 transition-colors"
                    >
                      <Icon size={14} className="text-cyan-400" />
                      <span>{name}</span>
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </NexusHudPanel>

          {/* Inquiry Form */}
          <NexusHudPanel label="INQUIRY_TERMINAL // PROJECT_BRIEF" active>
            <form onSubmit={onSubmit} className="p-6 sm:p-8 space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-mono text-[11px] uppercase tracking-wider text-slate-400 mb-1.5">
                    Name
                  </label>
                  <input
                    name="name"
                    value={form.name}
                    onChange={onChange}
                    placeholder="Your name"
                    className={INPUT_CLS}
                  />
                  {errors.name && <p className="text-xs text-rose-400 mt-1">{errors.name}</p>}
                </div>
                <div>
                  <label className="block font-mono text-[11px] uppercase tracking-wider text-slate-400 mb-1.5">
                    Email
                  </label>
                  <input
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={onChange}
                    placeholder="you@company.com"
                    className={INPUT_CLS}
                  />
                  {errors.email && <p className="text-xs text-rose-400 mt-1">{errors.email}</p>}
                </div>
              </div>

              <div>
                <label className="block font-mono text-[11px] uppercase tracking-wider text-slate-400 mb-1.5">
                  Subject
                </label>
                <input
                  name="subject"
                  value={form.subject}
                  onChange={onChange}
                  placeholder="e.g. Full-Stack SaaS / AI Agent Integration"
                  className={INPUT_CLS}
                />
              </div>

              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-mono text-[11px] uppercase tracking-wider text-slate-400 mb-1.5">
                    Project Type
                  </label>
                  <select
                    name="projectType"
                    value={form.projectType}
                    onChange={onChange}
                    className={INPUT_CLS}
                  >
                    {PROJECT_TYPES.map((t) => (
                      <option key={t} value={t} className="bg-[#030712]">
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-mono text-[11px] uppercase tracking-wider text-slate-400 mb-1.5">
                    Budget (INR)
                  </label>
                  <select
                    name="budget"
                    value={form.budget}
                    onChange={onChange}
                    className={INPUT_CLS}
                  >
                    {BUDGET_RANGES_INR.map((b) => (
                      <option key={b} value={b} className="bg-[#030712]">
                        {b}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-mono text-[11px] uppercase tracking-wider text-slate-400 mb-1.5">
                    Timeline
                  </label>
                  <select
                    name="timeline"
                    value={form.timeline}
                    onChange={onChange}
                    className={INPUT_CLS}
                  >
                    {TIMELINES.map((tl) => (
                      <option key={tl} value={tl} className="bg-[#030712]">
                        {tl}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-mono text-[11px] uppercase tracking-wider text-slate-400 mb-1.5">
                  Project Description
                </label>
                <textarea
                  name="message"
                  rows={4}
                  value={form.message}
                  onChange={onChange}
                  placeholder="Tell me about your product goals, requirements, and scope..."
                  className={INPUT_CLS}
                />
                {errors.message && <p className="text-xs text-rose-400 mt-1">{errors.message}</p>}
              </div>

              {submitStatus && (
                <div
                  role="status"
                  className={`border px-4 py-3 font-mono text-xs ${
                    submitStatus.type === 'success'
                      ? 'border-emerald-400/35 bg-emerald-500/10 text-emerald-300'
                      : 'border-rose-400/35 bg-rose-500/10 text-rose-300'
                  }`}
                >
                  {submitStatus.message}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-mono text-xs font-semibold uppercase tracking-widest inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
              >
                <Send size={14} />
                {submitting ? 'Transmitting Inquiry...' : 'Submit Inquiry'}
              </button>
            </form>
          </NexusHudPanel>
        </div>
      </div>
    </section>
  );
}
