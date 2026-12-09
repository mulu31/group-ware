import { Link } from 'react-router-dom';
import { ArrowRight, Compass } from 'lucide-react';
import { getRoleHomePath, useAuth } from '../../../contexts/AuthContext.tsx';
import { useI18n } from '../../../i18n/I18nContext.tsx';

export function HeroSection() {
  const { user } = useAuth();
  const { t } = useI18n();

  return (
    <section
      id="home"
      className="relative flex min-h-[78vh] items-center justify-center overflow-hidden bg-slate-950 text-white"
    >
      <video
        autoPlay
        muted
        loop
        playsInline
        poster="https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1920&q=80"
        className="absolute inset-0 h-full w-full object-cover opacity-45"
      >
        <source
          src="https://assets.mixkit.co/videos/preview/mixkit-students-working-together-on-a-laptop-4511-large.mp4"
          type="video/mp4"
        />
      </video>

      <div className="absolute inset-0 bg-gradient-to-b from-slate-950/75 via-slate-950/55 to-slate-950/90" />

      <div className="relative z-10 mx-auto max-w-4xl px-6 py-24 text-center">
        <div className="inline-flex items-center gap-3 text-[11px] font-semibold tracking-[0.22em] text-amber-300 uppercase">
          <span className="h-px w-8 bg-amber-300/60" />
          <span>{t('hero.eyebrow')}</span>
          <span className="h-px w-8 bg-amber-300/60" />
        </div>

        <h2 className="font-display mt-5 text-4xl leading-[1.1] font-bold tracking-tight text-white sm:text-6xl">
          {t('hero.title')}
        </h2>

        <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-slate-200 sm:text-lg">
          {t('hero.subtitle')}
        </p>

        <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
          <Link
            to={user ? getRoleHomePath(user.role) : '/login'}
            className="inline-flex items-center gap-2 rounded-[3px] bg-indigo-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-600"
          >
            <span>{t('hero.primaryCta')}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <a
            href="#about"
            className="inline-flex items-center gap-2 rounded-[3px] border border-white/40 bg-slate-900/70 px-6 py-3 text-sm font-semibold text-white transition-colors hover:border-amber-400 hover:bg-amber-400 hover:text-slate-950"
          >
            <Compass className="h-4 w-4" />
            <span>{t('hero.secondaryCta')}</span>
          </a>
        </div>
      </div>
    </section>
  );
}
