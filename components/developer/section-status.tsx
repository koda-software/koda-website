'use client';

import { Lock, LockOpen } from 'lucide-react';
import { useEffect, useState } from 'react';

import { sessionStatusPath } from '@/lib/developer/paths';

/**
 * A section's state for this visitor. Static pages cannot read the httpOnly session cookie, so this
 * asks the session route (no-store) which scopes the browser holds; until it answers, a gated section
 * shows as locked.
 */
export function SectionStatus({
  scope,
  labels,
}: {
  scope: string | null;
  labels: { locked: string; unlocked: string; public: string };
}) {
  const open = useHeldScopes()?.includes(scope ?? '') ?? false;

  if (!scope) {
    return <Badge tone="open" icon={<LockOpen className="size-3.5" aria-hidden />} label={labels.public} />;
  }

  return open ? (
    <Badge tone="open" icon={<LockOpen className="size-3.5" aria-hidden />} label={labels.unlocked} />
  ) : (
    <Badge tone="locked" icon={<Lock className="size-3.5" aria-hidden />} label={labels.locked} />
  );
}

function Badge({ tone, icon, label }: { tone: 'open' | 'locked'; icon: React.ReactNode; label: string }) {
  return (
    <span
      className={
        tone === 'open'
          ? 'inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-xs font-medium text-emerald-700 dark:text-emerald-300'
          : 'inline-flex items-center gap-1 rounded-full bg-fd-muted px-2 py-0.5 text-xs font-medium text-fd-muted-foreground'
      }
    >
      {icon}
      {label}
    </span>
  );
}

let request: Promise<string[]> | undefined;

function useHeldScopes(): string[] | undefined {
  const [scopes, setScopes] = useState<string[]>();

  useEffect(() => {
    let active = true;

    request ??= fetch(sessionStatusPath, { cache: 'no-store', credentials: 'same-origin' })
      .then((response) => (response.ok ? response.json() : { scopes: [] }))
      .then((body: { scopes?: unknown }) =>
        Array.isArray(body.scopes) ? body.scopes.filter((s): s is string => typeof s === 'string') : [],
      )
      .catch(() => []);
    request.then((held) => {
      if (active) setScopes(held);
    });

    return () => {
      active = false;
    };
  }, []);

  return scopes;
}
