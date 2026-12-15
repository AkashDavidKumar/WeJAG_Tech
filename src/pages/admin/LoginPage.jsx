import { useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AlertTriangle, ArrowLeft, CheckCircle2, Lock, Mail } from 'lucide-react';
import Button from '@/components/common/Button';
import SeoHead from '@/components/common/SeoHead';
import { useAuth } from '@/context/AuthContext';
import { mapAuthError } from '@/services/firebase/authService';
import { isValidRole } from '@/utils/permissions';

const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.'),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
});

const resetSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.'),
});

export default function LoginPage() {
  const { user, role, authLoading, isFirebaseConfigured, login, resetPassword } = useAuth();
  const location = useLocation();
  const [mode, setMode] = useState('login'); // 'login' | 'reset'
  const [serverError, setServerError] = useState('');
  const [resetSuccess, setResetSuccess] = useState('');

  const from = location.state?.from?.pathname || '/admin/dashboard';

  const loginForm = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const resetForm = useForm({
    resolver: zodResolver(resetSchema),
    defaultValues: { email: '' },
  });

  if (!authLoading && user && isValidRole(role)) {
    return <Navigate to={from} replace />;
  }

  const handleLoginSubmit = async (data) => {
    setServerError('');
    try {
      await login(data.email, data.password);
    } catch (err) {
      setServerError(mapAuthError(err));
    }
  };

  const handleResetSubmit = async (data) => {
    setServerError('');
    setResetSuccess('');
    try {
      await resetPassword(data.email);
      setResetSuccess(
        'If an account exists for that email, a password reset link has been sent.'
      );
      resetForm.reset();
    } catch (err) {
      setServerError(mapAuthError(err));
    }
  };

  return (
    <>
      <SeoHead title="Admin Login | WeJAG Technologies" canonicalPath="/admin/login" />
      <main className="min-h-screen flex items-center justify-center bg-slate-950 px-4 py-12">
        <div className="w-full max-w-md space-y-6">
          <div className="text-center space-y-2">
            <Link to="/" className="inline-flex items-center gap-2.5 text-white font-bold text-xl">
              <img src="/logo.svg" alt="WeJAG Technologies Logo" className="h-9 w-9 rounded-lg" />
              <span>WeJAG Technologies</span>
            </Link>
            <h1 className="text-2xl font-bold text-white pt-2">
              {mode === 'login' ? 'Admin CMS Sign In' : 'Reset Password'}
            </h1>
            <p className="text-sm text-slate-400">
              {mode === 'login'
                ? 'Invite-only access for authorized WeJAG team members.'
                : 'Enter your team email to receive a password reset link.'}
            </p>
          </div>

          {!isFirebaseConfigured && (
            <div
              role="alert"
              className="rounded-xl border border-amber-500/40 bg-amber-950/30 p-4 flex items-start gap-3 text-xs text-amber-200"
            >
              <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-amber-300">Firebase Not Configured</p>
                <p className="mt-1 text-amber-200/90">
                  Add your <code className="text-amber-100">VITE_FIREBASE_*</code> variables to{' '}
                  <code className="text-amber-100">.env.local</code> to enable live authentication.
                </p>
              </div>
            </div>
          )}

          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 sm:p-8 space-y-5">
            {serverError && (
              <div
                role="alert"
                className="rounded-lg border border-rose-500/40 bg-rose-950/30 px-4 py-3 text-xs text-rose-300"
              >
                {serverError}
              </div>
            )}

            {resetSuccess && (
              <div
                role="status"
                className="rounded-lg border border-emerald-500/40 bg-emerald-950/30 px-4 py-3 text-xs text-emerald-300 flex items-start gap-2"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{resetSuccess}</span>
              </div>
            )}

            {mode === 'login' ? (
              <form
                onSubmit={loginForm.handleSubmit(handleLoginSubmit)}
                noValidate
                className="space-y-4"
              >
                <div>
                  <label htmlFor="login-email" className="block text-sm font-medium text-slate-200 mb-1.5">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" aria-hidden="true" />
                    <input
                      id="login-email"
                      type="email"
                      autoComplete="email"
                      placeholder="team@wejag.com"
                      {...loginForm.register('email')}
                      className="w-full rounded-lg border border-slate-700 bg-slate-950 pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none focus:ring-1 focus:ring-sky-400"
                    />
                  </div>
                  {loginForm.formState.errors.email && (
                    <p className="mt-1.5 text-xs text-rose-400">
                      {loginForm.formState.errors.email.message}
                    </p>
                  )}
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label htmlFor="login-password" className="block text-sm font-medium text-slate-200">
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setMode('reset');
                        setServerError('');
                        setResetSuccess('');
                      }}
                      className="text-xs text-sky-400 hover:underline cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" aria-hidden="true" />
                    <input
                      id="login-password"
                      type="password"
                      autoComplete="current-password"
                      placeholder="••••••••"
                      {...loginForm.register('password')}
                      className="w-full rounded-lg border border-slate-700 bg-slate-950 pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none focus:ring-1 focus:ring-sky-400"
                    />
                  </div>
                  {loginForm.formState.errors.password && (
                    <p className="mt-1.5 text-xs text-rose-400">
                      {loginForm.formState.errors.password.message}
                    </p>
                  )}
                </div>

                <Button
                  type="submit"
                  className="w-full"
                  disabled={loginForm.formState.isSubmitting || !isFirebaseConfigured}
                >
                  {loginForm.formState.isSubmitting ? 'Signing in...' : 'Sign In'}
                </Button>
              </form>
            ) : (
              <form
                onSubmit={resetForm.handleSubmit(handleResetSubmit)}
                noValidate
                className="space-y-4"
              >
                <div>
                  <label htmlFor="reset-email" className="block text-sm font-medium text-slate-200 mb-1.5">
                    Team Email Address
                  </label>
                  <input
                    id="reset-email"
                    type="email"
                    autoComplete="email"
                    placeholder="team@wejag.com"
                    {...resetForm.register('email')}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none focus:ring-1 focus:ring-sky-400"
                  />
                  {resetForm.formState.errors.email && (
                    <p className="mt-1.5 text-xs text-rose-400">
                      {resetForm.formState.errors.email.message}
                    </p>
                  )}
                </div>

                <Button
                  type="submit"
                  className="w-full"
                  disabled={resetForm.formState.isSubmitting || !isFirebaseConfigured}
                >
                  {resetForm.formState.isSubmitting ? 'Sending...' : 'Send Reset Link'}
                </Button>

                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setServerError('');
                    setResetSuccess('');
                  }}
                  className="w-full text-center text-xs text-slate-400 hover:text-white cursor-pointer"
                >
                  Back to Sign In
                </button>
              </form>
            )}
          </div>

          <div className="text-center">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-sky-400"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Return to Public Website
            </Link>
          </div>
        </div>
      </main>
    </>
  );
}
