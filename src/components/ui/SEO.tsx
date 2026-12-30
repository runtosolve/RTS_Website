import { Helmet } from "react-helmet-async";

type SEOProps = {
  title?: string;
  description?: string;
  path?: string;
};

const DEFAULTS = {
  title: "RunToSolve — Engineering technology for government and industry",
  description:
    "RunToSolve leads engineering advances in steel, concrete and timber for government and industry with open-source software, nonlinear simulation, structural design and research.",
  url: "https://www.runtosolve.com",
};

export function SEO({ title, description, path = "/" }: SEOProps) {
  const fullTitle = title ? `${title} — RunToSolve` : DEFAULTS.title;
  const desc = description ?? DEFAULTS.description;
  const canonical = `${DEFAULTS.url}${path}`;

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={desc} />
      <link rel="canonical" href={canonical} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={desc} />
      <meta property="og:url" content={canonical} />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={desc} />
    </Helmet>
  );
}
