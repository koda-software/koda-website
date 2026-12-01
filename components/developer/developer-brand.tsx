import Image from 'next/image';

import { docsBasePath } from '@/lib/docs/site';

/** "Opero Developer": the product mark with the portal's own badge, so it never reads as the product docs. */
export function DeveloperBrand() {
  return (
    <span className="flex min-w-0 items-center gap-2">
      <span className="sr-only">Opero Developer</span>
      <span aria-hidden="true" className="relative block h-7 w-[92px] shrink-0">
        <Image
          src={`${docsBasePath}/_assets/branding/opero-logo.svg`}
          alt=""
          width={739}
          height={224}
          className="h-full w-full object-contain dark:hidden"
          priority
        />
        <Image
          src={`${docsBasePath}/_assets/branding/opero-logo-white.svg`}
          alt=""
          width={739}
          height={224}
          className="hidden h-full w-full object-contain dark:block"
          priority
        />
      </span>
      <span
        aria-hidden="true"
        className="rounded bg-fd-primary px-1.5 py-0.5 text-[10px] font-semibold uppercase leading-none tracking-wide text-fd-primary-foreground"
      >
        Developer
      </span>
    </span>
  );
}
