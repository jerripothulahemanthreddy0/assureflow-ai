import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ShieldAlert,
  ClipboardCheck,
  Eye,
  Pencil,
  X,
  UserCheck,
  Cpu,
} from 'lucide-react';
import {
  getAiSystems,
  getRiskAssessments,
  createRiskAssessment,
  updateRiskAssessment,
  reviewRiskAssessment,
} from '../services/api';

const CATEGORIES = [
  {
    key: 'privacy',
    scoreField: 'privacyScore',
    notesField: 'privacyNotes',
    label: 'Privacy Risk',
    weight: '25%',
    placeholder: 'Note PII exposure, retention limits, consent, or access controls...',
  },
  {
    key: 'security',
    scoreField: 'securityScore',
    notesField: 'securityNotes',
    label: 'Security Risk',
    weight: '25%',
    placeholder: 'Note authentication, encryption, prompt injection, or API hardening...',
  },
  {
    key: 'bias',
    scoreField: 'biasScore',
    notesField: 'biasNotes',
    label: 'Bias & Fairness Risk',
    weight: '20%',
    placeholder: 'Note demographic skew, dataset balance, or fairness testing...',
  },
  {
    key: 'hallucination',
    scoreField: 'hallucinationScore',
    notesField: 'hallucinationNotes',
    label: 'Hallucination Risk',
    weight: '20%',
    placeholder: 'Note grounding, output validation, or human-in-the-loop checks...',
  },
  {
    key: 'thirdParty',
    scoreField: 'thirdPartyScore',
    notesField: 'thirdPartyNotes',
    label: 'Third-Party Risk',
    weight: '10%',
    placeholder: 'Note vendor DPAs, model hosting SLAs, or sub-processor controls...',
  },
];

const SEVERITY_BADGES = {
  LOW: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  MEDIUM: 'bg-amber-50 text-amber-700 border-amber-200',
  HIGH: 'bg-orange-50 text-orange-700 border-orange-200',
  CRITICAL: 'bg-rose-50 text-rose-700 border-rose-200',
};

const REVIEW_BADGES = {
  PENDING_REVIEW: 'bg-slate-100 text-slate-700 border-slate-200',
  APPROVED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  REQUIRES_CHANGES: 'bg-rose-50 text-rose-700 border-rose-200',
};

