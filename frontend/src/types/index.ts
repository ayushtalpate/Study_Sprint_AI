export type RoleName = 'ROLE_STUDENT' | 'ROLE_ADMIN';

export type EducationCategory =
  | 'SCHOOL'
  | 'HIGHER_SECONDARY'
  | 'DIPLOMA'
  | 'ENGINEERING'
  | 'COMPETITIVE_EXAM'
  | 'SELF_LEARNING';

export type PreparationLevel = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
export type DifficultyLevel = 'EASY' | 'MEDIUM' | 'HARD' | 'BALANCED';
export type PreferredStudyTime =
  | 'EARLY_MORNING'
  | 'MORNING'
  | 'AFTERNOON'
  | 'EVENING'
  | 'NIGHT'
  | 'FLEXIBLE';

export type StudyPlanStatus = 'DRAFT' | 'ACTIVE' | 'COMPLETED' | 'ARCHIVED';
export type PriorityLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export type TaskType = 'STUDY' | 'REVISION' | 'PRACTICE' | 'MOCK_TEST' | 'ASSESSMENT' | 'FINAL_REVISION';
export type TaskStatus = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'SKIPPED';
export type SprintStatus = 'UPCOMING' | 'ACTIVE' | 'COMPLETED' | 'MISSED';
export type StudySessionStatus = 'ACTIVE' | 'PAUSED' | 'COMPLETED';
export type DayOfWeek = 'MONDAY' | 'TUESDAY' | 'WEDNESDAY' | 'THURSDAY' | 'FRIDAY' | 'SATURDAY' | 'SUNDAY';

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  timestamp: string;
}

export interface ApiError {
  success: false;
  status: number;
  error: string;
  message: string;
  path: string;
  timestamp: string;
  fieldErrors?: Record<string, string>;
}

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
}

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  emailVerified: boolean;
  timezone: string;
  roles: RoleName[];
  hasActivePlan: boolean;
  hasAnyPlan: boolean;
  createdAt: string;
}

export interface SubjectDto {
  id?: string;
  name: string;
  colorHex?: string;
  difficulty: DifficultyLevel;
  topics: string[];
}

export interface StudentProfile {
  userId: string;
  fullName: string;
  email: string;
  timezone: string;
  educationCategory: EducationCategory;
  currentLevel?: string;
  institutionOrBoard?: string;
  branch?: string;
  yearOrSemester?: string;
  examName?: string;
  preparationLevel: PreparationLevel;
  difficultyPreference: DifficultyLevel;
  preferredStudyTime: PreferredStudyTime;
  dailyStudyHours: number;
  targetDate?: string;
  studyGoal?: string;
  additionalInstructions?: string;
  allowUnavailableDays: boolean;
  subjects: SubjectDto[];
  updatedAt?: string;
}

export interface AvailabilitySlot {
  startTime: string;
  endTime: string;
  label?: string;
}

export interface DayAvailability {
  dayOfWeek: DayOfWeek;
  enabled: boolean;
  maxStudyHours: number;
  preferredBreakMinutes: number;
  slots: AvailabilitySlot[];
}

export interface WeeklyAvailability {
  days: DayAvailability[];
  totalWeeklyHours: number;
  activeDaysCount: number;
}

export interface AiRoadmapTask {
  title: string;
  subjectName: string;
  topic: string;
  description: string;
  completionCriteria: string;
  taskType: TaskType;
  priority: PriorityLevel;
  estimatedMinutes: number;
  scheduledStartTime: string;
  scheduledEndTime: string;
  suggestedTopic: boolean;
  isMilestone: boolean;
}

export interface AiRoadmapSprint {
  sprintNumber: number;
  date: string;
  title: string;
  focusSummary: string;
  tasks: AiRoadmapTask[];
}

export interface AiRoadmapWeek {
  weekNumber: number;
  title: string;
  milestoneSummary: string;
  assessmentNote: string;
  startDate: string;
  endDate: string;
  estimatedHours: number;
  dailySprints: AiRoadmapSprint[];
}

export interface AiRoadmapSchema {
  planTitle: string;
  overview: string;
  learningObjectives: string[];
  subjectDistribution: {
    subjectName: string;
    allocatedHours: number;
    priority: string;
    difficulty: string;
    topicsCovered: string[];
  }[];
  weeks: AiRoadmapWeek[];
  assessmentPlan?: {
    weeklyAssessmentStrategy: string;
    mockTestCount: number;
    finalEvaluationApproach: string;
  };
  finalRevisionSummary?: string;
  targetCompletionSummary?: string;
}

