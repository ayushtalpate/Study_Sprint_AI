import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Loader2, XCircle } from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { Button, Card } from '@/components/ui';
import { authApi } from '@/services/api';
import { extractErrorMessage } from '@/services/api/client';

export function VerifyEmailPage() {
  const [params] = useSearchParams();
  const token = params.get('token') || '';
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!token) {
      setStatus('error');
      setMessage('Verification token is missing from the URL.');
      return;
    }
    authApi
      .verifyEmail(token)
      .then((res) => {
        setStatus('success');
        setMessage(res.message || 'Your email has been verified.');
      })
      .catch((err) => {
        setStatus('error');
        setMessage(extractErrorMessage(err));
      });
  }, [token]);

  return (
    <PublicLayout>
      <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center px-4 py-12">
        <Card className="w-full max-w-md p-8 text-center">
          {status === 'loading' && (
            <>
              <Loader2 className="h-10 w-10 animate-spin text-primary mx-auto mb-4" />
              <h1 className="text-xl font-bold">Verifying your email...</h1>
              <p className="text-sm text-muted-foreground mt-2">Please wait a moment.</p>
            </>
          )}
          {status === 'success' && (
            <>
              <CheckCircle2 className="h-12 w-12 text-emerald-500 mx-auto mb-4" />
              <h1 className="text-xl font-bold">Email verified!</h1>
              <p className="text-sm text-muted-foreground mt-2">{message}</p>
              <Link to="/login" className="block mt-6">
                <Button className="w-full">Sign In & Start Planning</Button>
              </Link>
            </>
          )}
          {status === 'error' && (
            <>
              <XCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
              <h1 className="text-xl font-bold">Verification failed</h1>
              <p className="text-sm text-muted-foreground mt-2">{message}</p>
              <Link to="/register" className="block mt-6">
                <Button variant="outline" className="w-full">Back to Register</Button>
              </Link>
            </>
          )}
        </Card>
      </div>
    </PublicLayout>
  );
}
