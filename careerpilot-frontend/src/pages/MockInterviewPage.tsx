import React, { useEffect, useState } from 'react';
import {
  BotMessageSquare,
  Play,
  Send,
  History,
} from 'lucide-react';
import { mockInterviewService } from '../services/mockInterviewService';
import type { MockInterviewSession, StartInterviewRequest } from '../types';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { Modal } from '../components/Modal';

const ROLES = [
  'Full Stack Software Engineer',
  'Java Backend Microservices Specialist',
  'Frontend Architecture Specialist (React/TS)',
  'Cloud & DevOps Engineer',
  'Distributed Systems Engineer',
];

const TYPES = [
  { value: 'TECHNICAL', label: 'Technical Architecture & Code' },
  { value: 'SYSTEM_DESIGN', label: 'System Design & Scalability' },
  { value: 'BEHAVIORAL', label: 'Behavioral & Leadership (STAR)' },
];

const DIFFICULTIES = [
  { value: 'JUNIOR', label: 'Foundational / Junior' },
  { value: 'MID', label: 'Intermediate / Mid-Level' },
  { value: 'SENIOR', label: 'Senior / Staff Engineer' },
];

export const MockInterviewPage: React.FC = () => {
  const [sessions, setSessions] = useState<MockInterviewSession[]>([]);
  const [currentSession, setCurrentSession] = useState<MockInterviewSession | null>(null);
  const [loading, setLoading] = useState(true);

  // Configuration Modal
  const [isConfigModalOpen, setIsConfigModalOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState(ROLES[0]);
  const [selectedType, setSelectedType] = useState('TECHNICAL');
  const [selectedDifficulty, setSelectedDifficulty] = useState('MID');
  const [starting, setStarting] = useState(false);

  // Answering State
  const [currentAnswer, setCurrentAnswer] = useState('');
  const [submittingAnswer, setSubmittingAnswer] = useState(false);

  useEffect(() => {
    loadSessions();
  }, []);

  const loadSessions = async () => {
    try {
      setLoading(true);
      const data = await mockInterviewService.getMySessions();
      setSessions(data);
      if (data.length > 0 && !currentSession) {
        // If there is an active session, default to it
        const inProgress = data.find((s) => s.status === 'IN_PROGRESS');
        setCurrentSession(inProgress || data[0]);
      }
    } catch (err) {
      console.error('Failed to load interview sessions', err);
    } finally {
      setLoading(false);
    }
  };

  const handleStartInterview = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setStarting(true);
      const req: StartInterviewRequest = {
        targetRole: selectedRole,
        interviewType: selectedType,
        difficulty: selectedDifficulty,
        totalQuestions: 4,
      };
      const session = await mockInterviewService.startInterview(req);
      setCurrentSession(session);
      setIsConfigModalOpen(false);
      setCurrentAnswer('');
      loadSessions();
    } catch (err) {
      console.error('Failed to start mock interview', err);
    } finally {
      setStarting(false);
    }
  };

  const handleSubmitAnswer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentSession || !currentAnswer.trim()) return;

    try {
      setSubmittingAnswer(true);
      const updated = await mockInterviewService.submitAnswer(currentSession.id, {
        answer: currentAnswer.trim(),
      });
      setCurrentSession(updated);
      setCurrentAnswer('');
      loadSessions();
    } catch (err) {
      console.error('Failed to submit answer', err);
    } finally {
      setSubmittingAnswer(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading interview studio..." />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-2 border-b border-zinc-200/80">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-zinc-900">AI Mock Interview Studio</h1>
            <span className="text-[10px] font-mono uppercase bg-[#3B82F6] text-white px-2 py-0.5 rounded-sm font-semibold">
              Interactive
            </span>
          </div>
          <p className="text-xs text-zinc-500 mt-0.5">
            Practice realistic, step-by-step interview rounds with immediate evaluation and answer structuring feedback.
          </p>
        </div>

        <button
          onClick={() => setIsConfigModalOpen(true)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#3B82F6] hover:bg-[#1D4ED8] rounded-lg shadow-2xs transition-colors cursor-pointer self-start sm:self-auto"
        >
          <Play className="w-3.5 h-3.5 fill-current" />
          New Interview Session
        </button>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Left Side: Session History List */}
        <div className="lg:col-span-4 space-y-4">
          <div className="p-4 bg-white rounded-xl border border-zinc-200 shadow-2xs">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 font-mono mb-3 flex items-center gap-1.5">
              <History className="w-3.5 h-3.5 text-zinc-500" />
              Practice Sessions ({sessions.length})
            </h2>

            {sessions.length === 0 ? (
              <div className="text-center py-6 text-zinc-400 text-xs">
                No mock interviews yet. Start your first session!
              </div>
            ) : (
              <div className="space-y-2 max-h-[500px] overflow-y-auto">
                {sessions.map((s) => (
                  <div
                    key={s.id}
                    onClick={() => {
                      setCurrentSession(s);
                      setCurrentAnswer('');
                    }}
                    className={`p-3 rounded-lg border text-xs cursor-pointer transition-colors ${
                      currentSession?.id === s.id
                        ? 'bg-zinc-100/90 border-zinc-300 font-medium'
                        : 'bg-zinc-50/50 border-zinc-200/70 hover:bg-zinc-100/50 text-zinc-700'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 mb-1">
                      <span className="font-bold text-zinc-900 truncate">{s.targetRole}</span>
                      <span
                        className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded-sm ${
                          s.status === 'COMPLETED'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}
                      >
                        {s.status === 'COMPLETED' ? `${s.overallScore || 0}%` : 'IN PROGRESS'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-zinc-500">
                      <span>{s.interviewType} • {s.difficulty}</span>
                      <span>{new Date(s.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Active Workspace */}
        <div className="lg:col-span-8">
          {!currentSession ? (
            <div className="p-12 bg-white rounded-xl border border-zinc-200 shadow-2xs text-center flex flex-col items-center justify-center">
              <div className="w-12 h-12 rounded-lg bg-zinc-100 border border-zinc-200 text-zinc-700 flex items-center justify-center mb-3">
                <BotMessageSquare className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-semibold text-zinc-900">No Session Selected</h3>
              <p className="text-xs text-zinc-500 max-w-sm mt-1 mb-4">
                Launch a new mock interview session to practice questions and receive structured feedback.
              </p>
              <button
                onClick={() => setIsConfigModalOpen(true)}
                className="px-4 py-2 bg-[#3B82F6] text-white rounded-lg text-xs font-semibold shadow-2xs hover:bg-[#1D4ED8] cursor-pointer"
              >
                Configure Interview
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Session Meta Header */}
              <div className="p-4 bg-white rounded-xl border border-zinc-200 shadow-2xs flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm font-bold text-zinc-900">{currentSession.targetRole}</h2>
                    <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-sm bg-zinc-100 text-zinc-700 border border-zinc-200">
                      {currentSession.interviewType}
                    </span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-sm bg-zinc-100 text-zinc-700 border border-zinc-200">
                      {currentSession.difficulty}
                    </span>
                  </div>
                  <p className="text-[11px] text-zinc-500 mt-0.5">
                    Question {currentSession.currentQuestionIndex} of {currentSession.totalQuestions}
                  </p>
                </div>

                {currentSession.status === 'COMPLETED' ? (
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-zinc-500">Overall Score:</span>
                    <span className="px-2.5 py-1 rounded-md bg-[#3B82F6] text-white font-mono font-bold text-xs">
                      {currentSession.overallScore || 0} / 100
                    </span>
                  </div>
                ) : (
                  <span className="text-xs font-semibold px-2 py-1 rounded-md bg-amber-50 text-amber-800 border border-amber-200">
                    Live Session Active
                  </span>
                )}
              </div>

              {/* Message Stream */}
              <div className="space-y-3">
                {currentSession.messages.map((msg, index) => {
                  const isInterviewer = msg.senderRole === 'INTERVIEWER';

                  return (
                    <div
                      key={msg.id || index}
                      className={`p-4 rounded-xl border text-xs space-y-2 ${
                        isInterviewer
                          ? 'bg-white border-zinc-200/90 shadow-2xs'
                          : 'bg-zinc-50/70 border-zinc-200'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 border-b border-zinc-100 pb-1.5">
                        <span className="font-bold text-[11px] font-mono uppercase text-zinc-600">
                          {isInterviewer ? '🤖 HEMREDJ Interviewer' : '👤 Your Answer'}
                        </span>
                        {msg.evaluationScore && (
                          <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded-sm bg-zinc-200 text-zinc-800">
                            Score: {msg.evaluationScore}/10
                          </span>
                        )}
                      </div>

                      <p className="text-zinc-800 leading-relaxed whitespace-pre-line text-xs font-normal">
                        {msg.content}
                      </p>

                      {msg.evaluationFeedback && (
                        <div className="mt-2 p-3 bg-zinc-100/70 rounded-lg border border-zinc-200/60 space-y-1">
                          <p className="font-semibold text-zinc-900 text-[11px]">Feedback & Rubric Analysis:</p>
                          <p className="text-zinc-600 text-[11px] leading-relaxed">{msg.evaluationFeedback}</p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Input Form if IN_PROGRESS */}
              {currentSession.status === 'IN_PROGRESS' ? (
                <form
                  onSubmit={handleSubmitAnswer}
                  className="p-4 bg-white rounded-xl border border-zinc-200 shadow-2xs space-y-3"
                >
                  <div className="flex items-center justify-between text-xs text-zinc-500">
                    <label className="font-semibold text-zinc-700">Type Your Answer</label>
                    <span className="font-mono text-[11px]">{currentAnswer.trim().split(/\s+/).filter(Boolean).length} words</span>
                  </div>

                  <textarea
                    rows={5}
                    required
                    value={currentAnswer}
                    onChange={(e) => setCurrentAnswer(e.target.value)}
                    placeholder="Structure your answer clearly. For behavioral, follow STAR: Situation, Task, Action, Result. For technical, address architecture, scale, and trade-offs..."
                    className="w-full px-3 py-2 bg-zinc-50/60 border border-zinc-200 rounded-lg text-xs text-zinc-900 placeholder-zinc-400 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-zinc-900 focus:border-zinc-900 leading-relaxed"
                  />

                  <div className="flex items-center justify-between pt-1">
                    <p className="text-[11px] text-zinc-400">
                      Press Submit Answer to evaluate and receive the next question.
                    </p>
                    <button
                      type="submit"
                      disabled={submittingAnswer || !currentAnswer.trim()}
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#3B82F6] hover:bg-[#1D4ED8] text-white rounded-lg text-xs font-semibold shadow-2xs transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <Send className="w-3.5 h-3.5" />
                      {submittingAnswer ? 'Evaluating Answer...' : 'Submit Answer'}
                    </button>
                  </div>
                </form>
              ) : (
                /* Completed Summary Card */
                <div className="p-5 bg-white rounded-xl border border-zinc-200 shadow-2xs space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
                    <div>
                      <h3 className="text-sm font-bold text-zinc-900">Session Evaluation Completed</h3>
                      <p className="text-xs text-zinc-500 mt-0.5">Automated technical and structural performance report</p>
                    </div>
                    <div className="text-right">
                      <span className="text-2xl font-black font-mono text-zinc-900">{currentSession.overallScore}%</span>
                    </div>
                  </div>

                  {currentSession.feedbackSummary && (
                    <div className="p-3.5 bg-zinc-50 rounded-lg border border-zinc-200/70 text-xs text-zinc-700 leading-relaxed">
                      <p className="font-bold text-zinc-900 mb-1">Executive Summary:</p>
                      {currentSession.feedbackSummary}
                    </div>
                  )}

                  <div className="grid sm:grid-cols-2 gap-3 text-xs">
                    <div className="p-3 bg-emerald-50/60 border border-emerald-200/70 rounded-lg text-emerald-950">
                      <p className="font-bold text-emerald-900 mb-1">Demonstrated Strengths:</p>
                      <p className="text-[11px] leading-relaxed">{currentSession.strengthsText}</p>
                    </div>
                    <div className="p-3 bg-amber-50/60 border border-amber-200/70 rounded-lg text-amber-950">
                      <p className="font-bold text-amber-900 mb-1">High-Priority Growth Areas:</p>
                      <p className="text-[11px] leading-relaxed">{currentSession.weaknessesText}</p>
                    </div>
                  </div>

                  <div className="pt-2 text-right">
                    <button
                      onClick={() => setIsConfigModalOpen(true)}
                      className="px-4 py-2 bg-[#3B82F6] text-white rounded-lg text-xs font-semibold shadow-2xs hover:bg-[#1D4ED8] cursor-pointer"
                    >
                      Start Another Interview Session
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Start Interview Modal */}
      <Modal
        isOpen={isConfigModalOpen}
        onClose={() => setIsConfigModalOpen(false)}
        title="Configure Mock Interview Round"
      >
        <form onSubmit={handleStartInterview} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1.5">Target Role</label>
            <select
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
              className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-lg text-xs text-zinc-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-zinc-900"
            >
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1.5">Interview Category</label>
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-lg text-xs text-zinc-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-zinc-900"
              >
                {TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1.5">Difficulty Level</label>
              <select
                value={selectedDifficulty}
                onChange={(e) => setSelectedDifficulty(e.target.value)}
                className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-lg text-xs text-zinc-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-zinc-900"
              >
                {DIFFICULTIES.map((d) => (
                  <option key={d.value} value={d.value}>
                    {d.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="p-3 bg-zinc-50 rounded-lg border border-zinc-200 text-xs text-zinc-600 space-y-1">
            <p className="font-semibold text-zinc-900">How the session works:</p>
            <ul className="list-disc list-inside space-y-0.5 text-[11px] text-zinc-500">
              <li>The interviewer delivers one targeted question at a time.</li>
              <li>You submit your response in the workspace.</li>
              <li>Each answer receives instant rubric scoring and follow-up questioning.</li>
              <li>A comprehensive scorecard is compiled upon completing all 4 questions.</li>
            </ul>
          </div>

          <div className="flex justify-end gap-2.5 pt-3 border-t border-zinc-100">
            <button
              type="button"
              onClick={() => setIsConfigModalOpen(false)}
              className="px-3.5 py-1.5 text-xs font-semibold text-zinc-600 hover:bg-zinc-100 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={starting}
              className="px-4 py-1.5 text-xs font-semibold text-white bg-[#3B82F6] hover:bg-[#1D4ED8] rounded-lg shadow-2xs disabled:opacity-50"
            >
              {starting ? 'Starting...' : 'Launch Interview'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
