import { readFile } from 'node:fs/promises';
import path from 'node:path';

import { currentDeveloperSession, gatedHeaders } from '@/lib/developer/access';
import { assetContentType, assetFilePath } from '@/lib/developer/assets';
import { sectionScope } from '@/lib/developer/sections';
import { hasScope } from '@/lib/developer/session';

export const dynamic = 'force-dynamic';

/**
 * GET /docs/developer/_assets/{section}/{...path} (D14): a gated section's screenshots, from
 * assets/developer outside public/, only for a session holding the section's scope.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ section: string; path: string[] }> }) {
  const { section, path: segments } = await params;
  const scope = sectionScope(section);
  const file = scope === undefined ? null : assetFilePath(path.join(process.cwd(), 'assets/developer'), section, segments);

  if (!file) return new Response('Not found', { status: 404, headers: gatedHeaders });

  if (scope && !hasScope(await currentDeveloperSession(), scope)) {
    return new Response('Forbidden', { status: 403, headers: gatedHeaders });
  }

  try {
    const body = await readFile(file);

    return new Response(new Uint8Array(body), {
      headers: {
        ...gatedHeaders,
        'Content-Type': assetContentType(file),
        'X-Content-Type-Options': 'nosniff',
        'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; sandbox",
      },
    });
  } catch {
    return new Response('Not found', { status: 404, headers: gatedHeaders });
  }
}
