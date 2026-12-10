import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Layers,
  Search,
  Plus,
  Building,
  MapPin,
  Clock,
  ArrowRight,
  Lock,
  CheckCircle2,
  Briefcase,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { applicationService } from '../services/applicationService';
import type { ApplicationStatus, JobApplication } from '../types';
import { Badge } from '../components/Badge';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { EmptyState } from '../components/EmptyState';
import { Modal } from '../components/Modal';

export const JobPipelinePage: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<ApplicationStatus | 'ALL'>('ALL');
  const [sortBy, setSortBy] = useState<'NEWEST' | 'OLDEST' | 'COMPANY'>('NEWEST');

  const [selectedApp, setSelectedApp] = useState<JobApplication | null>(null);

  useEffect(() => {
    if (isAuthenticated) {
      loadPipeline();
    }
  }, [isAuthenticated]);

  const loadPipeline = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await applicationService.getApplications();
      setApplications(data);
    } catch (err) {
      console.error('Failed to load pipeline', err);
      setError('Unable to load job applications from the backend.');
    } finally {
      setLoading(false);
    }
  };

  const counts = useMemo(() => {
    const map: Record<string, number> = {
      TOTAL: applications.length,
      APPLIED: 0,
      SHORTLISTED: 0,
      INTERVIEW: 0,
      OFFER: 0,
      REJECTED: 0,
    };
    for (const app of applications) {
      if (map[app.status] !== undefined) {
        map[app.status] += 1;
      }
    }
    return map;
  }, [applications]);

  const filteredApps = useMemo(() => {
    return applications
      .filter((app) => (statusFilter === 'ALL' ? true : app.status === statusFilter))
      .filter((app) => {
        if (!searchQuery.trim()) return true;
        const q = searchQuery.toLowerCase();
        return (
          app.job.companyName.toLowerCase().includes(q) ||
          app.job.title.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (sortBy === 'COMPANY') return a.job.companyName.localeCompare(b.job.companyName);
        const timeA = new Date(a.appliedDate).getTime();
        const timeB = new Date(b.appliedDate).getTime();
        return sortBy === 'OLDEST' ? timeA - timeB : timeB - timeA;
      });
  }, [applications, statusFilter, searchQuery, sortBy]);

  const getNextAction = (status: ApplicationStatus) => {
    switch (status) {
      case 'APPLIED':
        return 'Follow up after 5–7 business days';
      case 'SHORTLISTED':
        return 'Prepare for screening / technical round';
      case 'INTERVIEW':
        return 'Review system design & mock interview notes';
      case 'OFFER':
        return 'Review compensation & finalize decision';
      case 'REJECTED':
        return 'Run Skill Gap Analysis on JD';
      default:
        return 'Archived';
    }
  };

  const handleQuickStatusChange = async (appId: string, newStatus: ApplicationStatus) => {
    try {
      const updated = await applicationService.updateStatus(appId, {
        status: newStatus,
        remarks: `Updated via Job Pipeline to ${newStatus}`,
      });
      setApplications((prev) => prev.map((a) => (a.id === appId ? updated : a)));
      if (selectedApp?.id === appId) {
        setSelectedApp(updated);
      }
    } catch (err) {
      console.error('Failed to update status', err);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-12 space-y-8">
      {/* Page Heading */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-zinc-500 uppercase tracking-wider mb-1">
            <Layers className="w-3.5 h-3.5" />
            Application Workflow
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-950">Job Application Pipeline</h1>
          <p className="text-sm text-zinc-600 mt-1">
            Track every opportunity from initial submission through technical interviews and final offers.
          </p>
        </div>

        {isAuthenticated ? (
          <Link
            to="/applications"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#3B82F6] hover:bg-[#1D4ED8] text-white text-xs font-semibold shadow-xs self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            Manage & Add Applications
          </Link>
        ) : (
          <div className="flex items-center gap-2.5">
            <Link
              to="/login"
              className="px-4 py-2 rounded-xl border border-zinc-300 bg-white hover:bg-zinc-50 text-xs font-semibold text-zinc-700"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#3B82F6] hover:bg-[#1D4ED8] text-white text-xs font-semibold"
            >
              Start Tracking Free
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}
      </div>

      {!isAuthenticated ? (
        <div className="bg-white rounded-2xl border border-zinc-200 p-8 sm:p-10 shadow-xs space-y-6">
          <div className="flex items-start gap-4">
            <div className="w-11 h-11 rounded-xl bg-zinc-100 text-zinc-800 flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5" />
            </div>
            <div className="space-y-1.5">
              <h2 className="text-lg font-bold text-zinc-950">Sign in to view your live Job Pipeline</h2>
              <p className="text-sm text-zinc-600 max-w-2xl">
                Your application pipeline is private and isolated to your account. Sign in or create a free account to log applications, transition stages, and record timestamped status history.
              </p>
            </div>
          </div>

          <div className="grid sm:grid-cols-3 lg:grid-cols-6 gap-3 pt-2">
            {['Total', 'Applied', 'Shortlisted', 'Interview', 'Offer', 'Rejected'].map((stage) => (
              <div key={stage} className="p-4 rounded-xl bg-zinc-50 border border-zinc-200/70">
                <p className="text-[11px] font-semibold text-zinc-500 uppercase">{stage}</p>
                <p className="text-lg font-bold text-zinc-400 mt-1">—</p>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              to="/register"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#3B82F6] hover:bg-[#1D4ED8] text-white text-xs font-semibold"
            >
              Create Account
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-zinc-300 bg-white hover:bg-zinc-50 text-zinc-700 text-xs font-semibold"
            >
              Sign In to Existing Account
            </Link>
          </div>
        </div>
      ) : loading ? (
        <LoadingSpinner message="Loading your job pipeline..." />
      ) : error ? (
        <div className="p-6 bg-white rounded-2xl border border-rose-200 text-center space-y-3">
          <p className="text-sm font-semibold text-rose-600">{error}</p>
          <button
            type="button"
            onClick={loadPipeline}
            className="px-4 py-2 rounded-xl bg-[#3B82F6] text-white text-xs font-semibold cursor-pointer"
          >
            Retry
          </button>
        </div>
      ) : (
        <>
          {/* Overview Metric Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {[
              { label: 'Total', value: counts.TOTAL },
              { label: 'Applied', value: counts.APPLIED },
              { label: 'Shortlisted', value: counts.SHORTLISTED },
              { label: 'Interview', value: counts.INTERVIEW },
              { label: 'Selected / Offer', value: counts.OFFER },
              { label: 'Rejected', value: counts.REJECTED },
            ].map((card) => (
              <div key={card.label} className="p-4 bg-white rounded-xl border border-zinc-200/80 shadow-xs">
                <p className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">{card.label}</p>
                <p className="text-2xl font-bold text-zinc-950 mt-1">{card.value}</p>
              </div>
            ))}
          </div>

          {/* Search, Filter & Sort */}
          <div className="p-4 bg-white rounded-2xl border border-zinc-200/80 shadow-xs flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by company or job title..."
                className="w-full pl-9 pr-3 py-2 bg-zinc-50 border border-zinc-200 rounded-xl text-xs focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-zinc-900"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as ApplicationStatus | 'ALL')}
              className="px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-xl text-xs font-medium text-zinc-700"
            >
              <option value="ALL">All Statuses</option>
              <option value="APPLIED">Applied</option>
              <option value="SHORTLISTED">Shortlisted</option>
              <option value="INTERVIEW">Interview Scheduled</option>
              <option value="OFFER">Selected / Offer</option>
              <option value="REJECTED">Rejected</option>
            </select>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'NEWEST' | 'OLDEST' | 'COMPANY')}
              className="px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-xl text-xs font-medium text-zinc-700"
            >
              <option value="NEWEST">Sort: Newest First</option>
              <option value="OLDEST">Sort: Oldest First</option>
              <option value="COMPANY">Sort: Company (A-Z)</option>
            </select>
          </div>

          {/* Applications Table */}
          {filteredApps.length === 0 ? (
            <EmptyState
              icon={Briefcase}
              title="No applications in your pipeline"
              description="Add your first job application in the Applications workspace to track statuses and interview stages."
              actionText="Go to Applications"
              onAction={() => (window.location.href = '/applications')}
            />
          ) : (
            <div className="bg-white rounded-2xl border border-zinc-200/80 shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-zinc-100 bg-zinc-50/70 text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">
                      <th className="py-3 px-4">Company & Role</th>
                      <th className="py-3 px-4">Applied Date</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4">Next Action</th>
                      <th className="py-3 px-4 text-right">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100 text-xs">
                    {filteredApps.map((app) => (
                      <tr key={app.id} className="hover:bg-zinc-50/60 transition-colors">
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-zinc-900">{app.job.title}</div>
                          <div className="text-zinc-500 flex items-center gap-2 mt-0.5">
                            <span className="inline-flex items-center gap-1">
                              <Building className="w-3 h-3" />
                              {app.job.companyName}
                            </span>
                            {app.job.location && (
                              <span className="inline-flex items-center gap-1">
                                <MapPin className="w-3 h-3" />
                                {app.job.location}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-zinc-600 whitespace-nowrap">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-zinc-400" />
                            {new Date(app.appliedDate).toLocaleDateString()}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <Badge status={app.status} />
                        </td>
                        <td className="py-3.5 px-4 text-zinc-600">{getNextAction(app.status)}</td>
                        <td className="py-3.5 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => setSelectedApp(app)}
                            className="px-3 py-1.5 rounded-lg border border-zinc-200 hover:bg-zinc-100 text-xs font-semibold text-zinc-700 cursor-pointer"
                          >
                            Inspect
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}

      {/* Application Detail Modal */}
      <Modal
        isOpen={!!selectedApp}
        onClose={() => setSelectedApp(null)}
        title={selectedApp ? `${selectedApp.job.title} — ${selectedApp.job.companyName}` : 'Application Details'}
      >
        {selectedApp && (
          <div className="space-y-4 text-xs">
            <div className="flex items-center justify-between">
              <Badge status={selectedApp.status} />
              <span className="text-zinc-500">
                Applied on {new Date(selectedApp.appliedDate).toLocaleDateString()}
              </span>
            </div>
            {selectedApp.notes && (
              <div className="p-3 rounded-xl bg-zinc-50 border border-zinc-200 text-zinc-700">
                <p className="font-semibold text-zinc-900 mb-1">Notes</p>
                <p>{selectedApp.notes}</p>
              </div>
            )}
            <div>
              <p className="font-semibold text-zinc-900 mb-2 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                Update Pipeline Stage
              </p>
              <div className="flex flex-wrap gap-2">
                {(['APPLIED', 'SHORTLISTED', 'INTERVIEW', 'OFFER', 'REJECTED'] as ApplicationStatus[]).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => handleQuickStatusChange(selectedApp.id, st)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                      selectedApp.status === st
                        ? 'bg-[#3B82F6] text-white border-[#3B82F6]'
                        : 'bg-white text-zinc-700 border-zinc-200 hover:bg-zinc-50'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
