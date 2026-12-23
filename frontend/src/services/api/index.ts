import { apiClient, ensureCsrfCookie } from './client';
import type {
  AdminDashboard,
  AdminUserItem,
  ActivityCalendarResponse,
  AnalyticsOverview,
  ApiResponse,
  AuthUser,
  DayAvailability,
  EducationCategory,
  DifficultyLevel,
  PageResponse,
  PreferredStudyTime,
  PreparationLevel,
  PriorityLevel,
  ReschedulePreviewResponse,
  Sprint,
  StreakResponse,
  StudentProfile,
  StudyPlan,
  StudySession,
  StudyTask,
  SubjectAnalyticsItem,
  TaskStatus,
  WeeklyAnalyticsItem,
  WeeklyAvailability,
} from '@/types';

export const authApi = {
  register: (payload: { fullName: string; email: string; password: string; timezone?: string }) =>
    apiClient.post<ApiResponse<void>>('/auth/register', payload).then((r) => r.data),
  verifyEmail: (token: string) =>
    apiClient.get<ApiResponse<void>>('/auth/verify-email', { params: { token } }).then((r) => r.data),
  login: async (payload: { email: string; password: string }) => {
    const res = await apiClient.post<ApiResponse<AuthUser>>('/auth/login', payload);
    await ensureCsrfCookie();
    return res.data;
  },
  logout: () => apiClient.post<ApiResponse<void>>('/auth/logout').then((r) => r.data),
  forgotPassword: (email: string) =>
    apiClient.post<ApiResponse<void>>('/auth/forgot-password', { email }).then((r) => r.data),
  resetPassword: (payload: { token: string; newPassword: string }) =>
    apiClient.post<ApiResponse<void>>('/auth/reset-password', payload).then((r) => r.data),
  me: () => apiClient.get<ApiResponse<AuthUser>>('/auth/me').then((r) => r.data.data),
};

export const profileApi = {
  get: () => apiClient.get<ApiResponse<StudentProfile>>('/students/profile').then((r) => r.data.data),
  update: (payload: Partial<StudentProfile>) =>
    apiClient.put<ApiResponse<StudentProfile>>('/students/profile', payload).then((r) => r.data.data),
};

export const availabilityApi = {
  get: () => apiClient.get<ApiResponse<WeeklyAvailability>>('/availability').then((r) => r.data.data),
  update: (days: DayAvailability[]) =>
    apiClient.put<ApiResponse<WeeklyAvailability>>('/availability', { days }).then((r) => r.data.data),
};

export interface GeneratePlanPayload {
  educationCategory: EducationCategory;
  currentLevel?: string;
  institutionOrBoard?: string;
  branch?: string;
  yearOrSemester?: string;
  examName?: string;
  preparationLevel: PreparationLevel;
  difficultyPreference: DifficultyLevel;
  preferredStudyTime: PreferredStudyTime;
  goal: string;
  startDate: string;
  targetDate: string;
  dailyStudyHours: number;
  allowUnavailableDays: boolean;
  additionalInstructions?: string;
  subjects: {
    name: string;
    difficulty: DifficultyLevel;
    priority: PriorityLevel;
    topics: string[];
  }[];
}

export const studyPlanApi = {
  generate: (payload: GeneratePlanPayload) =>
    apiClient.post<ApiResponse<StudyPlan>>('/study-plans/generate', payload).then((r) => r.data.data),
  regenerate: (planId: string, payload: GeneratePlanPayload) =>
    apiClient.post<ApiResponse<StudyPlan>>(`/study-plans/${planId}/regenerate`, payload).then((r) => r.data.data),
  list: () => apiClient.get<ApiResponse<StudyPlan[]>>('/study-plans').then((r) => r.data.data),
  get: (planId: string) => apiClient.get<ApiResponse<StudyPlan>>(`/study-plans/${planId}`).then((r) => r.data.data),
  update: (planId: string, payload: { title: string; goal: string; targetDate?: string }) =>
    apiClient.put<ApiResponse<StudyPlan>>(`/study-plans/${planId}`, payload).then((r) => r.data.data),
  activate: (planId: string) =>
    apiClient.post<ApiResponse<StudyPlan>>(`/study-plans/${planId}/activate`).then((r) => r.data.data),
  archive: (planId: string) =>
    apiClient.post<ApiResponse<StudyPlan>>(`/study-plans/${planId}/archive`).then((r) => r.data.data),
  sprints: (planId: string) =>
    apiClient.get<ApiResponse<Sprint[]>>(`/study-plans/${planId}/sprints`).then((r) => r.data.data),
};

