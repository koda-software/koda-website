import { assistantPageMarkdown, assistantPageSlugs } from '@/lib/docs/assistant-index';
import { isLocale, locales } from '@/lib/docs/i18n';

export const dynamic = 'force-static';
export const dynamicParams = false;

export function generateStaticParams() {
  return locales.flatMap((locale) => assistantPageSlugs(locale).map((slug) => ({ locale, slug })));
}

export async function GET(_request: Request, { params }: { params: Promise<{ locale: string; slug: string[] }> }) {
  const { locale, slug } = await params;
  const markdown = isLocale(locale) ? await assistantPageMarkdown(locale, slug) : null;
  if (markdown === null) return new Response('Not found', { status: 404 });
  return new Response(markdown, {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      // Not a page for people or search engines.
      'X-Robots-Tag': 'noindex',
    },
  });
}
