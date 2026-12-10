export type Role = 'ROLE_USER' | 'ROLE_RECRUITER' | 'ROLE_ADMIN';

export type ProficiencyLevel = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'EXPERT';

export type ApplicationStatus =
  | 'APPLIED'
  | 'SHORTLISTED'
  | 'INTERVIEW'
  | 'OFFER'
  | 'REJECTED'
  | 'WITHDRAWN';

export type InterviewType =
  | 'PHONE_SCREEN'
  | 'TECHNICAL'
  | 'BEHAVIORAL'
  | 'SYSTEM_DESIGN'
  | 'HIRING_MANAGER'
  | 'HR'
  | 'FINAL_ROUND';

export interface User {
  id: string;
  email: string;
  fullName: string;
  headline?: string;
  phone?: string;
  role: Role;
}

export interface UserSkill {
  id: string;
  skillName: string;
  proficiency: ProficiencyLevel;
  yearsOfExperience?: number;
}

export interface SkillDto {
  id?: string;
  skillName: string;
  proficiency: ProficiencyLevel;
  yearsOfExperience?: number;
}

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  headline?: string;
  phone?: string;
  education?: string;
  experience?: string;
  careerInterests?: string;
  preferredRoles?: string;
  locationPreference?: string;
  profileCompletionPercentage?: number;
  role: Role;
  skills: UserSkill[];
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  token: string;
  type: string;
  id: string;
  email: string;
  fullName: string;
  role: Role;
}

export interface RegisterResponse {
  message: string;
  email: string;
  verificationRequired: boolean;
  emailSent: boolean;
}

export interface Job {
  id?: string;
  companyName: string;
  title: string;
  description?: string;
  location?: string;
  employmentType?: string;
  salaryRange?: string;
}

export interface ApplicationHistory {
  id: string;
  fromStatus?: ApplicationStatus;
  toStatus: ApplicationStatus;
  remarks?: string;
  changedAt: string;
}

export interface JobApplication {
  id: string;
  job: Job;
  status: ApplicationStatus;
  resumeVersion?: string;
  notes?: string;
  appliedDate: string;
  updatedAt: string;
  history?: ApplicationHistory[];
  stagnant?: boolean;
  daysInCurrentStatus?: number;
}

export interface CreateApplicationRequest {
  job: Job;
  status?: ApplicationStatus;
  resumeVersion?: string;
  notes?: string;
}

export interface UpdateStatusRequest {
  status: ApplicationStatus;
  remarks?: string;
}

export interface Interview {
  id: string;
  applicationId: string;
  companyName: string;
  jobTitle: string;
  scheduledTime: string;
  interviewType: InterviewType;
  roundName: string;
  meetingLink?: string;
  interviewerInfo?: string;
  notes?: string;
  outcome?: string;
}

export interface ScheduleInterviewRequest {
  applicationId: string;
  scheduledTime: string;
  interviewType: InterviewType;
  roundName: string;
  meetingLink?: string;
  interviewerInfo?: string;
  notes?: string;
}

export interface SkillGapReport {
  id: string;
  applicationId?: string;
  jobTitle?: string;
  companyName?: string;
  matchPercentage: number;
  matchedCount: number;
  totalRequiredCount: number;
  matchedSkills: string[];
  missingSkills: string[];
  totalExtractedSkills: string[];
  analyzedAt: string;
}

export interface AnalyzeJobRequest {
  jobDescription: string;
  applicationId?: string;
  jobTitle?: string;
  companyName?: string;
}

export interface SkillFrequency {
  skill: string;
  count: number;
}

export interface DashboardMetrics {
  totalApplications: number;
  totalInterviews: number;
  totalOffers: number;
  totalRejected: number;
  profileReadiness: number;
  interviewConversionRate: number;
  offerConversionRate: number;
  statusDistribution: Record<ApplicationStatus, number>;
  topMissingSkills: SkillFrequency[];
}

