import { CheckCircle2, FileCheck2, GitBranch, Globe2, Users } from 'lucide-react';
import { useI18n } from '../../../i18n/I18nContext.tsx';

export function AboutSection() {
  const { t, tObject } = useI18n();
  const highlights = tObject<string[]>('about.highlights');

  return (
    <section id="about" className="mx-auto max-w-6xl px-6 py-20">
      <div className="grid items-center gap-12 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-6">
          <div className="inline-flex items-center gap-2.5 text-xs font-semibold tracking-[0.18em] text-indigo-700 uppercase dark:text-amber-400">
            <span className="h-px w-6 bg-indigo-700 dark:bg-amber-400" />
            <span>{t('about.eyebrow')}</span>
          </div>

          <h2 className="font-display text-3xl leading-tight font-bold text-slate-900 sm:text-4xl dark:text-white">
            {t('about.title')}
          </h2>

          <p className="text-base leading-relaxed text-slate-600 dark:text-slate-300">
            {t('about.p1')}
          </p>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            {t('about.p2')}
          </p>

          <ul className="space-y-2.5 pt-2">
            {highlights.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2.5 text-sm font-medium text-slate-800 dark:text-slate-200"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-6">
          <div className="overflow-hidden rounded-[3px] border border-slate-200 bg-white shadow-lg dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-1.5 border-b border-slate-200 bg-slate-100 px-3 py-2 dark:border-slate-800 dark:bg-slate-900">
              <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
              <span className="ml-2 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                GROUPWARE · Student Live Team Portal
              </span>
            </div>
            <img
              src="/screenshots/student-dashboard.png"
              alt="GROUPWARE Student Live Team Portal"
              className="w-full object-cover"
              loading="lazy"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

const STAT_ICONS = [GitBranch, FileCheck2, Users, Globe2];

export function StatsSection() {
  const { t, tObject } = useI18n();
  const items = tObject<Array<{ value: string; label: string; desc: string }>>('stats.items');

  return (
    <section className="bg-[#1a1635] py-20 text-white">
      <div className="mx-auto max-w-6xl px-6">
        <div className="mx-auto max-w-2xl text-center">
          <div className="inline-flex items-center gap-2.5 text-xs font-semibold tracking-[0.18em] text-amber-300 uppercase">
            <span className="h-px w-6 bg-amber-300/70" />
            <span>{t('stats.eyebrow')}</span>
          </div>
          <h2 className="font-display mt-3 text-3xl font-bold text-white sm:text-4xl">
            {t('stats.title')}
          </h2>
          <p className="mt-3 text-sm text-slate-300">{t('stats.subtitle')}</p>
        </div>

        <div className="mt-14 grid divide-y divide-white/10 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
          {items.map((stat, idx) => {
            const Icon = STAT_ICONS[idx % STAT_ICONS.length];
            return (
              <div
                key={stat.label}
                className="group flex flex-col items-center px-6 py-6 text-center transition-colors hover:bg-white/[0.03]"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-[3px] border border-white/15 bg-white/5 text-amber-300 transition-colors group-hover:border-amber-400 group-hover:bg-amber-400 group-hover:text-slate-950">
                  <Icon className="h-4 w-4" />
                </div>
                <p className="font-display mt-5 text-4xl font-bold text-white">{stat.value}</p>
                <p className="mt-1 text-sm font-semibold text-white">{stat.label}</p>
                <p className="mt-2 text-xs leading-relaxed text-slate-300">{stat.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
