import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BotMessageSquare,
  BookOpen,
  Play,
  CheckCircle2,
  Lightbulb,
  ArrowRight,
  Search,
  History,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { careerService } from '../services/careerService';
import { mockInterviewService } from '../services/mockInterviewService';
import type { InterviewQuestion, MockInterviewSession } from '../types';
import { LoadingSpinner } from '../components/LoadingSpinner';

const CATEGORIES = [
  'ALL',
  'Java & Spring Boot',
  'Frontend & React',
  'Databases & SQL',
  'System Design',
  'Behavioral & Leadership',
];

const DIFFICULTIES = ['ALL', 'Intermediate', 'Advanced'];

export const MockInterviewHubPage: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const [questions, setQuestions] = useState<InterviewQuestion[]>([]);
  const [sessions, setSessions] = useState<MockInterviewSession[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedDifficulty, setSelectedDifficulty] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  const [activeQuestionId, setActiveQuestionId] = useState<string | null>(null);
  const [practiceAnswer, setPracticeAnswer] = useState('');
  const [practiceFeedback, setPracticeFeedback] = useState<{
    questionId: string;
    matchedPoints: string[];
    missedPoints: string[];
    score: number;
  } | null>(null);

  useEffect(() => {
    loadData();
  }, [selectedCategory, isAuthenticated]);

  const loadData = async () => {
    try {
      setLoading(true);
      const qData = await careerService.getInterviewPrep(selectedCategory);
      setQuestions(qData);
      if (isAuthenticated) {
        const sData = await mockInterviewService.getMySessions().catch(() => []);
        setSessions(sData);
      }
    } catch (err) {
      console.error('Failed to load interview prep data', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredQuestions = questions.filter((q) => {
    const matchesDiff = selectedDifficulty === 'ALL' || q.difficulty === selectedDifficulty;
    const matchesSearch =
      !searchTerm.trim() ||
      q.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
      q.category.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesDiff && matchesSearch;
  });

  const handleEvaluatePractice = (q: InterviewQuestion) => {
    const lower = practiceAnswer.toLowerCase();
    const matchedPoints: string[] = [];
    const missedPoints: string[] = [];

    for (const pt of q.keyPoints) {
      const keywords = pt
        .toLowerCase()
        .split(/\W+/)
        .filter((w) => w.length > 4);
      const hit = keywords.some((kw) => lower.includes(kw));
      if (hit) matchedPoints.push(pt);
      else missedPoints.push(pt);
    }

    const ratio = q.keyPoints.length > 0 ? matchedPoints.length / q.keyPoints.length : 0;
    const lengthBonus = practiceAnswer.trim().length > 120 ? 2 : practiceAnswer.trim().length > 40 ? 1 : 0;
    const score = Math.min(10, Math.max(2, Math.round(ratio * 8 + lengthBonus)));

    setPracticeFeedback({
      questionId: q.id,
      matchedPoints,
      missedPoints,
      score,
    });
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-12 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-zinc-500 uppercase tracking-wider mb-1">
            <BotMessageSquare className="w-3.5 h-3.5" />
            Interview Studio
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-950">Mock Interview & Technical Prep</h1>
          <p className="text-sm text-zinc-600 mt-1">
            Practice core engineering concepts, submit structured responses, and launch multi-turn mock interviews.
          </p>
        </div>

        <Link
          to={isAuthenticated ? '/mock-interview' : '/login'}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#3B82F6] hover:bg-[#1D4ED8] text-white text-xs font-semibold shadow-xs self-start md:self-auto"
        >
          <Play className="w-3.5 h-3.5" />
          {isAuthenticated ? 'Launch Full Mock Session' : 'Sign In for Saved Mock Sessions'}
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Fallback Notice */}
      <div className="px-4 py-2.5 rounded-xl bg-zinc-100 border border-zinc-200 text-zinc-700 text-xs flex flex-wrap items-center justify-between gap-2">
        <span>
          <strong>Evaluation Mode:</strong> Uses deterministic rule-based rubric evaluation unless an external AI provider key is configured on the backend.
        </span>
        {isAuthenticated && (
          <span className="inline-flex items-center gap-1.5 font-semibold text-zinc-900">
            <History className="w-3.5 h-3.5" />
            {sessions.length} Saved Mock Session{sessions.length === 1 ? '' : 's'}
          </span>
        )}
      </div>

      {/* Category, Difficulty & Search Controls */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-[#3B82F6] text-white'
                  : 'bg-white text-zinc-600 hover:bg-zinc-100 border border-zinc-200'
              }`}
            >
              {cat === 'ALL' ? 'All Categories' : cat}
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search Java, Spring Boot, React, SQL, System Design..."
              className="w-full pl-9 pr-3 py-2 bg-white border border-zinc-200 rounded-xl text-xs focus:outline-hidden focus:ring-2 focus:ring-zinc-900"
            />
          </div>
          <select
            value={selectedDifficulty}
            onChange={(e) => setSelectedDifficulty(e.target.value)}
            className="px-3 py-2 bg-white border border-zinc-200 rounded-xl text-xs font-medium text-zinc-700"
          >
            {DIFFICULTIES.map((d) => (
              <option key={d} value={d}>
                {d === 'ALL' ? 'All Difficulties' : d}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Questions & Interactive Practice */}
      {loading ? (
        <LoadingSpinner message="Loading interview questions from backend..." />
      ) : filteredQuestions.length === 0 ? (
        <div className="p-8 text-center bg-white rounded-2xl border border-zinc-200 text-xs text-zinc-500">
          No questions match your current filters.
        </div>
      ) : (
        <div className="space-y-4">
          {filteredQuestions.map((q) => {
            const isOpen = activeQuestionId === q.id;
            const fb = practiceFeedback?.questionId === q.id ? practiceFeedback : null;

            return (
              <div key={q.id} className="bg-white rounded-2xl border border-zinc-200/80 shadow-xs overflow-hidden">
                <div className="p-5 flex items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-zinc-100 text-zinc-700 border border-zinc-200">
                        {q.category}
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-50 text-amber-700 border border-amber-200">
                        {q.difficulty}
                      </span>
                    </div>
                    <h2 className="text-sm font-bold text-zinc-950">{q.question}</h2>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setActiveQuestionId(isOpen ? null : q.id);
                      setPracticeAnswer('');
                      setPracticeFeedback(null);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-100 hover:bg-zinc-200 text-zinc-800 text-xs font-semibold shrink-0 cursor-pointer"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    {isOpen ? 'Close' : 'Practice'}
                  </button>
                </div>

                {isOpen && (
                  <div className="px-5 pb-5 pt-4 border-t border-zinc-100 bg-zinc-50/50 space-y-4 text-xs">
                    <div className="space-y-2">
                      <label className="block font-semibold text-zinc-900">Your Practice Answer</label>
                      <textarea
                        rows={4}
                        value={practiceAnswer}
                        onChange={(e) => setPracticeAnswer(e.target.value)}
                        placeholder="Write your technical explanation or STAR response here..."
                        className="w-full p-3 bg-white border border-zinc-200 rounded-xl text-xs focus:outline-hidden focus:ring-2 focus:ring-zinc-900"
                      />
                      <button
                        type="button"
                        onClick={() => handleEvaluatePractice(q)}
                        disabled={!practiceAnswer.trim()}
                        className="px-4 py-2 rounded-xl bg-[#3B82F6] hover:bg-[#1D4ED8] text-white font-semibold text-xs disabled:opacity-50 cursor-pointer"
                      >
                        Check Answer Against Key Competencies
                      </button>
                    </div>

                    {fb && (
                      <div className="p-4 bg-white rounded-xl border border-zinc-200 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-zinc-900">Rule-Based Rubric Score</span>
                          <span className="font-mono font-bold text-indigo-600">{fb.score} / 10</span>
                        </div>
                        {fb.matchedPoints.length > 0 && (
                          <div className="text-emerald-700">
                            <strong>Covered:</strong> {fb.matchedPoints.join(' • ')}
                          </div>
                        )}
                        {fb.missedPoints.length > 0 && (
                          <div className="text-amber-700">
                            <strong>Consider adding:</strong> {fb.missedPoints.join(' • ')}
                          </div>
                        )}
                      </div>
                    )}

                    <div className="p-4 bg-white rounded-xl border border-zinc-200 space-y-2">
                      <p className="font-bold text-zinc-900 flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        Key Competencies
                      </p>
                      <ul className="list-disc pl-5 space-y-1 text-zinc-600">
                        {q.keyPoints.map((pt, idx) => (
                          <li key={idx}>{pt}</li>
                        ))}
                      </ul>
                      <p className="font-bold text-zinc-900 flex items-center gap-1.5 pt-2">
                        <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
                        Answer Framework
                      </p>
                      <p className="text-zinc-600 leading-relaxed">{q.answerFramework}</p>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
