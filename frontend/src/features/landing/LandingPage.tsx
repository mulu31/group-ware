import { Helmet } from 'react-helmet-async';
import { useI18n } from '../../i18n/I18nContext.tsx';
import { LandingNavbar } from './components/LandingNavbar.tsx';
import { HeroSection } from './components/HeroSection.tsx';
import { AboutSection, StatsSection } from './components/AboutAndStatsSections.tsx';
import {
  WhyUsSection,
  WorkflowAndShowcaseSections,
} from './components/WhyUsAndWorkflowSections.tsx';
import {
  CtaSection,
  TeamSection,
  TestimonialsAndFaqSection,
} from './components/TeamTestimonialsFaqCta.tsx';
import { InstallAppSection } from './components/InstallAppSection.tsx';
import { BackToTopButton, LandingFooter } from './components/LandingFooterAndScrollTop.tsx';

export function LandingPage() {
  const { lang, t } = useI18n();

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'GROUPWARE',
    applicationCategory: 'EducationalApplication',
    operatingSystem: 'Web, PWA',
    description: t('meta.description'),
    creator: {
      '@type': 'Organization',
      name: 'Ambo University — Department of Information Technology',
    },
  };

  return (
    <>
      <Helmet htmlAttributes={{ lang }}>
        <title>{t('meta.title')}</title>
        <meta name="description" content={t('meta.description')} />
        <meta
          name="keywords"
          content="GROUPWARE, Ambo University, academic group project, Propose-Approve-Commit, automated assessment, free-rider prevention, evidence validation"
        />
        <meta name="author" content="Ambo University Department of Information Technology" />
        <meta name="robots" content="index, follow" />
        <link rel="canonical" href="https://groupware.ambou.edu.et/" />
        <meta property="og:site_name" content="GROUPWARE" />
        <meta property="og:title" content={t('meta.title')} />
        <meta property="og:description" content={t('meta.description')} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://groupware.ambou.edu.et/" />
        <meta property="og:image" content="/og-image.png" />
        <meta property="og:image:alt" content="GROUPWARE Collaboration & Automated Assessment Platform" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={t('meta.title')} />
        <meta name="twitter:description" content={t('meta.description')} />
        <meta name="twitter:image" content="/og-image.png" />
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      </Helmet>

      <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
        <LandingNavbar />
        <main>
          <HeroSection />
          <AboutSection />
          <StatsSection />
          <WhyUsSection />
          <WorkflowAndShowcaseSections />
          <TeamSection />
          <TestimonialsAndFaqSection />
          <InstallAppSection />
          <CtaSection />
        </main>
        <LandingFooter />
        <BackToTopButton />
      </div>
    </>
  );
}
