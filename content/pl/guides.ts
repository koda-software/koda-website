import type { ToolLink } from "@/components/layout/ToolPage";
import { articlePath, blogIndexPath } from "@/lib/blog/routes";
import type { FeatureKey } from "@/lib/i18n/features";

/**
 * Blog guides each feature page links to. The feature pages have no inline links in their copy,
 * so this strip is how they pass authority to the guides that rank for the "how to" phrases.
 * The articles live in Opero: check that a slug is published before adding it here.
 */
const guidesByFeature: Partial<Record<FeatureKey, ToolLink[]>> = {
  documents: [
    {
      href: articlePath("pl", "wdrozenie-elektronicznego-obiegu-dokumentow"),
      label: "Wdrożenie elektronicznego obiegu dokumentów",
      description: "Siedem etapów, harmonogram pierwszego obiegu, lista kontrolna i składniki kosztu.",
    },
    {
      href: articlePath("pl", "obieg-dokumentow-w-firmie"),
      label: "Obieg dokumentów w firmie",
      description: "Rejestracja pism, akceptacje i terminy: jak działa elektroniczny obieg dokumentów.",
    },
  ],
};

export function featureGuideLinks(feature: FeatureKey): ToolLink[] {
  return guidesByFeature[feature] ?? [];
}

export const guidesStripLabels = {
  title: "Poradniki do tego tematu",
  all: "Wszystkie artykuły",
  allHref: blogIndexPath("pl"),
};
