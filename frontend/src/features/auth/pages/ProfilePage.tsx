import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  KeyRound,
  Palette,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import { useAuth } from '../../../contexts/AuthContext.tsx';
import {
  ACCENT_PALETTES,
  useTheme,
  type AccentColor,
} from '../../../contexts/ThemeContext.tsx';
import { useToast } from '../../../contexts/ToastContext.tsx';
import { authService } from '../services/authService.ts';
import { ApiError } from '../../../services/apiClient.ts';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  Modal,
  Select,
  Skeleton,
} from '../../../components/ui/index.ts';

const DEFAULT_QUESTIONS = [
  'What was the name of your first school?',
  'What city were you born in?',
  'What is your favorite university course?',
  'What was your childhood nickname?',
  'What is the name of your favorite book?',
];

const CUSTOM_OPTION = '__CUSTOM__';

interface HintItem {
  id: string;
  question: string;
  createdAt: string;
  updatedAt: string;
}

export function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const { lightAccent, darkAccent, setLightAccent, setDarkAccent } = useTheme();
  const toast = useToast();

  // Change password state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [status, setStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Up to 3 security hints CRUD
  const [hints, setHints] = useState<HintItem[]>([]);
  const [hintsLoading, setHintsLoading] = useState(true);
  const [hintModalOpen, setHintModalOpen] = useState(false);
  const [editingHint, setEditingHint] = useState<HintItem | null>(null);
  const [selectedPreset, setSelectedPreset] = useState(DEFAULT_QUESTIONS[0]);
  const [customQuestion, setCustomQuestion] = useState('');
  const [hintAnswer, setHintAnswer] = useState('');
  const [hintPassword, setHintPassword] = useState('');
  const [hintError, setHintError] = useState<string | null>(null);
  const [hintSaving, setHintSaving] = useState(false);

  // Delete hint modal (with confirm password)
  const [deleteTarget, setDeleteTarget] = useState<HintItem | null>(null);
  const [deletePassword, setDeletePassword] = useState('');
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Self-service reset password with hint modal (students & instructors only)
  const [resetOpen, setResetOpen] = useState(false);
  const [resetHintId, setResetHintId] = useState('');
  const [resetAnswer, setResetAnswer] = useState('');
  const [resetNewPwd, setResetNewPwd] = useState('');
  const [resetConfirmPwd, setResetConfirmPwd] = useState('');
  const [resetError, setResetError] = useState<string | null>(null);
  const [resetting, setResetting] = useState(false);

  const loadHints = useCallback(async () => {
    if (!user || user.role === 'SYSTEM_ADMIN') {
      setHintsLoading(false);
      return;
    }
    setHintsLoading(true);
    try {
      const list = await authService.listSecurityHints();
      setHints(list);
    } catch {
      setHints([]);
    } finally {
      setHintsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    void loadHints();
  }, [loadHints]);

  if (!user) return null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setStatus(null);

    if (newPassword !== confirmPassword) {
      setStatus({ type: 'error', message: 'New passwords do not match.' });
      return;
    }

    setSubmitting(true);
    try {
      await authService.changePassword(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setStatus({ type: 'success', message: 'Password updated and other sessions revoked.' });
      toast.success('Security Updated', 'Password changed and other sessions revoked.');
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Failed to update password.';
      setStatus({ type: 'error', message });
    } finally {
      setSubmitting(false);
    }
  }

  function openAddHintModal() {
    setEditingHint(null);
    setSelectedPreset(DEFAULT_QUESTIONS[0]);
    setCustomQuestion('');
    setHintAnswer('');
    setHintPassword('');
    setHintError(null);
    setHintModalOpen(true);
  }

  function openEditHintModal(h: HintItem) {
    setEditingHint(h);
    if (DEFAULT_QUESTIONS.includes(h.question)) {
      setSelectedPreset(h.question);
      setCustomQuestion('');
    } else {
      setSelectedPreset(CUSTOM_OPTION);
      setCustomQuestion(h.question);
    }
    setHintAnswer('');
    setHintPassword('');
    setHintError(null);
    setHintModalOpen(true);
  }

  async function handleSaveHint(e: FormEvent) {
    e.preventDefault();
    setHintError(null);
    const finalQuestion =
      selectedPreset === CUSTOM_OPTION ? customQuestion.trim() : selectedPreset;
    if (finalQuestion.length < 5) {
      setHintError('Security question must be at least 5 characters.');
      return;
    }
    if (!hintPassword.trim()) {
      setHintError('Please enter your current password to confirm this change.');
      return;
    }

    setHintSaving(true);
    try {
      if (editingHint) {
        await authService.updateSecurityHint(editingHint.id, {
          question: finalQuestion,
          answer: hintAnswer.trim() || undefined,
          currentPassword: hintPassword,
        });
        toast.success('Hint Updated', 'Security recovery hint updated.');
      } else {
        await authService.createSecurityHint({
          question: finalQuestion,
          answer: hintAnswer.trim(),
          currentPassword: hintPassword,
        });
        toast.success('Hint Added', 'Security recovery hint saved.');
      }
      setHintModalOpen(false);
      await loadHints();
      await refreshUser();
    } catch (err) {
      setHintError(err instanceof ApiError ? err.message : 'Failed to save security hint.');
    } finally {
      setHintSaving(false);
    }
  }

  async function handleDeleteHint(e: FormEvent) {
    e.preventDefault();
    if (!deleteTarget) return;
    setDeleteError(null);
    if (!deletePassword.trim()) {
      setDeleteError('Please enter your current password to confirm deletion.');
      return;
    }
    setDeleting(true);
    try {
      await authService.deleteSecurityHint(deleteTarget.id, deletePassword);
      toast.info('Hint Removed', 'Security recovery hint deleted.');
      setDeleteTarget(null);
      setDeletePassword('');
      await loadHints();
      await refreshUser();
    } catch (err) {
      setDeleteError(err instanceof ApiError ? err.message : 'Failed to delete hint.');
    } finally {
      setDeleting(false);
    }
  }

  function openResetWithHintModal() {
    setResetHintId(hints[0]?.id ?? '');
    setResetAnswer('');
    setResetNewPwd('');
    setResetConfirmPwd('');
    setResetError(null);
    setResetOpen(true);
  }

  async function handleResetWithHint(e: FormEvent) {
    e.preventDefault();
    if (!user) return;
    setResetError(null);
    if (resetNewPwd !== resetConfirmPwd) {
      setResetError('New passwords do not match.');
      return;
    }
    setResetting(true);
    try {
      await authService.resetForgotPassword({
        email: user.email,
        hintId: resetHintId || undefined,
        securityAnswer: resetAnswer,
        newPassword: resetNewPwd,
      });
      toast.success('Password Reset', 'Your password was reset using your security hint.');
      setResetOpen(false);
      await refreshUser();
    } catch (err) {
      setResetError(err instanceof ApiError ? err.message : 'Failed to reset password.');
    } finally {
      setResetting(false);
    }
  }

  const accentKeys = Object.keys(ACCENT_PALETTES) as AccentColor[];

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="text-center">
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          Profile &amp; Security
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Manage your account details, theme button colors, password, and recovery hints.
        </p>
      </div>

      <Card>
        <CardHeader className="text-center">
          <CardTitle>Account Information</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="grid justify-items-center gap-5 text-center sm:grid-cols-2">
            <div className="flex flex-col items-center">
              <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">Full Name</dt>
              <dd className="mt-1 text-sm font-medium text-slate-900 dark:text-slate-100">
                {user.fullName}
              </dd>
            </div>
            <div className="flex flex-col items-center">
              <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">Email</dt>
              <dd className="mt-1 text-sm font-medium text-slate-900 dark:text-slate-100">
                {user.email}
              </dd>
            </div>
            <div className="flex flex-col items-center">
              <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">Role</dt>
              <dd className="mt-1">
                <Badge variant="primary">{user.role}</Badge>
              </dd>
            </div>
            <div className="flex flex-col items-center">
              <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">Status</dt>
              <dd className="mt-1">
                <Badge variant="success">{user.status}</Badge>
              </dd>
            </div>
          </dl>
        </CardContent>
      </Card>

      {/* Button Color Customization for Light & Dark Theme */}
      <Card>
        <CardHeader className="text-center">
          <CardTitle className="inline-flex items-center justify-center gap-2">
            <Palette className="h-4 w-4 text-indigo-600 dark:text-amber-400" />
            <span>Button Accent Color Preferences</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-5 text-center">
          <div>
            <p className="mb-2 text-xs font-semibold text-slate-600 uppercase dark:text-slate-400">
              Light Theme Button Color
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {accentKeys.map((key) => {
                const pal = ACCENT_PALETTES[key];
                const selected = lightAccent === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setLightAccent(key);
                      toast.success('Light Theme Updated', `Button color set to ${pal.label}.`);
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-[3px] border px-3 py-1.5 text-xs font-medium transition-colors ${
                      selected
                        ? 'border-slate-900 bg-slate-100 font-semibold text-slate-900 dark:border-white dark:bg-slate-800 dark:text-white'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                    }`}
                  >
                    <span
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: pal.light.bg }}
                    />
                    {pal.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs font-semibold text-slate-600 uppercase dark:text-slate-400">
              Dark Theme Button Color
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {accentKeys.map((key) => {
                const pal = ACCENT_PALETTES[key];
                const selected = darkAccent === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setDarkAccent(key);
                      toast.success('Dark Theme Updated', `Button color set to ${pal.label}.`);
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-[3px] border px-3 py-1.5 text-xs font-medium transition-colors ${
                      selected
                        ? 'border-slate-900 bg-slate-100 font-semibold text-slate-900 dark:border-white dark:bg-slate-800 dark:text-white'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                    }`}
                  >
                    <span
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: pal.dark.bg }}
                    />
                    {pal.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex justify-center pt-1">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setLightAccent('indigo');
                setDarkAccent('indigo');
                toast.info('Reset', 'Button colors restored to Indigo default.');
              }}
            >
              Reset to Default
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Change Password */}
      <Card>
        <CardHeader className="text-center">
          <CardTitle>Change Password</CardTitle>
        </CardHeader>
        <CardContent>
          {status && (
            <div
              role="alert"
              className={`mx-auto mb-4 flex max-w-md items-center justify-center gap-2 rounded-[3px] border px-3 py-2 text-center text-sm ${
                status.type === 'success'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300'
                  : 'border-red-200 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950/60 dark:text-red-300'
              }`}
            >
              {status.type === 'success' ? (
                <CheckCircle2 className="h-4 w-4 shrink-0" />
              ) : (
                <AlertCircle className="h-4 w-4 shrink-0" />
              )}
              <span>{status.message}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mx-auto max-w-md space-y-4">
            <Input
              id="currentPassword"
              label="Current Password"
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
            <Input
              id="newPassword"
              label="New Password"
              type="password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
            <Input
              id="confirmPassword"
              label="Confirm New Password"
              type="password"
              required
              minLength={8}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
            <div className="flex flex-wrap justify-center gap-2 pt-1">
              <Button type="submit" loading={submitting}>
                {submitting ? 'Updating...' : 'Update Password'}
              </Button>
              {user.role !== 'SYSTEM_ADMIN' && (
                <Button
                  type="button"
                  variant="outline"
                  disabled={hints.length === 0}
                  onClick={openResetWithHintModal}
                >
                  <KeyRound className="h-4 w-4" />
                  Reset via Hint
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Password Recovery Hints (Students & Instructors Only, Up to 3 with CRUD) */}
      {user.role !== 'SYSTEM_ADMIN' && (
        <Card>
        <CardHeader className="text-center">
          <CardTitle className="inline-flex items-center justify-center gap-2">
            <KeyRound className="h-4 w-4 text-indigo-600 dark:text-amber-400" />
            <span>Password Recovery Hints ({hints.length}/3)</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {hintsLoading ? (
            <div className="mx-auto max-w-lg space-y-2">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          ) : hints.length === 0 ? (
            <p className="text-center text-xs text-slate-500 dark:text-slate-400">
              No security recovery hints configured yet. Add up to 3 questions so you can reset
              your password if forgotten.
            </p>
          ) : (
            <div className="mx-auto max-w-lg divide-y divide-slate-200 rounded-[3px] border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
              {hints.map((h, idx) => (
                <div
                  key={h.id}
                  className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm"
                >
                  <div className="text-left">
                    <p className="text-[11px] font-semibold text-slate-400 uppercase">
                      Hint #{idx + 1}
                    </p>
                    <p className="font-medium text-slate-900 dark:text-slate-100">{h.question}</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => openEditHintModal(h)}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </Button>
                    <Button
                      type="button"
                      variant="danger"
                      size="sm"
                      onClick={() => {
                        setDeleteTarget(h);
                        setDeletePassword('');
                        setDeleteError(null);
                      }}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="flex justify-center">
            <Button
              type="button"
              disabled={hints.length >= 3}
              onClick={openAddHintModal}
            >
              <Plus className="h-4 w-4" />
              Add Recovery Hint ({hints.length}/3)
            </Button>
          </div>
        </CardContent>
      </Card>
      )}

      {/* Add / Edit Hint Modal */}
      <Modal
        open={hintModalOpen}
        onClose={() => setHintModalOpen(false)}
        title={editingHint ? 'Update Recovery Hint' : 'Add Recovery Hint'}
        description="Choose a default question or enter your own custom question, then confirm with your password."
      >
        <form onSubmit={handleSaveHint} className="space-y-4">
          {hintError && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-[3px] border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/60 dark:text-red-300"
            >
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{hintError}</span>
            </div>
          )}

          <Select
            id="hintPreset"
            label="Security Question"
            value={selectedPreset}
            onChange={(e) => setSelectedPreset(e.target.value)}
          >
            {DEFAULT_QUESTIONS.map((q) => (
              <option key={q} value={q}>
                {q}
              </option>
            ))}
            <option value={CUSTOM_OPTION}>Custom question...</option>
          </Select>

          {selectedPreset === CUSTOM_OPTION && (
            <Input
              id="customHintQuestion"
              label="Custom Question"
              required
              minLength={5}
              value={customQuestion}
              onChange={(e) => setCustomQuestion(e.target.value)}
              placeholder="Enter your custom recovery question"
            />
          )}

          <Input
            id="hintAnswerInput"
            label={editingHint ? 'New Answer (leave blank to keep existing)' : 'Security Answer'}
            required={!editingHint}
            minLength={editingHint ? undefined : 2}
            value={hintAnswer}
            onChange={(e) => setHintAnswer(e.target.value)}
            placeholder="Case-insensitive answer"
          />

          <Input
            id="hintConfirmPwd"
            label="Confirm Current Password"
            type="password"
            required
            value={hintPassword}
            onChange={(e) => setHintPassword(e.target.value)}
          />

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setHintModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={hintSaving}>
              {editingHint ? 'Save Changes' : 'Add Hint'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Hint Modal (with Confirm Password) */}
      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Recovery Hint"
        description={`Confirm your current password to delete: "${deleteTarget?.question ?? ''}"`}
        maxWidth="sm"
      >
        <form onSubmit={handleDeleteHint} className="space-y-4">
          {deleteError && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-[3px] border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/60 dark:text-red-300"
            >
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{deleteError}</span>
            </div>
          )}

          <Input
            id="deleteHintPwd"
            label="Confirm Current Password"
            type="password"
            required
            value={deletePassword}
            onChange={(e) => setDeletePassword(e.target.value)}
          />

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button type="submit" variant="danger" loading={deleting}>
              Delete Hint
            </Button>
          </div>
        </form>
      </Modal>

      {/* Reset Password via Security Hint Modal (Students & Instructors) */}
      <Modal
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        title="Reset Password via Security Hint"
        description="Answer one of your configured security hints to reset your password."
      >
        <form onSubmit={handleResetWithHint} className="space-y-4">
          {resetError && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-[3px] border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/60 dark:text-red-300"
            >
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{resetError}</span>
            </div>
          )}

          <Select
            id="profileResetHintSelect"
            label="Security Hint"
            value={resetHintId}
            onChange={(e) => setResetHintId(e.target.value)}
          >
            {hints.map((h) => (
              <option key={h.id} value={h.id}>
                {h.question}
              </option>
            ))}
          </Select>

          <Input
            id="profileResetAnswer"
            label="Security Answer"
            required
            value={resetAnswer}
            onChange={(e) => setResetAnswer(e.target.value)}
            placeholder="Enter your recovery answer"
          />

          <Input
            id="profileResetNewPwd"
            label="New Password"
            type="password"
            required
            minLength={8}
            value={resetNewPwd}
            onChange={(e) => setResetNewPwd(e.target.value)}
          />

          <Input
            id="profileResetConfirmPwd"
            label="Confirm New Password"
            type="password"
            required
            minLength={8}
            value={resetConfirmPwd}
            onChange={(e) => setResetConfirmPwd(e.target.value)}
          />

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setResetOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={resetting}>
              Reset Password
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
