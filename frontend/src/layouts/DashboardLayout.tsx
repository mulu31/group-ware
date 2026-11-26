import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  LayoutDashboard,
  Users,
  FolderKanban,
  ClipboardCheck,
  UserCog,
  LogOut,
  UserCircle,
  Award,
  ShieldCheck,
  Calculator,
  Bell,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  History,
  Lock,
  Menu,
  Sun,
  Moon,
  X,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext.tsx';
import { useTheme } from '../contexts/ThemeContext.tsx';
import { useToast } from '../contexts/ToastContext.tsx';
import { authService, type UserRole } from '../features/auth/services/authService.ts';
import { ApiError } from '../services/apiClient.ts';
import {
  notificationService,
  type NotificationItem,
} from '../features/notifications/services/notificationService.ts';
import { useEventStream } from '../hooks/useEventStream.ts';
import {
  Badge,
  Button,
  Card,
  CardContent,
  ConfirmDialog,
  Input,
  Modal,
  OnboardingTour,
  PageSeo,
  Tooltip,
} from '../components/ui/index.ts';

const ROUTE_SEO: Array<{ prefix: string; title: string; description: string }> = [
  {
    prefix: '/admin/dashboard',
    title: 'Admin Dashboard — GROUPWARE',
    description: 'Platform user distribution, entity analytics, and append-only audit trail.',
  },
  {
    prefix: '/admin/users',
    title: 'User Management — GROUPWARE',
    description: 'Manage student and instructor accounts, batch Excel import, and initial passwords.',
  },
  {
    prefix: '/instructor/dashboard',
    title: 'Instructor Oversight Dashboard — GROUPWARE',
    description: 'Monitor academic groups, proposal governance, pending reviews, and validated scores.',
  },
  {
    prefix: '/instructor/groups',
    title: 'Academic Groups — GROUPWARE',
    description: 'Organize student teams, enforce single-leader governance, and assign members.',
  },
  {
    prefix: '/instructor/projects',
    title: 'Instructor Projects — GROUPWARE',
    description: 'Create and oversee versioned collaborative project workspaces.',
  },
  {
    prefix: '/instructor/assignments',
    title: 'Assignments — GROUPWARE',
    description: 'Configure academic deliverables and maximum marks for group projects.',
  },
  {
    prefix: '/instructor/contributions',
    title: 'Contribution Validation Queue — GROUPWARE',
    description: 'Inspect student evidence and diffs before approving contributions for grading.',
  },
  {
    prefix: '/instructor/changelog',
    title: 'Student Change Log — GROUPWARE',
    description: 'Track element-level From-to-To changes across student proposals and commits.',
  },
  {
    prefix: '/instructor/assessments',
    title: 'Automated Assessments — GROUPWARE',
    description: 'Configure category weights, calculate individual marks, and publish immutable snapshots.',
  },
  {
    prefix: '/student/dashboard',
    title: 'Student Live Team Portal — GROUPWARE',
    description: 'Real-time team collaboration, validated contribution leaderboard, and proposal outcomes.',
  },
  {
    prefix: '/student/groups',
    title: 'My Groups — GROUPWARE',
    description: 'View assigned academic groups, team members, and collaborative project workspaces.',
  },
  {
    prefix: '/student/contributions',
    title: 'My Contributions — GROUPWARE',
    description: 'Track recorded project activities and instructor evidence-validation status.',
  },
  {
    prefix: '/student/assessments',
    title: 'My Assessment Results — GROUPWARE',
    description: 'View published individual marks calculated from validated contributions.',
  },
  {
    prefix: '/profile',
    title: 'Profile & Security — GROUPWARE',
    description: 'Manage password, recovery hints, and light/dark theme button colors.',
  },
];

interface NavItem {
  to: string;
  label: string;
  icon: typeof LayoutDashboard;
}

