import { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, Sparkles, X } from 'lucide-react';
import type { UserRole } from '../../features/auth/services/authService.ts';
import { Button } from './Button.tsx';

interface TourStep {
  title: string;
  description: string;
  targetSelector: string;
}

const STEPS_BY_ROLE: Record<UserRole, TourStep[]> = {
  STUDENT: [
    {
      title: 'Sidebar Navigation',
      description:
        'Navigate between your Dashboard, My Groups, My Contributions, Assessments, and Profile here.',
      targetSelector: '[data-tour="sidebar-nav"]',
    },
    {
      title: 'Theme & Appearance',
      description:
        'Switch between Light and Dark themes anytime, or customize button colors in your Profile.',
      targetSelector: '[data-tour="theme-toggle"]',
    },
    {
      title: 'Live Notifications',
      description:
        'Receive real-time alerts for new proposals, votes, and published assessment snapshots. Click any item to read details.',
      targetSelector: '[data-tour="notifications"]',
    },
    {
      title: 'Your Team Workspace',
      description:
        'View your validated contribution leaderboard, proposal outcomes, and recent team activity.',
      targetSelector: '[data-tour="main-content"]',
    },
  ],
  INSTRUCTOR: [
    {
      title: 'Instructor Navigation',
      description:
        'Access Groups, Projects, Assignments, Contribution Review, Change Log, and Automated Assessments.',
      targetSelector: '[data-tour="sidebar-nav"]',
    },
    {
      title: 'Theme & Appearance',
      description: 'Toggle between Light and Dark themes or personalize your button accent colors.',
      targetSelector: '[data-tour="theme-toggle"]',
    },
    {
      title: 'Real-Time Notifications',
      description: 'Track incoming proposal commits and student submissions in real time.',
      targetSelector: '[data-tour="notifications"]',
    },
    {
      title: 'Oversight Analytics',
      description:
        'Monitor multi-color group comparisons, governance status, and validated scores right here.',
      targetSelector: '[data-tour="main-content"]',
    },
  ],
  SYSTEM_ADMIN: [
    {
      title: 'Admin Navigation',
      description: 'Switch between System Administration analytics, User Management, and Profile.',
      targetSelector: '[data-tour="sidebar-nav"]',
    },
    {
      title: 'Theme & Notifications',
      description: 'Toggle themes and inspect system alerts from the top bar.',
      targetSelector: '[data-tour="theme-toggle"]',
    },
    {
      title: 'Administration Workspace',
      description:
        'Manage users, import students via Excel, reset initial passwords, and audit platform activity.',
      targetSelector: '[data-tour="main-content"]',
    },
  ],
};

interface OnboardingTourProps {
  open: boolean;
  role: UserRole;
  onClose: () => void;
}

export function OnboardingTour({ open, role, onClose }: OnboardingTourProps) {
  const [stepIdx, setStepIdx] = useState(0);
  const [rect, setRect] = useState<DOMRect | null>(null);

  const steps = STEPS_BY_ROLE[role];
  const current = steps[stepIdx] ?? steps[0];

  useEffect(() => {
    if (!open) return;

    function updatePosition() {
      const el = document.querySelector(current.targetSelector);
      if (el) {
        const box = el.getBoundingClientRect();
        if (box.width > 0 && box.height > 0) {
          setRect(box);
          return;
        }
      }
      setRect(null);
    }

    updatePosition();
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [open, current.targetSelector]);

  if (!open) return null;

  const isLast = stepIdx >= steps.length - 1;

  // Compute tooltip coordinates anchored to the target component
  let tooltipStyle: React.CSSProperties = { right: '1.25rem', bottom: '1.25rem' };
  if (rect && typeof window !== 'undefined') {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const cardW = Math.min(360, vw - 32);

    if (rect.left < vw * 0.35 && rect.right + cardW + 24 < vw) {
      // Sidebar on left -> place tooltip to the right of it
      tooltipStyle = {
        left: `${Math.round(rect.right + 16)}px`,
        top: `${Math.max(16, Math.min(Math.round(rect.top + 24), vh - 220))}px`,
      };
    } else if (rect.top < vh * 0.3 && rect.bottom + 200 < vh) {
      // Header icon -> place tooltip right below it
      tooltipStyle = {
        left: `${Math.max(16, Math.min(Math.round(rect.left - cardW / 2 + rect.width / 2), vw - cardW - 16))}px`,
        top: `${Math.round(rect.bottom + 12)}px`,
      };
    } else {
      // Main content -> place top-right inside viewport
      tooltipStyle = {
        right: '1.5rem',
        bottom: '1.5rem',
      };
    }
  }

  return (
    <>
      {/* Highlight ring around the real target component */}
      {rect && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed z-40 rounded-[4px] ring-2 ring-indigo-500 ring-offset-2 transition-all duration-200 dark:ring-amber-400"
          style={{
            top: `${Math.round(rect.top)}px`,
            left: `${Math.round(rect.left)}px`,
            width: `${Math.round(rect.width)}px`,
            height: `${Math.round(rect.height)}px`,
          }}
        />
      )}

      <div
        role="dialog"
        aria-label="Platform Quick Tour"
        style={tooltipStyle}
        className="fixed z-40 w-90 max-w-[calc(100vw-2rem)] rounded-[3px] border border-indigo-300 bg-white p-5 shadow-2xl transition-all duration-200 dark:border-amber-400/60 dark:bg-slate-900"
      >
        <div className="flex items-start justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-indigo-700 uppercase dark:text-amber-400">
            <Sparkles className="h-3.5 w-3.5" />
            <span>
              Quick Tour ({stepIdx + 1}/{steps.length})
            </span>
          </div>
          <button
            type="button"
            aria-label="Skip tour"
            onClick={onClose}
            className="rounded-[2px] p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <h3 className="font-display mt-2 text-base font-bold text-slate-900 dark:text-white">
          {current.title}
        </h3>
        <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
          {current.description}
        </p>

        <div className="mt-4 flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="text-xs font-medium text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
          >
            Skip
          </button>
          <div className="flex items-center gap-2">
            {!isLast ? (
              <Button type="button" size="sm" onClick={() => setStepIdx((i) => i + 1)}>
                Next
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            ) : (
              <Button type="button" size="sm" onClick={onClose}>
                <CheckCircle2 className="h-3.5 w-3.5" />
                Got it
              </Button>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
