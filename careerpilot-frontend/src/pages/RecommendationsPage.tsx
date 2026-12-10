import React, { useEffect, useState } from 'react';
import {
  TrendingUp,
  DollarSign,
  CheckCircle2,
  AlertCircle,
  Target,
  Zap,
} from 'lucide-react';
import { careerService } from '../services/careerService';
import type { CareerRecommendation } from '../types';
import { LoadingSpinner } from '../components/LoadingSpinner';

export const RecommendationsPage: React.FC = () => {
  const [recommendations, setRecommendations] = useState<CareerRecommendation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRecommendations();
  }, []);

  const loadRecommendations = async () => {
    try {
      setLoading(true);
      const data = await careerService.getRecommendations();
      setRecommendations(data);
    } catch (err) {
      console.error('Failed to load recommendations', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Career Recommendations</h1>
        <p className="text-sm text-slate-500 mt-1">
          Personalized engineering tracks calculated against your registered skillset and market compensation trends.
        </p>
      </div>

      {loading ? (
        <LoadingSpinner message="Evaluating skill compatibility and market outlooks..." />
      ) : recommendations.length === 0 ? (
        <div className="p-8 text-center bg-white rounded-2xl border border-slate-200 text-xs text-slate-500">
          No career recommendations generated yet. Make sure to add skills to your profile!
        </div>
      ) : (
        <div className="grid gap-6">
          {recommendations.map((rec, index) => (
            <div
              key={rec.roleTitle}
              className={`p-6 bg-white rounded-2xl border shadow-xs transition-all ${
                index === 0
                  ? 'border-indigo-400/80 ring-2 ring-indigo-500/10'
                  : 'border-slate-200/80 hover:border-slate-300'
              }`}
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-bold text-slate-900">{rec.roleTitle}</h2>
                    {index === 0 && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                        Top Match
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
                    <span className="flex items-center gap-1 font-semibold text-emerald-700">
                      <DollarSign className="w-3.5 h-3.5 text-emerald-600" />
                      {rec.salaryBenchmark}
                    </span>
                    <span className="flex items-center gap-1 font-medium text-indigo-600">
                      <TrendingUp className="w-3.5 h-3.5" />
                      {rec.growthOutlook}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <p className="text-2xl font-black text-slate-900">{rec.matchScore}%</p>
                    <p className="text-[10px] font-bold text-slate-400 uppercase">Match Score</p>
                  </div>
                  <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-700 font-bold flex items-center justify-center text-sm shadow-inner">
                    <Target className="w-6 h-6" />
                  </div>
                </div>
              </div>

              {/* Skills matched & to acquire */}
              <div className="grid md:grid-cols-2 gap-4 py-4">
                <div>
                  <p className="text-xs font-bold text-emerald-800 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    Matched Competencies ({rec.matchedSkills.length})
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {rec.matchedSkills.length > 0 ? (
                      rec.matchedSkills.map((s) => (
                        <span
                          key={s}
                          className="px-2.5 py-0.5 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-semibold border border-emerald-100"
                        >
                          {s}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-slate-400 italic">None currently registered</span>
                    )}
                  </div>
                </div>

                <div>
                  <p className="text-xs font-bold text-amber-800 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
                    Skills to Acquire ({rec.skillsToAcquire.length})
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {rec.skillsToAcquire.length > 0 ? (
                      rec.skillsToAcquire.map((s) => (
                        <span
                          key={s}
                          className="px-2.5 py-0.5 rounded-lg bg-amber-50 text-amber-800 text-xs font-semibold border border-amber-100"
                        >
                          + {s}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-emerald-600 font-bold">All core skills mastered!</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Action Steps */}
              {rec.recommendedActionSteps && rec.recommendedActionSteps.length > 0 && (
                <div className="mt-2 p-4 bg-slate-50 rounded-xl border border-slate-100">
                  <p className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <Zap className="w-3.5 h-3.5 text-indigo-600" />
                    Recommended Next Steps
                  </p>
                  <ul className="space-y-1.5 text-xs text-slate-600">
                    {rec.recommendedActionSteps.map((step, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1.5 shrink-0" />
                        <span>{step}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
