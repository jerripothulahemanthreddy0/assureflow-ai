import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { RoleRoute } from './components/RoleRoute';
import { Layout } from './components/Layout';
import { PublicLayout } from './components/PublicLayout';

import { LandingPage } from './pages/LandingPage';
import { FeaturesPage } from './pages/FeaturesPage';
import { JobPipelinePage } from './pages/JobPipelinePage';
import { MockInterviewHubPage } from './pages/MockInterviewHubPage';
import { SkillRoadmapPage } from './pages/SkillRoadmapPage';
import { NotFoundPage } from './pages/NotFoundPage';

import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { DashboardPage } from './pages/DashboardPage';
import { ApplicationsPage } from './pages/ApplicationsPage';
import { JobsPage } from './pages/JobsPage';
import { SkillGapPage } from './pages/SkillGapPage';
import { ResumesPage } from './pages/ResumesPage';
import { InterviewsPage } from './pages/InterviewsPage';
import { RecommendationsPage } from './pages/RecommendationsPage';
import { InterviewPrepPage } from './pages/InterviewPrepPage';
import { MockInterviewPage } from './pages/MockInterviewPage';
import { ProfilePage } from './pages/ProfilePage';
import { RecruiterDashboardPage } from './pages/recruiter/RecruiterDashboardPage';
import { RecruiterInterviewsPage } from './pages/recruiter/RecruiterInterviewsPage';
import { VoiceInterviewSetupPage } from './pages/VoiceInterviewSetupPage';
import { VoiceInterviewPage } from './pages/VoiceInterviewPage';
import { VerifyPendingPage } from './pages/VerifyPendingPage';
import { VerifyEmailPage } from './pages/VerifyEmailPage';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <NotificationProvider>
          <Routes>
            {/* Public Layout Routes */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<LandingPage />} />
              <Route path="/features" element={<FeaturesPage />} />
              <Route path="/pipeline" element={<JobPipelinePage />} />
              <Route path="/interview" element={<MockInterviewHubPage />} />
              <Route path="/roadmap" element={<SkillRoadmapPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/verify-pending" element={<VerifyPendingPage />} />
            <Route path="/verify-email" element={<VerifyEmailPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>

            {/* Protected SaaS Application Routes */}
            <Route element={<ProtectedRoute />}>
              <Route element={<Layout />}>
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/applications" element={<ApplicationsPage />} />
                <Route path="/jobs" element={<JobsPage />} />
                <Route path="/skill-gap" element={<SkillGapPage />} />
                <Route path="/career-analysis" element={<SkillGapPage />} />
                <Route path="/resumes" element={<ResumesPage />} />
                <Route path="/resume" element={<ResumesPage />} />
                <Route path="/interviews" element={<InterviewsPage />} />
                <Route path="/recommendations" element={<RecommendationsPage />} />
                <Route path="/interview-prep" element={<InterviewPrepPage />} />
                <Route path="/interview/practice" element={<InterviewPrepPage />} />
                <Route path="/mock-interview" element={<MockInterviewPage />} />
                <Route path="/voice-interview" element={<VoiceInterviewSetupPage />} />
                <Route path="/voice-interview/:id" element={<VoiceInterviewPage />} />
                <Route path="/learning-roadmap" element={<SkillRoadmapPage />} />
                <Route path="/profile" element={<ProfilePage />} />
                <Route path="/settings" element={<ProfilePage />} />

                {/* Recruiter (role-restricted) */}
                <Route
                  path="/recruiter"
                  element={
                    <RoleRoute allow={['ROLE_RECRUITER', 'ROLE_ADMIN']}>
                      <RecruiterDashboardPage />
                    </RoleRoute>
                  }
                />
                <Route
                  path="/recruiter/interviews"
                  element={
                    <RoleRoute allow={['ROLE_RECRUITER', 'ROLE_ADMIN']}>
                      <RecruiterInterviewsPage />
                    </RoleRoute>
                  }
                />
              </Route>
            </Route>
          </Routes>
        </NotificationProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
