import { useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { WifiOff } from 'lucide-react';
import { AuthProvider } from './contexts/AuthContext.tsx';
import { ThemeProvider } from './contexts/ThemeContext.tsx';
import { ToastProvider } from './contexts/ToastContext.tsx';
import { I18nProvider } from './i18n/I18nContext.tsx';
import { ProtectedRoute } from './components/ProtectedRoute.tsx';
import { DashboardLayout } from './layouts/DashboardLayout.tsx';
import { LandingPage } from './features/landing/LandingPage.tsx';
import { LoginPage } from './features/auth/pages/LoginPage.tsx';
import { ProfilePage } from './features/auth/pages/ProfilePage.tsx';
import { AdminUsersPage } from './features/users/pages/AdminUsersPage.tsx';
import { InstructorGroupsPage } from './features/groups/pages/InstructorGroupsPage.tsx';
import { StudentGroupsPage } from './features/groups/pages/StudentGroupsPage.tsx';
import { InstructorProjectsPage } from './features/projects/pages/InstructorProjectsPage.tsx';
import { ProjectWorkspacePage } from './features/projects/pages/ProjectWorkspacePage.tsx';
import { InstructorAssignmentsPage } from './features/assignments/pages/InstructorAssignmentsPage.tsx';
import { ProjectProposalsPage } from './features/proposals/pages/ProjectProposalsPage.tsx';
import { ProposalDetailsPage } from './features/proposals/pages/ProposalDetailsPage.tsx';
import { StudentContributionsPage } from './features/contributions/pages/StudentContributionsPage.tsx';
import { InstructorValidationQueuePage } from './features/contributions/pages/InstructorValidationQueuePage.tsx';
import { InstructorChangelogPage } from './features/contributions/pages/InstructorChangelogPage.tsx';
import { InstructorAssessmentsPage } from './features/assessments/pages/InstructorAssessmentsPage.tsx';
import { StudentAssessmentsPage } from './features/assessments/pages/StudentAssessmentsPage.tsx';
import { StudentDashboardPage } from './features/dashboards/pages/StudentDashboardPage.tsx';
import { InstructorDashboardPage } from './features/dashboards/pages/InstructorDashboardPage.tsx';
import { AdminDashboardPage } from './features/dashboards/pages/AdminDashboardPage.tsx';

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />

      <Route element={<ProtectedRoute allowedRoles={['STUDENT']} />}>
        <Route element={<DashboardLayout />}>
          <Route path="/student/dashboard" element={<StudentDashboardPage />} />
          <Route path="/student/groups" element={<StudentGroupsPage />} />
          <Route path="/student/projects/:projectId" element={<ProjectWorkspacePage />} />
          <Route
            path="/student/projects/:projectId/proposals"
            element={<ProjectProposalsPage />}
          />
          <Route path="/student/proposals/:proposalId" element={<ProposalDetailsPage />} />
          <Route path="/student/contributions" element={<StudentContributionsPage />} />
          <Route path="/student/assessments" element={<StudentAssessmentsPage />} />
          <Route path="/student/profile" element={<ProfilePage />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute allowedRoles={['INSTRUCTOR']} />}>
        <Route element={<DashboardLayout />}>
          <Route path="/instructor/dashboard" element={<InstructorDashboardPage />} />
          <Route path="/instructor/groups" element={<InstructorGroupsPage />} />
          <Route path="/instructor/projects" element={<InstructorProjectsPage />} />
          <Route path="/instructor/projects/:projectId" element={<ProjectWorkspacePage />} />
          <Route
            path="/instructor/projects/:projectId/proposals"
            element={<ProjectProposalsPage />}
          />
          <Route path="/instructor/proposals/:proposalId" element={<ProposalDetailsPage />} />
          <Route path="/instructor/assignments" element={<InstructorAssignmentsPage />} />
          <Route
            path="/instructor/contributions/review"
            element={<InstructorValidationQueuePage />}
          />
          <Route path="/instructor/changelog" element={<InstructorChangelogPage />} />
          <Route path="/instructor/assessments" element={<InstructorAssessmentsPage />} />
          <Route path="/instructor/profile" element={<ProfilePage />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute allowedRoles={['SYSTEM_ADMIN']} />}>
        <Route element={<DashboardLayout />}>
          <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
          <Route path="/admin/users" element={<AdminUsersPage />} />
          <Route path="/admin/profile" element={<ProfilePage />} />
        </Route>
      </Route>

      <Route path="*" element={<LandingPage />} />
    </Routes>
  );
}

export default function App() {
  const [offline, setOffline] = useState(() =>
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );

  useEffect(() => {
    const onOffline = () => setOffline(true);
    const onOnline = () => setOffline(false);
    window.addEventListener('offline', onOffline);
    window.addEventListener('online', onOnline);
    return () => {
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('online', onOnline);
    };
  }, []);

  return (
    <HelmetProvider>
      <I18nProvider>
        <ThemeProvider>
          <ToastProvider>
            {offline && (
              <div
                role="status"
                className="sticky top-0 z-50 flex items-center justify-center gap-2 bg-amber-600 px-4 py-1.5 text-xs font-semibold text-white"
              >
                <WifiOff className="h-3.5 w-3.5" />
                <span>Offline Mode — Viewing cached data. Reconnect to sync changes.</span>
              </div>
            )}
            <BrowserRouter>
              <AuthProvider>
                <AppRoutes />
              </AuthProvider>
            </BrowserRouter>
          </ToastProvider>
        </ThemeProvider>
      </I18nProvider>
    </HelmetProvider>
  );
}
