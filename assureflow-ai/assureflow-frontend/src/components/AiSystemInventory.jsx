import React, { useEffect, useState } from 'react';
import {
  Cpu,
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Database,
} from 'lucide-react';
import {
  getAiSystems,
  createAiSystem,
  updateAiSystem,
  deleteAiSystem,
} from '../services/api';

const INITIAL_FORM = {
  systemName: '',
  provider: '',
  businessPurpose: '',
  businessOwner: '',
  dataClassification: 'INTERNAL',
  dataProcessed: '',
  riskCategory: 'MEDIUM',
  humanOversight: 'HUMAN_IN_THE_LOOP',
  deploymentStatus: 'PILOT',
  lastReviewDate: '',
};

const RISK_BADGE_CLASSES = {
  CRITICAL: 'bg-rose-50 text-rose-700 border-rose-200',
  HIGH: 'bg-orange-50 text-orange-700 border-orange-200',
  MEDIUM: 'bg-amber-50 text-amber-700 border-amber-200',
  LOW: 'bg-emerald-50 text-emerald-700 border-emerald-200',
};

const STATUS_BADGE_CLASSES = {
  PRODUCTION: 'bg-blue-50 text-blue-700 border-blue-200',
  PILOT: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  PROPOSED: 'bg-slate-100 text-slate-700 border-slate-200',
  RETIRED: 'bg-zinc-100 text-zinc-500 border-zinc-200',
};

