import {
  Compass,
  GitPullRequest,
  HelpCircle,
  Home,
  Info,
  Languages,
  Layers,
  Menu,
  Moon,
  Sun,
  Users,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getRoleHomePath, useAuth } from '../../../contexts/AuthContext.tsx';
import { useTheme } from '../../../contexts/ThemeContext.tsx';
import { LANGUAGE_OPTIONS, useI18n } from '../../../i18n/I18nContext.tsx';

export function LandingNavbar() {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { lang, setLang, t } = useI18n();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeHref, setActiveHref] = useState('#home');

  const navLinks = [
    { href: '#home', label: t('nav.home'), icon: Home },
    { href: '#about', label: t('nav.about'), icon: Info },
    { href: '#workflow', label: t('nav.workflow'), icon: GitPullRequest },
    { href: '#showcase', label: t('nav.showcase'), icon: Layers },
    { href: '#team', label: t('nav.team'), icon: Users },
    { href: '#faq', label: t('nav.faq'), icon: HelpCircle },
  ];

  useEffect(() => {
    const sectionIds = ['home', 'about', 'workflow', 'showcase', 'team', 'faq'];
    function onScroll() {
      const scrollPos = window.scrollY + 140;
      let current = '#home';
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= scrollPos) {
          current = `#${id}`;
        }
      }
      setActiveHref(current);
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-xs dark:border-slate-800 dark:bg-slate-950/95">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          {/* Left: Brand */}
          <a href="#home" onClick={() => setActiveHref('#home')} className="flex items-center gap-2.5">
            <img src="/logo.svg" alt="GROUPWARE logo" className="h-9 w-9 rounded-[4px]" />
            <div className="leading-tight">
              <h1 className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                {t('brand.name')}
              </h1>
              <p className="hidden text-[10px] text-slate-500 sm:block dark:text-slate-400">
                {t('brand.institution')}
              </p>
            </div>
          </a>

          {/* Center: Nav Links with active underline */}
          <nav
            aria-label="Landing Navigation"
            className={`hidden items-center font-medium text-slate-600 lg:flex dark:text-slate-300 ${
              lang === 'om' ? 'gap-4 text-xs' : 'gap-6 text-sm'
            }`}
          >
            {navLinks.map((item) => {
              const isActive = activeHref === item.href;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setActiveHref(item.href)}
                  className={`border-b-2 py-1 transition-colors ${
                    isActive
                      ? 'border-indigo-600 font-semibold text-slate-900 dark:border-amber-400 dark:text-white'
                      : 'border-transparent hover:border-indigo-400 hover:text-slate-900 dark:hover:border-amber-300 dark:hover:text-white'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Right: Language + Theme + Login + Mobile Menu Button at far right */}
          <div className="flex items-center gap-2 text-xs">
            <div className="hidden items-center gap-1 rounded-[3px] border border-slate-200 bg-slate-50 px-2 py-1 transition-colors hover:border-indigo-400 sm:flex dark:border-slate-800 dark:bg-slate-900 dark:hover:border-amber-400">
              <Languages className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />
              <select
                aria-label="Select language"
                value={lang}
                onChange={(e) => setLang(e.target.value as 'en' | 'om' | 'am')}
                className="cursor-pointer bg-transparent text-xs font-medium text-slate-700 focus:outline-none dark:text-slate-200"
              >
                {LANGUAGE_OPTIONS.map((opt) => (
                  <option
                    key={opt.code}
                    value={opt.code}
                    className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100"
                  >
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              aria-label="Toggle theme"
              onClick={toggleTheme}
              className="rounded-[3px] border border-slate-200 p-2 text-slate-600 transition-colors hover:border-indigo-600 hover:bg-indigo-600 hover:text-white dark:border-slate-800 dark:text-slate-300 dark:hover:border-amber-400 dark:hover:bg-amber-400 dark:hover:text-slate-950"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <Link
              to={user ? getRoleHomePath(user.role) : '/login'}
              className="inline-flex items-center gap-1.5 rounded-[3px] bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-600 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-amber-400 dark:hover:text-slate-950"
            >
              <Compass className="h-3.5 w-3.5" />
              {user ? t('nav.openDashboard') : t('nav.signIn')}
            </Link>

            {/* Mobile Menu Button on right side end */}
            <button
              type="button"
              aria-label="Open menu"
              onClick={() => setMobileOpen(true)}
              className="rounded-[3px] border border-slate-200 p-2 text-slate-700 transition-colors hover:bg-indigo-600 hover:text-white lg:hidden dark:border-slate-800 dark:text-slate-200 dark:hover:bg-amber-400 dark:hover:text-slate-950"
            >
              <Menu className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile / Tablet Slide-Over Drawer (opens from right side end) */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex justify-end lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 flex h-full w-80 max-w-[85vw] flex-col justify-between border-l border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <div>
              <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-700 font-display text-sm font-bold text-white">
                    G
                  </div>
                  <span className="font-display text-base font-bold text-slate-900 dark:text-white">
                    {t('brand.name')}
                  </span>
                </div>
                <button
                  type="button"
                  aria-label="Close menu"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-[3px] p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <nav className="space-y-1 p-4">
                {navLinks.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeHref === item.href;
                  return (
                    <a
                      key={item.href}
                      href={item.href}
                      onClick={() => {
                        setActiveHref(item.href);
                        setMobileOpen(false);
                      }}
                      className={`flex items-center gap-3 rounded-[3px] px-4 py-3 text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-indigo-50 text-indigo-800 dark:bg-indigo-950/60 dark:text-amber-300'
                          : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                      }`}
                    >
                      <Icon className="h-4 w-4 text-indigo-600 dark:text-amber-400" />
                      {item.label}
                    </a>
                  );
                })}
              </nav>
            </div>

            <div className="space-y-3 border-t border-slate-200 p-4 dark:border-slate-800">
              <Link
                to={user ? getRoleHomePath(user.role) : '/login'}
                onClick={() => setMobileOpen(false)}
                className="flex w-full items-center justify-center rounded-[3px] bg-indigo-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-600"
              >
                {user ? t('nav.openDashboard') : t('nav.signIn')}
              </Link>

              <div className="flex items-center justify-between gap-2">
                <div className="inline-flex overflow-hidden rounded-[3px] border border-slate-200 dark:border-slate-700">
                  {LANGUAGE_OPTIONS.map((opt) => (
                    <button
                      key={opt.code}
                      type="button"
                      onClick={() => setLang(opt.code)}
                      className={`px-2.5 py-1.5 text-xs font-medium transition-colors ${
                        lang === opt.code
                          ? 'bg-indigo-700 text-white'
                          : 'bg-white text-slate-600 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  aria-label="Toggle theme"
                  onClick={toggleTheme}
                  className="rounded-[3px] border border-slate-200 p-2 text-slate-600 transition-colors hover:bg-indigo-600 hover:text-white dark:border-slate-700 dark:text-slate-300 dark:hover:bg-amber-400 dark:hover:text-slate-950"
                >
                  {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                </button>
              </div>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
