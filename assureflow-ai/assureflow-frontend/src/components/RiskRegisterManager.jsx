import React, { useEffect, useState } from 'react';
import {
  ClipboardList,
  Plus,
  Search,
  Eye,
  Pencil,
  Trash2,
  X,
  CheckCircle2,
  AlertCircle,
  Loader2,
  AlertTriangle,
  ShieldCheck,
  Clock,
} from 'lucide-react';
import {
  getAiSystems,
  getRiskRegisterItems,
  createRiskRegisterItem,
  updateRiskRegisterItem,
  deleteRiskRegisterItem,
} from '../services/api';

const RISK_CATEGORIES = [
  'PRIVACY',
  'SECURITY',
  'BIAS_FAIRNESS',
  'HALLUCINATION',
  'THIRD_PARTY',
  'COMPLIANCE',
  'OPERATIONAL',
  'GENERAL',
];

const SEVERITY_BADGES = {
  CRITICAL: 'bg-rose-50 text-rose-700 border-rose-200',
  HIGH: 'bg-orange-50 text-orange-700 border-orange-200',
  MEDIUM: 'bg-amber-50 text-amber-700 border-amber-200',
  LOW: 'bg-emerald-50 text-emerald-700 border-emerald-200',
};

const STATUS_BADGES = {
  OPEN: 'bg-rose-50 text-rose-700 border-rose-200',
  IN_PROGRESS: 'bg-blue-50 text-blue-700 border-blue-200',
  MITIGATED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  CLOSED: 'bg-zinc-100 text-zinc-600 border-zinc-200',
};

