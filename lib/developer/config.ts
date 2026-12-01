/**
 * Environment for the developer portal's access check (plan: opero/extensions/
 * extensions-developer-portal-plan.md, "Contract between the repositories").
 *
 * - HUB_JWKS_URL: Hub's `/.well-known/koda-developer-keys.json` (DEVELOPER_ACCESS keys only).
 * - HUB_ISSUER: the `iss` Hub signs tickets with.
 * - DEVELOPER_SESSION_SECRET: HS256 key of the `opero_developer` cookie, at least 32 characters.
 *
 * Without them the gated sections stay locked for everyone (fail closed); nothing else breaks.
 */
export type DeveloperConfig = {
  jwksUrl: URL;
  issuer: string;
  sessionSecret: Uint8Array;
};

export type DeveloperConfigResult =
  | { ok: true; config: DeveloperConfig }
  | { ok: false; problems: string[] };

export const minSessionSecretLength = 32;

export function readDeveloperConfig(env: Record<string, string | undefined>): DeveloperConfigResult {
  const problems: string[] = [];
  const jwks = env.HUB_JWKS_URL?.trim();
  const issuer = env.HUB_ISSUER?.trim();
  const secret = env.DEVELOPER_SESSION_SECRET?.trim();
  let jwksUrl: URL | undefined;

  if (!jwks) {
    problems.push('HUB_JWKS_URL is not set');
  } else {
    try {
      jwksUrl = new URL(jwks);
      if (jwksUrl.protocol !== 'https:' && jwksUrl.protocol !== 'http:') throw new Error('protocol');
    } catch {
      problems.push('HUB_JWKS_URL is not an http(s) URL');
    }
  }

  if (!issuer) problems.push('HUB_ISSUER is not set');

  if (!secret) {
    problems.push('DEVELOPER_SESSION_SECRET is not set');
  } else if (secret.length < minSessionSecretLength) {
    problems.push(`DEVELOPER_SESSION_SECRET is shorter than ${minSessionSecretLength} characters`);
  }

  if (problems.length || !jwksUrl || !issuer || !secret) return { ok: false, problems };

  return { ok: true, config: { jwksUrl, issuer, sessionSecret: new TextEncoder().encode(secret) } };
}

let cached: DeveloperConfigResult | undefined;
let loggedProblems = false;

/** The process's config, read once. Logs once why the gated sections are locked. */
export function getDeveloperConfig(): DeveloperConfig | null {
  cached ??= readDeveloperConfig(process.env);

  if (cached.ok) return cached.config;

  if (!loggedProblems) {
    loggedProblems = true;
    const message = `[developer portal] Gated sections are locked for everyone: ${cached.problems.join('; ')}.`;

    if (process.env.NODE_ENV === 'production') {
      console.error(message);
    } else {
      console.warn(
        `${message} To try access locally, set HUB_JWKS_URL (e.g. http://localhost:3100/.well-known/koda-developer-keys.json), HUB_ISSUER and DEVELOPER_SESSION_SECRET in .env.local.`,
      );
    }
  }

  return null;
}