const COMPLIANCE_BADGE_CLASSES = {
  COMPLIANT: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  NON_COMPLIANT: 'bg-rose-50 text-rose-700 border-rose-200',
  UNDER_REVIEW: 'bg-amber-50 text-amber-700 border-amber-200',
  NOT_ASSESSED: 'bg-slate-100 text-slate-600 border-slate-200',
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

export function AiSystemInventory({ onDataChange }) {
  const [systems, setSystems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [riskFilter, setRiskFilter] = useState('ALL');

  // Form Modal
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  // Delete Confirmation Modal
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadSystems = async (q = searchQuery, r = riskFilter) => {
    try {
      setLoading(true);
      setError(null);
      const data = await getAiSystems(q, r);
      setSystems(data);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load AI systems from backend.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSystems('', riskFilter);
  }, [riskFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    loadSystems(searchQuery, riskFilter);
  };

  const openCreateModal = () => {
    setEditingId(null);
    setForm(INITIAL_FORM);
    setFormErrors({});
    setIsFormOpen(true);
  };

  const openEditModal = (system) => {
    setEditingId(system.id);
    setForm({
      systemName: system.systemName || '',
      provider: system.provider || '',
      businessPurpose: system.businessPurpose || '',
      businessOwner: system.businessOwner || '',
      dataClassification: system.dataClassification || 'INTERNAL',
      dataProcessed: system.dataProcessed || '',
      riskCategory: system.riskCategory || 'MEDIUM',
      humanOversight: system.humanOversight || 'HUMAN_IN_THE_LOOP',
      deploymentStatus: system.deploymentStatus || 'PILOT',
      lastReviewDate: system.lastReviewDate || '',
    });
    setFormErrors({});
    setIsFormOpen(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    const clientErrors = {};
    if (!form.systemName.trim()) clientErrors.systemName = 'System name is required';
    if (!form.provider.trim()) clientErrors.provider = 'Provider is required';
    if (!form.businessPurpose.trim()) clientErrors.businessPurpose = 'Business purpose is required';
    if (!form.businessOwner.trim()) clientErrors.businessOwner = 'Business owner is required';

    if (Object.keys(clientErrors).length > 0) {
      setFormErrors(clientErrors);
      return;
    }

    const payload = {
      ...form,
      lastReviewDate: form.lastReviewDate || null,
    };

    try {
      setSubmitting(true);
      setFormErrors({});
      setError(null);
      if (editingId) {
        await updateAiSystem(editingId, payload);
        setSuccessMsg(`Updated "${form.systemName}" successfully.`);
      } else {
        await createAiSystem(payload);
        setSuccessMsg(`Registered "${form.systemName}" successfully.`);
      }
      setIsFormOpen(false);
      await loadSystems(searchQuery, riskFilter);
      if (onDataChange) onDataChange();
    } catch (err) {
      const serverErrors = err?.response?.data?.errors;
      const generalMsg = extractErrorMessage(err, 'Failed to save AI system.');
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
      await deleteAiSystem(deleteTarget.id);
      setSuccessMsg(`Deleted "${deleteTarget.systemName}" from inventory.`);
      setDeleteTarget(null);
      await loadSystems(searchQuery, riskFilter);
      if (onDataChange) onDataChange();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to delete AI system.'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header & Primary Action */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">AI System Inventory</h2>
          <p className="text-xs text-slate-500">
            Register, classify, and track enterprise AI models across risk tiers and oversight controls.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-2xs transition-colors cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Register AI System
        </button>
      </div>

      {/* Feedback Banners */}
      {successMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-medium">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{successMsg}</span>
          </div>
          <button
            type="button"
            onClick={() => setSuccessMsg(null)}
            className="text-emerald-700 hover:text-emerald-900 cursor-pointer"
          >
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
          <button
            type="button"
            onClick={() => setError(null)}
            className="text-rose-700 hover:text-rose-900 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Search & Risk Category Filter */}
      <form
        onSubmit={handleSearchSubmit}
        className="bg-white rounded-xl border border-slate-200 p-3.5 shadow-2xs flex flex-col sm:flex-row gap-3"
      >
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by system name, provider, or business owner..."
            className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-600"
          />
        </div>

        <select
          value={riskFilter}
          onChange={(e) => setRiskFilter(e.target.value)}
          className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-700 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-600"
        >
          <option value="ALL">All Risk Categories</option>
          <option value="CRITICAL">Critical Risk</option>
          <option value="HIGH">High Risk</option>
          <option value="MEDIUM">Medium Risk</option>
          <option value="LOW">Low Risk</option>
        </select>

        <button
          type="submit"
          className="px-4 py-2 rounded-lg bg-[#0b1b36] hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer shrink-0"
        >
          Search
        </button>
      </form>

      {/* Inventory Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        {loading ? (
          <div className="py-12 flex flex-col items-center justify-center gap-2 text-xs text-slate-500">
            <Loader2 className="w-6 h-6 text-blue-600 animate-spin" />
            <span>Loading AI System Inventory from MySQL...</span>
          </div>
        ) : systems.length === 0 ? (
          <div className="py-12 px-5 text-center space-y-3">
            <Database className="w-8 h-8 text-slate-300 mx-auto" />
            <div>
              <p className="text-sm font-semibold text-slate-800">No AI systems found</p>
              <p className="text-xs text-slate-500 mt-0.5">
                Register an AI system to start tracking governance, risk tier, and oversight controls.
              </p>
            </div>
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Register First AI System
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                  <th className="py-3 px-4">AI System & Purpose</th>
                  <th className="py-3 px-4">Provider & Owner</th>
                  <th className="py-3 px-4">Data & Oversight</th>
                  <th className="py-3 px-4">Risk Tier</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Compliance</th>
                  <th className="py-3 px-4">Last Review</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {systems.map((sys) => (
                  <tr key={sys.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-4 max-w-xs">
                      <div className="font-bold text-slate-900 flex items-center gap-1.5">
                        <Cpu className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                        <span>{sys.systemName}</span>
                      </div>
                      <p className="text-[11px] text-slate-500 line-clamp-2 mt-0.5">
                        {sys.businessPurpose}
                      </p>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-800">{sys.provider}</div>
                      <div className="text-[11px] text-slate-500">{sys.businessOwner}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-medium text-slate-700">{sys.dataClassification}</div>
                      <div className="text-[11px] text-slate-500">
                        {sys.humanOversight?.replace(/_/g, ' ')}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                          RISK_BADGE_CLASSES[sys.riskCategory] || 'bg-slate-100 text-slate-700 border-slate-200'
                        }`}
                      >
                        {sys.riskCategory}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                          STATUS_BADGE_CLASSES[sys.deploymentStatus] || 'bg-slate-100 text-slate-700 border-slate-200'
                        }`}
                      >
                        {sys.deploymentStatus}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold border whitespace-nowrap ${
                          COMPLIANCE_BADGE_CLASSES[sys.complianceStatus] || 'bg-slate-100 text-slate-600 border-slate-200'
                        }`}
                      >
                        {(sys.complianceStatus || 'NOT_ASSESSED').replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap font-mono text-[11px]">
                      {sys.lastReviewDate || '—'}
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditModal(sys)}
                          className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-blue-700 hover:border-blue-200 hover:bg-blue-50 cursor-pointer"
                          title="Edit AI System"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(sys)}
                          className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-rose-700 hover:border-rose-200 hover:bg-rose-50 cursor-pointer"
                          title="Delete AI System"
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
                {editingId ? 'Edit AI System' : 'Register New AI System'}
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

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">System Name *</label>
                  <input
                    type="text"
                    value={form.systemName}
                    onChange={(e) => setForm({ ...form, systemName: e.target.value })}
                    placeholder="e.g. Candidate Screening Assistant"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                  />
                  {formErrors.systemName && (
                    <p className="text-rose-600 mt-1 text-[11px]">{formErrors.systemName}</p>
                  )}
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">AI Provider *</label>
                  <input
                    type="text"
                    value={form.provider}
                    onChange={(e) => setForm({ ...form, provider: e.target.value })}
                    placeholder="e.g. Google Gemini, OpenAI, Internal"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                  />
                  {formErrors.provider && (
                    <p className="text-rose-600 mt-1 text-[11px]">{formErrors.provider}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Business Purpose *</label>
                <textarea
                  rows={2}
                  value={form.businessPurpose}
                  onChange={(e) => setForm({ ...form, businessPurpose: e.target.value })}
                  placeholder="Describe the business function and decision impact..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                />
                {formErrors.businessPurpose && (
                  <p className="text-rose-600 mt-1 text-[11px]">{formErrors.businessPurpose}</p>
                )}
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Business Owner *</label>
                  <input
                    type="text"
                    value={form.businessOwner}
                    onChange={(e) => setForm({ ...form, businessOwner: e.target.value })}
                    placeholder="e.g. People Operations"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                  />
                  {formErrors.businessOwner && (
                    <p className="text-rose-600 mt-1 text-[11px]">{formErrors.businessOwner}</p>
                  )}
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Data Classification *</label>
                  <select
                    value={form.dataClassification}
                    onChange={(e) => setForm({ ...form, dataClassification: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                  >
                    <option value="PUBLIC">PUBLIC</option>
                    <option value="INTERNAL">INTERNAL</option>
                    <option value="CONFIDENTIAL">CONFIDENTIAL</option>
                    <option value="RESTRICTED">RESTRICTED</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Data Processed</label>
                <input
                  type="text"
                  value={form.dataProcessed}
                  onChange={(e) => setForm({ ...form, dataProcessed: e.target.value })}
                  placeholder="e.g. PII, financial records, telemetry logs"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Risk Category *</label>
                  <select
                    value={form.riskCategory}
                    onChange={(e) => setForm({ ...form, riskCategory: e.target.value })}
                    className="w-full px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                  >
                    <option value="LOW">LOW</option>
                    <option value="MEDIUM">MEDIUM</option>
                    <option value="HIGH">HIGH</option>
                    <option value="CRITICAL">CRITICAL</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Human Oversight *</label>
                  <select
                    value={form.humanOversight}
                    onChange={(e) => setForm({ ...form, humanOversight: e.target.value })}
                    className="w-full px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                  >
                    <option value="HUMAN_IN_THE_LOOP">HUMAN IN THE LOOP</option>
                    <option value="HUMAN_ON_THE_LOOP">HUMAN ON THE LOOP</option>
                    <option value="HUMAN_IN_COMMAND">HUMAN IN COMMAND</option>
                    <option value="AUTOMATED">FULLY AUTOMATED</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Status *</label>
                  <select
                    value={form.deploymentStatus}
                    onChange={(e) => setForm({ ...form, deploymentStatus: e.target.value })}
                    className="w-full px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                  >
                    <option value="PROPOSED">PROPOSED</option>
                    <option value="PILOT">PILOT</option>
                    <option value="PRODUCTION">PRODUCTION</option>
                    <option value="RETIRED">RETIRED</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Last Review Date</label>
                  <input
                    type="date"
                    value={form.lastReviewDate}
                    onChange={(e) => setForm({ ...form, lastReviewDate: e.target.value })}
                    className="w-full px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                  />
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
                  {submitting ? 'Saving...' : editingId ? 'Save Changes' : 'Register System'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-2xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-slate-200 shadow-xl w-full max-w-md p-6 space-y-4">
            <h3 className="text-sm font-bold text-slate-900">Confirm Deletion</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Are you sure you want to delete <strong>{deleteTarget.systemName}</strong> from the AI System Inventory? This action cannot be undone.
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
                {deleting ? 'Deleting...' : 'Delete System'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
