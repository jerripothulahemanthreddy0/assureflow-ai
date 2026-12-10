import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  MapPin,
  Building,
  DollarSign,
  Compass,
  Sparkles,
  CheckCircle2,
  Plus,
  Layers,
  Bookmark,
} from 'lucide-react';
import { jobService } from '../services/jobService';
import { applicationService } from '../services/applicationService';
import type { Job } from '../types';
import { Modal } from '../components/Modal';
import { EmptyState } from '../components/EmptyState';
import { LoadingSpinner } from '../components/LoadingSpinner';

export const JobsPage: React.FC = () => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [savedJobIds, setSavedJobIds] = useState<Set<string>>(new Set());
  const [viewMode, setViewMode] = useState<'ALL' | 'SAVED'>('ALL');
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [country, setCountry] = useState('India');
  const [location, setLocation] = useState('India');
  const [employmentType, setEmploymentType] = useState('');

  // Selected Job Detail Modal
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [applyingJobId, setApplyingJobId] = useState<string | null>(null);
  const [appliedSuccess, setAppliedSuccess] = useState<string | null>(null);

  // New Job Form State
  const [newTitle, setNewTitle] = useState('');
  const [newCompany, setNewCompany] = useState('');
  const [newLocation, setNewLocation] = useState('');
  const [newType, setNewType] = useState('FULL_TIME');
  const [newSalary, setNewSalary] = useState('');
  const [newDescription, setNewDescription] = useState('');

  const navigate = useNavigate();

  useEffect(() => {
    loadJobs();
  }, [employmentType, viewMode]);

  const loadJobs = async () => {
    try {
      setLoading(true);
      const [jobsData, savedData] = await Promise.all([
        viewMode === 'SAVED'
          ? jobService.getSavedJobs()
          : jobService.searchJobs(
              query || undefined,
              location || undefined,
              employmentType || undefined
            ),
        jobService.getSavedJobs().catch(() => [] as Job[]),
      ]);
      setJobs(jobsData);
      setSavedJobIds(new Set(savedData.map((j) => j.id!).filter(Boolean)));
    } catch (err) {
      console.error('Failed to load jobs', err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleSave = async (jobId?: string) => {
    if (!jobId) return;
    try {
      if (savedJobIds.has(jobId)) {
        await jobService.unsaveJob(jobId);
        setSavedJobIds((prev) => {
          const next = new Set(prev);
          next.delete(jobId);
          return next;
        });
        if (viewMode === 'SAVED') {
          setJobs((prev) => prev.filter((j) => j.id !== jobId));
        }
      } else {
        await jobService.saveJob(jobId);
        setSavedJobIds((prev) => new Set(prev).add(jobId));
      }
    } catch (err) {
      console.error('Failed to toggle saved job', err);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    loadJobs();
  };

  const handleApply = async (job: Job) => {
    try {
      setApplyingJobId(job.id || 'current');
      await applicationService.createApplication({
        job: {
          companyName: job.companyName,
          title: job.title,
          location: job.location,
          employmentType: job.employmentType,
          salaryRange: job.salaryRange,
          description: job.description,
        },
        status: 'APPLIED',
        notes: `Applied directly from CareerPilot Job Board on ${new Date().toLocaleDateString()}`,
      });
      setAppliedSuccess(`Successfully tracked application for ${job.title} at ${job.companyName}!`);
      setTimeout(() => setAppliedSuccess(null), 4000);
      if (isDetailModalOpen) setIsDetailModalOpen(false);
    } catch (err) {
      console.error('Failed to apply/track job', err);
    } finally {
      setApplyingJobId(null);
    }
  };

  const handleCreateJob = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newCompany) return;

    try {
      await jobService.createJob({
        title: newTitle,
        companyName: newCompany,
        location: newLocation,
        employmentType: newType,
        salaryRange: newSalary,
        description: newDescription,
      });
      setIsCreateModalOpen(false);
      setNewTitle('');
      setNewCompany('');
      setNewLocation('');
      setNewSalary('');
      setNewDescription('');
      loadJobs();
    } catch (err) {
      console.error('Failed to create job', err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Job Board & Listings</h1>
          <p className="text-sm text-slate-500 mt-1">
            Discover curated engineering opportunities and track them into your application pipeline with 1 click.
          </p>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <div className="inline-flex rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setViewMode('ALL')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                viewMode === 'ALL' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All Listings
            </button>
            <button
              type="button"
              onClick={() => setViewMode('SAVED')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                viewMode === 'SAVED' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" />
              Saved ({savedJobIds.size})
            </button>
          </div>
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-xs transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Post New Job
          </button>
        </div>
      </div>

      {/* Dev Sample Notice */}
      <div className="px-4 py-2.5 rounded-xl bg-amber-50/70 border border-amber-200/80 text-amber-900 text-xs flex items-center justify-between gap-2">
        <span>
          <strong>Development Catalog:</strong> Displaying locally seeded sample job listings and user-created postings (external live job-provider API integration is not configured).
        </span>
      </div>

      {/* Applied Toast Alert */}
      {appliedSuccess && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center justify-between text-xs font-semibold animate-in fade-in duration-200">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{appliedSuccess}</span>
          </div>
          <button
            onClick={() => navigate('/applications')}
            className="text-emerald-700 underline hover:text-emerald-900 font-bold ml-4"
          >
            View in Applications
          </button>
        </div>
      )}

      {/* Search & Filters */}
      <form
        onSubmit={handleSearch}
        className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-xs grid sm:grid-cols-2 lg:grid-cols-4 gap-3"
      >
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Role title or keywords..."
            className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="relative">
          <MapPin className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <select
            value={country}
            onChange={(e) => {
              const next = e.target.value;
              setCountry(next);
              setLocation(next === 'All' ? '' : next);
            }}
            className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
          >
            <option value="India">India</option>
            <option value="United States">United States</option>
            <option value="Remote">Remote (India)</option>
            <option value="All">All Countries</option>
          </select>
        </div>

        <div className="relative">
          <MapPin className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="City / Location..."
            className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="flex gap-2">
          <select
            value={employmentType}
            onChange={(e) => setEmploymentType(e.target.value)}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
          >
            <option value="">All Employment Types</option>
            <option value="FULL_TIME">Full Time</option>
            <option value="PART_TIME">Part Time</option>
            <option value="CONTRACT">Contract</option>
            <option value="INTERNSHIP">Internship</option>
          </select>
          <button
            type="submit"
            className="px-4 py-2 bg-[#3B82F6] hover:bg-[#1D4ED8] text-white text-xs font-semibold rounded-xl shadow-xs shrink-0 cursor-pointer"
          >
            Search
          </button>
        </div>
      </form>

      {/* JobList */}
      {loading ? (
        <LoadingSpinner message="Searching available jobs..." />
      ) : jobs.length === 0 ? (
        <EmptyState
          icon={Compass}
          title="No jobs found"
          description="Try modifying your keyword search or location filters, or post a new job position."
          actionText="Clear Filters"
          onAction={() => {
            setQuery('');
            setCountry('India');
            setLocation('India');
            setEmploymentType('');
            loadJobs();
          }}
        />
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {jobs.map((job) => (
            <div
              key={job.id}
              className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-xs hover:border-indigo-300 transition-all flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">{job.title}</h3>
                    <p className="text-xs font-semibold text-indigo-600 flex items-center gap-1.5 mt-0.5">
                      <Building className="w-3.5 h-3.5 text-indigo-400" />
                      {job.companyName}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {job.employmentType && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">
                        {job.employmentType.replace('_', ' ')}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => handleToggleSave(job.id)}
                      className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                        job.id && savedJobIds.has(job.id)
                          ? 'bg-indigo-50 border-indigo-200 text-indigo-600'
                          : 'bg-white border-slate-200 text-slate-400 hover:text-slate-700'
                      }`}
                      title={job.id && savedJobIds.has(job.id) ? 'Remove bookmark' : 'Save job'}
                    >
                      <Bookmark className="w-3.5 h-3.5" fill={job.id && savedJobIds.has(job.id) ? 'currentColor' : 'none'} />
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                  {job.location && (
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      {job.location}
                    </span>
                  )}
                  {job.salaryRange && (
                    <span className="flex items-center gap-1">
                      <DollarSign className="w-3.5 h-3.5 text-slate-400" />
                      {job.salaryRange}
                    </span>
                  )}
                </div>

                {job.description && (
                  <p className="text-xs text-slate-600 line-clamp-3 pt-1">{job.description}</p>
                )}
              </div>

              <div className="flex items-center justify-between pt-4 mt-3 border-t border-slate-100">
                <button
                  onClick={() => {
                    setSelectedJob(job);
                    setIsDetailModalOpen(true);
                  }}
                  className="text-xs font-semibold text-slate-600 hover:text-indigo-600 cursor-pointer"
                >
                  View Details
                </button>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      navigate('/skill-gap', {
                        state: {
                          jobTitle: job.title,
                          companyName: job.companyName,
                          jobDescription: job.description,
                        },
                      });
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-xl transition-colors cursor-pointer"
                    title="Analyze skill compatibility"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    Match Skills
                  </button>

                  <button
                    onClick={() => handleApply(job)}
                    disabled={applyingJobId === job.id}
                    className="inline-flex items-center gap-1 px-3.5 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-xs transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <Layers className="w-3.5 h-3.5" />
                    {applyingJobId === job.id ? 'Tracking...' : 'Track Application'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* View Details Modal */}
      <Modal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        title={selectedJob ? `${selectedJob.title} – ${selectedJob.companyName}` : 'Job Details'}
      >
        {selectedJob && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 p-3 bg-slate-50 rounded-xl">
              {selectedJob.location && (
                <span className="flex items-center gap-1">
                  <MapPin className="w-4 h-4 text-slate-400" />
                  {selectedJob.location}
                </span>
              )}
              {selectedJob.salaryRange && (
                <span className="flex items-center gap-1">
                  <DollarSign className="w-4 h-4 text-slate-400" />
                  {selectedJob.salaryRange}
                </span>
              )}
              {selectedJob.employmentType && (
                <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-indigo-100 text-indigo-700">
                  {selectedJob.employmentType.replace('_', ' ')}
                </span>
              )}
            </div>

            <div>
              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Job Description & Scope
              </h4>
              <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-line bg-white p-4 rounded-xl border border-slate-200">
                {selectedJob.description || 'No description provided.'}
              </p>
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => {
                  navigate('/skill-gap', {
                    state: {
                      jobTitle: selectedJob.title,
                      companyName: selectedJob.companyName,
                      jobDescription: selectedJob.description,
                    },
                  });
                }}
                className="px-4 py-2 text-xs font-semibold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-xl flex items-center gap-1.5"
              >
                <Sparkles className="w-4 h-4" />
                Analyze Skill Gap
              </button>
              <button
                type="button"
                onClick={() => handleApply(selectedJob)}
                disabled={applyingJobId === selectedJob.id}
                className="px-5 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-xs flex items-center gap-1.5 disabled:opacity-50"
              >
                <Layers className="w-4 h-4" />
                Track Application
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Post New Job Modal */}
      <Modal isOpen={isCreateModalOpen} onClose={() => setIsCreateModalOpen(false)} title="Post New Job Listing">
        <form onSubmit={handleCreateJob} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Job Title *</label>
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g. Lead Frontend Engineer"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Company Name *</label>
              <input
                type="text"
                required
                value={newCompany}
                onChange={(e) => setNewCompany(e.target.value)}
                placeholder="e.g. TechCorp"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Location</label>
              <input
                type="text"
                value={newLocation}
                onChange={(e) => setNewLocation(e.target.value)}
                placeholder="e.g. Remote / New York, NY"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Employment Type</label>
              <select
                value={newType}
                onChange={(e) => setNewType(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
              >
                <option value="FULL_TIME">Full Time</option>
                <option value="PART_TIME">Part Time</option>
                <option value="CONTRACT">Contract</option>
                <option value="INTERNSHIP">Internship</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Salary Range</label>
            <input
              type="text"
              value={newSalary}
              onChange={(e) => setNewSalary(e.target.value)}
              placeholder="e.g. $130,000 - $160,000"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Description & Required Skills</label>
            <textarea
              rows={4}
              required
              value={newDescription}
              onChange={(e) => setNewDescription(e.target.value)}
              placeholder="Include required technologies (e.g. Java, Spring Boot, React, Docker)..."
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsCreateModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-xs"
            >
              Publish Job
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
