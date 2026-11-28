import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { AlertCircle, HelpCircle, Lock, Mail, Moon, Sun } from 'lucide-react';
import { getRoleHomePath, useAuth } from '../../../contexts/AuthContext.tsx';
import { useTheme } from '../../../contexts/ThemeContext.tsx';
import { useToast } from '../../../contexts/ToastContext.tsx';
import { authService } from '../services/authService.ts';
import { ApiError } from '../../../services/apiClient.ts';
import { Button, Card, CardContent, Input, Modal, PageSeo } from '../../../components/ui/index.ts';

export function LoginPage() {
  const { user, login } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const toast = useToast();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Forgot password modal state
  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotHints, setForgotHints] = useState<Array<{ id: string; question: string }>>([]);
  const [selectedHintId, setSelectedHintId] = useState('');
  const [securityAnswer, setSecurityAnswer] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [forgotError, setForgotError] = useState<string | null>(null);
  const [forgotLoading, setForgotLoading] = useState(false);

  if (user) {
    return <Navigate to={getRoleHomePath(user.role)} replace />;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const loggedIn = await login(email, password);
      toast.success('Welcome back', `Signed in as ${loggedIn.fullName}`);
      navigate(getRoleHomePath(loggedIn.role), { replace: true });
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Unable to sign in. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  function openForgotModal() {
    setForgotEmail(email);
    setForgotHints([]);
    setSelectedHintId('');
    setSecurityAnswer('');
    setNewPassword('');
    setForgotError(null);
    setForgotOpen(true);
  }

  async function handleFetchQuestion(e: FormEvent) {
    e.preventDefault();
    setForgotError(null);
    setForgotLoading(true);
    try {
      const res = await authService.getForgotPasswordQuestion(forgotEmail);
      const hints = res.hints?.length ? res.hints : [{ id: 'legacy', question: res.question }];
      setForgotHints(hints);
      setSelectedHintId(hints[0].id);
    } catch (err) {
      setForgotError(
        err instanceof ApiError ? err.message : 'Unable to retrieve security question.'
      );
    } finally {
      setForgotLoading(false);
    }
  }

  async function handleResetPassword(e: FormEvent) {
    e.preventDefault();
    setForgotError(null);
    setForgotLoading(true);
    try {
      await authService.resetForgotPassword({
        email: forgotEmail,
        hintId: selectedHintId || undefined,
        securityAnswer,
        newPassword,
      });
      toast.success('Password Reset', 'Your password has been reset. Please sign in.');
      setForgotOpen(false);
    } catch (err) {
      setForgotError(err instanceof ApiError ? err.message : 'Failed to reset password.');
    } finally {
      setForgotLoading(false);
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-[#f4f6fb] px-4 dark:bg-slate-950">
      <PageSeo
        title="Sign In — GROUPWARE"
        description="Sign in to GROUPWARE at Ambo University to access your collaborative project workspace and automated assessments."
        noIndex={false}
      />
      <button
        type="button"
        aria-label="Toggle theme"
        onClick={toggleTheme}
        className="absolute top-5 right-5 rounded-[3px] border border-slate-200 bg-white p-2 text-slate-600 transition-colors hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
      >
        {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
      </button>

      <Card className="w-full max-w-md shadow-sm">
        <CardContent className="p-8">
          <div className="mb-6 text-center">
            <Link to="/" className="inline-flex items-center gap-2">
              <img src="/logo.svg" alt="GROUPWARE logo" className="h-10 w-10 rounded-[4px]" />
            </Link>
            <h1 className="font-display mt-3 text-2xl font-bold text-slate-900 dark:text-white">
              Sign in to GROUPWARE
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Ambo University · Collaborative Assessment Platform
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-4 flex items-center gap-2 rounded-[3px] border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/60 dark:text-red-300"
            >
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-slate-700 dark:text-slate-300"
              >
                Email Address
              </label>
              <div className="relative mt-1">
                <Mail className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
                <input
                  id="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@ambou.edu.et"
                  className="w-full rounded-[3px] border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium text-slate-700 dark:text-slate-300"
              >
                Password
              </label>
              <div className="relative mt-1">
                <Lock className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
                <input
                  id="password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-[3px] border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>
            </div>

            <Button type="submit" loading={submitting} className="w-full">
              {submitting ? 'Signing in...' : 'Sign In'}
            </Button>

            <div className="text-center">
              <button
                type="button"
                onClick={openForgotModal}
                className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400"
              >
                <HelpCircle className="h-3.5 w-3.5" />
                Forgot password? Reset with security question
              </button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Self-Service Security Question Reset Modal */}
      <Modal
        open={forgotOpen}
        onClose={() => setForgotOpen(false)}
        title="Reset Password"
        description="Answer your configured security question to set a new password."
      >
        {forgotError && (
          <div
            role="alert"
            className="mb-4 flex items-center gap-2 rounded-[3px] border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/60 dark:text-red-300"
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{forgotError}</span>
          </div>
        )}

        {forgotHints.length === 0 ? (
          <form onSubmit={handleFetchQuestion} className="space-y-4">
            <Input
              id="forgotEmail"
              label="Account Email"
              type="email"
              required
              value={forgotEmail}
              onChange={(e) => setForgotEmail(e.target.value)}
              placeholder="you@ambou.edu.et"
            />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setForgotOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" loading={forgotLoading}>
                Find Security Question
              </Button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleResetPassword} className="space-y-4">
            {forgotHints.length > 1 ? (
              <div>
                <label
                  htmlFor="forgotHintSelect"
                  className="block text-sm font-medium text-slate-700 dark:text-slate-300"
                >
                  Choose a Security Hint
                </label>
                <select
                  id="forgotHintSelect"
                  value={selectedHintId}
                  onChange={(e) => setSelectedHintId(e.target.value)}
                  className="mt-1 w-full rounded-[3px] border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                >
                  {forgotHints.map((h) => (
                    <option key={h.id} value={h.id}>
                      {h.question}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div className="rounded-[3px] border border-indigo-200 bg-indigo-50/70 p-3 text-xs text-indigo-900 dark:border-indigo-900 dark:bg-indigo-950/40 dark:text-indigo-200">
                <p className="font-semibold uppercase">Your Security Question</p>
                <p className="mt-1 text-sm font-medium">{forgotHints[0].question}</p>
              </div>
            )}

            <Input
              id="forgotAnswer"
              label="Security Answer"
              required
              value={securityAnswer}
              onChange={(e) => setSecurityAnswer(e.target.value)}
              placeholder="Enter your answer"
            />

            <Input
              id="forgotNewPassword"
              label="New Password"
              type="password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Minimum 8 characters"
            />

            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setForgotHints([])}>
                Back
              </Button>
              <Button type="submit" loading={forgotLoading}>
                Reset Password
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
