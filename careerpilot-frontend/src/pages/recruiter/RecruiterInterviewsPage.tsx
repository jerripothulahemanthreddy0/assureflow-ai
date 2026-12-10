import React, { useEffect, useState } from 'react';
import { Plus, X, CalendarClock, CheckCircle2, Ban, Star, Send, ExternalLink } from 'lucide-react';
import { hrInterviewService } from '../../services/hrInterviewService';
import type {
  HrInterview,
  CreateHrInterviewRequest,
  UpdateHrInterviewRequest,
  HrEvaluationRequest,
} from '../../types';
import { LoadingSpinner } from '../../components/LoadingSpinner';

const statusColor: Record<string, string> = {
  INVITED: 'bg-amber-50 text-amber-700 border-amber-200',
  ACCEPTED: 'bg-blue-50 text-blue-700 border-blue-200',
  DECLINED: 'bg-rose-50 text-rose-700 border-rose-200',
  COMPLETED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  CANCELLED: 'bg-zinc-100 text-zinc-600 border-zinc-200',
};

const emptyCreate: CreateHrInterviewRequest = {
  candidateEmail: '',
  jobRole: '',
  interviewType: 'TECHNICAL',
  difficulty: 'INTERMEDIATE',
  scheduledAt: '',
  durationMinutes: 30,
  meetingProvider: 'GOOGLE_MEET',
  meetingLink: '',
  notes: '',
};

const emptyEval: HrEvaluationRequest = {
  overallScore: 70,
  technicalScore: 7,
  communicationScore: 7,
  cultureScore: 7,
  strengths: '',
  improvements: '',
  feedback: '',
};

