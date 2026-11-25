import { Helmet } from 'react-helmet-async';

interface PageSeoProps {
  title: string;
  description: string;
  noIndex?: boolean;
}

export function PageSeo({ title, description, noIndex = true }: PageSeoProps) {
  return (
    <Helmet>
      <title>{title}</title>
      <meta name="description" content={description} />
      {noIndex && <meta name="robots" content="noindex, nofollow" />}
    </Helmet>
  );
}