export interface StudyPlan {
  id: string;
  title: string;
  goal: string;
  educationCategory: EducationCategory;
  startDate: string;
  targetDate: string;
  totalWeeks: number;
  totalEstimatedHours: number;
  status: StudyPlanStatus;
  overviewText?: string;
  objectives: string[];
  subjects: {
    subjectName: string;
    allocatedHours: number;
    priority: string;
    difficulty: string;
    topics: string[];
  }[];
  finalRevisionSummary?: string;
  assessmentSummaryJson?: string;
  roadmapPreview?: AiRoadmapSchema;
  totalTasks: number;
  completedTasks: number;
  completionPercentage: number;
  activatedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface StudyTask {
  id: string;
  studyPlanId: string;
  sprintId: string;
  sprintDate: string;
  sprintNumber: number;
  subjectName: string;
  topic: string;
  title: string;
  description?: string;
  completionCriteria?: string;
  taskType: TaskType;
  priority: PriorityLevel;
  estimatedMinutes: number;
  scheduledStartTime?: string;
  scheduledEndTime?: string;
  status: TaskStatus;
  suggestedTopic: boolean;
  milestone: boolean;
  completedAt?: string;
}

export interface Sprint {
  id: string;
  studyPlanId: string;
  sprintNumber: number;
  sprintDate: string;
  title: string;
  focusSummary?: string;
  estimatedHours: number;
  completedTaskCount: number;
  pendingTaskCount: number;
  completionPercentage: number;
  status: SprintStatus;
  tasks: StudyTask[];
}

export interface StudySession {
  id: string;
  taskId: string;
  taskTitle: string;
  status: StudySessionStatus;
  startedAt: string;
  lastResumedAt?: string;
  pausedAt?: string;
  endedAt?: string;
  durationSeconds: number;
  activityDate: string;
}

export interface AnalyticsOverview {
  activePlanId?: string;
  activePlanTitle?: string;
  overallCompletionPercentage: number;
  weeklyCompletionRate: number;
  totalTasks: number;
  completedTasks: number;
  pendingTasks: number;
  overdueTasks: number;
  totalStudyHours: number;
  todayCompletedTasks: number;
  todayRemainingTasks: number;
  todayStudyMinutes: number;
  currentStreak: number;
  longestStreak: number;
  totalActiveDays: number;
  upcomingDeadlines: {
    planId: string;
    title: string;
    targetDate: string;
    daysRemaining: number;
    completionPercentage: number;
  }[];
}

export interface DayActivityItem {
  date: string;
  completedTasks: number;
  studyMinutes: number;
  sessionCount: number;
  activityScore: number;
  activityLevel: number;
}

export interface ActivityCalendarResponse {
  currentStreak: number;
  longestStreak: number;
  totalActiveDays: number;
  totalCompletedTasks: number;
  totalStudyHours: number;
  days: DayActivityItem[];
  monthlySummaries: {
    month: string;
    activeDays: number;
    completedTasks: number;
    studyMinutes: number;
  }[];
}

export interface SubjectAnalyticsItem {
  subjectName: string;
  totalTasks: number;
  completedTasks: number;
  pendingTasks: number;
  completionPercentage: number;
  estimatedHours: number;
}

export interface WeeklyAnalyticsItem {
  weekLabel: string;
  startDate: string;
  endDate: string;
  totalTasks: number;
  completedTasks: number;
  completionPercentage: number;
  studyMinutes: number;
}

export interface StreakResponse {
  currentStreak: number;
  longestStreak: number;
  totalActiveDays: number;
  activeToday: boolean;
  minStudyMinutesThreshold: number;
  totalCompletedTasks: number;
  totalStudyHours: number;
}

export interface ReschedulePreviewResponse {
  revisionId: string;
  planId: string;
  revisionNumber: number;
  status: 'PROPOSED' | 'ACCEPTED' | 'REJECTED';
  deadlineFeasible: boolean;
  explanation: string;
  alternativeSuggestions: string[];
  changes: {
    taskId: string;
    taskTitle: string;
    subjectName: string;
    beforeDate: string;
    afterDate: string;
    beforeTime: string;
    afterTime: string;
    estimatedMinutes: number;
    priority: string;
    reason: string;
  }[];
  preservedCompletedTasksCount: number;
  createdAt: string;
}

export interface AdminDashboard {
  totalUsers: number;
  verifiedUsers: number;
  activeUsers: number;
  activePlans: number;
  draftPlans: number;
  completedTasks: number;
  totalTasks: number;
  totalAiGenerations: number;
}

export interface AdminUserItem {
  id: string;
  fullName: string;
  email: string;
  emailVerified: boolean;
  active: boolean;
  timezone: string;
  roles: string[];
  createdAt: string;
}
