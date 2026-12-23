import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQuery } from '@tanstack/react-query';
import { format, addDays } from 'date-fns';
import { Sparkles, Plus, Trash2, Loader2, CheckCircle2 } from 'lucide-react';
import { AppLayout } from '@/layouts/AppLayout';
import { Button, Card, Input, Label, Select, Textarea } from '@/components/ui';
import { profileApi, studyPlanApi, type GeneratePlanPayload } from '@/services/api';
import { extractErrorMessage } from '@/services/api/client';
import { useToast } from '@/contexts/ToastContext';
import type {
  DifficultyLevel,
  EducationCategory,
  PreferredStudyTime,
  PreparationLevel,
  PriorityLevel,
} from '@/types';

interface SubjectDraft {
  name: string;
  difficulty: DifficultyLevel;
  priority: PriorityLevel;
  topicsText: string;
}

const LOADING_STEPS = [
  'Analyzing your education level and syllabus...',
  'Checking your weekly availability and break windows...',
  'Balancing subject difficulty, revisions, and mock tests...',
  'Validating daily sprint schedules with Gemini AI...',
];

export function CreateStudyPlanPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const { data: profile } = useQuery({ queryKey: ['profile'], queryFn: profileApi.get });

  const [educationCategory, setEducationCategory] = useState<EducationCategory>('ENGINEERING');
  const [currentLevel, setCurrentLevel] = useState('');
  const [institutionOrBoard, setInstitutionOrBoard] = useState('');
  const [branch, setBranch] = useState('');
  const [yearOrSemester, setYearOrSemester] = useState('');
  const [examName, setExamName] = useState('');
  const [preparationLevel, setPreparationLevel] = useState<PreparationLevel>('INTERMEDIATE');
  const [difficultyPreference, setDifficultyPreference] = useState<DifficultyLevel>('BALANCED');
  const [preferredStudyTime, setPreferredStudyTime] = useState<PreferredStudyTime>('EVENING');
  const [goal, setGoal] = useState('');
  const [startDate, setStartDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [targetDate, setTargetDate] = useState(format(addDays(new Date(), 21), 'yyyy-MM-dd'));
  const [dailyStudyHours, setDailyStudyHours] = useState(3);
  const [allowUnavailableDays, setAllowUnavailableDays] = useState(false);
  const [additionalInstructions, setAdditionalInstructions] = useState('');
  const [subjects, setSubjects] = useState<SubjectDraft[]>([
    { name: 'Data Structures & Algorithms', difficulty: 'HARD', priority: 'HIGH', topicsText: 'Arrays, Linked Lists, Trees, Dynamic Programming' },
  ]);
  const [loadingStepIdx, setLoadingStepIdx] = useState(0);

  useEffect(() => {
    if (!profile) return;
    setEducationCategory(profile.educationCategory || 'ENGINEERING');
    setCurrentLevel(profile.currentLevel || '');
    setInstitutionOrBoard(profile.institutionOrBoard || '');
    setBranch(profile.branch || '');
    setYearOrSemester(profile.yearOrSemester || '');
    setExamName(profile.examName || '');
    setPreparationLevel(profile.preparationLevel || 'BEGINNER');
    setDifficultyPreference(profile.difficultyPreference || 'BALANCED');
    setPreferredStudyTime(profile.preferredStudyTime || 'MORNING');
    setDailyStudyHours(profile.dailyStudyHours || 3);
    if (profile.studyGoal) setGoal(profile.studyGoal);
    if (profile.targetDate) setTargetDate(profile.targetDate);
    if (profile.additionalInstructions) setAdditionalInstructions(profile.additionalInstructions);
    if (profile.subjects && profile.subjects.length > 0) {
      setSubjects(
        profile.subjects.map((s) => ({
          name: s.name,
          difficulty: s.difficulty,
          priority: 'MEDIUM',
          topicsText: (s.topics || []).join(', '),
        }))
      );
    }
  }, [profile]);

  const generateMutation = useMutation({
    mutationFn: (payload: GeneratePlanPayload) => studyPlanApi.generate(payload),
    onSuccess: (plan) => {
      toast.success('Roadmap generated!', 'Review your personalized study plan before activating.');
      navigate(`/plans/${plan.id}/preview`);
    },
    onError: (err) => {
      toast.error('AI generation failed', extractErrorMessage(err));
    },
  });

  useEffect(() => {
    if (!generateMutation.isPending) return;
    const timer = setInterval(() => {
      setLoadingStepIdx((prev) => (prev + 1) % LOADING_STEPS.length);
    }, 2200);
    return () => clearInterval(timer);
  }, [generateMutation.isPending]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedSubjects = subjects
      .filter((s) => s.name.trim().length > 0)
      .map((s) => ({
        name: s.name.trim(),
        difficulty: s.difficulty,
        priority: s.priority,
        topics: s.topicsText
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
      }));

    if (!goal.trim()) {
      toast.error('Missing goal', 'Please describe your study goal.');
      return;
    }
    if (cleanedSubjects.length === 0) {
      toast.error('Missing subjects', 'Add at least one subject to generate a roadmap.');
      return;
    }

    generateMutation.mutate({
      educationCategory,
      currentLevel: currentLevel || undefined,
      institutionOrBoard: institutionOrBoard || undefined,
      branch: branch || undefined,
      yearOrSemester: yearOrSemester || undefined,
      examName: examName || undefined,
      preparationLevel,
      difficultyPreference,
      preferredStudyTime,
      goal: goal.trim(),
      startDate,
      targetDate,
      dailyStudyHours: Number(dailyStudyHours),
      allowUnavailableDays,
      additionalInstructions: additionalInstructions || undefined,
      subjects: cleanedSubjects,
    });
  };

  if (generateMutation.isPending) {
    return (
      <AppLayout>
        <div className="max-w-lg mx-auto py-20 text-center">
          <Card className="p-8 sm:p-10 space-y-6">
            <div className="h-14 w-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mx-auto">
              <Loader2 className="h-7 w-7 animate-spin" />
            </div>
            <div>
              <h2 className="text-xl font-bold">Building your AI Study Roadmap</h2>
              <p className="text-sm text-muted-foreground mt-2">{LOADING_STEPS[loadingStepIdx]}</p>
            </div>
            <div className="space-y-2 text-left text-xs text-muted-foreground bg-muted/50 rounded-xl p-4">
              {LOADING_STEPS.map((step, i) => (
                <div key={step} className="flex items-center gap-2">
                  <CheckCircle2 className={`h-3.5 w-3.5 ${i <= loadingStepIdx ? 'text-primary' : 'text-muted-foreground/40'}`} />
                  <span className={i === loadingStepIdx ? 'text-foreground font-medium' : ''}>{step}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <form onSubmit={handleSubmit} className="max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Create AI Study Plan</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Tell StudySprint AI what you are studying and when your deadline is. Gemini will craft a realistic sprint roadmap.
          </p>
        </div>

        {/* Education Category & Dynamic Fields */}
        <Card className="p-6 space-y-4">
          <h2 className="text-base font-semibold">1. Academic Context</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label>Education Category</Label>
              <Select value={educationCategory} onChange={(e) => setEducationCategory(e.target.value as EducationCategory)}>
                <option value="SCHOOL">School Student</option>
                <option value="HIGHER_SECONDARY">11th / 12th</option>
                <option value="DIPLOMA">Diploma</option>
                <option value="ENGINEERING">Engineering</option>
                <option value="COMPETITIVE_EXAM">Competitive Exam Preparation</option>
                <option value="SELF_LEARNING">Self Learning</option>
              </Select>
            </div>

            {educationCategory === 'COMPETITIVE_EXAM' && (
              <div>
                <Label>Exam Name</Label>
                <Input placeholder="e.g. GATE CS, JEE Main, NEET, UPSC" value={examName} onChange={(e) => setExamName(e.target.value)} />
              </div>
            )}

            {(educationCategory === 'SCHOOL' || educationCategory === 'HIGHER_SECONDARY') && (
              <>
                <div>
                  <Label>Class / Grade</Label>
                  <Input placeholder="e.g. Class 10, Class 12 Science" value={currentLevel} onChange={(e) => setCurrentLevel(e.target.value)} />
                </div>
                <div>
                  <Label>Board</Label>
                  <Input placeholder="e.g. CBSE, ICSE, State Board" value={institutionOrBoard} onChange={(e) => setInstitutionOrBoard(e.target.value)} />
                </div>
              </>
            )}

            {(educationCategory === 'ENGINEERING' || educationCategory === 'DIPLOMA') && (
              <>
                <div>
                  <Label>Branch</Label>
                  <Input placeholder="e.g. Computer Science, Mechanical" value={branch} onChange={(e) => setBranch(e.target.value)} />
                </div>
                <div>
                  <Label>Year / Semester</Label>
                  <Input placeholder="e.g. 3rd Year / Sem 5" value={yearOrSemester} onChange={(e) => setYearOrSemester(e.target.value)} />
                </div>
                <div>
                  <Label>University / College</Label>
                  <Input placeholder="e.g. VTU, Mumbai University" value={institutionOrBoard} onChange={(e) => setInstitutionOrBoard(e.target.value)} />
                </div>
              </>
            )}

            <div>
              <Label>Current Preparation Level</Label>
              <Select value={preparationLevel} onChange={(e) => setPreparationLevel(e.target.value as PreparationLevel)}>
                <option value="BEGINNER">Beginner</option>
                <option value="INTERMEDIATE">Intermediate</option>
                <option value="ADVANCED">Advanced</option>
              </Select>
            </div>

            <div>
              <Label>Difficulty Preference</Label>
              <Select value={difficultyPreference} onChange={(e) => setDifficultyPreference(e.target.value as DifficultyLevel)}>
                <option value="BALANCED">Balanced</option>
                <option value="EASY">Gentle Start</option>
                <option value="MEDIUM">Moderate</option>
                <option value="HARD">Intensive</option>
              </Select>
            </div>
          </div>
        </Card>

        {/* Goal & Timeline */}
        <Card className="p-6 space-y-4">
          <h2 className="text-base font-semibold">2. Goal & Timeline</h2>
          <div>
            <Label>Study Goal</Label>
            <Textarea
              placeholder="e.g. Complete Operating Systems and DBMS syllabus with 2 full mock tests before semester finals"
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              required
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div>
              <Label>Start Date</Label>
              <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} required />
            </div>
            <div>
              <Label>Target Date</Label>
              <Input type="date" value={targetDate} onChange={(e) => setTargetDate(e.target.value)} required />
            </div>
            <div>
              <Label>Daily Hours</Label>
              <Input
                type="number"
                step="0.5"
                min="0.5"
                max="16"
                value={dailyStudyHours}
                onChange={(e) => setDailyStudyHours(Number(e.target.value))}
                required
              />
            </div>
            <div>
              <Label>Preferred Time</Label>
              <Select value={preferredStudyTime} onChange={(e) => setPreferredStudyTime(e.target.value as PreferredStudyTime)}>
                <option value="EARLY_MORNING">Early Morning</option>
                <option value="MORNING">Morning</option>
                <option value="AFTERNOON">Afternoon</option>
                <option value="EVENING">Evening</option>
                <option value="NIGHT">Night</option>
                <option value="FLEXIBLE">Flexible</option>
              </Select>
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm text-muted-foreground cursor-pointer">
            <input
              type="checkbox"
              checked={allowUnavailableDays}
              onChange={(e) => setAllowUnavailableDays(e.target.checked)}
              className="h-4 w-4 rounded border-input text-primary"
            />
            Allow AI to schedule on my disabled weekdays if needed
          </label>
        </Card>

        {/* Subjects & Topics */}
        <Card className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold">3. Subjects & Syllabus Topics</h2>
              <p className="text-xs text-muted-foreground">Comma-separate chapters, units, or modules for each subject.</p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                setSubjects((prev) => [...prev, { name: '', difficulty: 'MEDIUM', priority: 'MEDIUM', topicsText: '' }])
              }
            >
              <Plus className="h-3.5 w-3.5" />
              Add Subject
            </Button>
          </div>

          <div className="space-y-3">
            {subjects.map((sub, idx) => (
              <div key={idx} className="p-4 rounded-xl border border-border bg-muted/30 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <div className="sm:col-span-2">
                    <Label className="text-xs">Subject Name</Label>
                    <Input
                      placeholder="e.g. Operating Systems"
                      value={sub.name}
                      onChange={(e) =>
                        setSubjects((prev) => prev.map((s, i) => (i === idx ? { ...s, name: e.target.value } : s)))
                      }
                      required
                    />
                  </div>
                  <div>
                    <Label className="text-xs">Difficulty</Label>
                    <Select
                      value={sub.difficulty}
                      onChange={(e) =>
                        setSubjects((prev) =>
                          prev.map((s, i) => (i === idx ? { ...s, difficulty: e.target.value as DifficultyLevel } : s))
                        )
                      }
                    >
                      <option value="EASY">Easy</option>
                      <option value="MEDIUM">Medium</option>
                      <option value="HARD">Hard</option>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-xs">Priority</Label>
                    <div className="flex gap-2">
                      <Select
                        value={sub.priority}
                        onChange={(e) =>
                          setSubjects((prev) =>
                            prev.map((s, i) => (i === idx ? { ...s, priority: e.target.value as PriorityLevel } : s))
                          )
                        }
                      >
                        <option value="LOW">Low</option>
                        <option value="MEDIUM">Medium</option>
                        <option value="HIGH">High</option>
                        <option value="CRITICAL">Critical</option>
                      </Select>
                      {subjects.length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => setSubjects((prev) => prev.filter((_, i) => i !== idx))}
                          aria-label="Remove subject"
                        >
                          <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive" />
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
                <div>
                  <Label className="text-xs">Chapters / Topics / Units (comma-separated)</Label>
                  <Input
                    placeholder="Processes & Threads, CPU Scheduling, Deadlocks, Virtual Memory"
                    value={sub.topicsText}
                    onChange={(e) =>
                      setSubjects((prev) => prev.map((s, i) => (i === idx ? { ...s, topicsText: e.target.value } : s)))
                    }
                  />
                </div>
              </div>
            ))}
          </div>

          <div>
            <Label>Additional Instructions (optional)</Label>
            <Textarea
              placeholder="e.g. Include a revision block every Sunday and mock tests in the final 3 days."
              value={additionalInstructions}
              onChange={(e) => setAdditionalInstructions(e.target.value)}
            />
          </div>
        </Card>

        <div className="flex justify-end gap-3">
          <Button type="button" variant="outline" onClick={() => navigate('/dashboard')}>
            Cancel
          </Button>
          <Button type="submit" size="lg">
            <Sparkles className="h-4 w-4" />
            Generate AI Roadmap
          </Button>
        </div>
      </form>
    </AppLayout>
  );
}
