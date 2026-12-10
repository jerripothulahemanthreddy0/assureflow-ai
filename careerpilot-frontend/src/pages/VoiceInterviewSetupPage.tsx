import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mic, ArrowRight, Clock, AlertCircle } from 'lucide-react';
import { mockInterviewService } from '../services/mockInterviewService';
import { isRecognitionSupported } from '../services/speechService';
import type { MockInterviewSession } from '../types';

const inputCls =
  'w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500';

export const VoiceInterviewSetupPage: React.FC = () => {
  const navigate = useNavigate();
  const [targetRole, setTargetRole] = useState('Java Developer');
  const [interviewType, setInterviewType] = useState('TECHNICAL');
  const [difficulty, setDifficulty] = useState('MID');
  const [duration, setDuration] = useState(30);
  const [totalQuestions, setTotalQuestions] = useState(4);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [inProgress, setInProgress] = useState<MockInterviewSession[]>([]);
  const recognitionOk = isRecognitionSupported();

  useEffect(() => {
    mockInterviewService
      .getMySessions()
      .then((s) => setInProgress(s.filter((x) => x.status === 'IN_PROGRESS')))
      .catch(() => setInProgress([]));
  }, []);

  const start = async () => {
    if (!targetRole.trim()) {
      setError('Please enter a job role.');
      return;
    }
    try {
      setError(null);
      setSubmitting(true);
      const session = await mockInterviewService.startInterview({
        targetRole: targetRole.trim(),
        interviewType,
        difficulty,
        totalQuestions,
      });
      navigate(`/voice-interview/${session.id}`, { state: { duration } });
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Could not start the interview.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="pb-2 border-b border-zinc-200/80">
        <h1 className="text-xl font-bold tracking-tight text-zinc-900 inline-flex items-center gap-2">
          <Mic className="w-5 h-5 text-[#3B82F6]" /> Voice Interview Setup
        </h1>
        <p className="text-xs text-zinc-500 mt-0.5">
          Configure a browser-based voice interview. Your microphone is only used while you answer.
        </p>
      </div>

      {!recognitionOk && (
        <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-[11px] text-amber-800 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          Speech recognition is not available in this browser. You can still take the interview by typing your answers.
        </div>
      )}

      {error && (
        <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-[11px] text-rose-700">{error}</div>
      )}

      <div className="p-5 bg-white rounded-xl border border-zinc-200/90 shadow-2xs space-y-4">
        <label className="block">
          <span className="text-[11px] font-semibold text-zinc-600 mb-1 block">Job role</span>
          <input value={targetRole} onChange={(e) => setTargetRole(e.target.value)} className={inputCls} placeholder="Java Developer" />
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="block">
            <span className="text-[11px] font-semibold text-zinc-600 mb-1 block">Interview type</span>
            <select value={interviewType} onChange={(e) => setInterviewType(e.target.value)} className={inputCls}>
              <option value="TECHNICAL">Technical</option>
              <option value="HR">HR</option>
              <option value="BEHAVIORAL">Behavioural</option>
              <option value="MIXED">Mixed</option>
            </select>
          </label>

          <label className="block">
            <span className="text-[11px] font-semibold text-zinc-600 mb-1 block">Difficulty</span>
            <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)} className={inputCls}>
              <option value="JUNIOR">Easy</option>
              <option value="MID">Medium</option>
              <option value="SENIOR">Hard</option>
            </select>
          </label>

          <label className="block">
            <span className="text-[11px] font-semibold text-zinc-600 mb-1 block">Duration</span>
            <select value={duration} onChange={(e) => setDuration(Number(e.target.value))} className={inputCls}>
              <option value={15}>15 minutes</option>
              <option value={30}>30 minutes</option>
              <option value={45}>45 minutes</option>
            </select>
          </label>

          <label className="block">
            <span className="text-[11px] font-semibold text-zinc-600 mb-1 block">Number of questions</span>
            <input type="number" min={1} max={10} value={totalQuestions} onChange={(e) => setTotalQuestions(Number(e.target.value))} className={inputCls} />
          </label>
        </div>

        <button
          onClick={start}
          disabled={submitting}
          className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-[#3B82F6] hover:bg-[#1D4ED8] text-white font-semibold text-xs cursor-pointer disabled:opacity-50"
        >
          Start Interview <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {inProgress.length > 0 && (
        <div className="p-5 bg-white rounded-xl border border-zinc-200/90 shadow-2xs">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 font-mono mb-2 inline-flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" /> Resume in-progress session
          </h2>
          <div className="space-y-2">
            {inProgress.map((s) => (
              <button
                key={s.id}
                onClick={() => navigate(`/voice-interview/${s.id}`, { state: { duration } })}
                className="w-full flex items-center justify-between p-2.5 rounded-lg bg-zinc-50 border border-zinc-200 hover:bg-zinc-100 text-xs cursor-pointer"
              >
                <span className="font-medium text-zinc-800">{s.targetRole}</span>
                <span className="text-[11px] text-zinc-500">Q{s.currentQuestionIndex}/{s.totalQuestions} →</span>
              </button>
            ))}
          </div>
        </div>
      )}

      <p className="text-[10px] text-zinc-400 leading-relaxed">
        Browser speech recognition may send audio to your browser vendor&apos;s speech service. No audio recordings are stored by CareerPilot; only the recognised text is saved to your interview session.
      </p>
    </div>
  );
};