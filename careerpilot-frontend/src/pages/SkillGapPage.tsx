import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import {
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  History,
  TrendingUp,
  Cpu,
  Building,
} from 'lucide-react';
import { skillGapService } from '../services/skillGapService';
import type { SkillGapReport, AnalyzeJobRequest } from '../types';
import { LoadingSpinner } from '../components/LoadingSpinner';

export const SkillGapPage: React.FC = () => {
  const location = useLocation();
  const stateData = location.state as { jobTitle?: string; companyName?: string; jobDescription?: string } | null;

  const [jobTitle, setJobTitle] = useState(stateData?.jobTitle || '');
  const [companyName, setCompanyName] = useState(stateData?.companyName || '');
  const [jobDescription, setJobDescription] = useState(stateData?.jobDescription || '');

  const [analyzing, setAnalyzing] = useState(false);
  const [report, setReport] = useState<SkillGapReport | null>(null);
  const [history, setHistory] = useState<SkillGapReport[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(true);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      setLoadingHistory(true);
      const data = await skillGapService.getAnalysisHistory();
      setHistory(data);
      if (!report && data.length > 0 && !stateData) {
        setReport(data[0]);
      }
    } catch (err) {
      console.error('Failed to load history', err);
    } finally {
      setLoadingHistory(false);
    }
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!jobDescription) return;

    try {
      setAnalyzing(true);
      const req: AnalyzeJobRequest = {
        jobTitle: jobTitle || 'Target Opportunity',
        companyName: companyName || 'Target Company',
        jobDescription: jobDescription,
      };
      const result = await skillGapService.analyzeJob(req);
      setReport(result);
      loadHistory();
    } catch (err) {
      console.error('Skill gap analysis failed', err);
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Skill Gap Analyzer</h1>
        <p className="text-sm text-slate-500 mt-1">
          Compare any job description against your registered skills to determine compatibility and missing competencies.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-8">
        {/* Left Input Form */}
        <div className="lg:col-span-5 space-y-6">
          <div className="p-6 bg-white rounded-2xl border border-slate-200/80 shadow-xs">
            <h2 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
              <Cpu className="w-5 h-5 text-indigo-600" />
              Target Job Description
            </h2>

            <form onSubmit={handleAnalyze} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Job Title</label>
                  <input
                    type="text"
                    value={jobTitle}
                    onChange={(e) => setJobTitle(e.target.value)}
                    placeholder="e.g. Full Stack Engineer"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Company</label>
                  <input
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="e.g. CloudScale"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Job Description Text *
                </label>
                <textarea
                  rows={8}
                  required
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  placeholder="Paste requirements, tech stack, qualifications..."
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500 leading-relaxed font-mono"
                />
              </div>

              <button
                type="submit"
                disabled={analyzing}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs shadow-xs transition-colors cursor-pointer disabled:opacity-50"
              >
                <Sparkles className="w-4 h-4" />
                {analyzing ? 'Scanning Keywords...' : 'Run Skill Analysis'}
              </button>
            </form>
          </div>

          {/* Past Analyses */}
          <div className="p-6 bg-white rounded-2xl border border-slate-200/80 shadow-xs">
            <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
              <History className="w-4 h-4 text-slate-500" />
              Recent Analysis History
            </h3>

            {loadingHistory ? (
              <p className="text-xs text-slate-400 py-2">Loading history...</p>
            ) : history.length === 0 ? (
              <p className="text-xs text-slate-400 py-2">No analyses performed yet.</p>
            ) : (
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {history.map((h) => (
                  <div
                    key={h.id}
                    onClick={() => setReport(h)}
                    className={`p-2.5 rounded-xl border text-xs cursor-pointer transition-colors flex items-center justify-between ${
                      report?.id === h.id
                        ? 'bg-indigo-50 border-indigo-200 text-indigo-900 font-semibold'
                        : 'bg-slate-50 border-slate-100 hover:bg-slate-100/80 text-slate-700'
                    }`}
                  >
                    <div className="truncate mr-2">
                      <p className="truncate font-bold">{h.jobTitle || 'Role'}</p>
                      <p className="text-[10px] text-slate-500">{h.companyName}</p>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        h.matchPercentage >= 75
                          ? 'bg-emerald-100 text-emerald-800'
                          : h.matchPercentage >= 50
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {h.matchPercentage}%
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Results Analysis */}
        <div className="lg:col-span-7">
          {analyzing ? (
            <div className="p-12 bg-white rounded-2xl border border-slate-200/80 shadow-xs text-center">
              <LoadingSpinner message="Extracting keywords and calculating dictionary intersections..." />
            </div>
          ) : !report ? (
            <div className="p-12 bg-white rounded-2xl border border-slate-200/80 shadow-xs text-center flex flex-col items-center justify-center">
              <div className="w-16 h-16 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4">
                <Sparkles className="w-8 h-8" />
              </div>
              <h3 className="text-base font-bold text-slate-900">No Analysis Selected</h3>
              <p className="text-xs text-slate-500 max-w-sm mt-1">
                Paste a job description on the left or select a previous analysis from history to view compatibility.
              </p>
            </div>
          ) : (
            <div className="p-6 md:p-8 bg-white rounded-2xl border border-slate-200/80 shadow-xs space-y-6 animate-in fade-in duration-200">
              {/* Header & Score Gauge */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">{report.jobTitle}</h2>
                  <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5">
                    <Building className="w-3.5 h-3.5" />
                    {report.companyName} • Analyzed on {new Date(report.analyzedAt).toLocaleDateString()}
                  </p>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="text-3xl font-extrabold text-slate-900">{report.matchPercentage}%</p>
                    <p className="text-[11px] font-semibold text-slate-500">Compatibility Score</p>
                  </div>
                  <div
                    className={`w-14 h-14 rounded-2xl flex items-center justify-center text-white font-bold text-base shadow-sm ${
                      report.matchPercentage >= 75
                        ? 'bg-emerald-600'
                        : report.matchPercentage >= 50
                        ? 'bg-amber-500'
                        : 'bg-rose-500'
                    }`}
                  >
                    {report.matchedCount}/{report.totalRequiredCount}
                  </div>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold text-slate-600">
                  <span>Match Strength</span>
                  <span>{report.matchedCount} of {report.totalRequiredCount} skills identified</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
                  <div
                    className={`h-3 rounded-full transition-all duration-500 ${
                      report.matchPercentage >= 75
                        ? 'bg-emerald-500'
                        : report.matchPercentage >= 50
                        ? 'bg-amber-500'
                        : 'bg-rose-500'
                    }`}
                    style={{ width: `${report.matchPercentage}%` }}
                  />
                </div>
              </div>

              {/* Matched Skills */}
              <div className="space-y-3 pt-2">
                <h3 className="text-xs font-bold text-emerald-800 uppercase tracking-wider flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Matched Skills in Profile ({report.matchedSkills?.length || 0})
                </h3>
                {report.matchedSkills && report.matchedSkills.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {report.matchedSkills.map((s) => (
                      <span
                        key={s}
                        className="inline-flex items-center gap-1 px-3 py-1 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold"
                      >
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        {s}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 italic">No skills matched directly with profile.</p>
                )}
              </div>

              {/* Missing Skills */}
              <div className="space-y-3 pt-2">
                <h3 className="text-xs font-bold text-amber-800 uppercase tracking-wider flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  Missing Required Skills ({report.missingSkills?.length || 0})
                </h3>
                {report.missingSkills && report.missingSkills.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {report.missingSkills.map((s) => (
                      <span
                        key={s}
                        className="inline-flex items-center gap-1 px-3 py-1 rounded-xl bg-amber-50 text-amber-800 border border-amber-200 text-xs font-semibold"
                      >
                        <AlertTriangle className="w-3 h-3 text-amber-600" />
                        {s}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-emerald-600 font-semibold">
                    100% matched! You meet all identified core qualifications for this role.
                  </p>
                )}
              </div>

              {/* Action Plan Guidance */}
              <div className="p-4 rounded-xl bg-indigo-50/70 border border-indigo-100 space-y-2 mt-4">
                <h4 className="text-xs font-bold text-indigo-900 flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4 text-indigo-600" />
                  Recommended Preparation Strategy
                </h4>
                <p className="text-xs text-indigo-950 leading-relaxed">
                  {report.matchPercentage >= 75
                    ? 'Strong candidate position. Emphasize your matched core competencies in your resume and prepare STAR interview examples highlighting real-world impact.'
                    : report.matchPercentage >= 50
                    ? 'Viable application. Highlight transferable technical knowledge for missing competencies, and review key concepts before initial screening rounds.'
                    : 'Significant qualification gap. Consider building targeted portfolio projects or dedicating 2-3 weeks to study the identified missing competencies before applying.'}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
