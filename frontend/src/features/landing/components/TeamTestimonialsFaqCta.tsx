import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronDown, ChevronLeft, ChevronRight, Quote } from 'lucide-react';
import { FaGithub, FaLinkedinIn, FaXTwitter } from 'react-icons/fa6';
import { getRoleHomePath, useAuth } from '../../../contexts/AuthContext.tsx';
import { useI18n } from '../../../i18n/I18nContext.tsx';

const TEAM_AVATARS = [
  'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
  'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=300&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80',
];

const TESTIMONIAL_AVATARS = [
  'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=300&q=80',
  'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
];

export function TeamSection() {
  const { t, tObject } = useI18n();
  const members = tObject<Array<{ name: string; role: string }>>('team.members');
  const [mobileIdx, setMobileIdx] = useState(0);

  const prev = () => setMobileIdx((i) => (i - 1 + members.length) % members.length);
  const next = () => setMobileIdx((i) => (i + 1) % members.length);

  const renderCard = (m: { name: string; role: string }, idx: number) => (
    <div
      key={m.name}
      className="group rounded-[3px] border border-slate-200 bg-white p-6 text-center transition-all hover:-translate-y-0.5 hover:border-indigo-400 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-amber-400/60"
    >
      <div className="mx-auto h-28 w-28 overflow-hidden rounded-full border-2 border-slate-200 p-1 transition-colors group-hover:border-amber-500 dark:border-slate-700">
        <img
          src={TEAM_AVATARS[idx % TEAM_AVATARS.length]}
          alt={m.name}
          className="h-full w-full rounded-full object-cover grayscale transition-all duration-300 group-hover:grayscale-0"
          loading="lazy"
        />
      </div>
      <h3 className="font-display mt-5 text-lg font-bold text-slate-900 dark:text-white">
        {m.name}
      </h3>
      <p className="mt-1 text-xs font-medium text-amber-700 dark:text-amber-400">{m.role}</p>
      <div className="mt-4 flex justify-center gap-2">
        <a
          href="#team"
          aria-label={`${m.name} LinkedIn`}
          className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-600 transition-colors hover:border-indigo-600 hover:bg-indigo-600 hover:text-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-amber-400 dark:hover:bg-amber-400 dark:hover:text-slate-950"
        >
          <FaLinkedinIn className="h-3.5 w-3.5" />
        </a>
        <a
          href="#team"
          aria-label={`${m.name} X`}
          className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-600 transition-colors hover:border-indigo-600 hover:bg-indigo-600 hover:text-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-amber-400 dark:hover:bg-amber-400 dark:hover:text-slate-950"
        >
          <FaXTwitter className="h-3.5 w-3.5" />
        </a>
        <a
          href="#team"
          aria-label={`${m.name} GitHub`}
          className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-600 transition-colors hover:border-indigo-600 hover:bg-indigo-600 hover:text-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-amber-400 dark:hover:bg-amber-400 dark:hover:text-slate-950"
        >
          <FaGithub className="h-3.5 w-3.5" />
        </a>
      </div>
    </div>
  );

  const visibleTwo = [
    members[mobileIdx % members.length],
    members[(mobileIdx + 1) % members.length],
  ];

  return (
    <section
      id="team"
      className="border-t border-slate-200 bg-slate-50 py-20 dark:border-slate-800 dark:bg-slate-950"
    >
      <div className="mx-auto max-w-6xl px-6">
        <div className="mx-auto max-w-2xl text-center">
          <div className="inline-flex items-center gap-2.5 text-xs font-semibold tracking-[0.18em] text-indigo-700 uppercase dark:text-amber-400">
            <span className="h-px w-6 bg-indigo-700 dark:bg-amber-400" />
            <span>{t('team.eyebrow')}</span>
          </div>
          <h2 className="font-display mt-2 text-3xl font-bold text-slate-900 sm:text-4xl dark:text-white">
            {t('team.title')}
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{t('team.subtitle')}</p>
        </div>

        {/* Desktop 4-col grid */}
        <div className="mt-12 hidden gap-6 lg:grid lg:grid-cols-4">
          {members.map((m, idx) => renderCard(m, idx))}
        </div>

        {/* Mobile (1 card) / Tablet (2 cards) Carousel */}
        <div className="mt-10 lg:hidden">
          <div className="grid gap-6 sm:grid-cols-2">
            <div className="block">{renderCard(visibleTwo[0], mobileIdx % members.length)}</div>
            <div className="hidden sm:block">
              {renderCard(visibleTwo[1], (mobileIdx + 1) % members.length)}
            </div>
          </div>

          <div className="mt-6 flex items-center justify-center gap-3">
            <button
              type="button"
              aria-label="Previous team member"
              onClick={prev}
              className="rounded-[3px] border border-slate-300 bg-white p-2 text-slate-700 transition-colors hover:border-indigo-600 hover:bg-indigo-600 hover:text-white dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-amber-400 dark:hover:bg-amber-400 dark:hover:text-slate-950"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <div className="flex gap-1.5">
              {members.map((m, idx) => (
                <button
                  key={m.name}
                  type="button"
                  aria-label={`Show team member ${idx + 1}`}
                  onClick={() => setMobileIdx(idx)}
                  className={`h-2 rounded-full transition-all ${
                    mobileIdx === idx
                      ? 'w-5 bg-indigo-600 dark:bg-amber-400'
                      : 'w-2 bg-slate-300 dark:bg-slate-700'
                  }`}
                />
              ))}
            </div>
            <button
              type="button"
              aria-label="Next team member"
              onClick={next}
              className="rounded-[3px] border border-slate-300 bg-white p-2 text-slate-700 transition-colors hover:border-indigo-600 hover:bg-indigo-600 hover:text-white dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-amber-400 dark:hover:bg-amber-400 dark:hover:text-slate-950"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

export function TestimonialsAndFaqSection() {
  const { t, tObject } = useI18n();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [testIdx, setTestIdx] = useState(0);
  const testimonials =
    tObject<Array<{ quote: string; author: string; role: string }>>('testimonials.items');
  const faqs = tObject<Array<{ q: string; a: string }>>('faq.items');

  const prevTest = () => setTestIdx((i) => (i - 1 + testimonials.length) % testimonials.length);
  const nextTest = () => setTestIdx((i) => (i + 1) % testimonials.length);

  const renderTestimonialCard = (
    item: { quote: string; author: string; role: string },
    idx: number
  ) => (
    <div
      key={item.author}
      className="group flex flex-col justify-between rounded-[3px] border border-slate-200 bg-white p-6 text-center transition-all hover:-translate-y-0.5 hover:border-indigo-400 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-amber-400/60"
    >
      <div>
        <div className="mx-auto h-20 w-20 overflow-hidden rounded-full border-2 border-slate-200 p-1 transition-colors group-hover:border-amber-500 dark:border-slate-700">
          <img
            src={TESTIMONIAL_AVATARS[idx % TESTIMONIAL_AVATARS.length]}
            alt={item.author}
            className="h-full w-full rounded-full object-cover grayscale transition-all duration-300 group-hover:grayscale-0"
            loading="lazy"
          />
        </div>
        <div className="mt-4 flex justify-center">
          <Quote className="h-4 w-4 text-indigo-600 dark:text-amber-400" />
        </div>
        <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          “{item.quote}”
        </p>
      </div>
      <div className="mt-5 border-t border-slate-100 pt-3 dark:border-slate-800">
        <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
          {item.author}
        </h3>
        <p className="mt-0.5 text-xs font-medium text-amber-700 dark:text-amber-400">
          {item.role}
        </p>
      </div>
    </div>
  );

  const visibleTwoTest = [
    testimonials[testIdx % testimonials.length],
    testimonials[(testIdx + 1) % testimonials.length],
  ];

  return (
    <>
      <section className="border-t border-slate-200 bg-white py-20 dark:border-slate-800 dark:bg-slate-900/40">
        <div className="mx-auto max-w-6xl px-6">
          <div className="mx-auto max-w-2xl text-center">
            <div className="inline-flex items-center gap-2.5 text-xs font-semibold tracking-[0.18em] text-indigo-700 uppercase dark:text-amber-400">
              <span className="h-px w-6 bg-indigo-700 dark:bg-amber-400" />
              <span>{t('testimonials.eyebrow')}</span>
            </div>
            <h2 className="font-display mt-2 text-3xl font-bold text-slate-900 dark:text-white">
              {t('testimonials.title')}
            </h2>
          </div>

          {/* Desktop 3-col grid */}
          <div className="mt-12 hidden gap-6 lg:grid lg:grid-cols-3">
            {testimonials.map((item, idx) => renderTestimonialCard(item, idx))}
          </div>

          {/* Mobile (1 card) / Tablet (2 cards) Carousel */}
          <div className="mt-10 lg:hidden">
            <div className="grid gap-6 sm:grid-cols-2">
              <div className="block">
                {renderTestimonialCard(visibleTwoTest[0], testIdx % testimonials.length)}
              </div>
              <div className="hidden sm:block">
                {renderTestimonialCard(visibleTwoTest[1], (testIdx + 1) % testimonials.length)}
              </div>
            </div>

            <div className="mt-6 flex items-center justify-center gap-3">
              <button
                type="button"
                aria-label="Previous testimonial"
                onClick={prevTest}
                className="rounded-[3px] border border-slate-300 bg-white p-2 text-slate-700 transition-colors hover:border-indigo-600 hover:bg-indigo-600 hover:text-white dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-amber-400 dark:hover:bg-amber-400 dark:hover:text-slate-950"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <div className="flex gap-1.5">
                {testimonials.map((item, idx) => (
                  <button
                    key={item.author}
                    type="button"
                    aria-label={`Show testimonial ${idx + 1}`}
                    onClick={() => setTestIdx(idx)}
                    className={`h-2 rounded-full transition-all ${
                      testIdx === idx
                        ? 'w-5 bg-indigo-600 dark:bg-amber-400'
                        : 'w-2 bg-slate-300 dark:bg-slate-700'
                    }`}
                  />
                ))}
              </div>
              <button
                type="button"
                aria-label="Next testimonial"
                onClick={nextTest}
                className="rounded-[3px] border border-slate-300 bg-white p-2 text-slate-700 transition-colors hover:border-indigo-600 hover:bg-indigo-600 hover:text-white dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-amber-400 dark:hover:bg-amber-400 dark:hover:text-slate-950"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      <section id="faq" className="mx-auto max-w-4xl px-6 py-20">
        <div className="text-center">
          <div className="inline-flex items-center gap-2.5 text-xs font-semibold tracking-[0.18em] text-indigo-700 uppercase dark:text-amber-400">
            <span className="h-px w-6 bg-indigo-700 dark:bg-amber-400" />
            <span>{t('faq.eyebrow')}</span>
          </div>
          <h2 className="font-display mt-2 text-3xl font-bold text-slate-900 dark:text-white">
            {t('faq.title')}
          </h2>
        </div>

        <div className="mt-8 space-y-3">
          {faqs.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={item.q}
                className="rounded-[3px] border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between px-5 py-4 text-left text-sm font-semibold text-slate-900 transition-colors hover:bg-slate-50 dark:text-slate-100 dark:hover:bg-slate-800/50"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-slate-100 px-5 py-3 text-sm text-slate-600 dark:border-slate-800 dark:text-slate-400">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}

export function CtaSection() {
  const { user } = useAuth();
  const { t } = useI18n();

  return (
    <section className="relative overflow-hidden bg-[#1e1e1e] py-20 text-center text-white">
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <div className="h-[420px] w-[420px] rounded-full border border-white/5" />
        <div className="absolute h-[640px] w-[640px] rounded-full border border-white/5" />
      </div>

      <div className="relative z-10 mx-auto max-w-2xl px-6">
        <h2 className="font-display text-3xl font-bold text-white sm:text-4xl">
          {t('cta.title')}
        </h2>
        <p className="mt-3 text-sm text-slate-300">{t('cta.subtitle')}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            to={user ? getRoleHomePath(user.role) : '/login'}
            className="inline-flex items-center gap-2 rounded-[3px] bg-slate-100 px-5 py-2.5 text-sm font-semibold text-slate-900 transition-colors hover:bg-amber-400 hover:text-slate-950"
          >
            <span>{t('cta.primary')}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <a
            href="#showcase"
            className="inline-flex items-center gap-2 rounded-[3px] border border-white/30 bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:border-indigo-500 hover:bg-indigo-600"
          >
            <span>{t('cta.secondary')}</span>
          </a>
        </div>
      </div>
    </section>
  );
}
