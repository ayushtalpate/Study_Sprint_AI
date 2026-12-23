import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Mail } from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { Button, Card, FieldError, Input, Label } from '@/components/ui';
import { forgotPasswordSchema, type ForgotPasswordFormValues } from '@/schemas/auth';
import { authApi } from '@/services/api';
import { extractErrorMessage } from '@/services/api/client';
import { useToast } from '@/contexts/ToastContext';

export function ForgotPasswordPage() {
  const toast = useToast();
  const [sent, setSent] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const onSubmit = async (values: ForgotPasswordFormValues) => {
    try {
      await authApi.forgotPassword(values.email);
      setSent(true);
    } catch (err) {
      toast.error('Request failed', extractErrorMessage(err));
    }
  };

  return (
    <PublicLayout>
      <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center px-4 py-12">
        <Card className="w-full max-w-md p-6 sm:p-8">
          {sent ? (
            <div className="text-center py-4">
              <Mail className="h-10 w-10 text-primary mx-auto mb-4" />
              <h1 className="text-xl font-bold">Check your email</h1>
              <p className="text-sm text-muted-foreground mt-2">
                If an account exists for that email, we sent a password reset link.
              </p>
              <Link to="/login" className="block mt-6">
                <Button variant="outline" className="w-full">Back to Sign In</Button>
              </Link>
            </div>
          ) : (
            <>
              <h1 className="text-2xl font-bold tracking-tight">Reset password</h1>
              <p className="text-sm text-muted-foreground mt-1 mb-6">
                Enter your email address and we'll send you a reset link.
              </p>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div>
                  <Label htmlFor="email">Email Address</Label>
                  <Input id="email" type="email" placeholder="you@example.com" {...register('email')} />
                  <FieldError message={errors.email?.message} />
                </div>
                <Button type="submit" className="w-full" loading={isSubmitting}>
                  Send Reset Link
                </Button>
              </form>
            </>
          )}
        </Card>
      </div>
    </PublicLayout>
  );
}
