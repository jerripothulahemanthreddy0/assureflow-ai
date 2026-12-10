import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Map,
  Target,
  CheckCircle2,
  Clock,
  Sparkles,
  RefreshCw,
  ArrowRight,
  Lock,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { roadmapService } from '../services/roadmapService';
import { profileService } from '../services/profileService';
import type { CareerRoadmap, SkillDto } from '../types';
import { LoadingSpinner } from '../components/LoadingSpinner';

const TARGET_ROLES = [
  'Full Stack Software Engineer',
  'Java Backend Microservices Specialist',
  'Frontend Architecture Specialist',
  'Cloud & DevOps Engineer',
];

export const SkillRoadmapPage: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const [roadmap, setRoadmap] = useState<CareerRoadmap | null>(null);
  const [userSkills, setUserSkills] = useState<SkillDto[]>([]);
  const [selectedRole, setSelectedRole] = useState(TARGET_ROLES[0]);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isAuthenticated) {
      loadRoadmapData();
    }
  }, [isAuthenticated]);

  const loadRoadmapData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [rm, skills] = await Promise.all([
        roadmapService.getMyRoadmap().catch(() => null),
        profileService.getSkills().catch(() => []),
      ]);
      setRoadmap(rm);
      setUserSkills(skills);
      if (rm?.targetRole) {
        setSelectedRole(rm.targetRole);
      }
    } catch (err) {
      console.error('Failed to load roadmap', err);
      setError('Could not load roadmap data.');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerate = async () => {
    try {
      setGenerating(true);
      setError(null);
      const created = await roadmapService.generateRoadmap(selectedRole);
      setRoadmap(created);
    } catch (err) {
      console.error('Failed to generate roadmap', err);
      setError('Failed to generate roadmap.');
    } finally {
      setGenerating(false);
    }
  };

  const handleToggleNodeStatus = async (nodeId: string, currentStatus: string) => {
    if (!roadmap) return;
    const nextStatus =
      currentStatus === 'PENDING'
        ? 'IN_PROGRESS'
        : currentStatus === 'IN_PROGRESS'
        ? 'COMPLETED'
        : 'PENDING';

    try {
      const updated = await roadmapService.updateNodeStatus(roadmap.id, nodeId, nextStatus);
      setRoadmap(updated);
    } catch (err) {
      console.error('Failed to update milestone status', err);
    }
  };

  const userSkillNames = new Set(userSkills.map((s) => s.skillName.toLowerCase()));
  const missingSkills = roadmap
    ? roadmap.nodes.filter((n) => !userSkillNames.has(n.skillName.toLowerCase())).map((n) => n.skillName)
    : [];

  return (
    <div className="max-w-6xl mx-auto px-6 py-12 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-zinc-500 uppercase tracking-wider mb-1">
            <Map className="w-3.5 h-3.5" />
            Career Progression
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-950">Personalized Skill Roadmap</h1>
          <p className="text-sm text-zinc-600 mt-1">
            Bridge skill gaps with structured learning milestones, weekly estimates, and persisted progress tracking.
          </p>
        </div>

        {isAuthenticated ? (
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
              className="px-3 py-2 bg-white border border-zinc-200 rounded-xl text-xs font-medium text-zinc-800"
            >
              {TARGET_ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleGenerate}
              disabled={generating}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#3B82F6] hover:bg-[#1D4ED8] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${generating ? 'animate-spin' : ''}`} />
              {roadmap ? 'Regenerate Roadmap' : 'Generate Roadmap'}
            </button>
          </div>
        ) : (
          <Link
            to="/register"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#3B82F6] hover:bg-[#1D4ED8] text-white text-xs font-semibold self-start md:self-auto"
          >
            Create Account to Persist Progress
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        )}
      </div>

      {!isAuthenticated ? (
        <div className="bg-white rounded-2xl border border-zinc-200 p-8 shadow-xs space-y-6">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-zinc-100 text-zinc-800 flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-zinc-950">Sign in to build and persist your Skill Roadmap</h2>
              <p className="text-sm text-zinc-600 mt-1">
                HEMREDJ compares your registered profile skills against your chosen target role to generate a customized sequence of milestones and track your completion percentage in the database.
              </p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {TARGET_ROLES.map((role) => (
              <div key={role} className="p-4 rounded-xl bg-zinc-50 border border-zinc-200/80 space-y-2">
                <Target className="w-4 h-4 text-zinc-700" />
                <p className="text-xs font-bold text-zinc-900">{role}</p>
                <p className="text-[11px] text-zinc-500">Milestone-driven curriculum with project tasks</p>
              </div>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <Link to="/login" className="px-4 py-2 rounded-xl border border-zinc-300 text-xs font-semibold text-zinc-700 hover:bg-zinc-50">
              Sign In
            </Link>
            <Link to="/register" className="px-4 py-2 rounded-xl bg-[#3B82F6] text-white text-xs font-semibold hover:bg-[#1D4ED8]">
              Get Started Free
            </Link>
          </div>
        </div>
      ) : loading ? (
        <LoadingSpinner message="Loading your career roadmap..." />
      ) : error ? (
        <div className="p-6 bg-white rounded-2xl border border-rose-200 text-xs text-rose-600 font-semibold">
          {error}
        </div>
      ) : !roadmap ? (
        <div className="p-8 bg-white rounded-2xl border border-zinc-200 text-center space-y-4">
          <Sparkles className="w-8 h-8 text-zinc-400 mx-auto" />
          <h2 className="text-base font-bold text-zinc-900">No roadmap generated yet</h2>
          <p className="text-xs text-zinc-600 max-w-md mx-auto">
            Select your target role above and click <strong>Generate Roadmap</strong> to create a personalized learning plan.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Progress Summary */}
          <div className="grid md:grid-cols-3 gap-4">
            <div className="p-5 bg-white rounded-2xl border border-zinc-200/80 shadow-xs">
              <p className="text-[11px] font-semibold text-zinc-500 uppercase">Target Role</p>
              <p className="text-base font-bold text-zinc-950 mt-1">{roadmap.targetRole}</p>
              <p className="text-xs text-zinc-500 mt-1">
                {roadmap.completedNodes} of {roadmap.totalNodes} milestones completed
              </p>
            </div>

            <div className="p-5 bg-white rounded-2xl border border-zinc-200/80 shadow-xs">
              <div className="flex items-center justify-between text-xs font-semibold text-zinc-700">
                <span>Completion Progress</span>
                <span className="text-indigo-600">{Math.round(roadmap.completionPercentage)}%</span>
              </div>
              <div className="w-full h-2 bg-zinc-100 rounded-full mt-3 overflow-hidden">
                <div
                  className="h-full bg-indigo-600 rounded-full transition-all duration-300"
                  style={{ width: `${roadmap.completionPercentage}%` }}
                />
              </div>
            </div>

            <div className="p-5 bg-white rounded-2xl border border-zinc-200/80 shadow-xs">
              <p className="text-[11px] font-semibold text-zinc-500 uppercase">Current vs Missing Skills</p>
              <p className="text-xs text-zinc-700 mt-1.5">
                <strong>Registered:</strong> {userSkills.length} skills
              </p>
              <p className="text-xs text-amber-700 mt-0.5">
                <strong>To Learn:</strong> {missingSkills.length > 0 ? missingSkills.slice(0, 4).join(', ') : 'All roadmap skills covered'}
              </p>
            </div>
          </div>

          {/* Milestones List */}
          <div className="space-y-3">
            {roadmap.nodes.map((node) => (
              <div
                key={node.id}
                className="p-5 bg-white rounded-2xl border border-zinc-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-zinc-100 text-zinc-600">
                      Step {node.orderIndex} • {node.category}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] text-zinc-500">
                      <Clock className="w-3 h-3" />
                      ~{node.estimatedWeeks} week{node.estimatedWeeks === 1 ? '' : 's'}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-zinc-950">{node.skillName}</h3>
                  {node.recommendedProject && (
                    <p className="text-xs text-zinc-600">
                      <strong>Milestone Task:</strong> {node.recommendedProject}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => handleToggleNodeStatus(node.id, node.status)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer shrink-0 ${
                    node.status === 'COMPLETED'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : node.status === 'IN_PROGRESS'
                      ? 'bg-amber-50 text-amber-700 border-amber-200'
                      : 'bg-zinc-50 text-zinc-700 border-zinc-200 hover:bg-zinc-100'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {node.status.replace('_', ' ')}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
