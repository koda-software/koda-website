import { jwtVerify, SignJWT } from 'jose';

import type { TicketClaims } from './ticket';
import { validScopes } from './ticket';

export const sessionCookieName = 'opero_developer';
export const sessionTtlSeconds = 7 * 24 * 60 * 60;
const sessionType = 'opero-developer-session+jwt';

export type DeveloperSession = {
  cus: string;
  lic: string;
  scopes: string[];
  exp: number;
};

/** `httpOnly`, `Secure`, `SameSite=Lax`, `Path=/docs`, 7 days: the contract's cookie. */
export const sessionCookieOptions = {
  httpOnly: true,
  secure: true,
  sameSite: 'lax' as const,
  path: '/docs',
  maxAge: sessionTtlSeconds,
};

/**
 * The session a new ticket opens. The same customer keeps the scopes it already had and gains the
 * ticket's; a ticket for another customer replaces the session. An expired or invalid session counts
 * as none (`existing` is null).
 */
export function mergeSession(
  existing: DeveloperSession | null,
  ticket: TicketClaims,
): Pick<DeveloperSession, 'cus' | 'lic' | 'scopes'> {
  if (existing && existing.cus === ticket.cus) {
    return { cus: ticket.cus, lic: ticket.lic, scopes: [...new Set([...existing.scopes, ...ticket.scopes])].sort() };
  }

  return { cus: ticket.cus, lic: ticket.lic, scopes: [...ticket.scopes].sort() };
}

export async function signSession(
  session: Pick<DeveloperSession, 'cus' | 'lic' | 'scopes'>,
  secret: Uint8Array,
  now: Date = new Date(),
): Promise<string> {
  const iat = Math.floor(now.getTime() / 1000);

  return new SignJWT({ cus: session.cus, lic: session.lic, scopes: session.scopes })
    .setProtectedHeader({ alg: 'HS256', typ: sessionType })
    .setIssuedAt(iat)
    .setExpirationTime(iat + sessionTtlSeconds)
    .sign(secret);
}

/** The session in a cookie value, or null when it is missing, forged, malformed or expired. */
export async function readSession(
  token: string | null | undefined,
  secret: Uint8Array,
  currentDate?: Date,
): Promise<DeveloperSession | null> {
  if (!token || token.length > 4096) return null;

  try {
    const { payload } = await jwtVerify(token, secret, {
      algorithms: ['HS256'],
      typ: sessionType,
      requiredClaims: ['exp', 'iat'],
      currentDate,
    });
    const scopes = validScopes(payload.scopes);

    if (typeof payload.cus !== 'string' || typeof payload.lic !== 'string' || !scopes || !payload.exp) return null;

    return { cus: payload.cus, lic: payload.lic, scopes, exp: payload.exp };
  } catch {
    return null;
  }
}

/** Gated responses: never stored by a shared cache, never indexed. */
export const gatedHeaders = {
  'Cache-Control': 'private, no-store',
  'X-Robots-Tag': 'noindex, nofollow',
} as const;

export function hasScope(session: DeveloperSession | null, scope: string): boolean {
  return Boolean(session?.scopes.includes(scope));
}
