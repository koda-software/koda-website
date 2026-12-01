import { currentDeveloperSession, gatedHeaders } from '@/lib/developer/access';

export const dynamic = 'force-dynamic';

/** Which scopes this browser holds, for the badges on the static portal pages. Nothing personal. */
export async function GET() {
  const session = await currentDeveloperSession();

  return Response.json({ scopes: session?.scopes ?? [] }, { headers: gatedHeaders });
}
