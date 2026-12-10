import React, { useEffect, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Lightbulb,
  CheckCircle,
  Search,
} from 'lucide-react';
import { careerService } from '../services/careerService';
import type { InterviewQuestion } from '../types';
import { LoadingSpinner } from '../components/LoadingSpinner';

const CATEGORIES = [
  'ALL',
  'System Design',
  'Java & Spring Boot',
  'Frontend & React',
  'Databases & SQL',
  'Behavioral & Leadership',
];

export const InterviewPrepPage: React.FC = () => {
  const [questions, setQuestions] = useState<InterviewQuestion[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>('sd-1');

  useEffect(() => {
    loadQuestions();
  }, [selectedCategory]);

  const loadQuestions = async () => {
    try {
      setLoading(true);
      const data = await careerService.getInterviewPrep(selectedCategory);
      setQuestions(data);
    } catch (err) {
      console.error('Failed to load prep questions', err);
    } finally {
      setLoading(false);
    }
  };

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  return (
    <div className="space-y-6">
      {/* Header & Search */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Interview Preparation</h1>
          <p className="text-sm text-slate-500 mt-1">
            High-yield technical and behavioral interview frameworks curated for software engineering candidates.
          </p>
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search topics or keywords..."
            className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
          />
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-slate-200">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
              selectedCategory === cat
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200/80'
            }`}
          >
            {cat === 'ALL' ? 'All Categories' : cat}
          </button>
        ))}
      </div>

      {/* Questions Accordion */}
      {loading ? (
        <LoadingSpinner message="Loading interview questions..." />
      ) : questions.length === 0 ? (
        <div className="p-8 text-center bg-white rounded-2xl border border-slate-200 text-xs text-slate-500">
          No questions found in this category.
        </div>
      ) : (
        <div className="space-y-4">
          {questions
            .filter((q) =>
              !searchTerm.trim() ||
              q.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
              q.category.toLowerCase().includes(searchTerm.toLowerCase())
            )
            .map((q) => {
            const isExpanded = expandedId === q.id;

            return (
              <div
                key={q.id}
                className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden transition-all"
              >
                <button
                  onClick={() => toggleExpand(q.id)}
                  className="w-full p-5 text-left flex items-start justify-between gap-4 hover:bg-slate-50/50 transition-colors cursor-pointer"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200">
                        {q.category}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                          q.difficulty === 'Advanced'
                            ? 'bg-rose-50 text-rose-700 border border-rose-200'
                            : q.difficulty === 'Intermediate'
                            ? 'bg-amber-50 text-amber-700 border border-amber-200'
                            : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        }`}
                      >
                        {q.difficulty}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-slate-900">{q.question}</h3>
                  </div>

                  <div className="p-1 rounded-lg text-slate-400 hover:text-slate-600">
                    {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                  </div>
                </button>

                {isExpanded && (
                  <div className="px-5 pb-5 pt-2 border-t border-slate-100 bg-slate-50/40 space-y-4 text-xs animate-in fade-in duration-150">
                    <div>
                      <h4 className="font-bold text-indigo-900 uppercase tracking-wider text-[11px] mb-2 flex items-center gap-1.5">
                        <CheckCircle className="w-3.5 h-3.5 text-indigo-600" />
                        Key Competencies to Demonstrate
                      </h4>
                      <ul className="grid sm:grid-cols-2 gap-2 text-slate-700">
                        {q.keyPoints.map((pt, i) => (
                          <li
                            key={i}
                            className="flex items-start gap-2 bg-white p-2.5 rounded-xl border border-slate-200/60 shadow-2xs"
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 mt-1.5 shrink-0" />
                            <span>{pt}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="p-4 bg-white rounded-xl border border-slate-200/80 shadow-2xs space-y-1.5">
                      <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                        <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
                        Structural Answer Framework
                      </h4>
                      <p className="text-slate-600 leading-relaxed">{q.answerFramework}</p>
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
