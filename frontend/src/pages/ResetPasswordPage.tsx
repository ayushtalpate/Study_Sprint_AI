import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { PublicLayout } from '@/layouts/PublicLayout';
import { Button, Card, FieldError, Input, Label } from '@/components/ui';
import { resetPasswordSchema, type ResetPasswordFormValues } from '@/schemas/auth';
import { authApi } from '@/services/api';
import { extractErrorMessage } from '@/services/api/client';
import { useToast } from '@/contexts/ToastContext';

export function ResetPasswordPage() {
  const [params] = useSearchParams();
  const token = params.get('token') || '';
  const navigate = useNavigate();
  const toast = useToast();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
  });

  const onSubmit = async (values: ResetPasswordFormValues) => {
    if (!token) {
      toast.error('Missing token', 'Please open the reset link directly from your email.');
      return;
    }
    try {
      await authApi.resetPassword({ token, newPassword: values.newPassword });
      toast.success('Password updated', 'You can now sign in with your new password.');
      navigate('/login');
    } catch (err) {
      toast.error('Reset failed', extractErrorMessage(err));
    }
  };

  return (
    <PublicLayout>
      <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center px-4 py-12">
        <Card className="w-full max-w-md p-6 sm:p-8">
          <h1 className="text-2xl font-bold tracking-tight">Choose a new password</h1>
          <p className="text-sm text-muted-foreground mt-1 mb-6">
            Enter a strong password to secure your account.
          </p>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <Label htmlFor="newPassword">New Password</Label>
              <Input id="newPassword" type="password" {...register('newPassword')} />
              <FieldError message={errors.newPassword?.message} />
            </div>
            <div>
              <Label htmlFor="confirmPassword">Confirm Password</Label>
              <Input id="confirmPassword" type="password" {...register('confirmPassword')} />
              <FieldError message={errors.confirmPassword?.message} />
            </div>
            <Button type="submit" className="w-full" loading={isSubmitting}>
              Reset Password
            </Button>
          </form>
          <p className="text-xs text-center text-muted-foreground mt-5">
            <Link to="/login" className="text-primary hover:underline">Back to Sign In</Link>
          </p>
        </Card>
      </div>
    </PublicLayout>
  );
}
