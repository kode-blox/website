import { docsDirectory } from './lib/profiles';
import { createDocsCollection } from './source.shared';

export const docs = createDocsCollection(docsDirectory('build'));
