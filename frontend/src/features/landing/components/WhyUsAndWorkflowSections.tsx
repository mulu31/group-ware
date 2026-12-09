import {
    Activity,
    ArrowRight,
    Calculator,
    Compass,
    GitPullRequest,
    Languages,
    Layers,
    Lock,
    ShieldCheck,
    Users,
} from 'lucide-react';
import { useState } from 'react';
import { useI18n } from '../../../i18n/I18nContext.tsx';

const WHY_ICONS = [GitPullRequest, ShieldCheck, Calculator, Languages];

export function WhyUsSection() {
  const { t, tObject } = useI18n();
  const items = tObject<Array<{ tag: string; title: string; desc: string }>>('whyUs.items');

  return (
    <section className="bg-slate-950 py-20 text-white">
      <div className="mx-auto max-w-6xl px-6">
        <div className="mx-auto max-w-2xl text-center">
          <div className="inline-flex items-center gap-2.5 text-xs font-semibold tracking-[0.18em] text-amber-300 uppercase">
            <span className="h-px w-6 bg-amber-300/70" />
            <span>{t('whyUs.eyebrow')}</span>
          </div>
          <h2 className="font-display mt-3 text-3xl font-bold text-white sm:text-4xl">
            {t('whyUs.title')}
          </h2>
          <p className="mt-3 text-sm text-slate-300">{t('whyUs.subtitle')}</p>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-2">
          {items.map((item, idx) => {
            const Icon = WHY_ICONS[idx % WHY_ICONS.length];
            return (
              <div
                key={item.title}
                className="group rounded-[3px] border border-slate-800 bg-slate-900/70 p-6 transition-colors hover:border-amber-400/50 hover:bg-slate-900"
              >
                <div className="flex items-start justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-[3px] border border-slate-700 bg-slate-800/80 text-slate-200 transition-colors group-hover:border-amber-400 group-hover:bg-amber-400 group-hover:text-slate-950">
                    <Icon className="h-4 w-4" />
                  </div>
                  <span className="rounded-[2px] border border-slate-700 px-2.5 py-0.5 text-[11px] font-medium text-slate-300 transition-colors group-hover:border-amber-400/50 group-hover:text-amber-300">
                    {item.tag}
                  </span>
                </div>
                <h3 className="font-display mt-5 text-lg font-semibold text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{item.desc}</p>
              </div>
            );
          })}
        </div>

        <div className="mt-10 text-center">
          <a
            href="#workflow"
            className="inline-flex items-center gap-2 rounded-[3px] bg-slate-100 px-5 py-2.5 text-sm font-semibold text-slate-900 transition-colors hover:bg-amber-400 hover:text-slate-950"
          >
            <Compass className="h-4 w-4" />
            <span>{t('whyUs.cta')}</span>
            <ArrowRight className="h-4 w-4" />
          </a>
        </div>
      </div>
    </section>
  );
}

const GOV_ICONS = [GitPullRequest, Users, Lock];
const ASSESS_ICONS = [Activity, ShieldCheck, Calculator];

