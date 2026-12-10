import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Layers,
  Calendar,
  Award,
  Sparkles,
  ArrowRight,
  Plus,
  ExternalLink,
  BotMessageSquare,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { analyticsService } from '../services/analyticsService';
import { interviewService } from '../services/interviewService';
import type { DashboardMetrics, Interview } from '../types';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { CandidateHrInvitesCard } from '../components/CandidateHrInvitesCard';

const STATUS_COLORS: Record<string, string> = {
  APPLIED: '#2563eb',
  SHORTLISTED: '#7c3aed',
  INTERVIEW: '#d97706',
  OFFER: '#16a34a',
  REJECTED: '#dc2626',
  WITHDRAWN: '#71717a',
};

export const DashboardPage: React.FC = () => {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [upcomingInterviews, setUpcomingInterviews] = useState<Interview[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [metricsData, interviewsData] = await Promise.all([
        analyticsService.getDashboardMetrics(),
        interviewService.getUpcomingInterviews(),
      ]);
      setMetrics(metricsData);
      setUpcomingInterviews(interviewsData);
    } catch (err: any) {
      console.error('Failed to load dashboard', err);
      setError('Could not load dashboard metrics. Please check server connection.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Calculating analytics and metrics..." size="lg" />;
  }

  if (error || !metrics) {
    return (
      <div className="p-8 text-center bg-white rounded-xl border border-zinc-200 shadow-2xs">
        <p className="text-xs font-semibold text-rose-600 mb-3">{error || 'Unable to load metrics'}</p>
        <button
          onClick={loadDashboardData}
          className="px-3.5 py-1.5 bg-[#3B82F6] text-white rounded-lg text-xs font-medium cursor-pointer"
        >
          Retry
        </button>
      </div>
    );
  }

  // Format status distribution for pie chart
  const statusChartData = Object.entries(metrics.statusDistribution || {})
    .filter(([_, count]) => count > 0)
    .map(([status, count]) => ({
      name: status,
      value: count,
      color: STATUS_COLORS[status] || '#71717a',
    }));

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-2 border-b border-zinc-200/80">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-zinc-900">Workspace Overview</h1>
            <span className="text-[10px] font-mono uppercase bg-zinc-100 text-zinc-600 px-2 py-0.5 rounded-sm border border-zinc-200 font-medium">
              Live Pipeline
            </span>
          </div>
          <p className="text-xs text-zinc-500 mt-0.5">
            Real-time pipeline metrics, conversion performance, and preparation tracking.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/mock-interview"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-700 bg-white hover:bg-zinc-50 border border-zinc-200 rounded-lg shadow-2xs transition-colors"
          >
            <BotMessageSquare className="w-3.5 h-3.5 text-zinc-600" />
            AI Mock Interview
          </Link>
          <Link
            to="/applications"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-[#3B82F6] hover:bg-[#1D4ED8] rounded-lg shadow-2xs transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            Track Application
          </Link>
        </div>
      </div>

      {/* Recruiter HR Invitations (candidate) */}
      <CandidateHrInvitesCard />

      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-4 rounded-xl bg-white border border-zinc-200/90 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wider font-mono">
              Applications
            </span>
            <Layers className="w-4 h-4 text-zinc-400" />
          </div>
          <p className="text-2xl font-bold text-zinc-900 mt-2">{metrics.totalApplications}</p>
          <div className="flex items-center gap-1.5 mt-1.5 text-[11px] text-zinc-500">
            <span>Interview rate:</span>
            <span className="font-semibold text-zinc-800">{metrics.interviewConversionRate}%</span>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-white border border-zinc-200/90 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wider font-mono">
              Interviews
            </span>
            <Calendar className="w-4 h-4 text-zinc-400" />
          </div>
          <p className="text-2xl font-bold text-zinc-900 mt-2">{metrics.totalInterviews}</p>
          <div className="flex items-center gap-1.5 mt-1.5 text-[11px] text-zinc-500">
            <span>Offer conversion:</span>
            <span className="font-semibold text-zinc-800">{metrics.offerConversionRate}%</span>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-white border border-zinc-200/90 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wider font-mono">
              Offers
            </span>
            <Award className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-bold text-zinc-900 mt-2">{metrics.totalOffers}</p>
          <div className="flex items-center gap-1.5 mt-1.5 text-[11px] text-emerald-700 font-medium">
            <span>Active compensation target</span>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-white border border-zinc-200/90 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wider font-mono">
              Readiness Score
            </span>
            <Sparkles className="w-4 h-4 text-zinc-400" />
          </div>
          <p className="text-2xl font-bold text-zinc-900 mt-2">{metrics.profileReadiness}%</p>
          <div className="w-full bg-zinc-100 rounded-full h-1.5 mt-2 overflow-hidden">
            <div
              className="bg-[#3B82F6] h-1.5 rounded-full transition-all duration-300"
              style={{ width: `${metrics.profileReadiness}%` }}
            />
          </div>
        </div>
      </div>

      {/* Charts & Funnel Section */}
      <div className="grid lg:grid-cols-2 gap-4">
        {/* Pipeline Distribution */}
        <div className="p-5 bg-white rounded-xl border border-zinc-200/90 shadow-2xs flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 font-mono">
                Recruitment Pipeline
              </h2>
              <p className="text-sm font-semibold text-zinc-900">Stage Distribution</p>
            </div>
            <Link to="/applications" className="text-xs text-zinc-500 hover:text-zinc-900 font-medium">
              View All →
            </Link>
          </div>

          {statusChartData.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-zinc-400 text-xs">
              No active applications yet. Track your first job opportunity to populate pipeline metrics.
            </div>
          ) : (
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusChartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {statusChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#18181b',
                      borderRadius: '0.5rem',
                      border: 'none',
                      color: '#ffffff',
                      fontSize: '11px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex flex-wrap justify-center gap-3 pt-1">
                {statusChartData.map((item) => (
                  <div key={item.name} className="flex items-center gap-1.5 text-xs text-zinc-600">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-[11px] font-medium">{item.name}:</span>
                    <span className="text-[11px] font-bold text-zinc-900">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Target In-Demand Skills */}
        <div className="p-5 bg-white rounded-xl border border-zinc-200/90 shadow-2xs flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 font-mono">
                Skill Intelligence
              </h2>
              <p className="text-sm font-semibold text-zinc-900">Highest-Demand Competencies</p>
            </div>
            <Link
              to="/skill-gap"
              className="text-xs text-zinc-500 hover:text-zinc-900 font-medium"
            >
              Analyze Description →
            </Link>
          </div>

          {!metrics.topMissingSkills || metrics.topMissingSkills.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-zinc-400 text-xs">
              <Sparkles className="w-6 h-6 text-zinc-400 mb-2" />
              Analyze job descriptions in the Skill Gap Analyzer to identify high-impact missing competencies.
            </div>
          ) : (
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={metrics.topMissingSkills} layout="vertical" margin={{ left: 15 }}>
                  <XAxis type="number" hide />
                  <YAxis
                    type="category"
                    dataKey="skill"
                    width={90}
                    tick={{ fontSize: 11, fill: '#52525b' }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#18181b',
                      borderRadius: '0.5rem',
                      border: 'none',
                      color: '#ffffff',
                      fontSize: '11px',
                    }}
                  />
                  <Bar dataKey="count" fill="#18181b" radius={[0, 4, 4, 0]} barSize={14} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Upcoming Interviews & Quick Studio Card */}
      <div className="grid lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 p-5 bg-white rounded-xl border border-zinc-200/90 shadow-2xs">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 font-mono">
                Schedule
              </h2>
              <p className="text-sm font-semibold text-zinc-900">Upcoming Interview Rounds</p>
            </div>
            <Link
              to="/interviews"
              className="text-xs text-zinc-500 hover:text-zinc-900 font-medium"
            >
              Calendar View →
            </Link>
          </div>

          {upcomingInterviews.length === 0 ? (
            <div className="py-8 text-center text-zinc-400 text-xs">
              No upcoming interview rounds scheduled.
            </div>
          ) : (
            <div className="space-y-2.5">
              {upcomingInterviews.slice(0, 3).map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-zinc-50/70 border border-zinc-200/70"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-md bg-[#3B82F6] text-white flex items-center justify-center font-bold text-xs shrink-0">
                      {item.companyName.charAt(0)}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-zinc-900">{item.jobTitle}</p>
                      <p className="text-[11px] text-zinc-500">
                        {item.companyName} • <span className="font-medium text-zinc-700">{item.roundName}</span>
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded-sm bg-white border border-zinc-200 text-zinc-700">
                      {new Date(item.scheduledTime).toLocaleDateString([], {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                    {item.meetingLink && (
                      <a
                        href={item.meetingLink.startsWith('http') ? item.meetingLink : `https://${item.meetingLink}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 text-zinc-500 hover:text-zinc-900 rounded-md hover:bg-zinc-200/60"
                        title="Open Meeting Link"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* AI Studio Launcher */}
        <div className="p-5 bg-[#3B82F6] text-white rounded-xl shadow-xs flex flex-col justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-sm bg-zinc-800 text-zinc-300 text-[10px] font-mono font-medium mb-3">
              <BotMessageSquare className="w-3.5 h-3.5 text-white" />
              HEMREDJ INTERVIEW STUDIO
            </div>
            <h3 className="text-sm font-semibold text-white">Interactive AI Mock Interview</h3>
            <p className="text-xs text-zinc-400 mt-2 leading-relaxed">
              Conduct realistic, one-question-at-a-time technical and behavioral practice interviews with live answer evaluation.
            </p>
          </div>

          <div className="pt-5">
            <Link
              to="/mock-interview"
              className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-white hover:bg-zinc-100 text-zinc-950 font-semibold text-xs shadow-2xs transition-colors"
            >
              Start Practice Session
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
