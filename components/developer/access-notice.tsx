'use client';

import { useSearchParams } from 'next/navigation';

/**
 * The notice for `?access=invalid` (a refused ticket, on the portal home) and `?access=locked` (a
 * gated page without the scope, on the section landing). Read on the client so the page stays static.
 */
export function AccessNotice({ messages }: { messages: { invalid: string; locked: string } }) {
  const access = useSearchParams().get('access');
  const message = access === 'invalid' ? messages.invalid : access === 'locked' ? messages.locked : null;

  if (!message) return null;

  return (
    <div
      role="status"
      className="not-prose mb-6 rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-fd-foreground"
    >
      {message}
    </div>
  );
}
