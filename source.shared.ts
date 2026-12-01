import { defineDocs } from 'fumadocs-mdx/config';

export function createDocsCollection(dir: string) {
  return defineDocs({
    dir,
    docs: {
      files: ['**/*.{md,mdx}', '!public/**'],
      postprocess: { includeProcessedMarkdown: true },
    },
    meta: { files: ['**/meta.json', '!public/**'] },
  });
}