export function WorkflowAndShowcaseSections() {
  const { t, tObject } = useI18n();
  const [pillar, setPillar] = useState<'governance' | 'assessment'>('governance');
  const [showcaseIdx, setShowcaseIdx] = useState(0);

  const govSteps = tObject<Array<{ title: string; desc: string }>>('workflow.governanceSteps');
  const assessSteps = tObject<Array<{ title: string; desc: string }>>('workflow.assessmentSteps');
  const showcaseTabs =
    tObject<Array<{ id: string; label: string; caption: string; image: string }>>('showcase.tabs');

  const currentSteps = pillar === 'governance' ? govSteps : assessSteps;
  const currentIcons = pillar === 'governance' ? GOV_ICONS : ASSESS_ICONS;
  const activeShowcase = showcaseTabs[showcaseIdx] ?? showcaseTabs[0];

  return (
    <>
      <section
        id="workflow"
        className="border-b border-slate-200 bg-white py-20 dark:border-slate-800 dark:bg-slate-900/40"
      >
        <div className="mx-auto max-w-6xl px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2.5 text-xs font-semibold tracking-[0.18em] text-indigo-700 uppercase dark:text-amber-400">
                <span className="h-px w-6 bg-indigo-700 dark:bg-amber-400" />
                <span>{t('workflow.eyebrow')}</span>
              </div>
              <h2 className="font-display mt-2 text-3xl font-bold text-slate-900 dark:text-white">
                {t('workflow.title')}
              </h2>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                {t('workflow.subtitle')}
              </p>
            </div>

            <div className="inline-flex rounded-[3px] border border-slate-200 bg-slate-100 p-1 dark:border-slate-800 dark:bg-slate-900">
              <button
                type="button"
                onClick={() => setPillar('governance')}
                className={`rounded-[2px] px-3.5 py-2 text-xs font-semibold transition-colors ${
                  pillar === 'governance'
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 hover:bg-slate-200 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white'
                }`}
              >
                {t('workflow.tabGovernance')}
              </button>
              <button
                type="button"
                onClick={() => setPillar('assessment')}
                className={`rounded-[2px] px-3.5 py-2 text-xs font-semibold transition-colors ${
                  pillar === 'assessment'
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 hover:bg-slate-200 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white'
                }`}
              >
                {t('workflow.tabAssessment')}
              </button>
            </div>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {currentSteps.map((step, idx) => {
              const Icon = currentIcons[idx % currentIcons.length];
              return (
                <div
                  key={step.title}
                  className="group rounded-[3px] border border-slate-200 bg-slate-50 p-6 transition-colors hover:border-indigo-400 hover:bg-white dark:border-slate-800 dark:bg-slate-900 dark:hover:border-amber-400/60 dark:hover:bg-slate-800/90"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-[3px] border border-indigo-200 bg-indigo-50 text-indigo-700 transition-colors group-hover:border-indigo-600 group-hover:bg-indigo-600 group-hover:text-white dark:border-slate-700 dark:bg-slate-800 dark:text-amber-400 dark:group-hover:border-amber-400 dark:group-hover:bg-amber-400 dark:group-hover:text-slate-950">
                    <Icon className="h-4 w-4" />
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-slate-900 dark:text-white">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {step.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section id="showcase" className="mx-auto max-w-6xl px-6 py-20">
        <div className="mx-auto max-w-2xl text-center">
          <div className="inline-flex items-center gap-2.5 text-xs font-semibold tracking-[0.18em] text-indigo-700 uppercase dark:text-amber-400">
            <span className="h-px w-6 bg-indigo-700 dark:bg-amber-400" />
            <span>{t('showcase.eyebrow')}</span>
          </div>
          <h2 className="font-display mt-2 text-3xl font-bold text-slate-900 sm:text-4xl dark:text-white">
            {t('showcase.title')}
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            {t('showcase.subtitle')}
          </p>
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-2">
          {showcaseTabs.map((tab, idx) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setShowcaseIdx(idx)}
              className={`inline-flex items-center gap-1.5 rounded-[3px] border px-3.5 py-2 text-xs font-semibold transition-colors ${
                showcaseIdx === idx
                  ? 'border-indigo-600 bg-indigo-600 text-white'
                  : 'border-slate-300 bg-white text-slate-700 hover:border-indigo-500 hover:bg-indigo-50 hover:text-indigo-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-amber-400 dark:hover:bg-slate-800 dark:hover:text-amber-300'
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              {tab.label}
            </button>
          ))}
        </div>

        {activeShowcase && (
          <div className="mt-6 overflow-hidden rounded-[3px] border border-slate-200 bg-white shadow-lg dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-2.5 dark:border-slate-800 dark:bg-slate-900">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                {activeShowcase.caption}
              </span>
              <span className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">
                {activeShowcase.label}
              </span>
            </div>
            <img
              src={activeShowcase.image}
              alt={activeShowcase.label}
              className="w-full object-cover"
              loading="lazy"
            />
          </div>
        )}
      </section>
    </>
  );
}
