import { NextResponse, type NextRequest } from 'next/server';

import { getDeveloperConfig } from '@/lib/developer/config';
import { parsePortalPath, reservedSegments, sectionPath } from '@/lib/developer/paths';
import { isGatedPath, sectionScope } from '@/lib/developer/sections';
import { gatedHeaders, hasScope, readSession, sessionCookieName } from '@/lib/developer/session';

/**
 * The developer portal's gate (D15). A page inside a section that declares a scope opens only for a
 * session holding that scope; anyone else goes to the section's public landing page with a notice.
 * The gated page and asset routes check again on the server. Runs on Node.js (Next 16 proxy) and only
 * on the portal's paths.
 */
export async function proxy(request: NextRequest) {
  const portal = parsePortalPath(request.nextUrl.pathname);

  if (!portal?.section || reservedSegments.has(portal.section) || !isGatedPath(portal.section, portal.rest)) {
    return NextResponse.next();
  }

  const scope = sectionScope(portal.section) as string;
  const config = getDeveloperConfig();
  const session = config
    ? await readSession(request.cookies.get(sessionCookieName)?.value, config.sessionSecret)
    : null;

  if (hasScope(session, scope)) {
    return NextResponse.next({ headers: gatedHeaders });
  }

  const landing = new URL(`${sectionPath(portal.locale, portal.section)}?access=locked`, request.url);
  const response = NextResponse.redirect(landing, 307);

  response.headers.set('Cache-Control', 'private, no-store');

  return response;
}

export const config = {
  matcher: '/docs/:locale/developer/:path*',
};
