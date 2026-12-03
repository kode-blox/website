import { source } from '@/lib/source';
import { baseOptions } from '@/lib/layout.shared';
import { DocsLayout } from './docs-layout';

export default function Layout({ children }: LayoutProps<'/'>) {
  const pageSlugs = source.getPages().map(({ slugs }) => {
    return slugs.join('/');
  });

  return (
    <DocsLayout tree={source.getPageTree()} pageSlugs={pageSlugs} {...baseOptions()}>
      {children}
    </DocsLayout>
  );
}
