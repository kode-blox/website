import { lstatSync, readlinkSync, realpathSync, symlinkSync, unlinkSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createMDX } from 'fumadocs-mdx/next';
import { PHASE_DEVELOPMENT_SERVER } from 'next/constants.js';
import { siteId } from './lib/profiles.ts';

const publicPath = fileURLToPath(new URL('./public', import.meta.url));
const profilePublic = realpathSync(new URL(`../${siteId()}/docs/public`, import.meta.url));
const existing = lstatSync(publicPath, { throwIfNoEntry: false });

if (existing && !existing.isSymbolicLink()) {
  throw new Error('Move the old generated root public directory so Next can link the selected project assets.');
}

if (!existing || readlinkSync(publicPath) !== profilePublic) {
  if (existing) unlinkSync(publicPath);
  symlinkSync(profilePublic, publicPath, 'junction');
}

const withMDX = createMDX();

/** @param {string} phase */
export default function config(phase) {
  return withMDX({
    output: phase === PHASE_DEVELOPMENT_SERVER ? undefined : 'export',
    turbopack: { root: fileURLToPath(new URL('../', import.meta.url)) },
    reactStrictMode: true,
  });
}
