import React, { useEffect, useState } from 'react';
import {
  FileSearch,
  Upload,
  Play,
  Eye,
  CheckCircle2,
  AlertCircle,
  Loader2,
  X,
  ShieldAlert,
  UserCheck,
  FileText,
} from 'lucide-react';
import {
  getPolicies,
  uploadPolicy,
  analyzePolicy,
  reviewPolicy,
} from '../services/api';

const ANALYSIS_BADGES = {
  UPLOADED: 'bg-slate-100 text-slate-700 border-slate-200',
  OCR_REQUIRED: 'bg-amber-50 text-amber-700 border-amber-200',
  ANALYZED: 'bg-blue-50 text-blue-700 border-blue-200',
};

const REVIEW_BADGES = {
  PENDING_REVIEW: 'bg-slate-100 text-slate-700 border-slate-200',
  ACCEPTED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  REJECTED: 'bg-rose-50 text-rose-700 border-rose-200',
};

const FINDING_STATUS_BADGES = {
  FOUND: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  PARTIAL: 'bg-amber-50 text-amber-700 border-amber-200',
  MISSING: 'bg-rose-50 text-rose-700 border-rose-200',
};

const SEVERITY_BADGES = {
  LOW: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  MEDIUM: 'bg-amber-50 text-amber-700 border-amber-200',
  HIGH: 'bg-rose-50 text-rose-700 border-rose-200',
};

