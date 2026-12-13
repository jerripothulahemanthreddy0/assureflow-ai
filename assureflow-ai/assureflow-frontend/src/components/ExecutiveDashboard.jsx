import React, { useEffect, useState } from 'react';
import {
  Cpu,
  AlertTriangle,
  Clock,
  ShieldCheck,
  FileCheck2,
  FileSearch,
  Activity,
  ArrowRight,
  Loader2,
  AlertCircle,
  RefreshCw,
  BarChart3,
} from 'lucide-react';
import { getDashboardSummary } from '../services/api';

const SEVERITY_META = [
  { key: 'CRITICAL', label: 'Critical', barClass: 'bg-rose-600', badgeClass: 'bg-rose-50 text-rose-700 border-rose-200' },
  { key: 'HIGH', label: 'High', barClass: 'bg-orange-500', badgeClass: 'bg-orange-50 text-orange-700 border-orange-200' },
  { key: 'MEDIUM', label: 'Medium', barClass: 'bg-amber-500', badgeClass: 'bg-amber-50 text-amber-700 border-amber-200' },
  { key: 'LOW', label: 'Low', barClass: 'bg-emerald-600', badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
];

const CATEGORY_LABELS = {
  RISK_ASSESSMENT: 'Risk Assessment',
  AUDIT_EVIDENCE: 'Audit Evidence',
  RISK_REGISTER: 'Risk Register',
  POLICY: 'Policy Analyzer',
};

function DistributionChart({ title, subtitle, distribution, totalCount, onNavigate }) {
  const safeTotal = totalCount > 0 ? totalCount : 0;

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-2xs p-5 flex flex-col justify-between">
      <div>
        <div className="flex items-start justify-between gap-3 mb-4">
          <div>
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-blue-700" />
              <h3 className="text-sm font-bold text-slate-900">{title}</h3>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onNavigate}
            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-800 cursor-pointer shrink-0"
          >
            Open
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {safeTotal === 0 ? (
          <div className="py-8 text-center text-xs text-slate-500 bg-slate-50 rounded-lg border border-dashed border-slate-200">
            No records in MySQL yet. Add records to view distribution.
          </div>
        ) : (
          <div className="space-y-3">
            {SEVERITY_META.map((tier) => {
              const count = distribution?.[tier.key] ?? 0;
              const pct = safeTotal > 0 ? Math.round((count / safeTotal) * 100) : 0;
              return (
                <div key={tier.key} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700">{tier.label}</span>
                    <span className="font-mono text-slate-600">
                      {count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${tier.barClass}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export function ExecutiveDashboard({ refreshToken, onNavigate }) {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadSummary = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getDashboardSummary();
      setSummary(data);
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || 'Failed to load executive dashboard summary.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSummary();
  }, [refreshToken]);

  if (loading && !summary) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 py-14 flex flex-col items-center justify-center gap-2 text-xs text-slate-500">
        <Loader2 className="w-6 h-6 text-blue-600 animate-spin" />
        <span>Loading GRC Executive Dashboard from MySQL...</span>
      </div>
    );
  }

  if (error && !summary) {
    return (
      <div className="bg-rose-50 rounded-xl border border-rose-200 p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 text-xs text-rose-800">
        <div className="flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          <div>
            <div className="font-bold">Unable to load Executive Dashboard</div>
            <p className="mt-0.5">{error}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={loadSummary}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-semibold cursor-pointer self-start"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Retry
        </button>
      </div>
    );
  }

  const kpis = summary?.kpis || {};
  const aiDist = summary?.aiSystemRiskDistribution || {};
  const riskDist = summary?.riskRegisterSeverityDistribution || {};
  const recentActivity = summary?.recentActivity || [];

  const cards = [
    {
      label: 'Total AI Systems',
      value: kpis.totalAiSystems ?? 0,
      subtitle: 'Registered in AI System Inventory',
      icon: Cpu,
      accent: 'bg-blue-50 text-blue-700 border-blue-100',
      target: 'inventory',
    },
    {
      label: 'Critical & High Assessments',
      value: kpis.criticalAndHighRiskAssessments ?? 0,
      subtitle: `Out of ${kpis.totalRiskAssessments ?? 0} total assessment(s)`,
      icon: AlertTriangle,
      accent: 'bg-rose-50 text-rose-700 border-rose-100',
      target: 'assessments',
    },
    {
      label: 'Open Risks',
      value: kpis.openRisks ?? 0,
      subtitle: `${kpis.totalRisks ?? 0} total risk register item(s)`,
      icon: Clock,
      accent: 'bg-amber-50 text-amber-700 border-amber-100',
      target: 'register',
    },
    {
      label: 'Mitigated Risks',
      value: kpis.mitigatedRisks ?? 0,
      subtitle: 'Tracked mitigation completed',
      icon: ShieldCheck,
      accent: 'bg-emerald-50 text-emerald-700 border-emerald-100',
      target: 'register',
    },
    {
      label: 'Total Audit Evidence',
      value: kpis.totalAuditEvidence ?? 0,
      subtitle: 'Collected GitHub GRC artifacts',
      icon: FileCheck2,
      accent: 'bg-indigo-50 text-indigo-700 border-indigo-100',
      target: 'evidence',
    },
    {
      label: 'Policies Pending Review',
      value: kpis.policiesPendingReview ?? 0,
      subtitle: `Out of ${kpis.totalPolicies ?? 0} uploaded policy PDF(s)`,
      icon: FileSearch,
      accent: 'bg-slate-100 text-[#0b1b36] border-slate-200',
      target: 'policies',
    },
  ];

  return (
    <div className="space-y-6">
      {/* 6 Executive KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              onClick={() => onNavigate(card.target)}
              className="text-left bg-white rounded-xl border border-slate-200 p-5 shadow-2xs hover:border-blue-300 hover:shadow-sm transition-all cursor-pointer group flex flex-col justify-between"
            >
              <div className="flex items-center justify-between gap-2 w-full">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  {card.label}
                </span>
                <div className={`w-9 h-9 rounded-lg border flex items-center justify-center ${card.accent}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-3 flex items-end justify-between gap-2 w-full">
                <div>
                  <div className="text-2xl font-bold text-slate-900">{card.value}</div>
                  <p className="text-xs text-slate-500 mt-1">{card.subtitle}</p>
                </div>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-700 opacity-80 group-hover:opacity-100">
                  View
                  <ArrowRight className="w-3 h-3" />
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Distribution Charts */}
      <div className="grid lg:grid-cols-2 gap-6">
        <DistributionChart
          title="AI System Risk Distribution"
          subtitle="Registered AI systems grouped by risk category"
          distribution={aiDist}
          totalCount={kpis.totalAiSystems ?? 0}
          onNavigate={() => onNavigate('inventory')}
        />
        <DistributionChart
          title="Risk Register Severity Distribution"
          subtitle="Tracked risk register items grouped by severity"
          distribution={riskDist}
          totalCount={kpis.totalRisks ?? 0}
          onNavigate={() => onNavigate('register')}
        />
      </div>

      {/* Recent GRC Activity Across Modules */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs p-5">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-blue-700" />
            <h3 className="text-sm font-bold text-slate-900">Recent GRC Activity</h3>
          </div>
          <span className="text-xs text-slate-500">{recentActivity.length} recent record(s)</span>
        </div>

        {recentActivity.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-500 bg-slate-50 rounded-lg border border-dashed border-slate-200">
            No GRC activity recorded yet. Register an AI system, run a risk assessment, sync GitHub evidence, or upload a policy PDF to begin.
          </div>
        ) : (
          <ul className="divide-y divide-slate-100 text-xs">
            {recentActivity.map((item, idx) => (
              <li
                key={`${item.category}-${idx}`}
                className="py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-semibold text-[10px] uppercase">
                      {CATEGORY_LABELS[item.category] || item.category}
                    </span>
                    <button
                      type="button"
                      onClick={() => onNavigate(item.moduleSection)}
                      className="font-semibold text-slate-900 hover:text-blue-700 cursor-pointer text-left"
                    >
                      {item.title}
                    </button>
                  </div>
                  <p className="text-[11px] text-slate-500">{item.detail}</p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 text-[10px] font-semibold">
                    {item.status?.replace(/_/g, ' ')}
                  </span>
                  <span className="font-mono text-[11px] text-slate-500">
                    {item.timestamp ? new Date(item.timestamp).toLocaleString() : '—'}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
