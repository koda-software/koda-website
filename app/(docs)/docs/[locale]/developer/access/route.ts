import { NextResponse, type NextRequest } from 'next/server';

import { getDeveloperConfig } from '@/lib/developer/config';
import { portalHomePath, safeNextPath } from '@/lib/developer/paths';
import { mergeSession, readSession, sessionCookieName, sessionCookieOptions, signSession } from '@/lib/developer/session';
import { hubKeySet, verifyTicket } from '@/lib/developer/ticket';
import { defaultLocale, isLocale, type Locale } from '@/lib/docs/i18n';

export const dynamic = 'force-dynamic';

/**
 * GET /docs/{locale}/developer/access?ticket&next — the portal's door (contract, "Portal access
 * route"). A valid Hub ticket opens or extends the `opero_developer` session and sends the browser to
 * `next` (a portal page only); anything else goes to the portal home with `?access=invalid`. Always a
 * 303, never a 500.
 */
export async function GET(request: NextRequest, { params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : defaultLocale;
  const invalid = () => seeOther(request, `${portalHomePath(locale)}?access=invalid`);

  try {
    const config = getDeveloperConfig();

    if (!config) return invalid();

    const ticket = await verifyTicket(request.nextUrl.searchParams.get('ticket'), hubKeySet(config.jwksUrl), {
      issuer: config.issuer,
    });

    if (!ticket) return invalid();

    const existing = await readSession(request.cookies.get(sessionCookieName)?.value, config.sessionSecret);
    const token = await signSession(mergeSession(existing, ticket), config.sessionSecret);
    const response = seeOther(request, safeNextPath(request.nextUrl.searchParams.get('next'), locale));

    response.cookies.set(sessionCookieName, token, sessionCookieOptions);

    return response;
  } catch (error) {
    console.error('[developer portal] access route failed', error);

    return invalid();
  }
}

function seeOther(request: NextRequest, path: string): NextResponse {
  const response = NextResponse.redirect(new URL(path, request.url), 303);

  response.headers.set('Cache-Control', 'private, no-store');
  // The ticket is in this URL; the next page must not send it on as a referrer.
  response.headers.set('Referrer-Policy', 'no-referrer');

  return response;
}
