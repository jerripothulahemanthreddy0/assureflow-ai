import React, { useEffect, useState } from 'react';
import {
  User,
  Mail,
  Plus,
  Trash2,
  CheckCircle2,
  Award,
} from 'lucide-react';
import { profileService } from '../services/profileService';
import type { UserProfile, SkillDto, ProficiencyLevel } from '../types';
import { useAuth } from '../context/AuthContext';
import { LoadingSpinner } from '../components/LoadingSpinner';

const PROFICIENCY_LEVELS: { label: string; value: ProficiencyLevel; color: string }[] = [
  { label: 'Beginner', value: 'BEGINNER', color: 'bg-slate-100 text-slate-700' },
  { label: 'Intermediate', value: 'INTERMEDIATE', color: 'bg-blue-50 text-blue-700 border-blue-200' },
  { label: 'Advanced', value: 'ADVANCED', color: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
  { label: 'Expert', value: 'EXPERT', color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
];

export const ProfilePage: React.FC = () => {
  const { refreshUser } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [skills, setSkills] = useState<SkillDto[]>([]);
  const [loading, setLoading] = useState(true);

  // Profile Form State
  const [fullName, setFullName] = useState('');
  const [headline, setHeadline] = useState('');
  const [phone, setPhone] = useState('');
  const [education, setEducation] = useState('');
  const [experience, setExperience] = useState('');
  const [preferredRoles, setPreferredRoles] = useState('');
  const [locationPreference, setLocationPreference] = useState('');
  const [careerInterests, setCareerInterests] = useState('');
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState(false);

  // Skill Form State
  const [newSkillName, setNewSkillName] = useState('');
  const [newProficiency, setNewProficiency] = useState<ProficiencyLevel>('ADVANCED');
  const [newYears] = useState<number>(3);
  const [skillAdding, setSkillAdding] = useState(false);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      setLoading(true);
      const [profileData, skillsData] = await Promise.all([
        profileService.getMyProfile(),
        profileService.getSkills(),
      ]);
      setProfile(profileData);
      setSkills(skillsData);
      setFullName(profileData.fullName || '');
      setHeadline(profileData.headline || '');
      setPhone(profileData.phone || '');
      setEducation(profileData.education || '');
      setExperience(profileData.experience || '');
      setPreferredRoles(profileData.preferredRoles || '');
      setLocationPreference(profileData.locationPreference || '');
      setCareerInterests(profileData.careerInterests || '');
    } catch (err) {
      console.error('Failed to load profile', err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setProfileSaving(true);
      const updated = await profileService.updateProfile({
        fullName,
        headline,
        phone,
        education,
        experience,
        preferredRoles,
        locationPreference,
        careerInterests,
      });
      setProfile(updated);
      await refreshUser();
      setProfileSuccess(true);
      setTimeout(() => setProfileSuccess(false), 3000);
    } catch (err) {
      console.error('Failed to update profile', err);
    } finally {
      setProfileSaving(false);
    }
  };

  const handleAddSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSkillName.trim()) return;

    try {
      setSkillAdding(true);
      await profileService.addSkill({
        skillName: newSkillName.trim(),
        proficiency: newProficiency,
        yearsOfExperience: newYears,
      });
      setNewSkillName('');
      const updatedSkills = await profileService.getSkills();
      setSkills(updatedSkills);
    } catch (err) {
      console.error('Failed to add skill', err);
    } finally {
      setSkillAdding(false);
    }
  };

  const handleDeleteSkill = async (skillId?: string) => {
    if (!skillId) return;
    try {
      await profileService.deleteSkill(skillId);
      setSkills((prev) => prev.filter((s) => s.id !== skillId));
    } catch (err) {
      console.error('Failed to delete skill', err);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading user profile and registered skills..." />;
  }

  return (
    <div className="space-y-8">
      {/* Header & Completion */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">User Profile & Skill Inventory</h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage your personal details and registered competencies used by the Skill Gap and Recommendation engines.
          </p>
        </div>
        <div className="bg-white px-4 py-3 rounded-xl border border-slate-200/80 shadow-xs min-w-[210px]">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-1.5">
            <span>Profile Completion</span>
            <span className="text-indigo-600">{profile?.profileCompletionPercentage ?? 0}%</span>
          </div>
          <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-indigo-600 rounded-full transition-all duration-500"
              style={{ width: `${profile?.profileCompletionPercentage ?? 0}%` }}
            />
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-8">
        {/* Profile Info Form */}
        <div className="lg:col-span-5 space-y-6">
          <div className="p-6 bg-white rounded-2xl border border-slate-200/80 shadow-xs">
            <h2 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
              <User className="w-5 h-5 text-indigo-600" />
              Personal Information
            </h2>

            {profileSuccess && (
              <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Profile updated successfully!
              </div>
            )}

            <form onSubmit={handleUpdateProfile} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Email (Account)</label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    disabled
                    value={profile?.email || ''}
                    className="w-full pl-9 pr-3 py-2 bg-slate-100 border border-slate-200 rounded-xl text-xs text-slate-500 cursor-not-allowed"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Alex Chen"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Professional Headline</label>
                <input
                  type="text"
                  value={headline}
                  onChange={(e) => setHeadline(e.target.value)}
                  placeholder="e.g. Senior Full Stack Engineer | Java & React"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Phone Number</label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. +1 (555) 019-2834"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Preferred Job Roles</label>
                <input
                  type="text"
                  value={preferredRoles}
                  onChange={(e) => setPreferredRoles(e.target.value)}
                  placeholder="e.g. Full Stack Engineer, Java Backend Developer"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Location Preference</label>
                <input
                  type="text"
                  value={locationPreference}
                  onChange={(e) => setLocationPreference(e.target.value)}
                  placeholder="e.g. Remote, Bangalore, New York"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Education</label>
                <textarea
                  rows={2}
                  value={education}
                  onChange={(e) => setEducation(e.target.value)}
                  placeholder="e.g. B.Tech in Computer Science (2025)"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Experience Summary</label>
                <textarea
                  rows={2}
                  value={experience}
                  onChange={(e) => setExperience(e.target.value)}
                  placeholder="e.g. Software Engineering Intern at CloudScale (6 months)"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Career Interests</label>
                <input
                  type="text"
                  value={careerInterests}
                  onChange={(e) => setCareerInterests(e.target.value)}
                  placeholder="e.g. Distributed Systems, AI Engineering, FinTech"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <button
                type="submit"
                disabled={profileSaving}
                className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs shadow-xs transition-colors cursor-pointer disabled:opacity-50"
              >
                {profileSaving ? 'Saving...' : 'Save Profile Changes'}
              </button>
            </form>
          </div>
        </div>

        {/* Skills Inventory */}
        <div className="lg:col-span-7 space-y-6">
          <div className="p-6 bg-white rounded-2xl border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Award className="w-5 h-5 text-indigo-600" />
                  Technical Skill Inventory ({skills.length})
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  These competencies power your automated Skill Gap analysis.
                </p>
              </div>
            </div>

            {/* Add Skill Form */}
            <form
              onSubmit={handleAddSkill}
              className="p-4 bg-slate-50 rounded-xl border border-slate-200/80 mb-6 grid sm:grid-cols-12 gap-3 items-end"
            >
              <div className="sm:col-span-5">
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">Skill Name</label>
                <input
                  type="text"
                  required
                  value={newSkillName}
                  onChange={(e) => setNewSkillName(e.target.value)}
                  placeholder="e.g. Spring Boot, Docker, React"
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="sm:col-span-4">
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">Proficiency</label>
                <select
                  value={newProficiency}
                  onChange={(e) => setNewProficiency(e.target.value as ProficiencyLevel)}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="BEGINNER">Beginner</option>
                  <option value="INTERMEDIATE">Intermediate</option>
                  <option value="ADVANCED">Advanced</option>
                  <option value="EXPERT">Expert</option>
                </select>
              </div>

              <div className="sm:col-span-3">
                <button
                  type="submit"
                  disabled={skillAdding}
                  className="w-full flex items-center justify-center gap-1.5 py-2 px-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-xs transition-colors cursor-pointer disabled:opacity-50"
                >
                  <Plus className="w-3.5 h-3.5" />
                  {skillAdding ? 'Adding...' : 'Add Skill'}
                </button>
              </div>
            </form>

            {/* Skills List Grid */}
            {skills.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-xs">
                No skills added yet. Add technologies like Java, React, SQL, AWS, or Docker above!
              </div>
            ) : (
              <div className="flex flex-wrap gap-2.5">
                {skills.map((skill) => {
                  const profConfig = PROFICIENCY_LEVELS.find((p) => p.value === skill.proficiency);

                  return (
                    <div
                      key={skill.id || skill.skillName}
                      className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white border border-slate-200 shadow-2xs hover:border-indigo-300 transition-colors"
                    >
                      <span className="text-xs font-bold text-slate-800">{skill.skillName}</span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${
                          profConfig?.color || 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {skill.proficiency}
                      </span>
                      <button
                        onClick={() => handleDeleteSkill(skill.id)}
                        className="text-slate-400 hover:text-rose-600 p-0.5 cursor-pointer transition-colors"
                        title="Remove skill"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
