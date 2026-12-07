import type { AnchorHTMLAttributes } from "react";

type SiteRouteLinkProps = AnchorHTMLAttributes<HTMLAnchorElement>;

/* These routes are served by Express, so they need a full document navigation. */
export function SiteRouteLink(props: SiteRouteLinkProps) {
  return <a {...props} />;
}
