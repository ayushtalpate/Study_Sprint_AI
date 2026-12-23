import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { ToastProvider } from '@/contexts/ToastContext';
import { AuthProvider } from '@/contexts/AuthContext';
import { RegisterPage } from '@/pages/RegisterPage';
import { LoginPage } from '@/pages/LoginPage';
import { DailySprintPage } from '@/pages/DailySprintPage';
import { authApi, taskApi, analyticsApi } from '@/services/api';

vi.mock('@/services/api', () => ({
  authApi: {
    me: vi.fn().mockRejectedValue(new Error('Unauthorized')),
    login: vi.fn(),
    register: vi.fn(),
    logout: vi.fn(),
    verifyEmail: vi.fn(),
    forgotPassword: vi.fn(),
    resetPassword: vi.fn(),
  },
  taskApi: {
    today: vi.fn(),
    updateStatus: vi.fn(),
    get: vi.fn(),
    update: vi.fn(),
  },
  analyticsApi: {
    overview: vi.fn(),
  },
  sessionApi: {
    start: vi.fn(),
    pause: vi.fn(),
    resume: vi.fn(),
    complete: vi.fn(),
  },
}));

function renderWithProviders(ui: React.ReactNode) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <ToastProvider>
          <AuthProvider>
            <MemoryRouter>{ui}</MemoryRouter>
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

describe('StudySprint AI Frontend Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(authApi.me).mockRejectedValue(new Error('Unauthorized'));
  });

  it('validates registration form password mismatch and weak password', async () => {
    const user = userEvent.setup();
    renderWithProviders(<RegisterPage />);

    await user.type(screen.getByLabelText(/Full Name/i), 'Aarav');
    await user.type(screen.getByLabelText(/Email Address/i), 'aarav@example.com');
    await user.type(screen.getByLabelText(/^Password$/i), 'weak');
    await user.type(screen.getByLabelText(/Confirm Password/i), 'different');
    await user.click(screen.getByRole('button', { name: /Create Account/i }));

    expect(await screen.findByText(/Password must be at least 8 characters/i)).toBeInTheDocument();
    expect(await screen.findByText(/Passwords do not match/i)).toBeInTheDocument();
    expect(authApi.register).not.toHaveBeenCalled();
  });

  it('displays API error toast when login fails', async () => {
    const user = userEvent.setup();
    vi.mocked(authApi.login).mockRejectedValueOnce(new Error('Please verify your email address before signing in.'));
    renderWithProviders(<LoginPage />);

    await user.type(screen.getByLabelText(/Email Address/i), 'unverified@example.com');
    await user.type(screen.getByLabelText(/Password/i), 'Strong@123');
    const signInButtons = screen.getAllByRole('button', { name: /Sign In/i });
    await user.click(signInButtons[signInButtons.length - 1]);

    expect(await screen.findByText(/Please verify your email address before signing in/i)).toBeInTheDocument();
  });

  it('persists task completion via backend API in DailySprintPage', async () => {
    const user = userEvent.setup();
    vi.mocked(authApi.me).mockResolvedValue({
      id: 'u1',
      fullName: 'Meera',
      email: 'meera@example.com',
      emailVerified: true,
      timezone: 'Asia/Kolkata',
      roles: ['ROLE_STUDENT'],
      hasActivePlan: true,
      hasAnyPlan: true,
      createdAt: new Date().toISOString(),
    });
    vi.mocked(analyticsApi.overview).mockResolvedValue({
      overallCompletionPercentage: 50,
      weeklyCompletionRate: 50,
      totalTasks: 2,
      completedTasks: 1,
      pendingTasks: 1,
      overdueTasks: 0,
      totalStudyHours: 1,
      todayCompletedTasks: 0,
      todayRemainingTasks: 1,
      todayStudyMinutes: 30,
      currentStreak: 1,
      longestStreak: 1,
      totalActiveDays: 1,
      upcomingDeadlines: [],
    });
    vi.mocked(taskApi.today).mockResolvedValue([
      {
        id: 't1',
        studyPlanId: 'p1',
        sprintId: 's1',
        sprintDate: '2026-12-23',
        sprintNumber: 1,
        subjectName: 'Algorithms',
        topic: 'Dynamic Programming',
        title: 'Solve 3 Knapsack problems',
        taskType: 'PRACTICE',
        priority: 'HIGH',
        estimatedMinutes: 60,
        status: 'PENDING',
        suggestedTopic: false,
        milestone: false,
      },
    ]);
    vi.mocked(taskApi.updateStatus).mockResolvedValue({
      id: 't1',
      studyPlanId: 'p1',
      sprintId: 's1',
      sprintDate: '2026-12-23',
      sprintNumber: 1,
      subjectName: 'Algorithms',
      topic: 'Dynamic Programming',
      title: 'Solve 3 Knapsack problems',
      taskType: 'PRACTICE',
      priority: 'HIGH',
      estimatedMinutes: 60,
      status: 'COMPLETED',
      suggestedTopic: false,
      milestone: false,
    });

    renderWithProviders(<DailySprintPage />);

    expect(await screen.findByText(/Solve 3 Knapsack problems/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /^Complete$/i }));

    await waitFor(() => {
      expect(taskApi.updateStatus).toHaveBeenCalledWith('t1', { status: 'COMPLETED' });
    });
  });
});
