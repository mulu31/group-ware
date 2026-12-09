import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { FaGithub, FaLinkedinIn, FaXTwitter } from 'react-icons/fa6';
import { useI18n } from '../../../i18n/I18nContext.tsx';

export function LandingFooter() {
  const { t } = useI18n();

  return (
    <footer className="border-t border-slate-200 bg-[#edf0ec] text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
      <div className="mx-auto max-w-4xl px-6 py-14 text-center">
        <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          {t('brand.name')}
        </h2>
        <p className="font-display mt-1 text-base italic text-indigo-800 dark:text-amber-300">
          {t('brand.tagline')}
        </p>
        <p className="mx-auto mt-3 max-w-md text-xs leading-relaxed text-slate-600 dark:text-slate-400">
          {t('footer.description')}
        </p>

        {/* Social Link Icons (react-icons with interactive hover fill) */}
        <div className="mt-5 flex justify-center gap-2.5">
          <a
            href="#home"
            aria-label="GitHub"
            className="flex h-9 w-9 items-center justify-center rounded-[3px] border border-slate-300 bg-white text-slate-700 transition-colors hover:border-indigo-700 hover:bg-indigo-700 hover:text-white dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-amber-400 dark:hover:bg-amber-400 dark:hover:text-slate-950"
          >
            <FaGithub className="h-4 w-4" />
          </a>
          <a
            href="#home"
            aria-label="LinkedIn"
            className="flex h-9 w-9 items-center justify-center rounded-[3px] border border-slate-300 bg-white text-slate-700 transition-colors hover:border-indigo-700 hover:bg-indigo-700 hover:text-white dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-amber-400 dark:hover:bg-amber-400 dark:hover:text-slate-950"
          >
            <FaLinkedinIn className="h-4 w-4" />
          </a>
          <a
            href="#home"
            aria-label="X"
            className="flex h-9 w-9 items-center justify-center rounded-[3px] border border-slate-300 bg-white text-slate-700 transition-colors hover:border-indigo-700 hover:bg-indigo-700 hover:text-white dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-amber-400 dark:hover:bg-amber-400 dark:hover:text-slate-950"
          >
            <FaXTwitter className="h-4 w-4" />
          </a>
        </div>

        {/* 2-Column Centered Quick Links */}
        <div className="mt-10">
          <h3 className="text-xs font-bold tracking-wide text-slate-900 uppercase dark:text-white">
            {t('footer.quickLinksTitle')}
          </h3>
          <div className="mx-auto mt-4 grid max-w-xs grid-cols-2 gap-x-8 gap-y-2.5 text-xs text-slate-600 dark:text-slate-400">
            <a href="#home" className="hover:text-indigo-700 dark:hover:text-amber-300">
              {t('nav.home')}
            </a>
            <a href="#about" className="hover:text-indigo-700 dark:hover:text-amber-300">
              {t('nav.about')}
            </a>
            <a href="#workflow" className="hover:text-indigo-700 dark:hover:text-amber-300">
              {t('nav.workflow')}
            </a>
            <a href="#showcase" className="hover:text-indigo-700 dark:hover:text-amber-300">
              {t('nav.showcase')}
            </a>
            <a href="#team" className="hover:text-indigo-700 dark:hover:text-amber-300">
              {t('nav.team')}
            </a>
            <a href="#faq" className="hover:text-indigo-700 dark:hover:text-amber-300">
              {t('nav.faq')}
            </a>
          </div>
        </div>
      </div>

      {/* Lower Copyright & Developer Acknowledgement */}
      <div className="border-t border-slate-300/70 py-5 text-center text-xs text-slate-600 dark:border-slate-800 dark:text-slate-400">
        <p>{t('footer.copyright')}</p>
        <p className="mt-1">
          {t('footer.developedBy')}{' '}
          <strong className="font-semibold text-slate-900 dark:text-white">
            Mulu Beshada &amp; Ambo University IT Team
          </strong>
        </p>
      </div>
    </footer>
  );
}

export function BackToTopButton() {
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    function onScroll() {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.round((scrollTop / docHeight) * 100)) : 0;
      setProgress(pct);
      setVisible(scrollTop > 180);
    }

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!visible) return null;

  const radius = 19;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (progress / 100) * circumference;

  return (
    <button
      type="button"
      aria-label="Back to top"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      className="fixed right-5 bottom-5 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-indigo-700 text-white shadow-lg transition-colors hover:bg-emerald-600"
    >
      <svg className="absolute inset-0 h-12 w-12 -rotate-90" viewBox="0 0 48 48">
        <circle
          cx="24"
          cy="24"
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.25)"
          strokeWidth="2.5"
        />
        <circle
          cx="24"
          cy="24"
          r={radius}
          fill="none"
          stroke="#ffffff"
          strokeWidth="2.5"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          strokeLinecap="round"
        />
      </svg>
      <ArrowUp className="relative z-10 h-4 w-4" />
    </button>
  );
}
