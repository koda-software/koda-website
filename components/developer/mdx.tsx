import type { ComponentProps } from 'react';
import type { MDXComponents } from 'mdx/types';

import { getMDXComponents } from '@/components/docs/mdx';

/**
 * The product docs' MDX components, with images as plain <img>: the portal's screenshots come from
 * the gated asset route, so they carry no build-time size and must not go through next/image.
 */
export function getDeveloperMDXComponents(components?: MDXComponents) {
  return getMDXComponents({
    img: ({ alt, ...props }: ComponentProps<'img'>) => (
      // eslint-disable-next-line @next/next/no-img-element
      <img alt={alt ?? ''} loading="lazy" decoding="async" className="rounded-lg border" {...props} />
    ),
    ...components,
  });
}
