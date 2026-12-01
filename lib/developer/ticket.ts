import { createRemoteJWKSet, jwtVerify, type JWTVerifyGetKey } from 'jose';

/** Fixed by the cross-repo contract; a change here is a change in Hub and Opero too. */
export const ticketType = 'opero-developer-access+jwt';
export const ticketAudience = 'kodasoft.pl/docs/developer';
export const ticketClockToleranceSeconds = 60;
export const ticketLifetimeSeconds = 300;
export const scopePattern = /^[a-z][a-z0-9-]{0,39}$/;
/** A compact EdDSA JWS with these claims is well under 2 KB; anything larger is not a ticket. */
const maxTicketLength = 4096;
const maxScopes = 10;
const maxIdLength = 128;

export type TicketClaims = {
  cus: string;
  lic: string;
  scopes: string[];
};

/**
 * Verifies a Hub ticket: EdDSA signature by a key in the developer key set, `typ`, `iss`, `aud`,
 * `exp` and `iat` (60 s leeway), and the customer, licence and a non-empty list of valid scopes.
 * Returns null for anything else; it never throws.
 */
export async function verifyTicket(
  ticket: string | null | undefined,
  keys: JWTVerifyGetKey,
  options: { issuer: string; currentDate?: Date },
): Promise<TicketClaims | null> {
  if (!ticket || ticket.length > maxTicketLength) return null;

  try {
    const { payload } = await jwtVerify(ticket, keys, {
      algorithms: ['EdDSA'],
      typ: ticketType,
      issuer: options.issuer,
      audience: ticketAudience,
      clockTolerance: ticketClockToleranceSeconds,
      // Hub issues tickets for 5 minutes; one that claims longer, or an `iat` in the future, is refused.
      maxTokenAge: ticketLifetimeSeconds,
      requiredClaims: ['exp', 'iat', 'sub'],
      currentDate: options.currentDate,
    });

    const cus = boundedId(payload.cus);
    const lic = boundedId(payload.lic);
    const scopes = validScopes(payload.scopes);

    if (!cus || !lic || !scopes) return null;

    return { cus, lic, scopes };
  } catch {
    return null;
  }
}

function boundedId(value: unknown): string | null {
  return typeof value === 'string' && value.length > 0 && value.length <= maxIdLength ? value : null;
}

/** A non-empty, de-duplicated, sorted list of scope names, or null. */
export function validScopes(value: unknown): string[] | null {
  if (!Array.isArray(value) || value.length === 0 || value.length > maxScopes) return null;
  if (!value.every((scope) => typeof scope === 'string' && scopePattern.test(scope))) return null;

  return [...new Set(value as string[])].sort();
}

const keySets = new Map<string, JWTVerifyGetKey>();

/** Hub's developer key set, fetched on demand and cached by jose (10 minutes, refetched on an unknown kid). */
export function hubKeySet(url: URL): JWTVerifyGetKey {
  let keySet = keySets.get(url.href);

  if (!keySet) {
    keySet = createRemoteJWKSet(url, { timeoutDuration: 5_000, cooldownDuration: 30_000, cacheMaxAge: 600_000 });
    keySets.set(url.href, keySet);
  }

  return keySet;
}
