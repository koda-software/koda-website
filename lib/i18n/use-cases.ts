/**
 * The use-case pages ("Zastosowania") are Polish only for now, like the glossary, so they have
 * one base path rather than a slug per locale. The slugs are frozen once a page ships: see the
 * vault's website/use-case-pages-plan.md for the full list.
 */
export const useCasesBasePath = "/pl/zastosowania";

export function pathOfUseCase(slug: string): string {
  return `${useCasesBasePath}/${slug}`;
}
