import { Moon, Sun, Shield } from 'lucide-react';
import { AppLayout } from '@/layouts/AppLayout';
import { Button, Card } from '@/components/ui';
import { useTheme } from '@/contexts/ThemeContext';
import { useAuth } from '@/contexts/AuthContext';

export function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const { user, logout } = useAuth();

  return (
    <AppLayout>
      <div className="max-w-3xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage appearance and account session preferences.</p>
        </div>

        <Card className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold">Appearance</h2>
            <p className="text-sm text-muted-foreground">Switch between Light and Dark mode.</p>
          </div>
          <div className="flex gap-2">
            <Button variant={theme === 'light' ? 'default' : 'outline'} size="sm" onClick={() => setTheme('light')}>
              <Sun className="h-4 w-4" /> Light
            </Button>
            <Button variant={theme === 'dark' ? 'default' : 'outline'} size="sm" onClick={() => setTheme('dark')}>
              <Moon className="h-4 w-4" /> Dark
            </Button>
          </div>
        </Card>

        <Card className="p-6 space-y-3">
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" />
            <h2 className="text-base font-semibold">Security & Session</h2>
          </div>
          <p className="text-sm text-muted-foreground">
            Signed in as <strong className="text-foreground">{user?.email}</strong> using an HttpOnly JWT cookie with
            CSRF protection.
          </p>
          <Button variant="destructive" size="sm" onClick={logout}>
            Sign Out of This Device
          </Button>
        </Card>
      </div>
    </AppLayout>
  );
}
