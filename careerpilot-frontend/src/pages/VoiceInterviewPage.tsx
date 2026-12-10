import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  Mic,
  MicOff,
  Volume2,
  Pause,
  Play,
  Square,
  Send,
  RotateCcw,
  AlertCircle,
  Clock,
} from 'lucide-react';
import { mockInterviewService } from '../services/mockInterviewService';
import {
  createRecognition,
  isRecognitionSupported,
  isSynthesisSupported,
  mapRecognitionError,
  speak,
  stopSpeaking,
  getVoices,
  type RecognitionController,
} from '../services/speechService';
import type { MockInterviewSession } from '../types';
import { LoadingSpinner } from '../components/LoadingSpinner';

const formatTime = (s: number) => {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${m}:${sec.toString().padStart(2, '0')}`;
};

export const VoiceInterviewPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const durationMinutes = (location.state as any)?.duration ?? 30;

  const [session, setSession] = useState<MockInterviewSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [micError, setMicError] = useState<string | null>(null);

  const [transcript, setTranscript] = useState('');
  const [interim, setInterim] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [ended, setEnded] = useState(false);
  const [remaining, setRemaining] = useState(durationMinutes * 60);

  const recognitionRef = useRef<RecognitionController | null>(null);
  const submittingRef = useRef(false);

  const recognitionOk = isRecognitionSupported();
  const synthesisOk = isSynthesisSupported();
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [voiceName, setVoiceName] = useState<string>('');

  const currentQuestion = useMemo(() => {
    if (!session) return '';
    const interviewer = session.messages.filter((m) => m.senderRole === 'INTERVIEWER');
    return interviewer.length ? interviewer[interviewer.length - 1].content : '';
  }, [session]);

  const answeredCount = session ? session.messages.filter((m) => m.senderRole === 'CANDIDATE').length : 0;

  useEffect(() => {
    if (!id) return;
    mockInterviewService
      .getSessionById(id)
      .then(setSession)
      .catch((e) => setError(e?.response?.data?.message || 'Could not load the session.'))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (!synthesisOk) return;
    const load = () => setVoices(getVoices());
    load();
    window.speechSynthesis.onvoiceschanged = load;
    return () => {
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, [synthesisOk]);

  const speakQuestion = useCallback(
    (text: string) => {
      if (!text) return;
      setIsSpeaking(true);
      speak(text, {
        voiceName: voiceName || undefined,
        onEnd: () => setIsSpeaking(false),
        onError: (m) => {
          setIsSpeaking(false);
          setMicError(m);
        },
      });
    },
    [voiceName]
  );

  useEffect(() => {
    if (session && currentQuestion && !ended) {
      speakQuestion(currentQuestion);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.id, currentQuestion]);

  const stopAll = useCallback(() => {
    recognitionRef.current?.abort();
    recognitionRef.current = null;
    setIsListening(false);
    stopSpeaking();
    setIsSpeaking(false);
  }, []);

  useEffect(() => {
    return () => {
      stopAll();
    };
  }, [stopAll]);

  // Timer
  useEffect(() => {
    if (isPaused || ended || loading) return;
    if (remaining <= 0) {
      setEnded(true);
      stopAll();
      return;
    }
    const t = setInterval(() => setRemaining((r) => (r > 0 ? r - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, [isPaused, ended, loading, remaining, stopAll]);

  const toggleMic = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }
    if (!recognitionOk) {
      setMicError('Speech recognition is not supported. Please type your answer.');
      return;
    }
    setMicError(null);
    setInterim('');
    const controller = createRecognition({
      onStart: () => setIsListening(true),
      onInterim: (t) => setInterim(t),
      onFinal: (t) => setTranscript((prev) => (prev ? `${prev} ${t}` : t)),
      onError: (code) => {
        setMicError(mapRecognitionError(code));
        setIsListening(false);
      },
      onEnd: () => setIsListening(false),
    });
    recognitionRef.current = controller;
    controller?.start();
  };

  const submitAnswer = async () => {
    const answer = transcript.trim();
    if (!answer || submittingRef.current || !session) return;
    if (session.status === 'COMPLETED' || ended) return;
    try {
      submittingRef.current = true;
      setSubmitting(true);
      setError(null);
      stopAll();
      const updated = await mockInterviewService.submitAnswer(session.id, { answer });
      setSession(updated);
      setTranscript('');
      setInterim('');
      if (updated.status === 'COMPLETED') {
        setEnded(true);
      }
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Could not submit the answer.');
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  const togglePause = () => {
    if (isPaused) {
      setIsPaused(false);
    } else {
      setIsPaused(true);
      stopAll();
    }
  };

  const endInterview = () => {
    if (!window.confirm('End this interview? This cannot be undone.')) return;
    stopAll();
    setEnded(true);
  };

  if (loading) return <LoadingSpinner message="Loading interview session..." size="lg" />;
  if (!session) {
    return (
      <div className="p-8 text-center bg-white rounded-xl border border-zinc-200 text-xs text-rose-600">
        {error || 'Session not found.'}
      </div>
    );
  }

  const showReport = ended || session.status === 'COMPLETED';

  if (showReport) {
    return (
      <div className="max-w-3xl mx-auto space-y-5">
        <div className="pb-2 border-b border-zinc-200/80 flex items-center justify-between">
          <h1 className="text-xl font-bold tracking-tight text-zinc-900">Interview Report</h1>
          <button onClick={() => navigate('/dashboard')} className="text-xs text-zinc-500 hover:text-zinc-900 cursor-pointer">
            Back to Dashboard
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
          <Stat label="Overall Score" value={session.overallScore != null ? `${session.overallScore}/100` : '—'} />
          <Stat label="Questions Answered" value={`${answeredCount}/${session.totalQuestions}`} />
          <Stat label="Status" value={session.status} />
        </div>

        {session.feedbackSummary && (
          <div className="p-4 bg-white rounded-xl border border-zinc-200/90 shadow-2xs text-xs text-zinc-700">{session.feedbackSummary}</div>
        )}

        <div className="grid lg:grid-cols-2 gap-4">
          <div className="p-4 bg-white rounded-xl border border-zinc-200/90 shadow-2xs">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 font-mono mb-2">Strengths</h2>
            <p className="text-xs text-zinc-700 whitespace-pre-wrap">{session.strengthsText || '—'}</p>
          </div>
          <div className="p-4 bg-white rounded-xl border border-zinc-200/90 shadow-2xs">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 font-mono mb-2">Improvements</h2>
            <p className="text-xs text-zinc-700 whitespace-pre-wrap">{session.weaknessesText || '—'}</p>
          </div>
        </div>

        <div className="p-4 bg-white rounded-xl border border-zinc-200/90 shadow-2xs">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 font-mono mb-3">Transcript & Evaluations</h2>
          <div className="space-y-3">
            {session.messages.map((m) => (
              <div key={m.id} className="p-3 rounded-lg bg-zinc-50 border border-zinc-200/70">
                <p className="text-[10px] font-mono uppercase text-zinc-400 mb-1">
                  {m.senderRole === 'INTERVIEWER' ? 'Interviewer' : 'You'} • Q{m.questionNumber}
                </p>
                <p className="text-xs text-zinc-800 whitespace-pre-wrap">{m.content}</p>
                {m.evaluationScore != null && (
                  <p className="text-[11px] text-emerald-700 mt-1 font-medium">Score: {m.evaluationScore}/10</p>
                )}
                {m.evaluationFeedback && <p className="text-[11px] text-zinc-600 mt-0.5">{m.evaluationFeedback}</p>}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <div className="flex items-center justify-between pb-2 border-b border-zinc-200/80">
        <div>
          <h1 className="text-lg font-bold tracking-tight text-zinc-900">{session.targetRole} Interview</h1>
          <p className="text-[11px] text-zinc-500">
            Question {Math.min(answeredCount + 1, session.totalQuestions)} of {session.totalQuestions}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1 text-xs font-mono text-zinc-700">
            <Clock className="w-3.5 h-3.5" /> {formatTime(remaining)}
          </span>
          <button onClick={togglePause} className="p-1.5 rounded-md border border-zinc-200 hover:bg-zinc-50 cursor-pointer" title={isPaused ? 'Resume' : 'Pause'}>
            {isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
          </button>
          <button onClick={endInterview} className="p-1.5 rounded-md border border-rose-200 text-rose-600 hover:bg-rose-50 cursor-pointer" title="End interview">
            <Square className="w-4 h-4" />
          </button>
        </div>
      </div>

      {error && <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-[11px] text-rose-700">{error}</div>}
      {micError && (
        <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-[11px] text-amber-800 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" /> {micError}
        </div>
      )}

      <div className="p-5 bg-white rounded-xl border border-zinc-200/90 shadow-2xs">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] font-mono uppercase text-zinc-400">Current Question</span>
          <span className={`text-[10px] font-mono px-2 py-0.5 rounded-sm border ${isSpeaking ? 'bg-blue-50 text-blue-700 border-blue-200' : 'bg-zinc-100 text-zinc-500 border-zinc-200'}`}>
            {isSpeaking ? 'AI SPEAKING' : 'AI IDLE'}
          </span>
        </div>
        <p className="text-sm text-zinc-900 leading-relaxed">{currentQuestion}</p>
        <div className="flex items-center gap-2 mt-3">
          <button onClick={() => speakQuestion(currentQuestion)} disabled={!synthesisOk} className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-zinc-700 bg-white border border-zinc-200 rounded-md hover:bg-zinc-50 cursor-pointer disabled:opacity-50">
            <RotateCcw className="w-3 h-3" /> Repeat
          </button>
          {synthesisOk && voices.length > 0 && (
            <select value={voiceName} onChange={(e) => setVoiceName(e.target.value)} className="px-2 py-1 text-[11px] bg-slate-50 border border-slate-200 rounded-md">
              <option value="">Default voice</option>
              {voices.map((v) => (
                <option key={v.name} value={v.name}>{v.name}</option>
              ))}
            </select>
          )}
        </div>
      </div>

      <div className="p-5 bg-white rounded-xl border border-zinc-200/90 shadow-2xs">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] font-mono uppercase text-zinc-400">Your Answer</span>
          <span className={`text-[10px] font-mono px-2 py-0.5 rounded-sm border ${isListening ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-zinc-100 text-zinc-500 border-zinc-200'}`}>
            {isListening ? 'MIC ON' : 'MIC OFF'}
          </span>
        </div>

        <textarea
          value={transcript}
          onChange={(e) => setTranscript(e.target.value)}
          rows={4}
          placeholder={recognitionOk ? 'Your speech will appear here. You can edit before submitting.' : 'Type your answer here.'}
          className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
        />
        {interim && <p className="text-[11px] text-zinc-400 mt-1 italic">{interim}</p>}

        <div className="flex flex-wrap items-center gap-2 mt-3">
          <button
            onClick={toggleMic}
            disabled={!recognitionOk}
            className={`inline-flex items-center gap-1 px-3 py-1.5 text-[11px] font-medium rounded-md cursor-pointer disabled:opacity-50 ${isListening ? 'bg-rose-600 text-white hover:bg-rose-700' : 'bg-[#3B82F6] text-white hover:bg-[#1D4ED8]'}`}
          >
            {isListening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
            {isListening ? 'Stop' : 'Answer'}
          </button>
          <button
            onClick={submitAnswer}
            disabled={!transcript.trim() || submitting || isPaused}
            className="inline-flex items-center gap-1 px-3 py-1.5 text-[11px] font-medium text-white bg-emerald-600 hover:bg-emerald-700 rounded-md cursor-pointer disabled:opacity-50"
          >
            <Send className="w-3.5 h-3.5" /> {submitting ? 'Submitting...' : 'Submit Answer'}
          </button>
          {synthesisOk && isSpeaking && (
            <button onClick={() => { stopSpeaking(); setIsSpeaking(false); }} className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-medium text-zinc-700 bg-white border border-zinc-200 rounded-md hover:bg-zinc-50 cursor-pointer">
              <Volume2 className="w-3.5 h-3.5" /> Stop audio
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

const Stat: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="p-4 rounded-xl bg-white border border-zinc-200/90 shadow-2xs">
    <p className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wider font-mono">{label}</p>
    <p className="text-lg font-bold text-zinc-900 mt-1">{value}</p>
  </div>
);