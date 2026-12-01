import { isLocale, type Locale } from '@/lib/i18n/config';

export const portalSegment = 'developer';
/** Path segments under /docs/{locale}/developer that are routes, not sections. */
export const reservedSegments = new Set(['access']);
/** The gated asset route (D14), outside the locale so one file serves both languages. */
export const assetBasePath = '/docs/developer/_assets';

export function portalHomePath(locale: Locale): string {
  return `/docs/${locale}/${portalSegment}`;
}

export function sectionPath(locale: Locale, section: string): string {
  return `${portalHomePath(locale)}/${section}`;
}

const portalPathPattern = /^\/docs\/(en|pl)\/developer(?:\/[a-z0-9-]+)*\/?(?:#[A-Za-z0-9_-]*)?$/;

/**
 * Where the access route sends the browser after a ticket: `next` when it is a page of the portal
 * (`/docs/{en,pl}/developer/...`), else the portal home. Only lowercase path segments and an
 * optional fragment pass, so no other host, scheme, `..`, backslash, encoded character or query
 * gets through, and never the access route itself.
 */
export function safeNextPath(next: string | null | undefined, locale: Locale): string {
  if (!next || next.length > 512 || !portalPathPattern.test(next)) return portalHomePath(locale);

  const segments = next.split('#')[0].split('/').filter(Boolean);

  if (segments[3] && reservedSegments.has(segments[3])) return portalHomePath(locale);

  return next;
}

export type PortalPath = { locale: Locale; section?: string; rest: string[] };

/** Splits /docs/{locale}/developer/{section}/{...rest}; null outside the portal. */
export function parsePortalPath(pathname: string): PortalPath | null {
  const segments = pathname.split('/').filter(Boolean);

  const locale = segments[1] ?? '';

  if (segments[0] !== 'docs' || segments[2] !== portalSegment || !isLocale(locale)) return null;

  return { locale, section: segments[3], rest: segments.slice(4) };
}

/** Which scopes this browser holds, for the locked/unlocked badges on static pages. */
export const sessionStatusPath = '/docs/developer/session';