const INITIAL_FORM = {
  riskTitle: '',
  description: '',
  aiSystemId: '',
  riskCategory: 'SECURITY',
  severity: 'HIGH',
  owner: '',
  mitigationPlan: '',
  status: 'OPEN',
  identifiedDate: '',
  dueDate: '',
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

export function RiskRegisterManager({ onDataChange }) {
  const [risks, setRisks] = useState([]);
  const [kpiCounts, setKpiCounts] = useState({ total: 0, critical: 0, open: 0, mitigated: 0 });
  const [systems, setSystems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [severityFilter, setSeverityFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');

  // Create / Edit Modal
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  // Detail & Delete Modals
  const [detailTarget, setDetailTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = async (
    filters = {
      query: searchQuery,
      severity: severityFilter,
      status: statusFilter,
      riskCategory: categoryFilter,
    }
  ) => {
    try {
      setLoading(true);
      setError(null);
      const [filteredRisks, allRisks, sysList] = await Promise.all([
        getRiskRegisterItems(filters),
        getRiskRegisterItems({}),
        getAiSystems(),
      ]);
      setRisks(filteredRisks);
      setSystems(sysList);
      setKpiCounts({
        total: allRisks.length,
        critical: allRisks.filter((r) => r.severity === 'CRITICAL').length,
        open: allRisks.filter((r) => r.status === 'OPEN').length,
        mitigated: allRisks.filter((r) => r.status === 'MITIGATED').length,
      });
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load Risk Register from backend.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData({
      query: searchQuery,
      severity: severityFilter,
      status: statusFilter,
      riskCategory: categoryFilter,
    });
  }, [severityFilter, statusFilter, categoryFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    loadData({
      query: searchQuery,
      severity: severityFilter,
      status: statusFilter,
      riskCategory: categoryFilter,
    });
  };

  const openCreateModal = () => {
    setEditingId(null);
    setForm(INITIAL_FORM);
    setFormErrors({});
    setIsFormOpen(true);
  };

  const openEditModal = (item) => {
    setEditingId(item.id);
    setForm({
      riskTitle: item.riskTitle || '',
      description: item.description || '',
      aiSystemId: item.aiSystemId ? String(item.aiSystemId) : '',
      riskCategory: item.riskCategory || 'GENERAL',
      severity: item.severity || 'MEDIUM',
      owner: item.owner || '',
      mitigationPlan: item.mitigationPlan || '',
      status: item.status || 'OPEN',
      identifiedDate: item.identifiedDate || '',
      dueDate: item.dueDate || '',
    });
    setFormErrors({});
    setIsFormOpen(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    const clientErrors = {};
    if (!form.riskTitle.trim()) clientErrors.riskTitle = 'Risk title is required';
    if (!form.owner.trim()) clientErrors.owner = 'Risk owner is required';
    if (!form.riskCategory.trim()) clientErrors.riskCategory = 'Risk category is required';
    if (form.identifiedDate && form.dueDate && form.dueDate < form.identifiedDate) {
      clientErrors.dueDate = 'Due date cannot be earlier than identified date';
    }

    if (Object.keys(clientErrors).length > 0) {
      setFormErrors(clientErrors);
      return;
    }

    const payload = {
      riskTitle: form.riskTitle.trim(),
      description: form.description.trim() || null,
      aiSystemId: form.aiSystemId ? Number(form.aiSystemId) : null,
      riskCategory: form.riskCategory,
      severity: form.severity,
      owner: form.owner.trim(),
      mitigationPlan: form.mitigationPlan.trim() || null,
      status: form.status,
      identifiedDate: form.identifiedDate || null,
      dueDate: form.dueDate || null,
    };

    try {
      setSubmitting(true);
      setFormErrors({});
      setError(null);
      if (editingId) {
        await updateRiskRegisterItem(editingId, payload);
        setSuccessMsg(`Updated risk "${payload.riskTitle}" successfully.`);
      } else {
        await createRiskRegisterItem(payload);
        setSuccessMsg(`Created risk "${payload.riskTitle}" successfully.`);
      }
      setIsFormOpen(false);
      await loadData();
      if (onDataChange) onDataChange();
    } catch (err) {
      const serverErrors = err?.response?.data?.errors;
      const generalMsg = extractErrorMessage(err, 'Failed to save risk register item.');
      if (serverErrors && typeof serverErrors === 'object') {
        setFormErrors({ ...serverErrors, _general: generalMsg });
      } else {
        setFormErrors({ _general: generalMsg });
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      setError(null);
      await deleteRiskRegisterItem(deleteTarget.id);
      setSuccessMsg(`Deleted "${deleteTarget.riskTitle}" from Risk Register.`);
      setDeleteTarget(null);
      await loadData();
      if (onDataChange) onDataChange();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to delete risk register item.'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">AI Risk Register</h2>
          <p className="text-xs text-slate-500">
            Track identified AI risks, assigned owners, mitigation plans, target due dates, and closure status.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-2xs transition-colors cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Add Risk Item
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs flex items-center justify-between">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Total Risks</div>
            <div className="text-2xl font-bold text-slate-900 mt-1">{kpiCounts.total}</div>
          </div>
          <div className="w-9 h-9 rounded-lg bg-[#0b1b36] text-white flex items-center justify-center">
            <ClipboardList className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs flex items-center justify-between">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Critical Risks</div>
            <div className="text-2xl font-bold text-rose-700 mt-1">{kpiCounts.critical}</div>
          </div>
          <div className="w-9 h-9 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 flex items-center justify-center">
            <AlertTriangle className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs flex items-center justify-between">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Open Risks</div>
            <div className="text-2xl font-bold text-amber-700 mt-1">{kpiCounts.open}</div>
          </div>
          <div className="w-9 h-9 rounded-lg bg-amber-50 text-amber-700 border border-amber-200 flex items-center justify-center">
            <Clock className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs flex items-center justify-between">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Mitigated Risks</div>
            <div className="text-2xl font-bold text-emerald-700 mt-1">{kpiCounts.mitigated}</div>
          </div>
          <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center justify-center">
            <ShieldCheck className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* Feedback Banners */}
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

      {/* Search & Filters */}
      <form
        onSubmit={handleSearchSubmit}
        className="bg-white rounded-xl border border-slate-200 p-3.5 shadow-2xs flex flex-col lg:flex-row gap-3 text-xs"
      >
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by risk title, description, or owner..."
            className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-600"
          />
        </div>

        <select
          value={severityFilter}
          onChange={(e) => setSeverityFilter(e.target.value)}
          className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800"
        >
          <option value="ALL">All Severities</option>
          <option value="CRITICAL">CRITICAL</option>
          <option value="HIGH">HIGH</option>
          <option value="MEDIUM">MEDIUM</option>
          <option value="LOW">LOW</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800"
        >
          <option value="ALL">All Statuses</option>
          <option value="OPEN">OPEN</option>
          <option value="IN_PROGRESS">IN PROGRESS</option>
          <option value="MITIGATED">MITIGATED</option>
          <option value="CLOSED">CLOSED</option>
        </select>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800"
        >
          <option value="ALL">All Categories</option>
          {RISK_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat.replace(/_/g, ' ')}
            </option>
          ))}
        </select>

        <button
          type="submit"
          className="px-4 py-2 rounded-lg bg-[#0b1b36] hover:bg-slate-800 text-white font-semibold cursor-pointer shrink-0"
        >
          Search
        </button>
      </form>

      {/* Risk Register Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        {loading ? (
          <div className="py-12 flex flex-col items-center justify-center gap-2 text-xs text-slate-500">
            <Loader2 className="w-6 h-6 text-blue-600 animate-spin" />
            <span>Loading Risk Register from MySQL...</span>
          </div>
        ) : risks.length === 0 ? (
          <div className="py-12 px-5 text-center space-y-3">
            <ClipboardList className="w-8 h-8 text-slate-300 mx-auto" />
            <div>
              <p className="text-sm font-semibold text-slate-800">No risk register items found</p>
              <p className="text-xs text-slate-500 mt-0.5">
                Log an identified AI risk to assign an owner, mitigation plan, and target due date.
              </p>
            </div>
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Add First Risk Item
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                  <th className="py-3 px-4">Risk Title & AI System</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Severity</th>
                  <th className="py-3 px-4">Owner</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Due Date</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {risks.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-4 max-w-xs">
                      <div className="font-bold text-slate-900 line-clamp-1">{item.riskTitle}</div>
                      <div className="text-[11px] text-slate-500">
                        {item.aiSystemName || 'General / Cross-System'}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-700 font-medium whitespace-nowrap">
                      {item.riskCategory?.replace(/_/g, ' ')}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                          SEVERITY_BADGES[item.severity] || 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {item.severity}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-700">{item.owner}</td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold border whitespace-nowrap ${
                          STATUS_BADGES[item.status] || 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {item.status?.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 font-mono text-[11px] whitespace-nowrap">
                      {item.dueDate || '—'}
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setDetailTarget(item)}
                          className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-blue-700 hover:bg-blue-50 cursor-pointer"
                          title="View Details"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(item)}
                          className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-blue-700 hover:bg-blue-50 cursor-pointer"
                          title="Edit Risk"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(item)}
                          className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-rose-700 hover:bg-rose-50 cursor-pointer"
                          title="Delete Risk"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create / Edit Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-2xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-slate-200 shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">
                {editingId ? 'Edit Risk Register Item' : 'Create Risk Register Item'}
              </h3>
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="p-6 space-y-4 text-xs">
              {formErrors._general && (
                <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700">
                  {formErrors._general}
                </div>
              )}

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Risk Title *</label>
                <input
                  type="text"
                  value={form.riskTitle}
                  onChange={(e) => setForm({ ...form, riskTitle: e.target.value })}
                  placeholder="e.g. Unmasked PII in LLM Support Prompts"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                />
                {formErrors.riskTitle && <p className="text-rose-600 mt-1 text-[11px]">{formErrors.riskTitle}</p>}
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Detailed Description</label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Describe the risk scenario, root cause, and potential impact..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Related AI System (Optional)</label>
                  <select
                    value={form.aiSystemId}
                    onChange={(e) => setForm({ ...form, aiSystemId: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                  >
                    <option value="">General / Cross-System</option>
                    {systems.map((sys) => (
                      <option key={sys.id} value={sys.id}>
                        {sys.systemName}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Risk Owner *</label>
                  <input
                    type="text"
                    value={form.owner}
                    onChange={(e) => setForm({ ...form, owner: e.target.value })}
                    placeholder="e.g. Platform Security Lead"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                  />
                  {formErrors.owner && <p className="text-rose-600 mt-1 text-[11px]">{formErrors.owner}</p>}
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Risk Category *</label>
                  <select
                    value={form.riskCategory}
                    onChange={(e) => setForm({ ...form, riskCategory: e.target.value })}
                    className="w-full px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                  >
                    {RISK_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat.replace(/_/g, ' ')}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Severity *</label>
                  <select
                    value={form.severity}
                    onChange={(e) => setForm({ ...form, severity: e.target.value })}
                    className="w-full px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                  >
                    <option value="LOW">LOW</option>
                    <option value="MEDIUM">MEDIUM</option>
                    <option value="HIGH">HIGH</option>
                    <option value="CRITICAL">CRITICAL</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Status *</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="w-full px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                  >
                    <option value="OPEN">OPEN</option>
                    <option value="IN_PROGRESS">IN PROGRESS</option>
                    <option value="MITIGATED">MITIGATED</option>
                    <option value="CLOSED">CLOSED</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Mitigation Plan</label>
                <textarea
                  rows={2}
                  value={form.mitigationPlan}
                  onChange={(e) => setForm({ ...form, mitigationPlan: e.target.value })}
                  placeholder="Describe concrete remediation steps and verification criteria..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Identified Date</label>
                  <input
                    type="date"
                    value={form.identifiedDate}
                    onChange={(e) => setForm({ ...form, identifiedDate: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Target Due Date</label>
                  <input
                    type="date"
                    value={form.dueDate}
                    onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                  />
                  {formErrors.dueDate && <p className="text-rose-600 mt-1 text-[11px]">{formErrors.dueDate}</p>}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-200 text-slate-700 font-semibold hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold cursor-pointer disabled:opacity-50"
                >
                  {submitting ? 'Saving...' : editingId ? 'Save Changes' : 'Create Risk'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {detailTarget && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-2xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-slate-200 shadow-xl w-full max-w-xl max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">Risk Register Details</h3>
              <button
                type="button"
                onClick={() => setDetailTarget(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4 text-xs">
              <div>
                <div className="text-sm font-bold text-slate-900">{detailTarget.riskTitle}</div>
                <p className="text-slate-600 mt-1 leading-relaxed">
                  {detailTarget.description || 'No detailed description recorded.'}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 p-3.5 rounded-lg bg-slate-50 border border-slate-200">
                <div>
                  <span className="text-[11px] text-slate-500 block">Severity</span>
                  <span className="font-bold text-slate-900">{detailTarget.severity}</span>
                </div>
                <div>
                  <span className="text-[11px] text-slate-500 block">Status</span>
                  <span className="font-bold text-slate-900">{detailTarget.status?.replace(/_/g, ' ')}</span>
                </div>
                <div>
                  <span className="text-[11px] text-slate-500 block">Category</span>
                  <span className="font-semibold text-slate-800">{detailTarget.riskCategory?.replace(/_/g, ' ')}</span>
                </div>
                <div>
                  <span className="text-[11px] text-slate-500 block">Owner</span>
                  <span className="font-semibold text-slate-800">{detailTarget.owner}</span>
                </div>
                <div>
                  <span className="text-[11px] text-slate-500 block">Related AI System</span>
                  <span className="font-semibold text-slate-800">
                    {detailTarget.aiSystemName || 'General / Cross-System'}
                  </span>
                </div>
                <div>
                  <span className="text-[11px] text-slate-500 block">Identified / Due Date</span>
                  <span className="font-mono text-[11px] text-slate-800">
                    {detailTarget.identifiedDate || '—'} → {detailTarget.dueDate || '—'}
                  </span>
                </div>
              </div>

              <div>
                <h4 className="font-bold text-slate-800 mb-1">Mitigation Plan</h4>
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-slate-700 whitespace-pre-wrap leading-relaxed">
                  {detailTarget.mitigationPlan || 'No mitigation plan recorded yet.'}
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                <span>
                  Updated: {detailTarget.updatedAt ? new Date(detailTarget.updatedAt).toLocaleString() : '—'}
                </span>
                <button
                  type="button"
                  onClick={() => setDetailTarget(null)}
                  className="px-4 py-2 rounded-lg border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-2xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-slate-200 shadow-xl w-full max-w-md p-6 space-y-4">
            <h3 className="text-sm font-bold text-slate-900">Confirm Deletion</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Are you sure you want to delete <strong>{deleteTarget.riskTitle}</strong> from the Risk Register? This
              action cannot be undone.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
                className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={deleting}
                className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                {deleting ? 'Deleting...' : 'Delete Risk'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
