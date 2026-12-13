import React, { useEffect, useState } from 'react';
import {
  FileCheck2,
  GitPullRequest,
  MessageSquareCode,
  PlayCircle,
  RefreshCw,
  ExternalLink,
  Eye,
  X,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ShieldCheck,
  Search,
} from 'lucide-react';
import {
  getAiSystems,
  syncGitHubEvidence,
  getAuditEvidence,
  getAuditEvidenceSummary,
  checkGitHubHealth,
} from '../services/api';

const TYPE_BADGES = {
  PULL_REQUEST: 'bg-blue-50 text-blue-700 border-blue-200',
  CODE_REVIEW: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  WORKFLOW_RUN: 'bg-slate-100 text-slate-700 border-slate-200',
};

const STATUS_BADGES = {
  MERGED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  APPROVED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  SUCCESS: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  OPEN: 'bg-blue-50 text-blue-700 border-blue-200',
  IN_PROGRESS: 'bg-amber-50 text-amber-700 border-amber-200',
  COMMENTED: 'bg-slate-100 text-slate-700 border-slate-200',
  CLOSED: 'bg-zinc-100 text-zinc-600 border-zinc-200',
  CHANGES_REQUESTED: 'bg-rose-50 text-rose-700 border-rose-200',
  FAILURE: 'bg-rose-50 text-rose-700 border-rose-200',
  CANCELLED: 'bg-amber-50 text-amber-700 border-amber-200',
};

const extractErrorMessage = (err, fallback) => {
  const data = err?.response?.data;
  if (data?.message) {
    if (data?.errors && typeof data.errors === 'object') {
      const details = Object.values(data.errors).join('; ');
      return details ? `${data.message}: ${details}` : data.message;
    }
    return data.message;
  }
  if (data?.error) {
    const status = err?.response?.status;
    return status ? `HTTP ${status}: ${data.error}` : data.error;
  }
  if (err?.message) {
    return err.message;
  }
  return fallback;
};

