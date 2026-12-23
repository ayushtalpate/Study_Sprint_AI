import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { MailCheck } from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { Button, Card, FieldError, Input, Label } from '@/components/ui';
import { registerSchema, type RegisterFormValues } from '@/schemas/auth';
import { authApi } from '@/services/api';
import { extractErrorMessage } from '@/services/api/client';
import { useToast } from '@/contexts/ToastContext';

export function RegisterPage() {
  const toast = useToast();
  const [registeredEmail, setRegisteredEmail] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (values: RegisterFormValues) => {
    try {
      const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata';
      await authApi.register({
        fullName: values.fullName,
        email: values.email,
        password: values.password,
        timezone,
      });
      setRegisteredEmail(values.email);
      toast.success('Registration successful', 'Check your inbox for the verification link.');
    } catch (err) {
      toast.error('Registration failed', extractErrorMessage(err));
    }
  };

  return (
    <PublicLayout>
      <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center px-4 py-12">
        <Card className="w-full max-w-md p-6 sm:p-8">
          {registeredEmail ? (
            <div className="text-center py-4">
              <div className="h-12 w-12 rounded-2xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center mx-auto mb-4">
                <MailCheck className="h-6 w-6" />
              </div>
              <h1 className="text-xl font-bold">Verify your email</h1>
              <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
                We sent a verification link to <strong className="text-foreground">{registeredEmail}</strong>. Click
                the link in your email to activate your account before signing in.
              </p>
              <Link to="/login" className="block mt-6">
                <Button className="w-full">Go to Sign In</Button>
              </Link>
            </div>
          ) : (
            <>
              <div className="mb-6">
                <h1 className="text-2xl font-bold tracking-tight">Create your account</h1>
                <p className="text-sm text-muted-foreground mt-1">
                  Start building personalized AI study roadmaps in minutes.
                </p>
              </div>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
                <div>
                  <Label htmlFor="fullName">Full Name</Label>
                  <Input id="fullName" placeholder="Aarav Sharma" {...register('fullName')} />
                  <FieldError message={errors.fullName?.message} />
                </div>
                <div>
                  <Label htmlFor="email">Email Address</Label>
                  <Input id="email" type="email" placeholder="aarav@example.com" {...register('email')} />
                  <FieldError message={errors.email?.message} />
                </div>
                <div>
                  <Label htmlFor="password">Password</Label>
                  <Input id="password" type="password" placeholder="Min 8 chars, upper, lower, number, symbol" {...register('password')} />
                  <FieldError message={errors.password?.message} />
                </div>
                <div>
                  <Label htmlFor="confirmPassword">Confirm Password</Label>
                  <Input id="confirmPassword" type="password" placeholder="Re-enter your password" {...register('confirmPassword')} />
                  <FieldError message={errors.confirmPassword?.message} />
                </div>
                <Button type="submit" className="w-full" loading={isSubmitting}>
                  Create Account
                </Button>
              </form>
              <p className="text-xs text-center text-muted-foreground mt-5">
                Already have an account?{' '}
                <Link to="/login" className="text-primary font-medium hover:underline">
                  Sign in
                </Link>
              </p>
            </>
          )}
        </Card>
      </div>
    </PublicLayout>
  );
}
