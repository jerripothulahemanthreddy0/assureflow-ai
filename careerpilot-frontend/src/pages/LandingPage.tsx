import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Layers,
  Sparkles,
  FileText,
  TrendingUp,
  BotMessageSquare,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const LandingPage: React.FC = () => {
  const { isAuthenticated } = useAuth();

  return (
    <div>
      {/* Hero Section */}
      <section className="pt-16 pb-16 md:pt-24 md:pb-24 border-b border-zinc-200/70">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-zinc-100 border border-zinc-200/80 text-zinc-700 text-xs font-medium mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-[#3B82F6]" />
            HEMREDJ AI Career Intelligence Platform
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-zinc-950 mb-5 leading-[1.12]">
            Build your skills. Discover opportunities.{' '}
            <span className="text-zinc-500 font-normal">Shape your future.</span>
          </h1>

          <p className="text-base sm:text-lg text-zinc-600 max-w-2xl mx-auto mb-8 leading-relaxed font-normal">
            A refined career operating system engineered for students and engineers. Track applications with precision, diagnose technical skill gaps, parse resumes, and practice with adaptive mock interviewers.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-14">
            <Link
              to={isAuthenticated ? '/dashboard' : '/register'}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#3B82F6] hover:bg-[#1D4ED8] text-white font-medium text-xs shadow-xs transition-colors"
            >
              {isAuthenticated ? 'Open Workspace Dashboard' : 'Create Free Account'}
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              to="/features"
              className="w-full sm:w-auto px-5 py-2.5 rounded-lg bg-white hover:bg-zinc-50 text-zinc-700 border border-zinc-300 font-medium text-xs shadow-2xs transition-colors"
            >
              Explore Platform Capabilities
            </Link>
          </div>

          {/* Illustrative Workspace Preview */}
          <div className="rounded-xl border border-zinc-200 bg-white p-3 shadow-md text-left">
            <div className="rounded-lg border border-zinc-100 bg-zinc-50/70 p-4">
              <div className="flex items-center justify-between pb-3 border-b border-zinc-200/60 mb-4">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-zinc-300" />
                  <span className="w-2.5 h-2.5 rounded-full bg-zinc-300" />
                  <span className="w-2.5 h-2.5 rounded-full bg-zinc-300" />
                  <span className="text-[11px] font-mono text-zinc-500 ml-2">hemredj.io/workspace</span>
                </div>
                <span className="text-[11px] font-mono text-zinc-600 px-2 py-0.5 rounded-sm bg-white border border-zinc-200">
                  Sample Workspace Preview
                </span>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <Link to="/pipeline" className="p-3 bg-white rounded-lg border border-zinc-200/70 hover:border-zinc-400 transition-colors">
                  <p className="text-[11px] text-zinc-500 font-medium">Job Pipeline</p>
                  <p className="text-sm font-bold text-zinc-900 mt-1">Track Stages</p>
                  <span className="text-[10px] text-zinc-500 font-medium">Applied → Offer</span>
                </Link>
                <Link to="/interview" className="p-3 bg-white rounded-lg border border-zinc-200/70 hover:border-zinc-400 transition-colors">
                  <p className="text-[11px] text-zinc-500 font-medium">Mock Interview</p>
                  <p className="text-sm font-bold text-zinc-900 mt-1">Practice Q&A</p>
                  <span className="text-[10px] text-zinc-500 font-medium">Java, React, SQL</span>
                </Link>
                <Link to="/roadmap" className="p-3 bg-white rounded-lg border border-zinc-200/70 hover:border-zinc-400 transition-colors">
                  <p className="text-[11px] text-zinc-500 font-medium">Skill Roadmap</p>
                  <p className="text-sm font-bold text-zinc-900 mt-1">Close Gaps</p>
                  <span className="text-[10px] text-zinc-500 font-medium">Milestone Tracking</span>
                </Link>
                <Link to="/features" className="p-3 bg-white rounded-lg border border-zinc-200/70 hover:border-zinc-400 transition-colors">
                  <p className="text-[11px] text-zinc-500 font-medium">Resume Parser</p>
                  <p className="text-sm font-bold text-zinc-900 mt-1">PDF Analysis</p>
                  <span className="text-[10px] text-zinc-500 font-medium">Apache PDFBox</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Modules Summary */}
      <section className="py-16 bg-white">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid md:grid-cols-3 gap-6">
            <Link to="/pipeline" className="p-6 rounded-2xl border border-zinc-200/80 hover:border-zinc-400 transition-colors space-y-2.5">
              <Layers className="w-5 h-5 text-zinc-900" />
              <h2 className="text-base font-bold text-zinc-950">Job Application Pipeline</h2>
              <p className="text-xs text-zinc-600 leading-relaxed">
                Organize applications, search by company or role, and audit every status transition in PostgreSQL/H2.
              </p>
            </Link>

            <Link to="/interview" className="p-6 rounded-2xl border border-zinc-200/80 hover:border-zinc-400 transition-colors space-y-2.5">
              <BotMessageSquare className="w-5 h-5 text-zinc-900" />
              <h2 className="text-base font-bold text-zinc-950">Mock Interview Studio</h2>
              <p className="text-xs text-zinc-600 leading-relaxed">
                Practice Java, Spring Boot, React, SQL, and System Design questions with structured feedback.
              </p>
            </Link>

            <Link to="/roadmap" className="p-6 rounded-2xl border border-zinc-200/80 hover:border-zinc-400 transition-colors space-y-2.5">
              <TrendingUp className="w-5 h-5 text-zinc-900" />
              <h2 className="text-base font-bold text-zinc-950">Personalized Skill Roadmap</h2>
              <p className="text-xs text-zinc-600 leading-relaxed">
                Generate role-targeted learning milestones, check off completed skills, and measure career readiness.
              </p>
            </Link>

            <Link to="/features" className="p-6 rounded-2xl border border-zinc-200/80 hover:border-zinc-400 transition-colors space-y-2.5">
              <FileText className="w-5 h-5 text-zinc-900" />
              <h2 className="text-base font-bold text-zinc-950">Resume Intelligence</h2>
              <p className="text-xs text-zinc-600 leading-relaxed">
                Extract skills from PDF resumes and compare them directly against target job descriptions.
              </p>
            </Link>

            <Link to="/features" className="p-6 rounded-2xl border border-zinc-200/80 hover:border-zinc-400 transition-colors space-y-2.5">
              <Sparkles className="w-5 h-5 text-zinc-900" />
              <h2 className="text-base font-bold text-zinc-950">Deterministic Skill Gap Engine</h2>
              <p className="text-xs text-zinc-600 leading-relaxed">
                N-gram extraction and alias normalization to pinpoint missing competencies accurately.
              </p>
            </Link>

            <Link to="/features" className="p-6 rounded-2xl border border-zinc-200/80 hover:border-zinc-400 transition-colors space-y-2.5">
              <ShieldCheck className="w-5 h-5 text-zinc-900" />
              <h2 className="text-base font-bold text-zinc-950">Isolated User Workspaces</h2>
              <p className="text-xs text-zinc-600 leading-relaxed">
                Stateless JWT authentication, BCrypt password hashing, and strict user-scoped API access.
              </p>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
