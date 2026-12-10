import React, { useEffect, useState, useRef } from 'react';
import {
  FileText,
  Plus,
  Star,
  Trash2,
  Edit3,
  Calendar,
  Code,
  Upload,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Target,
} from 'lucide-react';
import { resumeService } from '../services/resumeService';
import type {
  Resume,
  CreateResumeRequest,
  ResumeMatchResultDto,
} from '../types';
import { Modal } from '../components/Modal';
import { EmptyState } from '../components/EmptyState';
import { LoadingSpinner } from '../components/LoadingSpinner';

export const ResumesPage: React.FC = () => {
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [loading, setLoading] = useState(true);

  // Modals
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isMatchModalOpen, setIsMatchModalOpen] = useState(false);
  const [editingResume, setEditingResume] = useState<Resume | null>(null);

  // Form State
  const [formTitle, setFormTitle] = useState('');
  const [formTargetRole, setFormTargetRole] = useState('');
  const [formVersion, setFormVersion] = useState('v1.0');
  const [formSummary, setFormSummary] = useState('');
  const [formSkills, setFormSkills] = useState('');
  const [formExperience, setFormExperience] = useState('');
  const [formEducation, setFormEducation] = useState('');
  const [formDefault, setFormDefault] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // PDF Upload State
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Job Matching State
  const [matchResumeId, setMatchResumeId] = useState('');
  const [matchJobDesc, setMatchJobDesc] = useState('');
  const [matchJobTitle, setMatchJobTitle] = useState('');
  const [matching, setMatching] = useState(false);
  const [matchResult, setMatchResult] = useState<ResumeMatchResultDto | null>(null);

  useEffect(() => {
    loadResumes();
  }, []);

  const loadResumes = async () => {
    try {
      setLoading(true);
      const data = await resumeService.getResumes();
      setResumes(data);
      if (data.length > 0 && !matchResumeId) {
        setMatchResumeId(data[0].id);
      }
    } catch (err) {
      console.error('Failed to load resumes', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCreate = () => {
    setEditingResume(null);
    setFormTitle('');
    setFormTargetRole('');
    setFormVersion('v1.0');
    setFormSummary('');
    setFormSkills('');
    setFormExperience('');
    setFormEducation('');
    setFormDefault(false);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (r: Resume) => {
    setEditingResume(r);
    setFormTitle(r.title);
    setFormTargetRole(r.targetRole || '');
    setFormVersion(r.versionName || 'v1.0');
    setFormSummary(r.summary || '');
    setFormSkills(r.skillsList || '');
    setFormExperience(r.experienceText || '');
    setFormEducation(r.educationText || '');
    setFormDefault(r.isDefault);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle) return;

    try {
      setSubmitting(true);
      const req: CreateResumeRequest = {
        title: formTitle,
        targetRole: formTargetRole,
        versionName: formVersion,
        summary: formSummary,
        skillsList: formSkills,
        experienceText: formExperience,
        educationText: formEducation,
        isDefault: formDefault,
      };

      if (editingResume) {
        await resumeService.updateResume(editingResume.id, req);
      } else {
        await resumeService.createResume(req);
      }

      setIsModalOpen(false);
      loadResumes();
    } catch (err) {
      console.error('Failed to save resume', err);
    } finally {
      setSubmitting(false);
    }
  };

  const handlePdfUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadFile) return;

    try {
      setUploading(true);
      setUploadError(null);
      const parsed = await resumeService.uploadPdf(uploadFile);

      // Pre-fill create form with extracted data
      setFormTitle(parsed.suggestedTitle || 'Extracted Resume');
      setFormTargetRole(parsed.suggestedTargetRole || 'Software Engineer');
      setFormVersion('v1.0-pdf');
      setFormSummary(parsed.summary || '');
      setFormSkills(parsed.extractedSkills ? parsed.extractedSkills.join(', ') : '');
      setFormExperience(parsed.experienceText || '');
      setFormEducation(parsed.educationText || '');
      setFormDefault(resumes.length === 0);

      setIsUploadModalOpen(false);
      setIsModalOpen(true);
    } catch (err: any) {
      console.error('PDF upload failed', err);
      setUploadError(err.response?.data?.message || 'Failed to parse PDF resume.');
    } finally {
      setUploading(false);
    }
  };

  const handleMatchJob = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!matchJobDesc.trim()) return;

    try {
      setMatching(true);
      const result = await resumeService.matchJob({
        resumeId: matchResumeId,
        jobDescription: matchJobDesc.trim(),
        jobTitle: matchJobTitle.trim() || undefined,
      });
      setMatchResult(result);
    } catch (err) {
      console.error('Failed to match resume against job', err);
    } finally {
      setMatching(false);
    }
  };

  const handleSetDefault = async (id: string) => {
    try {
      await resumeService.setDefaultResume(id);
      loadResumes();
    } catch (err) {
      console.error('Failed to set default', err);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this resume profile?')) return;
    try {
      await resumeService.deleteResume(id);
      loadResumes();
    } catch (err) {
      console.error('Failed to delete resume', err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-2 border-b border-zinc-200/80">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-zinc-900">Resume Intelligence</h1>
            <span className="text-[10px] font-mono uppercase bg-zinc-100 text-zinc-600 px-2 py-0.5 rounded-sm border border-zinc-200 font-medium">
              Parser & Matcher
            </span>
          </div>
          <p className="text-xs text-zinc-500 mt-0.5">
            Extract skills from PDF documents, maintain targeted versions, and benchmark alignment against job postings.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            onClick={() => {
              setMatchResult(null);
              setIsMatchModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-700 bg-white hover:bg-zinc-50 border border-zinc-200 rounded-lg shadow-2xs transition-colors cursor-pointer"
          >
            <Target className="w-3.5 h-3.5 text-zinc-500" />
            Match to Job
          </button>
          <button
            onClick={() => {
              setUploadFile(null);
              setUploadError(null);
              setIsUploadModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-700 bg-white hover:bg-zinc-50 border border-zinc-200 rounded-lg shadow-2xs transition-colors cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5 text-zinc-500" />
            Upload PDF
          </button>
          <button
            onClick={handleOpenCreate}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#3B82F6] hover:bg-[#1D4ED8] rounded-lg shadow-2xs transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            New Version
          </button>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner message="Loading your resume profiles..." />
      ) : resumes.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No resumes registered"
          description="Upload an existing PDF resume to auto-extract technical skills or create a custom version tailored for target engineering positions."
          actionText="Upload PDF Resume"
          onAction={() => setIsUploadModalOpen(true)}
        />
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {resumes.map((resume) => (
            <div
              key={resume.id}
              className={`p-5 bg-white rounded-xl border transition-all flex flex-col justify-between ${
                resume.isDefault
                  ? 'border-zinc-900 shadow-2xs ring-1 ring-zinc-900/10'
                  : 'border-zinc-200/90 shadow-2xs hover:border-zinc-300'
              }`}
            >
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-zinc-900">{resume.title}</h3>
                      <span className="text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded-sm bg-zinc-100 text-zinc-700 border border-zinc-200">
                        {resume.versionName}
                      </span>
                    </div>
                    {resume.targetRole && (
                      <p className="text-xs font-medium text-zinc-600 mt-0.5">
                        Target: {resume.targetRole}
                      </p>
                    )}
                  </div>

                  {resume.isDefault ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-semibold text-zinc-900 bg-zinc-100 rounded-md border border-zinc-200 font-mono">
                      <Star className="w-3 h-3 fill-current text-zinc-900" />
                      DEFAULT
                    </span>
                  ) : (
                    <button
                      onClick={() => handleSetDefault(resume.id)}
                      className="text-[11px] text-zinc-400 hover:text-zinc-800 font-medium cursor-pointer"
                    >
                      Set Default
                    </button>
                  )}
                </div>

                {resume.summary && (
                  <p className="text-xs text-zinc-600 line-clamp-2 bg-zinc-50 p-2.5 rounded-lg border border-zinc-100 leading-relaxed">
                    {resume.summary}
                  </p>
                )}

                {resume.skillsList && (
                  <div className="flex items-start gap-1.5 text-xs text-zinc-600 pt-1">
                    <Code className="w-3.5 h-3.5 text-zinc-400 shrink-0 mt-0.5" />
                    <span className="line-clamp-2 text-[11px] font-mono text-zinc-700">{resume.skillsList}</span>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between pt-3.5 mt-3.5 border-t border-zinc-100">
                <span className="text-[10px] text-zinc-400 flex items-center gap-1 font-mono">
                  <Calendar className="w-3 h-3" />
                  {new Date(resume.updatedAt).toLocaleDateString()}
                </span>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => {
                      setMatchResumeId(resume.id);
                      setMatchResult(null);
                      setIsMatchModalOpen(true);
                    }}
                    className="px-2.5 py-1 text-xs font-semibold text-zinc-700 hover:bg-zinc-100 rounded-md transition-colors cursor-pointer"
                  >
                    Match Job
                  </button>
                  <button
                    onClick={() => handleOpenEdit(resume)}
                    className="p-1.5 text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 rounded-md transition-colors cursor-pointer"
                    title="Edit Resume"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(resume.id)}
                    className="p-1.5 text-zinc-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-colors cursor-pointer"
                    title="Delete Resume"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Upload PDF Modal */}
      <Modal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        title="Upload & Parse PDF Resume"
      >
        <form onSubmit={handlePdfUpload} className="space-y-4">
          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-zinc-300 hover:border-zinc-400 rounded-xl p-8 text-center cursor-pointer transition-colors bg-zinc-50/50"
          >
            <input
              type="file"
              ref={fileInputRef}
              accept=".pdf,application/pdf"
              className="hidden"
              onChange={(e) => {
                if (e.target.files && e.target.files[0]) {
                  setUploadFile(e.target.files[0]);
                }
              }}
            />
            <div className="w-10 h-10 rounded-lg bg-zinc-100 border border-zinc-200 flex items-center justify-center mx-auto mb-2 text-zinc-600">
              <Upload className="w-5 h-5" />
            </div>
            <p className="text-xs font-semibold text-zinc-800">
              {uploadFile ? uploadFile.name : 'Click to select or drag and drop your PDF resume'}
            </p>
            <p className="text-[11px] text-zinc-400 mt-1">PDF format documents up to 10MB</p>
          </div>

          {uploadError && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-rose-800 text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{uploadError}</span>
            </div>
          )}

          <div className="p-3 bg-zinc-50 rounded-lg border border-zinc-200 text-xs text-zinc-600 space-y-1">
            <p className="font-semibold text-zinc-900">Apache PDFBox Extraction:</p>
            <p className="text-[11px] text-zinc-500">
              The engine automatically extracts technical competencies, professional summary, work history, and contact details for your review before saving.
            </p>
          </div>

          <div className="flex justify-end gap-2.5 pt-3 border-t border-zinc-100">
            <button
              type="button"
              onClick={() => setIsUploadModalOpen(false)}
              className="px-3.5 py-1.5 text-xs font-semibold text-zinc-600 hover:bg-zinc-100 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={uploading || !uploadFile}
              className="px-4 py-1.5 text-xs font-semibold text-white bg-[#3B82F6] hover:bg-[#1D4ED8] rounded-lg shadow-2xs disabled:opacity-50"
            >
              {uploading ? 'Extracting Text...' : 'Parse Resume'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Match Resume to Job Modal */}
      <Modal
        isOpen={isMatchModalOpen}
        onClose={() => setIsMatchModalOpen(false)}
        title="Benchmark Resume Against Target Job Description"
        maxWidth="2xl"
      >
        <div className="space-y-4">
          <form onSubmit={handleMatchJob} className="space-y-3">
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">Select Resume</label>
                <select
                  value={matchResumeId}
                  onChange={(e) => setMatchResumeId(e.target.value)}
                  className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-lg text-xs text-zinc-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-zinc-900"
                >
                  {resumes.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.title} ({r.versionName})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">Target Job Title (Optional)</label>
                <input
                  type="text"
                  value={matchJobTitle}
                  onChange={(e) => setMatchJobTitle(e.target.value)}
                  placeholder="e.g. Senior Full Stack Engineer"
                  className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-lg text-xs text-zinc-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-zinc-900"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">Target Job Description *</label>
              <textarea
                rows={4}
                required
                value={matchJobDesc}
                onChange={(e) => setMatchJobDesc(e.target.value)}
                placeholder="Paste the job posting requirements and description here..."
                className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-lg text-xs text-zinc-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-zinc-900 font-mono text-[11px]"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={matching || !matchJobDesc.trim()}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#3B82F6] hover:bg-[#1D4ED8] text-white rounded-lg text-xs font-semibold shadow-2xs transition-colors cursor-pointer disabled:opacity-50"
              >
                <Sparkles className="w-3.5 h-3.5" />
                {matching ? 'Calculating Match Alignment...' : 'Analyze Compatibility'}
              </button>
            </div>
          </form>

          {/* Match Results Breakdown */}
          {matchResult && (
            <div className="pt-3 border-t border-zinc-200 space-y-4 animate-in fade-in duration-150">
              <div className="p-4 bg-zinc-50 rounded-xl border border-zinc-200 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-mono uppercase text-zinc-500 font-semibold">
                    Overall Compatibility Score
                  </span>
                  <p className="text-xl font-bold text-zinc-900">
                    {matchResult.overallScore}% ({matchResult.roleAlignment} ALIGNMENT)
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-xs font-medium text-zinc-600">
                    {matchResult.matchedSkillCount} of {matchResult.totalRequiredSkillCount} Core Skills
                  </span>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 bg-emerald-50/60 border border-emerald-200/80 rounded-lg">
                  <p className="font-bold text-emerald-900 mb-1.5 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    Matched Technical Skills ({matchResult.matchedSkills.length})
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {matchResult.matchedSkills.length > 0 ? (
                      matchResult.matchedSkills.map((s) => (
                        <span key={s} className="px-2 py-0.5 rounded-sm bg-white text-emerald-800 border border-emerald-200 font-mono text-[10px]">
                          {s}
                        </span>
                      ))
                    ) : (
                      <span className="text-zinc-400 italic">None matched</span>
                    )}
                  </div>
                </div>

                <div className="p-3 bg-amber-50/60 border border-amber-200/80 rounded-lg">
                  <p className="font-bold text-amber-900 mb-1.5 flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                    Missing Required Keywords ({matchResult.missingSkills.length})
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {matchResult.missingSkills.length > 0 ? (
                      matchResult.missingSkills.map((s) => (
                        <span key={s} className="px-2 py-0.5 rounded-sm bg-white text-amber-800 border border-amber-200 font-mono text-[10px]">
                          {s}
                        </span>
                      ))
                    ) : (
                      <span className="text-emerald-700 font-semibold">All identified skills present</span>
                    )}
                  </div>
                </div>
              </div>

              {matchResult.actionableRecommendations && matchResult.actionableRecommendations.length > 0 && (
                <div className="p-3.5 bg-zinc-50 rounded-lg border border-zinc-200 text-xs space-y-1.5">
                  <p className="font-bold text-zinc-900">Optimization Recommendations:</p>
                  <ul className="list-disc list-inside space-y-1 text-zinc-600 text-[11px]">
                    {matchResult.actionableRecommendations.map((r, i) => (
                      <li key={i}>{r}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      </Modal>

      {/* Manual / Review Resume Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingResume ? 'Edit Resume Version' : 'Save Resume Profile'}
        maxWidth="xl"
      >
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">Resume Title *</label>
              <input
                type="text"
                required
                value={formTitle}
                onChange={(e) => setFormTitle(e.target.value)}
                placeholder="e.g. Senior Backend Resume"
                className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-lg text-xs text-zinc-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-zinc-900"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">Version Label</label>
              <input
                type="text"
                value={formVersion}
                onChange={(e) => setFormVersion(e.target.value)}
                placeholder="e.g. v2.0"
                className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-lg text-xs text-zinc-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-zinc-900"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">Target Engineering Role</label>
            <input
              type="text"
              value={formTargetRole}
              onChange={(e) => setFormTargetRole(e.target.value)}
              placeholder="e.g. Full Stack Software Engineer"
              className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-lg text-xs text-zinc-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-zinc-900"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">Technical Skills List</label>
            <input
              type="text"
              value={formSkills}
              onChange={(e) => setFormSkills(e.target.value)}
              placeholder="e.g. Java, Spring Boot, React, TypeScript, Docker, AWS"
              className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-lg text-xs text-zinc-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-zinc-900 font-mono text-[11px]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">Professional Summary</label>
            <textarea
              rows={3}
              value={formSummary}
              onChange={(e) => setFormSummary(e.target.value)}
              placeholder="Summary and core value proposition..."
              className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-lg text-xs text-zinc-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-zinc-900"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">Experience Highlights</label>
            <textarea
              rows={3}
              value={formExperience}
              onChange={(e) => setFormExperience(e.target.value)}
              placeholder="Recent roles, systems architected, measurable outcomes..."
              className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-lg text-xs text-zinc-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-zinc-900"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1">Education & Certifications</label>
            <textarea
              rows={2}
              value={formEducation}
              onChange={(e) => setFormEducation(e.target.value)}
              placeholder="Degrees, certifications, relevant coursework..."
              className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-lg text-xs text-zinc-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-zinc-900"
            />
          </div>

          <div className="flex items-center gap-2 pt-1">
            <input
              type="checkbox"
              id="isDefaultBox"
              checked={formDefault}
              onChange={(e) => setFormDefault(e.target.checked)}
              className="rounded-sm border-zinc-300 text-zinc-900 focus:ring-zinc-900"
            />
            <label htmlFor="isDefaultBox" className="text-xs text-zinc-700 font-medium cursor-pointer">
              Set as primary default resume
            </label>
          </div>

          <div className="flex justify-end gap-2.5 pt-3 border-t border-zinc-100">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-3.5 py-1.5 text-xs font-semibold text-zinc-600 hover:bg-zinc-100 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-1.5 text-xs font-semibold text-white bg-[#3B82F6] hover:bg-[#1D4ED8] rounded-lg shadow-2xs disabled:opacity-50"
            >
              {submitting ? 'Saving...' : 'Save Resume'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
