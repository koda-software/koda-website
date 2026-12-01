import 'server-only';

import { cookies } from 'next/headers';

import { getDeveloperConfig } from './config';
import { readSession, sessionCookieName, type DeveloperSession } from './session';

export { gatedHeaders } from './session';

/** The visitor's portal session, or null (no cookie, a bad one, or the portal not configured). */
export async function currentDeveloperSession(): Promise<DeveloperSession | null> {
  const config = getDeveloperConfig();

  if (!config) return null;

  const store = await cookies();

  return readSession(store.get(sessionCookieName)?.value, config.sessionSecret);
}
