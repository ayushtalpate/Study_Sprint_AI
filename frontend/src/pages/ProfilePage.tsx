import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Save } from 'lucide-react';
import { AppLayout } from '@/layouts/AppLayout';
import { Button, Card, ErrorState, Input, Label, Select, Skeleton, Textarea } from '@/components/ui';
import { profileApi } from '@/services/api';
import { extractErrorMessage } from '@/services/api/client';
import { useToast } from '@/contexts/ToastContext';
import type { DifficultyLevel, EducationCategory, PreferredStudyTime, PreparationLevel } from '@/types';

export function ProfilePage() {
  const toast = useToast();
  const queryClient = useQueryClient();
  const { data, isLoading, isError, error, refetch } = useQuery({ queryKey: ['profile'], queryFn: profileApi.get });

  const [fullName, setFullName] = useState('');
  const [timezone, setTimezone] = useState('Asia/Kolkata');
  const [educationCategory, setEducationCategory] = useState<EducationCategory>('ENGINEERING');
  const [currentLevel, setCurrentLevel] = useState('');
  const [institutionOrBoard, setInstitutionOrBoard] = useState('');
  const [branch, setBranch] = useState('');
  const [yearOrSemester, setYearOrSemester] = useState('');
  const [examName, setExamName] = useState('');
  const [preparationLevel, setPreparationLevel] = useState<PreparationLevel>('BEGINNER');
  const [difficultyPreference, setDifficultyPreference] = useState<DifficultyLevel>('BALANCED');
  const [preferredStudyTime, setPreferredStudyTime] = useState<PreferredStudyTime>('MORNING');
  const [dailyStudyHours, setDailyStudyHours] = useState(3);
  const [studyGoal, setStudyGoal] = useState('');

  useEffect(() => {
    if (!data) return;
    setFullName(data.fullName || '');
    setTimezone(data.timezone || 'Asia/Kolkata');
    setEducationCategory(data.educationCategory || 'ENGINEERING');
    setCurrentLevel(data.currentLevel || '');
    setInstitutionOrBoard(data.institutionOrBoard || '');
    setBranch(data.branch || '');
    setYearOrSemester(data.yearOrSemester || '');
    setExamName(data.examName || '');
    setPreparationLevel(data.preparationLevel || 'BEGINNER');
    setDifficultyPreference(data.difficultyPreference || 'BALANCED');
    setPreferredStudyTime(data.preferredStudyTime || 'MORNING');
    setDailyStudyHours(data.dailyStudyHours || 3);
    setStudyGoal(data.studyGoal || '');
  }, [data]);

  const mutation = useMutation({
    mutationFn: () =>
      profileApi.update({
        fullName,
        timezone,
        educationCategory,
        currentLevel,
        institutionOrBoard,
        branch,
        yearOrSemester,
        examName,
        preparationLevel,
        difficultyPreference,
        preferredStudyTime,
        dailyStudyHours: Number(dailyStudyHours),
        studyGoal,
      }),
    onSuccess: (updated) => {
      queryClient.setQueryData(['profile'], updated);
      toast.success('Profile updated');
    },
    onError: (err) => toast.error('Could not save profile', extractErrorMessage(err)),
  });

  if (isLoading) {
    return (
      <AppLayout>
        <Skeleton className="h-96 max-w-3xl mx-auto" />
      </AppLayout>
    );
  }

  if (isError) {
    return (
      <AppLayout>
        <ErrorState message={extractErrorMessage(error)} onRetry={() => refetch()} />
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="max-w-3xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Student Profile</h1>
          <p className="text-sm text-muted-foreground mt-1">Keep your academic profile and timezone up to date.</p>
        </div>

        <Card className="p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label>Full Name</Label>
              <Input value={fullName} onChange={(e) => setFullName(e.target.value)} />
            </div>
            <div>
              <Label>Timezone (IANA)</Label>
              <Input value={timezone} onChange={(e) => setTimezone(e.target.value)} placeholder="Asia/Kolkata" />
            </div>
            <div>
              <Label>Education Category</Label>
              <Select value={educationCategory} onChange={(e) => setEducationCategory(e.target.value as EducationCategory)}>
                <option value="SCHOOL">School Student</option>
                <option value="HIGHER_SECONDARY">11th / 12th</option>
                <option value="DIPLOMA">Diploma</option>
                <option value="ENGINEERING">Engineering</option>
                <option value="COMPETITIVE_EXAM">Competitive Exam</option>
                <option value="SELF_LEARNING">Self Learning</option>
              </Select>
            </div>
            <div>
              <Label>Institution / Board / University</Label>
              <Input value={institutionOrBoard} onChange={(e) => setInstitutionOrBoard(e.target.value)} />
            </div>
            <div>
              <Label>Branch / Stream</Label>
              <Input value={branch} onChange={(e) => setBranch(e.target.value)} />
            </div>
            <div>
              <Label>Class / Year / Semester</Label>
              <Input value={yearOrSemester || currentLevel} onChange={(e) => { setYearOrSemester(e.target.value); setCurrentLevel(e.target.value); }} />
            </div>
            <div>
              <Label>Preparation Level</Label>
              <Select value={preparationLevel} onChange={(e) => setPreparationLevel(e.target.value as PreparationLevel)}>
                <option value="BEGINNER">Beginner</option>
                <option value="INTERMEDIATE">Intermediate</option>
                <option value="ADVANCED">Advanced</option>
              </Select>
            </div>
            <div>
              <Label>Daily Study Hours</Label>
              <Input type="number" step="0.5" min="0.5" max="16" value={dailyStudyHours} onChange={(e) => setDailyStudyHours(Number(e.target.value))} />
            </div>
          </div>

          <div>
            <Label>Primary Study Goal</Label>
            <Textarea value={studyGoal} onChange={(e) => setStudyGoal(e.target.value)} />
          </div>

          <div className="flex justify-end">
            <Button onClick={() => mutation.mutate()} loading={mutation.isPending}>
              <Save className="h-4 w-4" />
              Save Profile
            </Button>
          </div>
        </Card>
      </div>
    </AppLayout>
  );
}