export const sprintApi = {
  get: (sprintId: string) => apiClient.get<ApiResponse<Sprint>>(`/sprints/${sprintId}`).then((r) => r.data.data),
};

export const taskApi = {
  today: () => apiClient.get<ApiResponse<StudyTask[]>>('/tasks/today').then((r) => r.data.data),
  get: (taskId: string) => apiClient.get<ApiResponse<StudyTask>>(`/tasks/${taskId}`).then((r) => r.data.data),
  updateStatus: (taskId: string, payload: { status: TaskStatus; actualMinutes?: number; completionNote?: string }) =>
    apiClient.patch<ApiResponse<StudyTask>>(`/tasks/${taskId}/status`, payload).then((r) => r.data.data),
  update: (
    taskId: string,
    payload: {
      title: string;
      description?: string;
      completionCriteria?: string;
      priority: PriorityLevel;
      estimatedMinutes: number;
      scheduledStartTime?: string;
      scheduledEndTime?: string;
    }
  ) => apiClient.put<ApiResponse<StudyTask>>(`/tasks/${taskId}`, payload).then((r) => r.data.data),
};

export const sessionApi = {
  start: (taskId: string) =>
    apiClient.post<ApiResponse<StudySession>>('/study-sessions/start', { taskId }).then((r) => r.data.data),
  pause: (sessionId: string) =>
    apiClient.post<ApiResponse<StudySession>>(`/study-sessions/${sessionId}/pause`).then((r) => r.data.data),
  resume: (sessionId: string) =>
    apiClient.post<ApiResponse<StudySession>>(`/study-sessions/${sessionId}/resume`).then((r) => r.data.data),
  complete: (sessionId: string) =>
    apiClient.post<ApiResponse<StudySession>>(`/study-sessions/${sessionId}/complete`).then((r) => r.data.data),
};

export const analyticsApi = {
  overview: () => apiClient.get<ApiResponse<AnalyticsOverview>>('/analytics/overview').then((r) => r.data.data),
  calendar: (days = 365) =>
    apiClient.get<ApiResponse<ActivityCalendarResponse>>('/analytics/activity-calendar', { params: { days } }).then((r) => r.data.data),
  subjects: () => apiClient.get<ApiResponse<SubjectAnalyticsItem[]>>('/analytics/subjects').then((r) => r.data.data),
  weekly: () => apiClient.get<ApiResponse<WeeklyAnalyticsItem[]>>('/analytics/weekly').then((r) => r.data.data),
  streaks: () => apiClient.get<ApiResponse<StreakResponse>>('/streaks').then((r) => r.data.data),
};

export const aiApi = {
  proposeReschedule: (planId: string, payload: { studentNote?: string; allowUnavailableDays?: boolean }) =>
    apiClient.post<ApiResponse<ReschedulePreviewResponse>>(`/ai/reschedule/${planId}`, payload).then((r) => r.data.data),
  acceptReschedule: (planId: string, revisionId: string) =>
    apiClient.post<ApiResponse<ReschedulePreviewResponse>>(`/ai/reschedule/${planId}/accept`, { revisionId }).then((r) => r.data.data),
  rejectReschedule: (planId: string, revisionId: string) =>
    apiClient.post<ApiResponse<void>>(`/ai/reschedule/${planId}/reject`, { revisionId }).then((r) => r.data),
};

export const adminApi = {
  dashboard: () => apiClient.get<ApiResponse<AdminDashboard>>('/admin/dashboard').then((r) => r.data.data),
  users: (page = 0, size = 20) =>
    apiClient.get<ApiResponse<PageResponse<AdminUserItem>>>('/admin/users', { params: { page, size } }).then((r) => r.data.data),
};