const INITIAL_FORM = {
  aiSystemId: '',
  assessmentTitle: '',
  privacyScore: 3,
  securityScore: 3,
  biasScore: 3,
  hallucinationScore: 3,
  thirdPartyScore: 3,
  privacyNotes: '',
  securityNotes: '',
  biasNotes: '',
  hallucinationNotes: '',
  thirdPartyNotes: '',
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

export function RiskAssessmentEngine({ onDataChange }) {
  const [systems, setSystems] = useState([]);
  const [assessments, setAssessments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  const [form, setForm] = useState(INITIAL_FORM);
  const [editingId, setEditingId] = useState(null);
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const [selectedAssessment, setSelectedAssessment] = useState(null);
  const [reviewForm, setReviewForm] = useState({ reviewedBy: '', reviewerComments: '' });
  const [reviewError, setReviewError] = useState(null);
  const [reviewSubmitting, setReviewSubmitting] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [systemsData, assessmentsData] = await Promise.all([
        getAiSystems(),
        getRiskAssessments(),
      ]);
      setSystems(systemsData);
      setAssessments(assessmentsData);
      setForm((prev) => ({
        ...prev,
        aiSystemId: prev.aiSystemId || (systemsData[0]?.id ? String(systemsData[0].id) : ''),
      }));
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load AI systems and risk assessments.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const clientErrors = {};
    if (!form.aiSystemId) {
      clientErrors.aiSystemId = 'Please select an AI system to assess.';
    }
    for (const cat of CATEGORIES) {
      const val = Number(form[cat.scoreField]);
      if (!Number.isInteger(val) || val < 1 || val > 5) {
        clientErrors[cat.scoreField] = `${cat.label} score must be between 1 and 5.`;
      }
    }

    if (Object.keys(clientErrors).length > 0) {
      setFormErrors(clientErrors);
      return;
    }

    const payload = {
      aiSystemId: Number(form.aiSystemId),
      assessmentTitle: form.assessmentTitle.trim() || null,
      privacyScore: Number(form.privacyScore),
      securityScore: Number(form.securityScore),
      biasScore: Number(form.biasScore),
      hallucinationScore: Number(form.hallucinationScore),
      thirdPartyScore: Number(form.thirdPartyScore),
      privacyNotes: form.privacyNotes.trim() || null,
      securityNotes: form.securityNotes.trim() || null,
      biasNotes: form.biasNotes.trim() || null,
      hallucinationNotes: form.hallucinationNotes.trim() || null,
      thirdPartyNotes: form.thirdPartyNotes.trim() || null,
    };

    try {
      setSubmitting(true);
      setFormErrors({});
      setError(null);
      let saved;
      if (editingId) {
        saved = await updateRiskAssessment(editingId, payload);
        setSuccessMsg(`Updated assessment "${saved.assessmentTitle}" (Score: ${saved.totalRiskScore}, Severity: ${saved.riskSeverity}).`);
        setEditingId(null);
      } else {
        saved = await createRiskAssessment(payload);
        setSuccessMsg(`Created assessment "${saved.assessmentTitle}" (Score: ${saved.totalRiskScore}, Severity: ${saved.riskSeverity}).`);
      }
      setSelectedAssessment(saved);
      setForm((prev) => ({ ...INITIAL_FORM, aiSystemId: prev.aiSystemId }));
      await loadData();
      if (onDataChange) onDataChange();
    } catch (err) {
      const serverErrors = err?.response?.data?.errors;
      const generalMsg = extractErrorMessage(err, 'Failed to submit risk assessment.');
      if (serverErrors && typeof serverErrors === 'object') {
        setFormErrors({ ...serverErrors, _general: generalMsg });
      } else {
        setFormErrors({ _general: generalMsg });
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (assessment) => {
    setEditingId(assessment.id);
    setForm({
      aiSystemId: String(assessment.aiSystemId || ''),
      assessmentTitle: assessment.assessmentTitle || '',
      privacyScore: assessment.privacyScore ?? 3,
      securityScore: assessment.securityScore ?? 3,
      biasScore: assessment.biasScore ?? 3,
      hallucinationScore: assessment.hallucinationScore ?? 3,
      thirdPartyScore: assessment.thirdPartyScore ?? 3,
      privacyNotes: assessment.privacyNotes || '',
      securityNotes: assessment.securityNotes || '',
      biasNotes: assessment.biasNotes || '',
      hallucinationNotes: assessment.hallucinationNotes || '',
      thirdPartyNotes: assessment.thirdPartyNotes || '',
    });
    setFormErrors({});
    setSelectedAssessment(null);
  };

  const handleReviewSubmit = async (decision) => {
    if (!selectedAssessment) return;
    if (!reviewForm.reviewedBy.trim()) {
      setReviewError('Reviewer identity is required.');
      return;
    }
    if (!reviewForm.reviewerComments.trim()) {
      setReviewError('Reviewer comments are required.');
      return;
    }

    try {
      setReviewSubmitting(true);
      setReviewError(null);
      const updated = await reviewRiskAssessment(selectedAssessment.id, {
        reviewedBy: reviewForm.reviewedBy.trim(),
        reviewerComments: reviewForm.reviewerComments.trim(),
        decision,
      });
      setSelectedAssessment(updated);
      setSuccessMsg(`Assessment marked as ${updated.assessmentStatus.replace(/_/g, ' ')} by ${updated.reviewedBy}.`);
      setReviewForm({ reviewedBy: '', reviewerComments: '' });
      await loadData();
      if (onDataChange) onDataChange();
    } catch (err) {
      setReviewError(extractErrorMessage(err, 'Failed to record review decision.'));
    } finally {
      setReviewSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 py-14 flex flex-col items-center justify-center gap-2 text-xs text-slate-500">
        <Loader2 className="w-6 h-6 text-blue-600 animate-spin" />
        <span>Loading AI Risk Assessment Engine...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-slate-900">AI Risk Assessment Engine</h2>
          <p className="text-xs text-slate-500">
            Evaluate registered AI systems across 5 weighted risk categories with server-side scoring and human review.
          </p>
        </div>
        {editingId && (
          <button
            type="button"
            onClick={() => {
              setEditingId(null);
              setForm((prev) => ({ ...INITIAL_FORM, aiSystemId: prev.aiSystemId }));
            }}
            className="text-xs font-semibold text-slate-600 hover:text-slate-900 px-3 py-1.5 rounded-lg border border-slate-200 bg-white cursor-pointer self-start"
          >
            Cancel Editing
          </button>
        )}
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

      {systems.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-10 text-center space-y-2">
          <Cpu className="w-8 h-8 text-slate-300 mx-auto" />
          <p className="text-sm font-semibold text-slate-800">No AI Systems Registered</p>
          <p className="text-xs text-slate-500">
            Register an AI system in the <strong>AI System Inventory</strong> first before running a risk assessment.
          </p>
        </div>
      ) : (
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* Assessment Form */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-7 bg-white rounded-xl border border-slate-200 shadow-2xs p-5 space-y-4 text-xs"
          >
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <ShieldAlert className="w-4 h-4 text-blue-700" />
              <h3 className="text-sm font-bold text-slate-900">
                {editingId ? 'Update & Re-score Risk Assessment' : 'New AI Risk Assessment'}
              </h3>
            </div>

            {formErrors._general && (
              <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700">
                {formErrors._general}
              </div>
            )}

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Registered AI System *</label>
                <select
                  value={form.aiSystemId}
                  onChange={(e) => setForm({ ...form, aiSystemId: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                >
                  <option value="">Select AI System...</option>
                  {systems.map((sys) => (
                    <option key={sys.id} value={sys.id}>
                      {sys.systemName} ({sys.provider})
                    </option>
                  ))}
                </select>
                {formErrors.aiSystemId && (
                  <p className="text-rose-600 mt-1 text-[11px]">{formErrors.aiSystemId}</p>
                )}
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Assessment Title (Optional)</label>
                <input
                  type="text"
                  value={form.assessmentTitle}
                  onChange={(e) => setForm({ ...form, assessmentTitle: e.target.value })}
                  placeholder="Auto-generated if left blank"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                />
              </div>
            </div>

            <div className="space-y-3 pt-1">
              {CATEGORIES.map((cat) => (
                <div key={cat.key} className="p-3.5 rounded-lg bg-slate-50 border border-slate-200/80 space-y-2">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <span className="font-semibold text-slate-800">{cat.label}</span>
                      <span className="ml-2 text-[11px] font-mono text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded-sm border border-blue-200">
                        Weight {cat.weight}
                      </span>
                    </div>
                    <select
                      value={form[cat.scoreField]}
                      onChange={(e) => setForm({ ...form, [cat.scoreField]: Number(e.target.value) })}
                      className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg font-semibold text-slate-800"
                    >
                      <option value={1}>1 — Very Low</option>
                      <option value={2}>2 — Low</option>
                      <option value={3}>3 — Moderate</option>
                      <option value={4}>4 — High</option>
                      <option value={5}>5 — Severe</option>
                    </select>
                  </div>
                  <input
                    type="text"
                    value={form[cat.notesField]}
                    onChange={(e) => setForm({ ...form, [cat.notesField]: e.target.value })}
                    placeholder={cat.placeholder}
                    className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                  />
                  {formErrors[cat.scoreField] && (
                    <p className="text-rose-600 text-[11px]">{formErrors[cat.scoreField]}</p>
                  )}
                </div>
              ))}
            </div>

            <div className="pt-2 flex items-center justify-between gap-3">
              <p className="text-[11px] text-slate-500">
                Total score, severity, and recommendations are calculated server-side.
              </p>
              <button
                type="submit"
                disabled={submitting}
                className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold cursor-pointer disabled:opacity-50 shrink-0"
              >
                {submitting ? 'Calculating...' : editingId ? 'Update & Recalculate' : 'Submit Assessment'}
              </button>
            </div>
          </form>

          {/* Latest / Selected Result Panel */}
          <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 shadow-2xs p-5 space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <ClipboardCheck className="w-4 h-4 text-blue-700" />
                <h3 className="text-sm font-bold text-slate-900">Assessment Output</h3>
              </div>
              {selectedAssessment && (
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                    SEVERITY_BADGES[selectedAssessment.riskSeverity] || 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {selectedAssessment.riskSeverity}
                </span>
              )}
            </div>

            {!selectedAssessment ? (
              <div className="py-10 text-center text-slate-500 space-y-1.5">
                <AlertTriangle className="w-7 h-7 text-slate-300 mx-auto" />
                <p className="font-medium text-slate-700">No assessment selected</p>
                <p>Submit a new assessment or click any row in Assessment History below to inspect and review.</p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                  <div>
                    <div className="text-[11px] uppercase tracking-wider font-semibold text-slate-500">
                      {selectedAssessment.aiSystemName}
                    </div>
                    <div className="text-2xl font-bold text-slate-900 mt-0.5">
                      {Number(selectedAssessment.totalRiskScore).toFixed(2)}{' '}
                      <span className="text-xs font-normal text-slate-500">/ 100</span>
                    </div>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                      REVIEW_BADGES[selectedAssessment.assessmentStatus] || 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {selectedAssessment.assessmentStatus?.replace(/_/g, ' ')}
                  </span>
                </div>

                {/* Category Breakdown */}
                <div className="space-y-2">
                  <h4 className="font-bold text-slate-800">Category-Wise Risk Breakdown</h4>
                  <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg overflow-hidden">
                    {(selectedAssessment.categoryBreakdown || []).map((item) => (
                      <div key={item.category} className="px-3 py-2 flex items-center justify-between bg-white">
                        <div>
                          <span className="font-medium text-slate-800">{item.category}</span>
                          <span className="ml-2 text-[11px] text-slate-500">({item.weightPercent}%)</span>
                        </div>
                        <div className="font-mono text-[11px] text-slate-700">
                          {item.score}/5 → <strong>{Number(item.weightedScore).toFixed(2)} pts</strong>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Mitigation Recommendations */}
                <div className="space-y-1.5">
                  <h4 className="font-bold text-slate-800">Mitigation Recommendations</h4>
                  <pre className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-[11px] text-slate-700 whitespace-pre-wrap font-sans leading-relaxed">
                    {selectedAssessment.mitigationRecommendations}
                  </pre>
                </div>

                {/* Human Review Section */}
                <div className="pt-3 border-t border-slate-200 space-y-3">
                  <div className="flex items-center gap-2">
                    <UserCheck className="w-4 h-4 text-blue-700" />
                    <h4 className="font-bold text-slate-900">Human Review & Sign-Off</h4>
                  </div>

                  {selectedAssessment.reviewedAt && (
                    <div className="p-3 rounded-lg bg-blue-50/70 border border-blue-200 text-[11px] text-slate-700 space-y-1">
                      <div>
                        <strong>Reviewed By:</strong> {selectedAssessment.reviewedBy} (
                        {new Date(selectedAssessment.reviewedAt).toLocaleString()})
                      </div>
                      <div>
                        <strong>Comments:</strong> {selectedAssessment.reviewerComments}
                      </div>
                    </div>
                  )}

                  {reviewError && (
                    <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-[11px]">
                      {reviewError}
                    </div>
                  )}

                  <input
                    type="text"
                    value={reviewForm.reviewedBy}
                    onChange={(e) => setReviewForm({ ...reviewForm, reviewedBy: e.target.value })}
                    placeholder="Reviewer Name / Role (e.g. Jane Doe, GRC Lead)"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                  />
                  <textarea
                    rows={2}
                    value={reviewForm.reviewerComments}
                    onChange={(e) => setReviewForm({ ...reviewForm, reviewerComments: e.target.value })}
                    placeholder="Enter human review rationale and required actions..."
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={reviewSubmitting}
                      onClick={() => handleReviewSubmit('APPROVED')}
                      className="flex-1 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold cursor-pointer disabled:opacity-50"
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      disabled={reviewSubmitting}
                      onClick={() => handleReviewSubmit('REQUIRES_CHANGES')}
                      className="flex-1 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-semibold cursor-pointer disabled:opacity-50"
                    >
                      Request Changes
                    </button>
                  </div>
                  <p className="text-[10px] text-slate-400">
                    Note: Authentication/RBAC is not yet active in Phase 3; reviewer identity is recorded as entered.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Assessment History Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900">Assessment History</h3>
          <span className="text-xs text-slate-500">{assessments.length} recorded</span>
        </div>

        {assessments.length === 0 ? (
          <div className="py-10 text-center text-xs text-slate-500">
            No risk assessments recorded yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                  <th className="py-3 px-4">Assessment Title</th>
                  <th className="py-3 px-4">AI System</th>
                  <th className="py-3 px-4">Total Score</th>
                  <th className="py-3 px-4">Severity</th>
                  <th className="py-3 px-4">Review Status</th>
                  <th className="py-3 px-4">Assessed At</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {assessments.map((a) => (
                  <tr key={a.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4 font-semibold text-slate-900">{a.assessmentTitle}</td>
                    <td className="py-3 px-4 text-slate-700">{a.aiSystemName}</td>
                    <td className="py-3 px-4 font-mono font-semibold text-slate-900">
                      {Number(a.totalRiskScore).toFixed(2)}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                          SEVERITY_BADGES[a.riskSeverity] || 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {a.riskSeverity}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                          REVIEW_BADGES[a.assessmentStatus] || 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {a.assessmentStatus?.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-500 font-mono text-[11px] whitespace-nowrap">
                      {a.assessedAt ? new Date(a.assessedAt).toLocaleString() : '—'}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedAssessment(a)}
                          className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-blue-700 hover:bg-blue-50 cursor-pointer"
                          title="Inspect & Review"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleEdit(a)}
                          className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-blue-700 hover:bg-blue-50 cursor-pointer"
                          title="Edit & Re-score"
                        >
                          <Pencil className="w-3.5 h-3.5" />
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
    </div>
  );
}