export interface Resume {
  id: string;
  userId: string;
  title: string;
  targetRole?: string;
  versionName?: string;
  summary?: string;
  skillsList?: string;
  experienceText?: string;
  educationText?: string;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateResumeRequest {
  title: string;
  targetRole?: string;
  versionName?: string;
  summary?: string;
  skillsList?: string;
  experienceText?: string;
  educationText?: string;
  isDefault?: boolean;
}

export interface ParsedResumeDto {
  fileName: string;
  fileSizeBytes: number;
  rawText: string;
  extractedEmail?: string;
  extractedPhone?: string;
  extractedSkills: string[];
  suggestedTitle: string;
  suggestedTargetRole: string;
  summary?: string;
  experienceText?: string;
  educationText?: string;
}

export interface ResumeMatchRequest {
  resumeId?: string;
  customResumeText?: string;
  jobDescription: string;
  jobTitle?: string;
  companyName?: string;
}

export interface ResumeMatchResultDto {
  overallScore: number;
  skillsMatchPercentage: number;
  matchedSkillCount: number;
  totalRequiredSkillCount: number;
  matchedSkills: string[];
  missingSkills: string[];
  detectedKeywords: string[];
  strengths: string[];
  weaknesses: string[];
  actionableRecommendations: string[];
  roleAlignment: string;
}

export interface MockInterviewMessage {
  id: string;
  senderRole: 'INTERVIEWER' | 'CANDIDATE';
  questionNumber: number;
  content: string;
  evaluationFeedback?: string;
  evaluationScore?: number;
  createdAt: string;
}

export interface MockInterviewSession {
  id: string;
  userId: string;
  targetRole: string;
  interviewType: string;
  difficulty: string;
  status: 'IN_PROGRESS' | 'COMPLETED' | 'ABANDONED';
  currentQuestionIndex: number;
  totalQuestions: number;
  overallScore?: number;
  feedbackSummary?: string;
  strengthsText?: string;
  weaknessesText?: string;
  messages: MockInterviewMessage[];
  createdAt: string;
  updatedAt: string;
}

export interface StartInterviewRequest {
  targetRole: string;
  interviewType: string;
  difficulty: string;
  totalQuestions?: number;
}

export interface SubmitAnswerRequest {
  answer: string;
}

export interface RoadmapNode {
  id: string;
  skillName: string;
  category: string;
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED';
  orderIndex: number;
  estimatedWeeks: number;
  prerequisiteSkills?: string;
  recommendedProject?: string;
}

export interface CareerRoadmap {
  id: string;
  userId: string;
  targetRole: string;
  description?: string;
  completionPercentage: number;
  completedNodes: number;
  totalNodes: number;
  nodes: RoadmapNode[];
  createdAt: string;
  updatedAt: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: string;
  linkPath?: string;
  isRead: boolean;
  createdAt: string;
}

export interface CareerRecommendation {
  roleTitle: string;
  matchScore: number;
  matchedSkills: string[];
  skillsToAcquire: string[];
  salaryBenchmark: string;
  growthOutlook: string;
  recommendedActionSteps: string[];
}

export interface InterviewQuestion {
  id: string;
  category: string;
  question: string;
  difficulty: string;
  keyPoints: string[];
  answerFramework: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  timestamp: string;
}

export type HrInterviewStatus =
  | 'INVITED'
  | 'ACCEPTED'
  | 'DECLINED'
  | 'COMPLETED'
  | 'CANCELLED';

export interface HrInterview {
  id: string;
  candidateUserId: string;
  recruiterUserId: string;
  jobRole: string;
  interviewType: string;
  difficulty: string;
  status: HrInterviewStatus;
  scheduledAt?: string;
  durationMinutes?: number;
  meetingProvider?: string;
  meetingLink?: string;
  notes?: string;
  feedbackReleased: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface HrEvaluation {
  id: string;
  interviewId: string;
  recruiterUserId: string;
  overallScore: number;
  technicalScore?: number;
  communicationScore?: number;
  cultureScore?: number;
  strengths?: string;
  improvements?: string;
  feedback?: string;
  createdAt: string;
}

export interface CreateHrInterviewRequest {
  candidateUserId?: string;
  candidateEmail?: string;
  jobRole: string;
  interviewType: string;
  difficulty: string;
  scheduledAt?: string;
  durationMinutes?: number;
  meetingProvider?: string;
  meetingLink?: string;
  notes?: string;
}

export interface UpdateHrInterviewRequest {
  scheduledAt?: string;
  meetingLink?: string;
  notes?: string;
  status?: string;
}

export interface HrEvaluationRequest {
  overallScore: number;
  technicalScore?: number;
  communicationScore?: number;
  cultureScore?: number;
  strengths?: string;
  improvements?: string;
  feedback?: string;
}