export const RecruiterInterviewsPage: React.FC = () => {
  const [interviews, setInterviews] = useState<HrInterview[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [showCreate, setShowCreate] = useState(false);
  const [createForm, setCreateForm] = useState<CreateHrInterviewRequest>(emptyCreate);

  const [rescheduleTarget, setRescheduleTarget] = useState<HrInterview | null>(null);
  const [rescheduleForm, setRescheduleForm] = useState<{ scheduledAt: string; meetingLink: string }>({ scheduledAt: '', meetingLink: '' });

  const [evalTarget, setEvalTarget] = useState<HrInterview | null>(null);
  const [evalForm, setEvalForm] = useState<HrEvaluationRequest>(emptyEval);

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

  const run = async (fn: () => Promise<void>) => {
    try {
      setBusy(true);
      setError(null);
      await fn();
      await load();
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Operation failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleCreate = () =>
    run(async () => {
      await hrInterviewService.schedule(createForm);
      setShowCreate(false);
      setCreateForm(emptyCreate);
    });

  const handleCancel = (i: HrInterview) =>
    run(async () => {
      const body: UpdateHrInterviewRequest = { status: 'CANCELLED' };
      await hrInterviewService.updateInterview(i.id, body);
    });

  const handleComplete = (i: HrInterview) =>
    run(async () => {
      await hrInterviewService.completeInterview(i.id);
    });

  const openReschedule = (i: HrInterview) => {
    setRescheduleTarget(i);
    setRescheduleForm({ scheduledAt: i.scheduledAt || '', meetingLink: i.meetingLink || '' });
  };

  const handleReschedule = () =>
    run(async () => {
      if (!rescheduleTarget) return;
      const body: UpdateHrInterviewRequest = {
        scheduledAt: rescheduleForm.scheduledAt || undefined,
        meetingLink: rescheduleForm.meetingLink || undefined,
      };
      await hrInterviewService.updateInterview(rescheduleTarget.id, body);
      setRescheduleTarget(null);
    });

  const handleEvaluate = () =>
    run(async () => {
      if (!evalTarget) return;
      await hrInterviewService.submitEvaluation(evalTarget.id, evalForm);
      setEvalTarget(null);
      setEvalForm(emptyEval);
    });

  const handleRelease = (i: HrInterview) =>
    run(async () => {
      await hrInterviewService.releaseFeedback(i.id);
    });

  if (loading) return <LoadingSpinner message="Loading interviews..." size="lg" />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-2 border-b border-zinc-200/80">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-zinc-900">Interview Management</h1>
          <p className="text-xs text-zinc-500 mt-0.5">Schedule, reschedule, complete, and evaluate interviews.</p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-[#3B82F6] hover:bg-[#1D4ED8] rounded-lg shadow-2xs transition-colors cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          New Invitation
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center justify-between">
          <span>{error}</span>
          <button onClick={load} className="font-semibold underline cursor-pointer">Dismiss</button>
        </div>
      )}

      {interviews.length === 0 ? (
        <div className="p-8 text-center bg-white rounded-xl border border-zinc-200 shadow-2xs text-xs text-zinc-400">
          No interviews scheduled yet.
        </div>
      ) : (
        <div className="space-y-2.5">
          {interviews.map((i) => (
            <div key={i.id} className="p-4 bg-white rounded-xl border border-zinc-200/90 shadow-2xs">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-sm font-bold text-zinc-900">{i.jobRole}</p>
                    <span className={`text-[10px] font-mono px-2 py-0.5 rounded-sm border ${statusColor[i.status] || ''}`}>{i.status}</span>
                    {i.feedbackReleased && (
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-sm border bg-emerald-50 text-emerald-700 border-emerald-200">FEEDBACK RELEASED</span>
                    )}
                  </div>
                  <p className="text-[11px] text-zinc-500 mt-1">
                    {i.interviewType} • {i.difficulty} • {i.scheduledAt ? new Date(i.scheduledAt).toLocaleString() : 'Unscheduled'} • {i.durationMinutes || '-'} min
                  </p>
                  {i.meetingLink && (
                    <a
                      href={i.meetingLink.startsWith('http') ? i.meetingLink : `https://${i.meetingLink}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] text-[#3B82F6] hover:underline inline-flex items-center gap-1 mt-1"
                    >
                      <ExternalLink className="w-3 h-3" /> Meeting link
                    </a>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {(i.status === 'INVITED' || i.status === 'ACCEPTED') && (
                    <button onClick={() => openReschedule(i)} disabled={busy} className="px-2.5 py-1 text-[11px] font-medium text-zinc-700 bg-white border border-zinc-200 rounded-md hover:bg-zinc-50 cursor-pointer inline-flex items-center gap-1">
                      <CalendarClock className="w-3 h-3" /> Reschedule
                    </button>
                  )}
                  {(i.status === 'INVITED' || i.status === 'ACCEPTED') && (
                    <button onClick={() => handleCancel(i)} disabled={busy} className="px-2.5 py-1 text-[11px] font-medium text-rose-600 bg-white border border-rose-200 rounded-md hover:bg-rose-50 cursor-pointer inline-flex items-center gap-1">
                      <Ban className="w-3 h-3" /> Cancel
                    </button>
                  )}
                  {i.status === 'ACCEPTED' && (
                    <button onClick={() => handleComplete(i)} disabled={busy} className="px-2.5 py-1 text-[11px] font-medium text-white bg-[#3B82F6] hover:bg-[#1D4ED8] rounded-md cursor-pointer inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> Complete
                    </button>
                  )}
                  {i.status === 'COMPLETED' && (
                    <button onClick={() => { setEvalTarget(i); setEvalForm(emptyEval); }} disabled={busy} className="px-2.5 py-1 text-[11px] font-medium text-white bg-[#6366F1] hover:bg-[#4F46E5] rounded-md cursor-pointer inline-flex items-center gap-1">
                      <Star className="w-3 h-3" /> Evaluate
                    </button>
                  )}
                  {i.status === 'COMPLETED' && !i.feedbackReleased && (
                    <button onClick={() => handleRelease(i)} disabled={busy} className="px-2.5 py-1 text-[11px] font-medium text-white bg-emerald-600 hover:bg-emerald-700 rounded-md cursor-pointer inline-flex items-center gap-1">
                      <Send className="w-3 h-3" /> Release
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showCreate && (
        <Modal title="New Interview Invitation" onClose={() => setShowCreate(false)}>
          <div className="space-y-3">
            <Field label="Candidate email">
              <input value={createForm.candidateEmail} onChange={(e) => setCreateForm({ ...createForm, candidateEmail: e.target.value })} className={inputCls} placeholder="candidate@example.com" />
            </Field>
            <Field label="Job role">
              <input value={createForm.jobRole} onChange={(e) => setCreateForm({ ...createForm, jobRole: e.target.value })} className={inputCls} placeholder="Java Developer" />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Interview type">
                <select value={createForm.interviewType} onChange={(e) => setCreateForm({ ...createForm, interviewType: e.target.value })} className={inputCls}>
                  <option>TECHNICAL</option><option>HR</option><option>BEHAVIORAL</option><option>MIXED</option>
                </select>
              </Field>
              <Field label="Difficulty">
                <select value={createForm.difficulty} onChange={(e) => setCreateForm({ ...createForm, difficulty: e.target.value })} className={inputCls}>
                  <option>BEGINNER</option><option>INTERMEDIATE</option><option>ADVANCED</option>
                </select>
              </Field>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Date & time">
                <input type="datetime-local" value={createForm.scheduledAt} onChange={(e) => setCreateForm({ ...createForm, scheduledAt: e.target.value })} className={inputCls} />
              </Field>
              <Field label="Duration (min)">
                <input type="number" value={createForm.durationMinutes} onChange={(e) => setCreateForm({ ...createForm, durationMinutes: Number(e.target.value) })} className={inputCls} />
              </Field>
            </div>
            <Field label="Meeting provider">
              <select value={createForm.meetingProvider} onChange={(e) => setCreateForm({ ...createForm, meetingProvider: e.target.value })} className={inputCls}>
                <option>GOOGLE_MEET</option><option>ZOOM</option><option>IN_APP</option>
              </select>
            </Field>
            <Field label="Meeting link">
              <input value={createForm.meetingLink} onChange={(e) => setCreateForm({ ...createForm, meetingLink: e.target.value })} className={inputCls} placeholder="https://meet.google.com/..." />
            </Field>
            <Field label="Notes">
              <textarea value={createForm.notes} onChange={(e) => setCreateForm({ ...createForm, notes: e.target.value })} className={inputCls} rows={2} />
            </Field>
            <div className="flex justify-end gap-2 pt-1">
              <button onClick={() => setShowCreate(false)} className="px-3 py-1.5 text-xs font-medium text-zinc-700 bg-white border border-zinc-200 rounded-lg hover:bg-zinc-50 cursor-pointer">Cancel</button>
              <button onClick={handleCreate} disabled={busy} className="px-3 py-1.5 text-xs font-medium text-white bg-[#3B82F6] hover:bg-[#1D4ED8] rounded-lg cursor-pointer disabled:opacity-50">Send Invitation</button>
            </div>
          </div>
        </Modal>
      )}

      {rescheduleTarget && (
        <Modal title={`Reschedule — ${rescheduleTarget.jobRole}`} onClose={() => setRescheduleTarget(null)}>
          <div className="space-y-3">
            <Field label="New date & time">
              <input type="datetime-local" value={rescheduleForm.scheduledAt} onChange={(e) => setRescheduleForm({ ...rescheduleForm, scheduledAt: e.target.value })} className={inputCls} />
            </Field>
            <Field label="Meeting link">
              <input value={rescheduleForm.meetingLink} onChange={(e) => setRescheduleForm({ ...rescheduleForm, meetingLink: e.target.value })} className={inputCls} />
            </Field>
            <div className="flex justify-end gap-2 pt-1">
              <button onClick={() => setRescheduleTarget(null)} className="px-3 py-1.5 text-xs font-medium text-zinc-700 bg-white border border-zinc-200 rounded-lg hover:bg-zinc-50 cursor-pointer">Cancel</button>
              <button onClick={handleReschedule} disabled={busy} className="px-3 py-1.5 text-xs font-medium text-white bg-[#3B82F6] hover:bg-[#1D4ED8] rounded-lg cursor-pointer disabled:opacity-50">Save</button>
            </div>
          </div>
        </Modal>
      )}

      {evalTarget && (
        <Modal title={`Evaluate — ${evalTarget.jobRole}`} onClose={() => setEvalTarget(null)}>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <Field label="Overall (0-100)">
                <input type="number" min={0} max={100} value={evalForm.overallScore} onChange={(e) => setEvalForm({ ...evalForm, overallScore: Number(e.target.value) })} className={inputCls} />
              </Field>
              <Field label="Technical (0-10)">
                <input type="number" min={0} max={10} value={evalForm.technicalScore} onChange={(e) => setEvalForm({ ...evalForm, technicalScore: Number(e.target.value) })} className={inputCls} />
              </Field>
              <Field label="Communication (0-10)">
                <input type="number" min={0} max={10} value={evalForm.communicationScore} onChange={(e) => setEvalForm({ ...evalForm, communicationScore: Number(e.target.value) })} className={inputCls} />
              </Field>
              <Field label="Culture fit (0-10)">
                <input type="number" min={0} max={10} value={evalForm.cultureScore} onChange={(e) => setEvalForm({ ...evalForm, cultureScore: Number(e.target.value) })} className={inputCls} />
              </Field>
            </div>
            <Field label="Strengths"><textarea value={evalForm.strengths} onChange={(e) => setEvalForm({ ...evalForm, strengths: e.target.value })} className={inputCls} rows={2} /></Field>
            <Field label="Improvements"><textarea value={evalForm.improvements} onChange={(e) => setEvalForm({ ...evalForm, improvements: e.target.value })} className={inputCls} rows={2} /></Field>
            <Field label="Written feedback"><textarea value={evalForm.feedback} onChange={(e) => setEvalForm({ ...evalForm, feedback: e.target.value })} className={inputCls} rows={3} /></Field>
            <div className="flex justify-end gap-2 pt-1">
              <button onClick={() => setEvalTarget(null)} className="px-3 py-1.5 text-xs font-medium text-zinc-700 bg-white border border-zinc-200 rounded-lg hover:bg-zinc-50 cursor-pointer">Cancel</button>
              <button onClick={handleEvaluate} disabled={busy} className="px-3 py-1.5 text-xs font-medium text-white bg-[#6366F1] hover:bg-[#4F46E5] rounded-lg cursor-pointer disabled:opacity-50">Submit Evaluation</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

const inputCls =
  'w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500';

const Field: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <label className="block">
    <span className="text-[11px] font-semibold text-zinc-600 mb-1 block">{label}</span>
    {children}
  </label>
);

const Modal: React.FC<{ title: string; children: React.ReactNode; onClose: () => void }> = ({ title, children, onClose }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#3B82F6]/40 backdrop-blur-2xs">
    <div className="w-full max-w-lg bg-white rounded-2xl shadow-lg border border-zinc-200 max-h-[90vh] overflow-y-auto">
      <div className="flex items-center justify-between px-5 py-3 border-b border-zinc-100">
        <h3 className="text-sm font-semibold text-zinc-900">{title}</h3>
        <button onClick={onClose} className="p-1 text-zinc-500 hover:text-zinc-900 rounded-md hover:bg-zinc-100 cursor-pointer">
          <X className="w-4 h-4" />
        </button>
      </div>
      <div className="p-5">{children}</div>
    </div>
  </div>
);