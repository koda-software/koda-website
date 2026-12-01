import extensions from '@/content/developer/en/extensions/meta.json';

/**
 * Every portal section and the scope its meta.json declares (D6): `null` is public. Read from the
 * English meta.json; `sections.test.ts` checks that this list matches the folders and that the
 * Polish meta.json declares the same scope. The proxy imports this, so it stays free of MDX.
 */
export const developerSections: Record<string, { scope: string | null }> = {
  extensions: { scope: scopeOf(extensions) },
};

function scopeOf(meta: { scope?: string }): string | null {
  return meta.scope ?? null;
}

/** The section's scope, `null` for a public section, `undefined` for no such section. */
export function sectionScope(section: string): string | null | undefined {
  return Object.hasOwn(developerSections, section) ? developerSections[section].scope : undefined;
}

export function isGatedPath(section: string | undefined, rest: string[]): boolean {
  return Boolean(section && rest.length > 0 && sectionScope(section));
}
