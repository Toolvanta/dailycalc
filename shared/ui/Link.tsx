import type { AnchorHTMLAttributes } from "react";

/**
 * Plain anchor used instead of next/link. The site is a static export of small
 * independent pages, so client-side routing buys little and next/link adds
 * several KB of first-load JS to every route.
 */
export function Link(props: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; prefetch?: boolean }) {
  const { prefetch: _prefetch, ...rest } = props;
  void _prefetch;
  return <a {...rest} />;
}
