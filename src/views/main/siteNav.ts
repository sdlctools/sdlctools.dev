/*
  The site's sections and its home elsewhere: what the bar (`SiteHeader.tsx`), the footer and the tests read.
*/

/** The site's sections, in the bar's order: each a link, current on its own pages. */
export const SITE_NAV = [
  { to: "/products", labelKey: "nav.products" },
  { to: "/blog", labelKey: "nav.blog" },
  { to: "/about", labelKey: "nav.about" },
] as const;

/** The brand's home on GitHub. */
export const GITHUB_URL = "https://github.com/sdlctools";

/** Whether `pathname` is in the section at `to` — the section's page or one under it. */
export const inSection = (pathname: string, to: string): boolean => pathname === to || pathname.startsWith(`${to}/`);
