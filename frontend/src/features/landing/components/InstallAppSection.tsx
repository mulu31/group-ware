import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Download, ExternalLink, Smartphone } from 'lucide-react';
import { useI18n } from '../../../i18n/I18nContext.tsx';
import { useToast } from '../../../contexts/ToastContext.tsx';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export function InstallAppSection() {
  const { t, tObject } = useI18n();
  const toast = useToast();
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);

  const features = tObject<string[]>('installApp.features');

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const installedHandler = () => {
      setInstalled(true);
      setDeferredPrompt(null);
    };
    window.addEventListener('beforeinstallprompt', handler);
    window.addEventListener('appinstalled', installedHandler);
    return () => {
      window.removeEventListener('beforeinstallprompt', handler);
      window.removeEventListener('appinstalled', installedHandler);
    };
  }, []);

  async function handleInstall() {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        setInstalled(true);
        toast.success(t('installApp.installedTitle'), t('installApp.installedDesc'));
      }
      setDeferredPrompt(null);
    } else {
      toast.info(t('installApp.manualTitle'), t('installApp.manualDesc'));
    }
  }

  return (
    <section
      id="install-app"
      className="border-b border-slate-200 bg-[#f4f6fb] py-20 dark:border-slate-800 dark:bg-slate-950"
    >
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 lg:grid-cols-2">
        <div>
          <div className="inline-flex items-center gap-2.5 text-xs font-semibold tracking-[0.18em] text-indigo-700 uppercase dark:text-amber-400">
            <span className="h-px w-6 bg-indigo-700 dark:bg-amber-400" />
            <span>{t('installApp.eyebrow')}</span>
          </div>
          <h2 className="font-display mt-3 text-3xl font-bold text-slate-900 sm:text-4xl dark:text-white">
            {t('installApp.title')}
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {t('installApp.subtitle')}
          </p>

          <ul className="mt-6 space-y-2.5">
            {features.map((feat) => (
              <li
                key={feat}
                className="flex items-center gap-2.5 text-sm text-slate-700 dark:text-slate-300"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <span>{feat}</span>
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => void handleInstall()}
              disabled={installed}
              className="inline-flex items-center gap-2 rounded-[3px] bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-600 disabled:opacity-60 dark:bg-amber-400 dark:text-slate-950 dark:hover:bg-emerald-400"
            >
              <Download className="h-4 w-4" />
              <span>{installed ? t('installApp.installedBtn') : t('installApp.installBtn')}</span>
            </button>

            <Link
              to="/login"
              className="inline-flex items-center gap-2 rounded-[3px] border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
            >
              <ExternalLink className="h-4 w-4" />
              <span>{t('installApp.openAppBtn')}</span>
            </Link>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="overflow-hidden rounded-[3px] border border-slate-200 bg-white p-2 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <img
              src="/screenshots/student-dashboard.png"
              alt="Student Dashboard App Preview"
              className="h-48 w-full rounded-[2px] object-cover object-top"
            />
            <p className="mt-2 flex items-center gap-1.5 px-1 text-xs font-medium text-slate-600 dark:text-slate-300">
              <Smartphone className="h-3.5 w-3.5 text-indigo-600 dark:text-amber-400" />
              <span>{t('installApp.studentPreview')}</span>
            </p>
          </div>

          <div className="overflow-hidden rounded-[3px] border border-slate-200 bg-white p-2 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <img
              src="/screenshots/instructor-dashboard.png"
              alt="Instructor Dashboard App Preview"
              className="h-48 w-full rounded-[2px] object-cover object-top"
            />
            <p className="mt-2 flex items-center gap-1.5 px-1 text-xs font-medium text-slate-600 dark:text-slate-300">
              <Smartphone className="h-3.5 w-3.5 text-indigo-600 dark:text-amber-400" />
              <span>{t('installApp.instructorPreview')}</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
