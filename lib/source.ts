import { llms, loader } from 'fumadocs-core/source';
import { docs } from '@/.source/server';
import { docsRoute } from '@/lib/shared';

// See https://fumadocs.dev/docs/headless/source-api for more info
export const source = loader({
  baseUrl: docsRoute,
  source: docs.toFumadocsSource(),
  plugins: [],
});

export const docsLlms = llms(source, {
  renderPage: async (page) => {
    return `# ${page.data.title} (${page.url})

${await page.data.getText('processed')}`;
  },
});