export function AuditEvidenceAutomation({ onDataChange }) {
  const [owner, setOwner] = useState('');
  const [repo, setRepo] = useState('');
  const [aiSystemId, setAiSystemId] = useState('');
  const [systems, setSystems] = useState([]);

  const [evidence, setEvidence] = useState([]);
  const [summary, setSummary] = useState({ totalEvidence: 0, byType: {}, byStatus: {} });
  const [githubHealth, setGithubHealth] = useState(null);

  const [typeFilter, setTypeFilter] = useState('ALL');
  const [repoFilter, setRepoFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);
  const [selectedEvidence, setSelectedEvidence] = useState(null);

  const loadAll = async (filters = { evidenceType: typeFilter, repository: repoFilter, status: statusFilter }) => {
    try {
      setLoading(true);
      setError(null);
      const [evList, sumData, sysList, ghHealth] = await Promise.all([
        getAuditEvidence(filters),
        getAuditEvidenceSummary(),
        getAiSystems(),
        checkGitHubHealth(),
      ]);
      setEvidence(evList);
      setSummary(sumData);
      setSystems(sysList);
      setGithubHealth(ghHealth);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load audit evidence from backend.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll({ evidenceType: typeFilter, repository: repoFilter, status: statusFilter });
  }, [typeFilter, statusFilter]);

  const handleSync = async (e) => {
    e.preventDefault();
    if (!owner.trim() || !repo.trim()) {
      setError('Both GitHub repository owner and repository name are required.');
      return;
    }

    try {
      setSyncing(true);
      setError(null);
      setSuccessMsg(null);
      const res = await syncGitHubEvidence({
        owner: owner.trim(),
        repo: repo.trim(),
        aiSystemId: aiSystemId ? Number(aiSystemId) : null,
      });
      setSuccessMsg(
        `Synced ${res.owner}/${res.repo}: ${res.pullRequestsSynced} PRs, ${res.reviewsSynced} reviews, ${res.workflowRunsSynced} workflow runs (${res.createdCount} created, ${res.updatedCount} updated).`
      );
      await loadAll({ evidenceType: typeFilter, repository: repoFilter, status: statusFilter });
      if (onDataChange) onDataChange();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to synchronize GitHub audit evidence.'));
    } finally {
      setSyncing(false);
    }
  };

  const handleFilterSubmit = (e) => {
    e.preventDefault();
    loadAll({ evidenceType: typeFilter, repository: repoFilter, status: statusFilter });
  };

  return (
    <div className="space-y-5">
      {/* Header & GitHub Health */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">Audit Evidence Automation</h2>
          <p className="text-xs text-slate-500">
            Collect pull requests, code reviews, and GitHub Actions workflow runs as traceable GRC evidence.
          </p>
        </div>

        {githubHealth && (
          <div
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-[11px] font-medium self-start sm:self-auto ${
              githubHealth.status === 'UP'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                : 'bg-amber-50 border-amber-200 text-amber-800'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                githubHealth.status === 'UP' ? 'bg-emerald-500' : 'bg-amber-500'
              }`}
            />
            <span>
              GitHub API: {githubHealth.status}
              {githubHealth.remainingRequests != null ? ` (${githubHealth.remainingRequests} req left)` : ''}
            </span>
          </div>
        )}
      </div>

      {/* Compliance Accuracy Notice */}
      <div className="p-3.5 rounded-xl bg-blue-50/70 border border-blue-200 text-blue-900 text-xs flex items-start gap-2.5">
        <ShieldCheck className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong>GRC Governance Notice:</strong> Collected GitHub pull requests, reviews, and workflow runs are raw
          audit evidence requiring human review. A workflow run or open/merged PR does not automatically prove
          compliance with SOC 2, ISO 27001, or ISO 42001.
        </p>
      </div>

      {successMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-medium">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{successMsg}</span>
          </div>
          <button type="button" onClick={() => setSuccessMsg(null)} className="cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {error && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-medium">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{error}</span>
          </div>
          <button type="button" onClick={() => setError(null)} className="cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* GitHub Repository Connection */}
      <form
        onSubmit={handleSync}
        className="bg-white rounded-xl border border-slate-200 shadow-2xs p-5 space-y-4 text-xs"
      >
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 className="text-sm font-bold text-slate-900">GitHub Repository Connection</h3>
          <span className="text-[11px] text-slate-500">
            Supports public repos & optional backend <code>GITHUB_TOKEN</code>
          </span>
        </div>

        <div className="grid sm:grid-cols-3 gap-3">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Repository Owner *</label>
            <input
              type="text"
              value={owner}
              onChange={(e) => setOwner(e.target.value)}
              placeholder="e.g. spring-projects"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Repository Name *</label>
            <input
              type="text"
              value={repo}
              onChange={(e) => setRepo(e.target.value)}
              placeholder="e.g. spring-boot"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Related AI System (Optional)</label>
            <select
              value={aiSystemId}
              onChange={(e) => setAiSystemId(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-600"
            >
              <option value="">None / Repository-wide</option>
              {systems.map((sys) => (
                <option key={sys.id} value={sys.id}>
                  {sys.systemName}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={syncing}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
            {syncing ? 'Syncing GitHub Evidence...' : 'Sync Evidence'}
          </button>
        </div>
      </form>

      {/* Evidence Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs flex items-center justify-between">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Total Evidence</div>
            <div className="text-2xl font-bold text-slate-900 mt-1">{summary.totalEvidence ?? 0}</div>
          </div>
          <div className="w-9 h-9 rounded-lg bg-[#0b1b36] text-white flex items-center justify-center">
            <FileCheck2 className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs flex items-center justify-between">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Pull Requests</div>
            <div className="text-2xl font-bold text-slate-900 mt-1">{summary.byType?.PULL_REQUEST ?? 0}</div>
          </div>
          <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-700 border border-blue-200 flex items-center justify-center">
            <GitPullRequest className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs flex items-center justify-between">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Code Reviews</div>
            <div className="text-2xl font-bold text-slate-900 mt-1">{summary.byType?.CODE_REVIEW ?? 0}</div>
          </div>
          <div className="w-9 h-9 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-200 flex items-center justify-center">
            <MessageSquareCode className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs flex items-center justify-between">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Workflow Runs</div>
            <div className="text-2xl font-bold text-slate-900 mt-1">{summary.byType?.WORKFLOW_RUN ?? 0}</div>
          </div>
          <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center justify-center">
            <PlayCircle className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* Filters */}
      <form
        onSubmit={handleFilterSubmit}
        className="bg-white rounded-xl border border-slate-200 p-3.5 shadow-2xs flex flex-col sm:flex-row gap-3 text-xs"
      >
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={repoFilter}
            onChange={(e) => setRepoFilter(e.target.value)}
            placeholder="Filter by repository (owner/repo)..."
            className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-600"
          />
        </div>

        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800"
        >
          <option value="ALL">All Types</option>
          <option value="PULL_REQUEST">Pull Requests</option>
          <option value="CODE_REVIEW">Code Reviews</option>
          <option value="WORKFLOW_RUN">Workflow Runs</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800"
        >
          <option value="ALL">All Statuses</option>
          <option value="MERGED">MERGED</option>
          <option value="OPEN">OPEN</option>
          <option value="CLOSED">CLOSED</option>
          <option value="APPROVED">APPROVED</option>
          <option value="CHANGES_REQUESTED">CHANGES REQUESTED</option>
          <option value="COMMENTED">COMMENTED</option>
          <option value="SUCCESS">SUCCESS</option>
          <option value="FAILURE">FAILURE</option>
        </select>

        <button
          type="submit"
          className="px-4 py-2 rounded-lg bg-[#0b1b36] hover:bg-slate-800 text-white font-semibold cursor-pointer shrink-0"
        >
          Apply
        </button>
      </form>

      {/* Evidence Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        {loading ? (
          <div className="py-12 flex flex-col items-center justify-center gap-2 text-xs text-slate-500">
            <Loader2 className="w-6 h-6 text-blue-600 animate-spin" />
            <span>Loading audit evidence...</span>
          </div>
        ) : evidence.length === 0 ? (
          <div className="py-12 px-5 text-center text-xs text-slate-500 space-y-1.5">
            <FileCheck2 className="w-8 h-8 text-slate-300 mx-auto" />
            <p className="text-sm font-semibold text-slate-800">No audit evidence collected yet</p>
            <p>Enter a GitHub repository owner and name above and click Sync Evidence.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                  <th className="py-3 px-4">Evidence Title</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Repository</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Collected At</th>
                  <th className="py-3 px-4 text-right">Source</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {evidence.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4 max-w-sm">
                      <div className="font-semibold text-slate-900 line-clamp-1">{item.evidenceTitle}</div>
                      <div className="text-[11px] text-slate-500 font-mono">{item.sourceReference}</div>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold border whitespace-nowrap ${
                          TYPE_BADGES[item.evidenceType] || 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {item.evidenceType?.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono text-[11px] text-slate-700">
                      {item.repositoryOwner}/{item.repositoryName}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold border whitespace-nowrap ${
                          STATUS_BADGES[item.evidenceStatus] || 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {item.evidenceStatus}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-500 font-mono text-[11px] whitespace-nowrap">
                      {item.collectedAt ? new Date(item.collectedAt).toLocaleString() : '—'}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedEvidence(item)}
                          className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-blue-700 hover:bg-blue-50 cursor-pointer"
                          title="Inspect Evidence Details"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <a
                          href={item.sourceUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-blue-700 hover:bg-blue-50 inline-flex items-center"
                          title="Open on GitHub"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Evidence Detail Modal */}
      {selectedEvidence && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-2xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-slate-200 shadow-xl w-full max-w-xl max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Audit Evidence Details</h3>
                <p className="text-[11px] text-slate-500 font-mono">{selectedEvidence.sourceReference}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedEvidence(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs">
              <div>
                <div className="font-bold text-slate-900 text-sm">{selectedEvidence.evidenceTitle}</div>
                <p className="text-slate-600 mt-1 leading-relaxed">{selectedEvidence.evidenceDescription}</p>
              </div>

              <div className="grid grid-cols-2 gap-3 p-3.5 rounded-lg bg-slate-50 border border-slate-200">
                <div>
                  <span className="text-slate-500 block text-[11px]">Repository</span>
                  <span className="font-mono font-semibold text-slate-800">
                    {selectedEvidence.repositoryOwner}/{selectedEvidence.repositoryName}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[11px]">Evidence Type / Status</span>
                  <span className="font-semibold text-slate-800">
                    {selectedEvidence.evidenceType} — {selectedEvidence.evidenceStatus}
                  </span>
                </div>
                {selectedEvidence.aiSystemName && (
                  <div className="col-span-2">
                    <span className="text-slate-500 block text-[11px]">Related AI System</span>
                    <span className="font-semibold text-slate-800">{selectedEvidence.aiSystemName}</span>
                  </div>
                )}
              </div>

              {selectedEvidence.metadata && Object.keys(selectedEvidence.metadata).length > 0 && (
                <div className="space-y-1.5">
                  <h4 className="font-bold text-slate-800">GitHub Source Metadata</h4>
                  <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg overflow-hidden">
                    {Object.entries(selectedEvidence.metadata).map(([k, v]) => (
                      <div key={k} className="px-3 py-2 flex items-center justify-between gap-4 bg-white">
                        <span className="font-medium text-slate-500">{k}</span>
                        <span className="font-mono text-[11px] text-slate-800 text-right break-all">
                          {v === null || v === undefined ? '—' : String(v)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                <a
                  href={selectedEvidence.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold"
                >
                  Open Original GitHub URL
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <button
                  type="button"
                  onClick={() => setSelectedEvidence(null)}
                  className="px-4 py-2 rounded-lg border border-slate-200 text-slate-700 font-semibold hover:bg-slate-50 cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
