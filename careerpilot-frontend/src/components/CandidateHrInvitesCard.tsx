import React, { useEffect, useState } from 'react';
import { Check, X, ExternalLink, Star } from 'lucide-react';
import { hrInterviewService } from '../services/hrInterviewService';
import type { HrInterview, HrEvaluation } from '../types';

export const CandidateHrInvitesCard: React.FC = () => {
  const [interviews, setInterviews] = useState<HrInterview[]>([]);
  const [evaluations, setEvaluations] = useState<Record<string, HrEvaluation[]>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await hrInterviewService.getMyInterviews();
      setInterviews(data);
      const released = data.filter((i) => i.feedbackReleased);
      const evalMap: Record<string, HrEvaluation[]> = {};
      for (const i of released) {
        try {
          evalMap[i.id] = await hrInterviewService.getMyEvaluations(i.id);
        } catch {
          evalMap[i.id] = [];
        }
      }
      setEvaluations(evalMap);
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Could not load interview invitations.');
    } finally {
      setLoading(false);
    }
  };

  const act = async (id: string, action: 'accept' | 'decline') => {
    try {
      setBusyId(id);
      setError(null);
      if (action === 'accept') await hrInterviewService.accept(id);
      else await hrInterviewService.decline(id);
      await load();
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Operation failed.');
    } finally {
      setBusyId(null);
    }
  };

  if (loading) return null;

  const visible = interviews.filter((i) => i.status === 'INVITED' || i.status === 'ACCEPTED' || i.feedbackReleased);
  if (visible.length === 0 && !error) return null;

  return (
    <div className="p-5 bg-white rounded-xl border border-zinc-200/90 shadow-2xs">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 font-mono">Recruiter Invitations</h2>
          <p className="text-sm font-semibold text-zinc-900">HR interview invitations</p>
        </div>
      </div>

      {error && <p className="text-xs text-rose-600 mb-2">{error}</p>}

      <div className="space-y-2.5">
        {visible.map((i) => (
          <div key={i.id} className="p-3 rounded-lg bg-zinc-50/70 border border-zinc-200/70">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs font-bold text-zinc-900">{i.jobRole}</p>
                <p className="text-[11px] text-zinc-500">
                  {i.interviewType} • {i.scheduledAt ? new Date(i.scheduledAt).toLocaleString() : 'Unscheduled'} • {i.durationMinutes || '-'} min
                </p>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-sm border bg-white border-zinc-200 text-zinc-700">{i.status}</span>
            </div>

            {i.meetingLink && i.status !== 'INVITED' && (
              <a
                href={i.meetingLink.startsWith('http') ? i.meetingLink : `https://${i.meetingLink}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[11px] text-[#3B82F6] hover:underline inline-flex items-center gap-1 mt-1"
              >
                <ExternalLink className="w-3 h-3" /> Join meeting
              </a>
            )}

            {i.status === 'INVITED' && (
              <div className="flex items-center gap-2 mt-2">
                <button onClick={() => act(i.id, 'accept')} disabled={busyId === i.id} className="px-2.5 py-1 text-[11px] font-medium text-white bg-[#3B82F6] hover:bg-[#1D4ED8] rounded-md cursor-pointer inline-flex items-center gap-1 disabled:opacity-50">
                  <Check className="w-3 h-3" /> Accept
                </button>
                <button onClick={() => act(i.id, 'decline')} disabled={busyId === i.id} className="px-2.5 py-1 text-[11px] font-medium text-rose-600 bg-white border border-rose-200 rounded-md hover:bg-rose-50 cursor-pointer inline-flex items-center gap-1 disabled:opacity-50">
                  <X className="w-3 h-3" /> Decline
                </button>
              </div>
            )}

            {i.feedbackReleased && (evaluations[i.id] || []).length > 0 && (
              <div className="mt-2 pt-2 border-t border-zinc-200/70">
                {(evaluations[i.id] || []).map((e) => (
                  <div key={e.id} className="text-[11px] text-zinc-600">
                    <p className="font-semibold text-zinc-800 inline-flex items-center gap-1">
                      <Star className="w-3 h-3 text-amber-500" /> Overall: {e.overallScore}/100
                    </p>
                    {e.feedback && <p className="mt-0.5">{e.feedback}</p>}
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};