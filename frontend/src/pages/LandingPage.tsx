import { Link } from 'react-router-dom';
import {
  Sparkles,
  CalendarCheck,
  Flame,
  BarChart3,
  RefreshCw,
  ShieldCheck,
  ArrowRight,
  CheckCircle2,
  GraduationCap,
  Clock,
} from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { Button, Card } from '@/components/ui';

const FEATURES = [
  {
    icon: Sparkles,
    title: 'Gemini AI Study Roadmaps',
    description:
      'Turn your syllabus, difficulty level, and target deadline into a realistic week-by-week and daily sprint plan.',
  },
  {
    icon: CalendarCheck,
    title: 'Daily Sprints & Focus Timer',
    description:
      'Stay locked in with daily task checklists, priority tags, completion criteria, and a built-in study session timer.',
  },
  {
    icon: Flame,
    title: 'Streaks & Activity Heatmap',
    description:
      'Build real consistency with a GitHub-style contribution calendar backed by actual completed tasks and study hours.',
  },
  {
    icon: RefreshCw,
    title: 'AI Missed Task Rescheduler',
    description:
      'Fell behind? Preview an AI-adjusted catch-up schedule before accepting—never silently overwriting completed work.',
  },
  {
    icon: BarChart3,
    title: 'Real-Time Learning Analytics',
    description:
      'Track subject-wise mastery, weekly completion rates, study hours, and upcoming deadlines from live database records.',
  },
  {
    icon: ShieldCheck,
    title: 'Built for Every Student',
    description:
      'Tailored workflows for School, 11th/12th, Diploma, Engineering, Competitive Exams, and Self-Learning.',
  },
];

export function LandingPage() {
  return (
    <PublicLayout>
      {/* Hero */}
      <section className="py-16 sm:py-24 px-4 sm:px-6 border-b border-border">
        <div className="max-w-5xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-medium text-muted-foreground mb-6">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            AI-Powered Personalized Study Planning
          </div>
          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-foreground leading-[1.1]">
            Plan Smarter. Study Consistently. <span className="text-primary">Achieve More.</span>
          </h1>
          <p className="mt-5 text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            StudySprint AI transforms your syllabus, weekly availability, and target exam date into structured daily
            sprints—complete with streak tracking, analytics, and intelligent AI rescheduling.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link to="/register">
              <Button size="lg" className="w-full sm:w-auto">
                Start Planning Free
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link to="/login">
              <Button variant="outline" size="lg" className="w-full sm:w-auto">
                Sign In to Dashboard
              </Button>
            </Link>
          </div>

          <div className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl mx-auto text-left">
            <Card className="p-4 flex items-center gap-3">
              <GraduationCap className="h-5 w-5 text-primary shrink-0" />
              <div>
                <p className="text-sm font-semibold">School to Engineering</p>
                <p className="text-xs text-muted-foreground">Adaptive syllabus inputs</p>
              </div>
            </Card>
            <Card className="p-4 flex items-center gap-3">
              <Clock className="h-5 w-5 text-primary shrink-0" />
              <div>
                <p className="text-sm font-semibold">Respects Your Schedule</p>
                <p className="text-xs text-muted-foreground">Zero overlapping slots</p>
              </div>
            </Card>
            <Card className="p-4 flex items-center gap-3">
              <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0" />
              <div>
                <p className="text-sm font-semibold">Verified Progress</p>
                <p className="text-xs text-muted-foreground">Real PostgreSQL metrics</p>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 sm:py-20 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">Everything you need to stay on track</h2>
            <p className="text-sm sm:text-base text-muted-foreground mt-2 max-w-xl mx-auto">
              Simple enough for a school student, structured enough for engineering semesters and competitive exams.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map((feat) => (
              <Card key={feat.title} className="p-6 hover:border-primary/40 transition-colors">
                <div className="h-10 w-10 rounded-xl bg-accent text-accent-foreground flex items-center justify-center mb-4">
                  <feat.icon className="h-5 w-5" />
                </div>
                <h3 className="text-base font-semibold text-foreground">{feat.title}</h3>
                <p className="text-sm text-muted-foreground mt-2 leading-relaxed">{feat.description}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
