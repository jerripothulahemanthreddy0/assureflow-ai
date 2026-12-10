import React, { useEffect, useState } from 'react';
import {
  Calendar,
  Clock,
  Video,
  Plus,
  Trash2,
  ExternalLink,
  User,
  Building,
} from 'lucide-react';
import { interviewService } from '../services/interviewService';
import { applicationService } from '../services/applicationService';
import type { Interview, InterviewType, JobApplication } from '../types';
import { Modal } from '../components/Modal';
import { EmptyState } from '../components/EmptyState';
import { LoadingSpinner } from '../components/LoadingSpinner';

const INTERVIEW_TYPES: { label: string; value: InterviewType }[] = [
  { label: 'Technical Coding', value: 'TECHNICAL' },
  { label: 'System Design', value: 'SYSTEM_DESIGN' },
  { label: 'Behavioral / Leadership', value: 'BEHAVIORAL' },
  { label: 'Initial Phone Screen', value: 'PHONE_SCREEN' },
  { label: 'Hiring Manager', value: 'HIRING_MANAGER' },
  { label: 'HR Discussion', value: 'HR' },
  { label: 'Final Round', value: 'FINAL_ROUND' },
];

export const InterviewsPage: React.FC = () => {
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'UPCOMING' | 'ALL'>('UPCOMING');

  // Schedule Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedAppId, setSelectedAppId] = useState('');
  const [roundName, setRoundName] = useState('Round 1: Technical Deep Dive');
  const [interviewType, setInterviewType] = useState<InterviewType>('TECHNICAL');
  const [scheduledTime, setScheduledTime] = useState('');
  const [meetingLink, setMeetingLink] = useState('');
  const [interviewerInfo, setInterviewerInfo] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadData();
  }, [activeTab]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [interviewData, appData] = await Promise.all([
        activeTab === 'UPCOMING'
          ? interviewService.getUpcomingInterviews()
          : interviewService.getAllInterviews(),
        applicationService.getApplications(),
      ]);
      setInterviews(interviewData);
      setApplications(appData);
      if (appData.length > 0 && !selectedAppId) {
        setSelectedAppId(appData[0].id);
      }
    } catch (err) {
      console.error('Failed to load interviews', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAppId || !scheduledTime) return;

    try {
      setSubmitting(true);
      await interviewService.scheduleInterview({
        applicationId: selectedAppId,
        roundName,
        interviewType,
        scheduledTime,
        meetingLink,
        interviewerInfo,
        notes,
      });

      setIsModalOpen(false);
      resetForm();
      loadData();
    } catch (err) {
      console.error('Failed to schedule interview', err);
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setRoundName('Round 1: Technical Deep Dive');
    setInterviewType('TECHNICAL');
    setScheduledTime('');
    setMeetingLink('');
    setInterviewerInfo('');
    setNotes('');
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Cancel and remove this scheduled interview?')) return;
    try {
      await interviewService.deleteInterview(id);
      loadData();
    } catch (err) {
      console.error('Failed to delete interview', err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Interview Tracker</h1>
          <p className="text-sm text-slate-500 mt-1">
            Stay on schedule for upcoming rounds with links, interviewer profiles, and prep notes.
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-xs transition-colors cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Schedule Interview
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        <button
          onClick={() => setActiveTab('UPCOMING')}
          className={`px-4 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
            activeTab === 'UPCOMING'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200/80'
          }`}
        >
          Upcoming Rounds
        </button>
        <button
          onClick={() => setActiveTab('ALL')}
          className={`px-4 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
            activeTab === 'ALL'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200/80'
          }`}
        >
          All Scheduled
        </button>
      </div>

      {/* Content */}
      {loading ? (
        <LoadingSpinner message="Loading scheduled interviews..." />
      ) : interviews.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title={activeTab === 'UPCOMING' ? 'No upcoming interviews' : 'No interviews scheduled'}
          description="Keep your momentum going. Schedule an interview round linked to one of your active applications."
          actionText="Schedule Interview"
          onAction={() => setIsModalOpen(true)}
        />
      ) : (
        <div className="grid gap-4">
          {interviews.map((item) => {
            const dateObj = new Date(item.scheduledTime);
            const isFuture = dateObj > new Date();

            return (
              <div
                key={item.id}
                className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-xs hover:border-slate-300 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center gap-2.5">
                    <h3 className="text-base font-bold text-slate-900">{item.roundName}</h3>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                      {item.interviewType.replace('_', ' ')}
                    </span>
                    {isFuture ? (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                        Upcoming
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600">
                        Completed / Past
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                    <span className="flex items-center gap-1 font-semibold text-slate-700">
                      <Building className="w-3.5 h-3.5 text-slate-400" />
                      {item.companyName} — {item.jobTitle}
                    </span>
                    <span className="flex items-center gap-1 font-medium text-indigo-600">
                      <Clock className="w-3.5 h-3.5" />
                      {dateObj.toLocaleString([], {
                        weekday: 'short',
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                    {item.interviewerInfo && (
                      <span className="flex items-center gap-1 text-slate-600">
                        <User className="w-3.5 h-3.5 text-slate-400" />
                        {item.interviewerInfo}
                      </span>
                    )}
                  </div>

                  {item.notes && (
                    <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-slate-100 max-w-2xl">
                      Prep notes: {item.notes}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-3 self-end md:self-center shrink-0">
                  {item.meetingLink && (
                    <a
                      href={item.meetingLink.startsWith('http') ? item.meetingLink : `https://${item.meetingLink}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-xs transition-colors"
                    >
                      <Video className="w-3.5 h-3.5" />
                      Join Meeting
                      <ExternalLink className="w-3 h-3 ml-0.5" />
                    </a>
                  )}

                  <button
                    onClick={() => handleDelete(item.id)}
                    className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer"
                    title="Remove interview"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Schedule Interview Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Schedule Interview Round">
        {applications.length === 0 ? (
          <div className="text-center py-6 text-xs text-slate-600 space-y-3">
            <p>You need at least one tracked job application before scheduling an interview.</p>
            <button
              onClick={() => {
                setIsModalOpen(false);
              }}
              className="px-4 py-2 bg-indigo-600 text-white rounded-xl font-semibold"
            >
              Go to Applications
            </button>
          </div>
        ) : (
          <form onSubmit={handleSchedule} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Select Job Application *
              </label>
              <select
                required
                value={selectedAppId}
                onChange={(e) => setSelectedAppId(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
              >
                {applications.map((app) => (
                  <option key={app.id} value={app.id}>
                    {app.job.title} at {app.job.companyName} ({app.status})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Round Name *</label>
                <input
                  type="text"
                  required
                  value={roundName}
                  onChange={(e) => setRoundName(e.target.value)}
                  placeholder="e.g. Technical Coding Round"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Interview Type</label>
                <select
                  value={interviewType}
                  onChange={(e) => setInterviewType(e.target.value as InterviewType)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                >
                  {INTERVIEW_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Scheduled Date & Time *
                </label>
                <input
                  type="datetime-local"
                  required
                  value={scheduledTime}
                  onChange={(e) => setScheduledTime(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Interviewer Info</label>
                <input
                  type="text"
                  value={interviewerInfo}
                  onChange={(e) => setInterviewerInfo(e.target.value)}
                  placeholder="e.g. Jane Doe (Engineering Manager)"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Meeting Link (Zoom, Google Meet, Teams)</label>
              <input
                type="text"
                value={meetingLink}
                onChange={(e) => setMeetingLink(e.target.value)}
                placeholder="https://meet.google.com/xyz-abc"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Preparation Notes / Focus Areas</label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Key architecture questions, live coding framework, portfolio highlights..."
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-xs disabled:opacity-50"
              >
                {submitting ? 'Scheduling...' : 'Confirm Schedule'}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
