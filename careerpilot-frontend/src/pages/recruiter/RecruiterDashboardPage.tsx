import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarClock, Clock, Send, CheckCircle2, ArrowRight, Plus } from 'lucide-react';
import { hrInterviewService } from '../../services/hrInterviewService';
import type { HrInterview } from '../../types';
import { LoadingSpinner } from '../../components/LoadingSpinner';

const statusColor: Record<string, string> = {
  INVITED: 'bg-amber-50 text-amber-700 border-amber-200',
  ACCEPTED: 'bg-blue-50 text-blue-700 border-blue-200',
  DECLINED: 'bg-rose-50 text-rose-700 border-rose-200',
  COMPLETED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  CANCELLED: 'bg-zinc-100 text-zinc-600 border-zinc-200',
};

export const RecruiterDashboardPage: React.FC = () => {
  const [interviews, setInterviews] = useState<HrInterview[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    try {
      setLoading(true);
      setError(null);
      setInterviews(await hrInterviewService.listRecruiterInterviews());
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Could not load interviews.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner message="Loading recruiter workspace..." size="lg" />;

  const now = Date.now();
  const total = interviews.length;
  const upcoming = interviews.filter(
    (i) => (i.status === 'INVITED' || i.status === 'ACCEPTED') && i.scheduledAt && new Date(i.scheduledAt).getTime() >= now
  ).length;
  const pending = interviews.filter((i) => i.status === 'INVITED').length;
  const completed = interviews.filter((i) => i.status === 'COMPLETED').length;
  const recent = [...interviews]
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 5);

  const stats = [
    { label: 'Total Interviews', value: total, icon: CalendarClock, color: 'text-[#3B82F6]' },
    { label: 'Upcoming', value: upcoming, icon: Clock, color: 'text-[#6366F1]' },
    { label: 'Pending Invitations', value: pending, icon: Send, color: 'text-amber-600' },
    { label: 'Completed', value: completed, icon: CheckCircle2, color: 'text-emerald-600' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-2 border-b border-zinc-200/80">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-zinc-900">Recruiter Overview</h1>
          <p className="text-xs text-zinc-500 mt-0.5">Manage interviews, invitations, and candidate evaluations.</p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/recruiter/interviews"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-[#3B82F6] hover:bg-[#1D4ED8] rounded-lg shadow-2xs transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            Manage Interviews
          </Link>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center justify-between">
          <span>{error}</span>
          <button onClick={load} className="font-semibold underline cursor-pointer">Retry</button>
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {stats.map((s) => (
          <div key={s.label} className="p-4 rounded-xl bg-white border border-zinc-200/90 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wider font-mono">{s.label}</span>
              <s.icon className={`w-4 h-4 ${s.color}`} />
            </div>
            <p className="text-2xl font-bold text-zinc-900 mt-2">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="p-5 bg-white rounded-xl border border-zinc-200/90 shadow-2xs">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 font-mono">Recent Activity</h2>
            <p className="text-sm font-semibold text-zinc-900">Latest interview updates</p>
          </div>
          <Link to="/recruiter/interviews" className="text-xs text-zinc-500 hover:text-zinc-900 font-medium inline-flex items-center gap-1">
            View All <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {recent.length === 0 ? (
          <div className="py-8 text-center text-zinc-400 text-xs">No interviews yet. Create your first invitation.</div>
        ) : (
          <div className="space-y-2.5">
            {recent.map((i) => (
              <div key={i.id} className="flex items-center justify-between p-3 rounded-lg bg-zinc-50/70 border border-zinc-200/70">
                <div>
                  <p className="text-xs font-bold text-zinc-900">{i.jobRole}</p>
                  <p className="text-[11px] text-zinc-500">
                    {i.interviewType} • {i.scheduledAt ? new Date(i.scheduledAt).toLocaleString() : 'Unscheduled'}
                  </p>
                </div>
                <span className={`text-[10px] font-mono px-2 py-0.5 rounded-sm border ${statusColor[i.status] || ''}`}>
                  {i.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};