import { defineDocs } from 'fumadocs-mdx/config';
import { siteId } from './lib/profiles';

export const docs = defineDocs({
  dir: `../${siteId()}/docs/content/docs`,
  docs: { postprocess: { includeProcessedMarkdown: true } },
});
