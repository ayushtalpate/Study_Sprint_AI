import { useQuery } from '@tanstack/react-query';
import { AppLayout } from '@/layouts/AppLayout';
import { Badge, Card, ErrorState, Skeleton } from '@/components/ui';
import { adminApi } from '@/services/api';
import { extractErrorMessage } from '@/services/api/client';

export function AdminDashboardPage() {
  const statsQuery = useQuery({ queryKey: ['admin', 'dashboard'], queryFn: adminApi.dashboard });
  const usersQuery = useQuery({ queryKey: ['admin', 'users'], queryFn: () => adminApi.users(0, 20) });

  if (statsQuery.isLoading || usersQuery.isLoading) {
    return (
      <AppLayout>
        <div className="space-y-4">
          <Skeleton className="h-10 w-56" />
          <Skeleton className="h-64" />
        </div>
      </AppLayout>
    );
  }

  if (statsQuery.isError || !statsQuery.data) {
    return (
      <AppLayout>
        <ErrorState message={extractErrorMessage(statsQuery.error)} onRetry={() => statsQuery.refetch()} />
      </AppLayout>
    );
  }

  const s = statsQuery.data;
  const users = usersQuery.data?.content || [];

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Admin Platform Console</h1>
          <p className="text-sm text-muted-foreground mt-1">Platform-wide usage metrics and registered accounts.</p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="p-5">
            <p className="text-xs text-muted-foreground">Total Users</p>
            <p className="text-2xl font-bold mt-1">{s.totalUsers}</p>
            <p className="text-xs text-muted-foreground mt-1">{s.verifiedUsers} verified</p>
          </Card>
          <Card className="p-5">
            <p className="text-xs text-muted-foreground">Active Plans</p>
            <p className="text-2xl font-bold mt-1">{s.activePlans}</p>
            <p className="text-xs text-muted-foreground mt-1">{s.draftPlans} drafts</p>
          </Card>
          <Card className="p-5">
            <p className="text-xs text-muted-foreground">Completed Tasks</p>
            <p className="text-2xl font-bold mt-1">{s.completedTasks}</p>
            <p className="text-xs text-muted-foreground mt-1">of {s.totalTasks} total</p>
          </Card>
          <Card className="p-5">
            <p className="text-xs text-muted-foreground">AI Generations</p>
            <p className="text-2xl font-bold mt-1">{s.totalAiGenerations}</p>
          </Card>
        </div>

        <Card className="p-6">
          <h2 className="text-base font-semibold mb-4">Registered Users</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs text-muted-foreground">
                  <th className="pb-2.5 font-medium">Name</th>
                  <th className="pb-2.5 font-medium">Email</th>
                  <th className="pb-2.5 font-medium">Verified</th>
                  <th className="pb-2.5 font-medium">Roles</th>
                  <th className="pb-2.5 font-medium">Timezone</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="py-2.5 font-medium">{u.fullName}</td>
                    <td className="py-2.5 text-muted-foreground">{u.email}</td>
                    <td className="py-2.5">
                      <Badge className={u.emailVerified ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800'}>
                        {u.emailVerified ? 'Verified' : 'Pending'}
                      </Badge>
                    </td>
                    <td className="py-2.5 text-xs">{u.roles.join(', ')}</td>
                    <td className="py-2.5 text-xs text-muted-foreground">{u.timezone}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </AppLayout>
  );
}