const NAV_BY_ROLE: Record<UserRole, NavItem[]> = {
  STUDENT: [
    { to: '/student/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/student/groups', label: 'My Groups', icon: Users },
    { to: '/student/contributions', label: 'My Contributions', icon: Award },
    { to: '/student/assessments', label: 'Assessments', icon: Calculator },
    { to: '/student/profile', label: 'Profile & Security', icon: UserCircle },
  ],
  INSTRUCTOR: [
    { to: '/instructor/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/instructor/groups', label: 'Groups', icon: Users },
    { to: '/instructor/projects', label: 'Projects', icon: FolderKanban },
    { to: '/instructor/assignments', label: 'Assignments', icon: ClipboardCheck },
    { to: '/instructor/contributions/review', label: 'Contribution Review', icon: ShieldCheck },
    { to: '/instructor/changelog', label: 'Change Log', icon: History },
    { to: '/instructor/assessments', label: 'Assessments', icon: Calculator },
    { to: '/instructor/profile', label: 'Profile & Security', icon: UserCircle },
  ],
  SYSTEM_ADMIN: [
    { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/admin/users', label: 'User Management', icon: UserCog },
    { to: '/admin/profile', label: 'Profile & Security', icon: UserCircle },
  ],
};

export function DashboardLayout() {
  const { user, logout, refreshUser } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifOpen, setNotifOpen] = useState(false);
  const [selectedNotification, setSelectedNotification] = useState<NotificationItem | null>(null);
  const [tourOpen, setTourOpen] = useState(false);

  // Force initial password change state
  const [forceCurrentPwd, setForceCurrentPwd] = useState('');
  const [forceNewPwd, setForceNewPwd] = useState('');
  const [forceConfirmPwd, setForceConfirmPwd] = useState('');
  const [forceSecQ, setForceSecQ] = useState('');
  const [forceSecA, setForceSecA] = useState('');
  const [forceError, setForceError] = useState<string | null>(null);
  const [forceSubmitting, setForceSubmitting] = useState(false);

  const loadNotifications = useCallback(async () => {
    if (!user) return;
    try {
      const res = await notificationService.list();
      setNotifications(res.items);
      setUnreadCount(res.unreadCount);
    } catch {
      // ignore transient errors
    }
  }, [user]);

  useEffect(() => {
    void loadNotifications();
  }, [loadNotifications]);

  useEffect(() => {
    if (!user || (user.mustChangePassword && user.role !== 'SYSTEM_ADMIN')) return;
    const key = `groupware_tour_done_${user.id}`;
    if (!localStorage.getItem(key)) {
      setTourOpen(true);
    }
  }, [user]);

  useEventStream(Boolean(user), (eventName) => {
    if (eventName === 'notification') {
      toast.info('New Notification', 'You have a new update in GROUPWARE.');
    }
    void loadNotifications();
  });

  if (!user) return null;

  function handleCloseTour() {
    if (user) {
      localStorage.setItem(`groupware_tour_done_${user.id}`, '1');
    }
    setTourOpen(false);
  }

  async function handleForcePasswordSubmit(e: FormEvent) {
    e.preventDefault();
    setForceError(null);
    if (forceNewPwd !== forceConfirmPwd) {
      setForceError('New passwords do not match.');
      return;
    }
    setForceSubmitting(true);
    try {
      await authService.changePassword(forceCurrentPwd, forceNewPwd);
      if (forceSecQ.trim().length >= 5 && forceSecA.trim().length >= 2) {
        await authService.setSecurityQuestion({
          currentPassword: forceNewPwd,
          securityQuestion: forceSecQ.trim(),
          securityAnswer: forceSecA.trim(),
        });
      }
      toast.success('Security Setup Complete', 'Your password has been updated.');
      setForceCurrentPwd('');
      setForceNewPwd('');
      setForceConfirmPwd('');
      await refreshUser();
    } catch (err) {
      setForceError(err instanceof ApiError ? err.message : 'Failed to update password.');
    } finally {
      setForceSubmitting(false);
    }
  }

  // Enforce initial password change for non-admin newcomers (cannot be dismissed or bypassed)
  if (user.mustChangePassword && user.role !== 'SYSTEM_ADMIN') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f4f6fb] px-4 py-8 dark:bg-slate-950">
        <Card className="w-full max-w-md shadow-xl">
          <CardContent className="p-7">
            <div className="mb-5 text-center">
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-[3px] bg-indigo-600 text-white">
                <Lock className="h-5 w-5" />
              </div>
              <h1 className="font-display mt-3 text-xl font-bold text-slate-900 dark:text-white">
                Change Initial Password Required
              </h1>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                Welcome, {user.fullName}. For account security, you must change your initial
                password before accessing GROUPWARE.
              </p>
            </div>

            {forceError && (
              <div
                role="alert"
                className="mb-4 flex items-center gap-2 rounded-[3px] border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/60 dark:text-red-300"
              >
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{forceError}</span>
              </div>
            )}

            <form onSubmit={handleForcePasswordSubmit} className="space-y-3.5">
              <Input
                id="forceCurrentPwd"
                label="Initial (Current) Password"
                type="password"
                required
                value={forceCurrentPwd}
                onChange={(e) => setForceCurrentPwd(e.target.value)}
              />
              <Input
                id="forceNewPwd"
                label="New Password"
                type="password"
                required
                minLength={8}
                value={forceNewPwd}
                onChange={(e) => setForceNewPwd(e.target.value)}
                placeholder="Minimum 8 characters"
              />
              <Input
                id="forceConfirmPwd"
                label="Confirm New Password"
                type="password"
                required
                minLength={8}
                value={forceConfirmPwd}
                onChange={(e) => setForceConfirmPwd(e.target.value)}
              />

              <div className="border-t border-slate-200 pt-3 dark:border-slate-800">
                <p className="mb-2 text-[11px] font-semibold text-slate-500 uppercase dark:text-slate-400">
                  Optional: Password Recovery Hint
                </p>
                <div className="space-y-3">
                  <Input
                    id="forceSecQ"
                    label="Security Question"
                    value={forceSecQ}
                    onChange={(e) => setForceSecQ(e.target.value)}
                    placeholder="e.g., What city were you born in?"
                  />
                  <Input
                    id="forceSecA"
                    label="Security Answer"
                    value={forceSecA}
                    onChange={(e) => setForceSecA(e.target.value)}
                    placeholder="Your recovery answer"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2">
                <Button type="button" variant="outline" size="sm" onClick={() => void logout()}>
                  <LogOut className="h-3.5 w-3.5" />
                  Log Out
                </Button>
                <Button type="submit" loading={forceSubmitting}>
                  Update &amp; Continue
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  const navItems = NAV_BY_ROLE[user.role];

  async function handleConfirmLogout() {
    setLoggingOut(true);
    try {
      await logout();
      toast.info('Logged Out', 'Your session has been ended.');
      setLogoutConfirmOpen(false);
      navigate('/login');
    } finally {
      setLoggingOut(false);
    }
  }

  async function handleMarkAllRead() {
    await notificationService.markAllRead();
    await loadNotifications();
    toast.success('Notifications Cleared', 'All notifications marked as read.');
  }

  async function handleOpenNotification(item: NotificationItem) {
    setSelectedNotification(item);
    setNotifOpen(false);
    if (!item.readAt) {
      try {
        await notificationService.markRead(item.id);
        await loadNotifications();
      } catch {
        // ignore transient error
      }
    }
  }

  const seoMeta = ROUTE_SEO.find((r) => location.pathname.includes(r.prefix)) ?? {
    title: 'Workspace — GROUPWARE',
    description: 'GROUPWARE Remote Collaboration & Automated Assessment Engine.',
  };

  return (
    <div className="flex min-h-screen bg-[#f4f6fb] text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <PageSeo title={seoMeta.title} description={seoMeta.description} />
      {/* Sticky non-scrolling collapsible sidebar (desktop lg+) */}
      <aside
        className={`sticky top-0 hidden h-screen shrink-0 flex-col border-r border-slate-200 bg-white transition-[width] duration-200 lg:flex dark:border-slate-800 dark:bg-slate-900 ${
          collapsed ? 'w-16' : 'w-64'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-200 px-3 dark:border-slate-800">
          <Link
            to="/"
            className={`flex items-center gap-2.5 overflow-hidden ${collapsed ? 'mx-auto' : 'px-1'}`}
          >
            <img src="/logo.svg" alt="GROUPWARE logo" className="h-8 w-8 shrink-0 rounded-[3px]" />
            {!collapsed && (
              <span className="font-display text-base font-bold tracking-tight text-slate-900 dark:text-white">
                GROUPWARE
              </span>
            )}
          </Link>
          {!collapsed && (
            <Tooltip content="Collapse sidebar" position="bottom">
              <button
                type="button"
                aria-label="Collapse sidebar"
                onClick={() => setCollapsed(true)}
                className="rounded-[3px] p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
            </Tooltip>
          )}
        </div>

        {collapsed && (
          <div className="flex justify-center border-b border-slate-200 py-2 dark:border-slate-800">
            <Tooltip content="Expand sidebar" position="bottom">
              <button
                type="button"
                aria-label="Expand sidebar"
                onClick={() => setCollapsed(false)}
                className="rounded-[3px] p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </Tooltip>
          </div>
        )}

        <nav
          data-tour="sidebar-nav"
          className="flex-1 space-y-1 overflow-y-auto p-2.5"
          aria-label="Primary Navigation"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const linkEl = (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-[3px] px-3 py-2 text-sm font-medium transition-colors ${
                    collapsed ? 'justify-center px-2' : ''
                  } ${
                    isActive
                      ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 active:bg-slate-200 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </NavLink>
            );

            return collapsed ? (
              <Tooltip key={item.to} content={item.label} position="bottom">
                {linkEl}
              </Tooltip>
            ) : (
              linkEl
            );
          })}
        </nav>

        <div className="border-t border-slate-200 p-3 dark:border-slate-800">
          {!collapsed && (
            <div className="mb-3">
              <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                {user.fullName}
              </p>
              <p className="truncate text-xs text-slate-500 dark:text-slate-400">{user.email}</p>
              <Badge variant="primary" className="mt-1.5">
                {user.role.replace('_', ' ')}
              </Badge>
            </div>
          )}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setLogoutConfirmOpen(true)}
            className="w-full"
            title="Log Out"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {!collapsed && <span>Log Out</span>}
          </Button>
        </div>
      </aside>

      {/* Mobile & Tablet Slide-over Sidebar */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-[1px]"
            onClick={() => setMobileSidebarOpen(false)}
          />
          <aside className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col border-r border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900">
            <div className="flex h-16 items-center justify-between border-b border-slate-200 px-4 dark:border-slate-800">
              <Link
                to="/"
                onClick={() => setMobileSidebarOpen(false)}
                className="flex items-center gap-2.5"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-[3px] bg-indigo-600 text-sm font-bold text-white">
                  G
                </div>
                <span className="font-display text-base font-bold tracking-tight text-slate-900 dark:text-white">
                  GROUPWARE
                </span>
              </Link>
              <button
                type="button"
                aria-label="Close sidebar"
                onClick={() => setMobileSidebarOpen(false)}
                className="rounded-[3px] p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <nav className="flex-1 space-y-1 overflow-y-auto p-3" aria-label="Mobile Navigation">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileSidebarOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-[3px] px-3 py-2.5 text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300'
                          : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
                      }`
                    }
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>

            <div className="border-t border-slate-200 p-4 dark:border-slate-800">
              <div className="mb-3">
                <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {user.fullName}
                </p>
                <p className="truncate text-xs text-slate-500 dark:text-slate-400">{user.email}</p>
                <Badge variant="primary" className="mt-1.5">
                  {user.role.replace('_', ' ')}
                </Badge>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setMobileSidebarOpen(false);
                  setLogoutConfirmOpen(true);
                }}
                className="w-full"
              >
                <LogOut className="h-4 w-4 shrink-0" />
                <span>Log Out</span>
              </Button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area (scrolls independently) */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur-xs sm:px-6 dark:border-slate-800 dark:bg-slate-900/95">
          <div className="flex items-center gap-3 lg:hidden">
            <button
              type="button"
              aria-label="Open sidebar"
              onClick={() => setMobileSidebarOpen(true)}
              className="rounded-[3px] border border-slate-200 p-2 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              <Menu className="h-4 w-4" />
            </button>
            <span className="font-display font-bold text-slate-900 dark:text-white">GROUPWARE</span>
          </div>

          <div className="ml-auto flex items-center gap-2.5">
            <Tooltip content="Quick Tour" position="bottom">
              <button
                type="button"
                aria-label="Open quick tour"
                onClick={() => setTourOpen(true)}
                className="rounded-[3px] border border-slate-200 p-2 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
              >
                <HelpCircle className="h-4 w-4" />
              </button>
            </Tooltip>

            <Tooltip content={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'} position="bottom">
              <button
                type="button"
                data-tour="theme-toggle"
                aria-label="Toggle theme"
                onClick={toggleTheme}
                className="rounded-[3px] border border-slate-200 p-2 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
              >
                {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>
            </Tooltip>

            <div className="relative" data-tour="notifications">
              <Tooltip content="Notifications" position="bottom">
                <button
                  type="button"
                  aria-label="Notifications"
                  onClick={() => setNotifOpen((o) => !o)}
                  className="relative rounded-[3px] border border-slate-200 p-2 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                >
                  <Bell className="h-4 w-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-[2px] bg-indigo-600 px-1 text-[10px] font-bold text-white">
                      {unreadCount}
                    </span>
                  )}
                </button>
              </Tooltip>

              {notifOpen && (
                <div className="absolute right-0 z-40 mt-2 w-80 rounded-[3px] border border-slate-200 bg-white p-3 shadow-xl dark:border-slate-800 dark:bg-slate-900">
                  <div className="mb-2 flex items-center justify-between border-b border-slate-100 pb-2 dark:border-slate-800">
                    <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                      Notifications
                    </span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={handleMarkAllRead}
                        className="text-[11px] font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  {notifications.length === 0 ? (
                    <p className="py-4 text-center text-xs text-slate-500 dark:text-slate-400">
                      No notifications
                    </p>
                  ) : (
                    <ul className="max-h-64 divide-y divide-slate-100 overflow-y-auto dark:divide-slate-800">
                      {notifications.slice(0, 8).map((n) => (
                        <li key={n.id}>
                          <button
                            type="button"
                            onClick={() => void handleOpenNotification(n)}
                            className={`w-full rounded-[2px] px-1.5 py-2 text-left text-xs transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/60 ${
                              n.readAt
                                ? 'text-slate-500 dark:text-slate-400'
                                : 'font-medium text-slate-900 dark:text-slate-100'
                            }`}
                          >
                            <p className="flex items-center justify-between gap-2">
                              <span className="truncate">{n.title}</span>
                              {!n.readAt && (
                                <span className="h-2 w-2 shrink-0 rounded-full bg-indigo-600" />
                              )}
                            </p>
                            <p className="mt-0.5 line-clamp-2 text-[11px] text-slate-500 dark:text-slate-400">
                              {n.message}
                            </p>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setLogoutConfirmOpen(true)}
              className="lg:hidden"
            >
              <LogOut className="h-3.5 w-3.5" />
              Log Out
            </Button>
          </div>
        </header>

        <main data-tour="main-content" className="flex-1 p-4 sm:p-6">
          <Outlet />
        </main>
      </div>

      <ConfirmDialog
        open={logoutConfirmOpen}
        onClose={() => setLogoutConfirmOpen(false)}
        onConfirm={handleConfirmLogout}
        title="Log Out"
        description="Are you sure you want to log out of your GROUPWARE session? Press Enter to confirm or Esc to cancel."
        confirmLabel="Log Out"
        cancelLabel="Cancel"
        variant="primary"
        loading={loggingOut}
      />

      {/* Notification Detail Modal */}
      <Modal
        open={Boolean(selectedNotification)}
        onClose={() => setSelectedNotification(null)}
        title={selectedNotification?.title ?? 'Notification'}
        description={
          selectedNotification
            ? new Date(selectedNotification.createdAt).toLocaleString()
            : undefined
        }
      >
        {selectedNotification && (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Badge variant="primary">{selectedNotification.type}</Badge>
              <Badge variant="success">Read</Badge>
            </div>
            <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {selectedNotification.message}
            </p>
            {selectedNotification.resourceType && (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Resource: {selectedNotification.resourceType}
                {selectedNotification.resourceId ? ` (${selectedNotification.resourceId})` : ''}
              </p>
            )}
            <div className="flex justify-end">
              <Button type="button" size="sm" onClick={() => setSelectedNotification(null)}>
                Close
              </Button>
            </div>
          </div>
        )}
      </Modal>

      <OnboardingTour open={tourOpen} role={user.role} onClose={handleCloseTour} />
    </div>
  );
}
