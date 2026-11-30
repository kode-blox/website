import { defineDocs } from 'fumadocs-mdx/config';
import { siteId } from './lib/profiles';

export const docs = defineDocs({
  dir: `../${siteId()}/docs`,
  docs: {
    files: ['**/*.{md,mdx}', '!public/**'],
    postprocess: { includeProcessedMarkdown: true },
  },
  meta: { files: ['**/meta.json', '!public/**'] },
});
