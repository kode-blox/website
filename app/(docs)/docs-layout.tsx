'use client';

import { useParams } from 'next/navigation';
import { DocsLayout as FumadocsLayout, type DocsLayoutProps } from 'fumadocs-ui/layouts/docs';

interface Props extends DocsLayoutProps {
  pageSlugs: string[];
}

export function DocsLayout({ children, pageSlugs, ...props }: Props) {
  const { slug } = useParams<{ slug?: string[] }>();

  // The catch-all route can keep this layout mounted around the root 404.
  if (!slug || !pageSlugs.includes(slug.join('/'))) {
    return children;
  }

  return <FumadocsLayout {...props}>{children}</FumadocsLayout>;
}
