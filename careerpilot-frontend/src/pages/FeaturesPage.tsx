import React from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  TrendingUp,
  Sparkles,
  Compass,
  Layers,
  BotMessageSquare,
  Map,
  BarChart3,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const CAPABILITIES = [
  {
    title: 'Resume Intelligence & PDF Parsing',
    description:
      'Upload PDF resumes using Apache PDFBox extraction to identify technical skills, experience, and education, and compare them against job descriptions.',
    icon: FileText,
    ctaLabel: 'Open Resume Intelligence',
    authRoute: '/resumes',
    publicRoute: '/register',
    status: 'Available',
  },
  {
    title: 'Skill Gap Analysis',
    description:
      'Deterministic N-gram and alias-dictionary analyzer that extracts required skills from job descriptions and calculates your exact match percentage.',
    icon: Sparkles,
    ctaLabel: 'Analyze Skill Gaps',
    authRoute: '/skill-gap',
    publicRoute: '/roadmap',
    status: 'Available',
  },
  {
    title: 'Job Application Pipeline',
    description:
      'Track applications across Applied, Shortlisted, Interview, Offer, and Rejected stages with an append-only status history audit log.',
    icon: Layers,
    ctaLabel: 'Open Job Pipeline',
    authRoute: '/applications',
    publicRoute: '/pipeline',
    status: 'Available',
  },
  {
    title: 'AI Mock Interview & Prep',
    description:
      'Practice with categorized technical questions and multi-turn mock interview sessions with structured feedback and scoring.',
    icon: BotMessageSquare,
    ctaLabel: 'Launch Mock Interview',
    authRoute: '/mock-interview',
    publicRoute: '/interview',
    status: 'Rule-Based + Configurable AI',
  },
  {
    title: 'Personalized Skill Roadmap',
    description:
      'Generate milestone-based learning plans tailored to your target role, track weekly progress, and mark skills completed.',
    icon: Map,
    ctaLabel: 'View Skill Roadmap',
    authRoute: '/skill-gap',
    publicRoute: '/roadmap',
    status: 'Available',
  },
  {
    title: 'Career Recommendations',
    description:
      'Evaluate your registered technical skills against engineering role benchmarks to discover aligned career pathways and missing competencies.',
    icon: TrendingUp,
    ctaLabel: 'Explore Career Pathways',
    authRoute: '/recommendations',
    publicRoute: '/register',
    status: 'Available',
  },
  {
    title: 'Job Discovery & Bookmarks',
    description:
      'Search and filter opportunities by title, location, and employment type, bookmark roles, and track applications in one click.',
    icon: Compass,
    ctaLabel: 'Browse Job Catalog',
    authRoute: '/jobs',
    publicRoute: '/register',
    status: 'Dev Sample Catalog',
  },
  {
    title: 'Career Analytics Dashboard',
    description:
      'Monitor real-time application counts, interview conversion rates, profile readiness, and frequently missing skills.',
    icon: BarChart3,
    ctaLabel: 'View Analytics',
    authRoute: '/dashboard',
    publicRoute: '/login',
    status: 'Available',
  },
];

export const FeaturesPage: React.FC = () => {
  const { isAuthenticated } = useAuth();

  return (
    <div className="max-w-6xl mx-auto px-6 py-14 space-y-12">
      <div className="max-w-3xl space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-zinc-100 border border-zinc-200 text-zinc-700 text-xs font-medium">
          <ShieldCheck className="w-3.5 h-3.5" />
          Platform Capabilities
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-zinc-950">
          Everything you need to navigate your engineering career.
        </h1>
        <p className="text-base text-zinc-600 leading-relaxed">
          HEMREDJ combines structured application tracking, deterministic skill gap analysis, PDF resume extraction, and interview preparation in a unified full-stack platform.
        </p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {CAPABILITIES.map((cap) => {
          const Icon = cap.icon;
          const targetRoute = isAuthenticated ? cap.authRoute : cap.publicRoute;
          return (
            <div
              key={cap.title}
              className="p-6 bg-white rounded-2xl border border-zinc-200/80 shadow-xs flex flex-col justify-between hover:border-zinc-300 transition-colors"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-zinc-100 text-zinc-900 flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-md bg-zinc-100 text-zinc-600 border border-zinc-200">
                    {cap.status}
                  </span>
                </div>
                <h2 className="text-base font-bold text-zinc-950">{cap.title}</h2>
                <p className="text-xs text-zinc-600 leading-relaxed">{cap.description}</p>
              </div>

              <div className="pt-5 mt-5 border-t border-zinc-100">
                <Link
                  to={targetRoute}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-900 hover:text-indigo-600 transition-colors"
                >
                  {cap.ctaLabel}
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
