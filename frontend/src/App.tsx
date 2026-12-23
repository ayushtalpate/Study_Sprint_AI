import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { ToastProvider } from '@/contexts/ToastContext';
import { AuthProvider } from '@/contexts/AuthContext';
import { ProtectedRoute } from '@/components/ProtectedRoute';

import { LandingPage } from '@/pages/LandingPage';
import { RegisterPage } from '@/pages/RegisterPage';
import { LoginPage } from '@/pages/LoginPage';
import { VerifyEmailPage } from '@/pages/VerifyEmailPage';
import { ForgotPasswordPage } from '@/pages/ForgotPasswordPage';
import { ResetPasswordPage } from '@/pages/ResetPasswordPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { CreateStudyPlanPage } from '@/pages/CreateStudyPlanPage';
import { WeeklyAvailabilityPage } from '@/pages/WeeklyAvailabilityPage';
import { RoadmapPreviewPage } from '@/pages/RoadmapPreviewPage';
import { ActivePlanDetailsPage } from '@/pages/ActivePlanDetailsPage';
import { DailySprintPage } from '@/pages/DailySprintPage';
import { TaskDetailsPage } from '@/pages/TaskDetailsPage';
import { StreakCalendarPage } from '@/pages/StreakCalendarPage';
import { AnalyticsPage } from '@/pages/AnalyticsPage';
import { ReschedulePage } from '@/pages/ReschedulePage';
import { ProfilePage } from '@/pages/ProfilePage';
import { SettingsPage } from '@/pages/SettingsPage';
import { AdminDashboardPage } from '@/pages/AdminDashboardPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30_000,
      refetchOnWindowFocus: false,
    },
  },
});

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <ToastProvider>
          <AuthProvider>
            <BrowserRouter>
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<LandingPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/verify-email" element={<VerifyEmailPage />} />
                <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                <Route path="/reset-password" element={<ResetPasswordPage />} />

                {/* Protected Student Routes */}
                <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
                <Route path="/plans/new" element={<ProtectedRoute><CreateStudyPlanPage /></ProtectedRoute>} />
                <Route path="/plans/:planId/preview" element={<ProtectedRoute><RoadmapPreviewPage /></ProtectedRoute>} />
                <Route path="/plans/:planId" element={<ProtectedRoute><ActivePlanDetailsPage /></ProtectedRoute>} />
                <Route path="/availability" element={<ProtectedRoute><WeeklyAvailabilityPage /></ProtectedRoute>} />
                <Route path="/sprints/today" element={<ProtectedRoute><DailySprintPage /></ProtectedRoute>} />
                <Route path="/tasks/:taskId" element={<ProtectedRoute><TaskDetailsPage /></ProtectedRoute>} />
                <Route path="/streaks" element={<ProtectedRoute><StreakCalendarPage /></ProtectedRoute>} />
                <Route path="/analytics" element={<ProtectedRoute><AnalyticsPage /></ProtectedRoute>} />
                <Route path="/reschedule" element={<ProtectedRoute><ReschedulePage /></ProtectedRoute>} />
                <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
                <Route path="/settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />

                {/* Admin Route */}
                <Route path="/admin" element={<ProtectedRoute requireAdmin><AdminDashboardPage /></ProtectedRoute>} />

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </BrowserRouter>
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