const formatBytes = (bytes) => {
  if (!bytes && bytes !== 0) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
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

export function PolicyAnalyzer({ onDataChange }) {
  const [policies, setPolicies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  // Upload state
  const [selectedFile, setSelectedFile] = useState(null);
  const [policyTitle, setPolicyTitle] = useState('');
  const [uploading, setUploading] = useState(false);

  // Selected policy & action state
  const [selectedPolicy, setSelectedPolicy] = useState(null);
  const [analyzingId, setAnalyzingId] = useState(null);

  // Human review state
  const [reviewForm, setReviewForm] = useState({ reviewedBy: '', reviewerComments: '' });
  const [reviewError, setReviewError] = useState(null);
  const [reviewSubmitting, setReviewSubmitting] = useState(false);

  const loadPolicies = async (preserveSelectedId = null) => {
    try {
      setLoading(true);
      setError(null);
      const data = await getPolicies();
      setPolicies(data);
      if (preserveSelectedId) {
        const match = data.find((p) => p.id === preserveSelectedId);
        if (match) setSelectedPolicy(match);
      }
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load policy documents.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPolicies();
  }, []);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0] || null;
    setSelectedFile(file);
    setError(null);
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      setError('Please select a PDF policy document to upload.');
      return;
    }
    if (!selectedFile.name.toLowerCase().endsWith('.pdf')) {
      setError('Only PDF documents (.pdf) are supported.');
      return;
    }

    const formData = new FormData();
    formData.append('file', selectedFile);
    if (policyTitle.trim()) {
      formData.append('policyTitle', policyTitle.trim());
    }

    try {
      setUploading(true);
      setError(null);
      setSuccessMsg(null);
      const uploaded = await uploadPolicy(formData);
      setSuccessMsg(
        uploaded.ocrRequired
          ? `Uploaded "${uploaded.policyTitle}" (${uploaded.pageCount} page(s)), but OCR is required because no extractable text was found.`
          : `Uploaded "${uploaded.policyTitle}" (${uploaded.pageCount} page(s), ${formatBytes(uploaded.fileSizeBytes)}).`
      );
      setSelectedFile(null);
      setPolicyTitle('');
      setSelectedPolicy(uploaded);
      await loadPolicies(uploaded.id);
      if (onDataChange) onDataChange();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to upload policy PDF.'));
    } finally {
      setUploading(false);
    }
  };

  const handleAnalyze = async (policyId) => {
    try {
      setAnalyzingId(policyId);
      setError(null);
      setSuccessMsg(null);
      const analyzed = await analyzePolicy(policyId);
      setSelectedPolicy(analyzed);
      setSuccessMsg(
        analyzed.analysisStatus === 'OCR_REQUIRED'
          ? `"${analyzed.policyTitle}" requires OCR before automated analysis can run.`
          : `Completed rule-based analysis for "${analyzed.policyTitle}".`
      );
      await loadPolicies(analyzed.id);
      if (onDataChange) onDataChange();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to analyze policy document.'));
    } finally {
      setAnalyzingId(null);
    }
  };

  const handleReviewSubmit = async (decision) => {
    if (!selectedPolicy) return;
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
      const updated = await reviewPolicy(selectedPolicy.id, {
        reviewedBy: reviewForm.reviewedBy.trim(),
        reviewerComments: reviewForm.reviewerComments.trim(),
        decision,
      });
      setSelectedPolicy(updated);
      setSuccessMsg(`Policy findings marked as ${updated.reviewStatus} by ${updated.reviewedBy}.`);
      setReviewForm({ reviewedBy: '', reviewerComments: '' });
      await loadPolicies(updated.id);
      if (onDataChange) onDataChange();
    } catch (err) {
      setReviewError(extractErrorMessage(err, 'Failed to submit human review.'));
    } finally {
      setReviewSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-base font-bold text-slate-900">AI Policy Analyzer</h2>
        <p className="text-xs text-slate-500">
          Upload governance PDF policies, extract text safely, run rule-based control checks across 8 AI governance topics, and record human GRC review.
        </p>
      </div>

      {/* Compliance & Rule-Based Notice */}
      <div className="p-3.5 rounded-xl bg-blue-50/70 border border-blue-200 text-blue-900 text-xs flex items-start gap-2.5">
        <ShieldAlert className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong>Rule-Based Analysis Notice:</strong> Findings below are generated deterministically from extracted
          PDF text using governance keyword rules (labeled <code>RULE_BASED</code>). They do not certify compliance
          and require human GRC analyst review.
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

      {/* Upload Policy PDF Card */}
      <form
        onSubmit={handleUpload}
        className="bg-white rounded-xl border border-slate-200 shadow-2xs p-5 space-y-4 text-xs"
      >
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <Upload className="w-4 h-4 text-blue-700" />
            <h3 className="text-sm font-bold text-slate-900">Upload Policy Document (PDF Only, Max 10 MB)</h3>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Policy Title (Optional)</label>
            <input
              type="text"
              value={policyTitle}
              onChange={(e) => setPolicyTitle(e.target.value)}
              placeholder="e.g. Enterprise Acceptable AI Use Policy v2.1"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">PDF Document *</label>
            <input
              type="file"
              accept=".pdf,application/pdf"
              onChange={handleFileChange}
              className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 file:mr-3 file:py-1 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer"
            />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="text-[11px] text-slate-500">
            {selectedFile ? (
              <span>
                Selected: <strong>{selectedFile.name}</strong> ({formatBytes(selectedFile.size)})
              </span>
            ) : (
              <span>No PDF selected yet. Stored safely outside public web directory.</span>
            )}
          </div>

          <button
            type="submit"
            disabled={uploading}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold cursor-pointer disabled:opacity-50 self-start sm:self-auto"
          >
            <Upload className="w-3.5 h-3.5" />
            {uploading ? 'Uploading & Extracting...' : 'Upload Policy PDF'}
          </button>
        </div>
      </form>

      {/* Uploaded Policies Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900">Uploaded Policy Documents & Analysis History</h3>
          <span className="text-xs text-slate-500">{policies.length} document(s)</span>
        </div>

        {loading ? (
          <div className="py-12 flex flex-col items-center justify-center gap-2 text-xs text-slate-500">
            <Loader2 className="w-6 h-6 text-blue-600 animate-spin" />
            <span>Loading policy documents...</span>
          </div>
        ) : policies.length === 0 ? (
          <div className="py-12 px-5 text-center text-xs text-slate-500 space-y-1.5">
            <FileSearch className="w-8 h-8 text-slate-300 mx-auto" />
            <p className="text-sm font-semibold text-slate-800">No policy PDFs uploaded yet</p>
            <p>Upload an AI governance policy PDF above to extract text and inspect control coverage.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                  <th className="py-3 px-4">Policy Title & File</th>
                  <th className="py-3 px-4">Size / Pages</th>
                  <th className="py-3 px-4">Analysis Status</th>
                  <th className="py-3 px-4">Missing Controls</th>
                  <th className="py-3 px-4">Review Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {policies.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4 max-w-xs">
                      <div className="font-bold text-slate-900 line-clamp-1">{p.policyTitle}</div>
                      <div className="text-[11px] text-slate-500 font-mono line-clamp-1">{p.originalFileName}</div>
                    </td>
                    <td className="py-3 px-4 text-slate-600 font-mono text-[11px] whitespace-nowrap">
                      {formatBytes(p.fileSizeBytes)} · {p.pageCount ?? 0} pg
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold border whitespace-nowrap ${
                          ANALYSIS_BADGES[p.analysisStatus] || 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {p.analysisStatus?.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-800">
                      {p.missingControlsCount !== null && p.missingControlsCount !== undefined
                        ? `${p.missingControlsCount} / 8`
                        : '—'}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold border whitespace-nowrap ${
                          REVIEW_BADGES[p.reviewStatus] || 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {p.reviewStatus?.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={analyzingId === p.id}
                          onClick={() => handleAnalyze(p.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#0b1b36] hover:bg-slate-800 text-white text-[11px] font-semibold cursor-pointer disabled:opacity-50"
                        >
                          <Play className="w-3 h-3" />
                          {analyzingId === p.id ? 'Analyzing...' : 'Analyze Policy'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setSelectedPolicy(p)}
                          className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-blue-700 hover:bg-blue-50 cursor-pointer"
                          title="Inspect Findings & Review"
                        >
                          <Eye className="w-3.5 h-3.5" />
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

      {/* Selected Policy Analysis & Human Review Section */}
      {selectedPolicy && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-2xs p-6 space-y-5 text-xs">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-100 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-blue-700" />
                <h3 className="text-sm font-bold text-slate-900">{selectedPolicy.policyTitle}</h3>
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5">
                File: {selectedPolicy.originalFileName} ({formatBytes(selectedPolicy.fileSizeBytes)}, {selectedPolicy.pageCount ?? 0} page(s)) · Mode:{' '}
                <strong>{selectedPolicy.analysisMode}</strong>
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleAnalyze(selectedPolicy.id)}
              disabled={analyzingId === selectedPolicy.id}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold cursor-pointer disabled:opacity-50 self-start"
            >
              <Play className="w-3.5 h-3.5" />
              {analyzingId === selectedPolicy.id ? 'Analyzing...' : 'Run / Re-run Analysis'}
            </button>
          </div>

          {selectedPolicy.analysisSummary && (
            <div
              className={`p-3.5 rounded-lg border leading-relaxed ${
                selectedPolicy.ocrRequired
                  ? 'bg-amber-50 border-amber-200 text-amber-900'
                  : 'bg-slate-50 border-slate-200 text-slate-700'
              }`}
            >
              <strong>Policy Summary:</strong> {selectedPolicy.analysisSummary}
            </div>
          )}

          {/* Governance Findings */}
          {selectedPolicy.findings && selectedPolicy.findings.length > 0 && (
            <div className="space-y-3">
              <h4 className="font-bold text-slate-900">
                Governance Control Findings ({selectedPolicy.findings.length} topics evaluated)
              </h4>
              <div className="grid md:grid-cols-2 gap-3">
                {selectedPolicy.findings.map((f) => (
                  <div key={f.topicKey} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="font-bold text-slate-900">{f.topicName}</div>
                      <div className="flex items-center gap-1 shrink-0">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                            FINDING_STATUS_BADGES[f.status] || 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {f.status}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                            SEVERITY_BADGES[f.severity] || 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {f.severity}
                        </span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-white border border-slate-200 text-slate-600">
                          {f.source}
                        </span>
                      </div>
                    </div>

                    {f.evidenceSnippets && f.evidenceSnippets.length > 0 ? (
                      <div className="space-y-1">
                        <div className="text-[11px] font-semibold text-slate-600">Supporting Document Snippets:</div>
                        {f.evidenceSnippets.map((snippet, idx) => (
                          <blockquote
                            key={idx}
                            className="pl-2.5 border-l-2 border-blue-400 text-[11px] text-slate-700 italic"
                          >
                            “{snippet}”
                          </blockquote>
                        ))}
                      </div>
                    ) : (
                      <p className="text-[11px] text-rose-700 font-medium">
                        No matching governance keywords found in extracted text.
                      </p>
                    )}

                    <div className="text-[11px] text-slate-600 pt-1">
                      <strong>Recommendation:</strong> {f.recommendation}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Human Analyst Review */}
          <div className="pt-4 border-t border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-blue-700" />
                <h4 className="font-bold text-slate-900">GRC Analyst Review</h4>
              </div>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                  REVIEW_BADGES[selectedPolicy.reviewStatus] || 'bg-slate-100 text-slate-700'
                }`}
              >
                {selectedPolicy.reviewStatus?.replace(/_/g, ' ')}
              </span>
            </div>

            {selectedPolicy.reviewedAt && (
              <div className="p-3 rounded-lg bg-blue-50/70 border border-blue-200 text-[11px] text-slate-700 space-y-1">
                <div>
                  <strong>Reviewed By:</strong> {selectedPolicy.reviewedBy} (
                  {new Date(selectedPolicy.reviewedAt).toLocaleString()})
                </div>
                <div>
                  <strong>Comments:</strong> {selectedPolicy.reviewerComments}
                </div>
              </div>
            )}

            {reviewError && (
              <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-[11px]">
                {reviewError}
              </div>
            )}

            <div className="grid sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={reviewForm.reviewedBy}
                onChange={(e) => setReviewForm({ ...reviewForm, reviewedBy: e.target.value })}
                placeholder="GRC Analyst Name / Role"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-600"
              />
              <input
                type="text"
                value={reviewForm.reviewerComments}
                onChange={(e) => setReviewForm({ ...reviewForm, reviewerComments: e.target.value })}
                placeholder="Review comments & gap disposition..."
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={reviewSubmitting}
                onClick={() => handleReviewSubmit('ACCEPTED')}
                className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold cursor-pointer disabled:opacity-50"
              >
                Accept Findings
              </button>
              <button
                type="button"
                disabled={reviewSubmitting}
                onClick={() => handleReviewSubmit('REJECTED')}
                className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-semibold cursor-pointer disabled:opacity-50"
              >
                Reject Findings
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
