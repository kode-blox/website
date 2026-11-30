import { lstatSync, readlinkSync, realpathSync, symlinkSync, unlinkSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createMDX } from 'fumadocs-mdx/next';
import { PHASE_DEVELOPMENT_SERVER } from 'next/constants.js';
import { siteId } from './lib/profiles.ts';

const turbopackRoot = fileURLToPath(new URL('../', import.meta.url));

/** @param {ReturnType<typeof siteId>} profile */
function linkExportAssets(profile) {
  const publicPath = fileURLToPath(new URL('./public', import.meta.url));
  const profilePublic = realpathSync(new URL(`../${profile}/docs/public`, import.meta.url));
  const existing = lstatSync(publicPath, { throwIfNoEntry: false });

  if (existing && !existing.isSymbolicLink()) {
    throw new Error('Move the old generated root public directory so Next can link the selected project assets.');
  }

  if (!existing || readlinkSync(publicPath) !== profilePublic) {
    if (existing) unlinkSync(publicPath);
    symlinkSync(profilePublic, publicPath, 'junction');
  }
}

/** @param {string} phase */
export default function config(phase) {
  const profile = siteId();
  const turbopack = { root: turbopackRoot };

  if (phase !== PHASE_DEVELOPMENT_SERVER) {
    linkExportAssets(profile);
    return createMDX()({ output: 'export', turbopack, reactStrictMode: true });
  }

  const outDir = `.source/${profile}`;
  const sourceEntry = `./${outDir}/server.ts`;

  return createMDX({ outDir })({
    distDir: `.next-local/${profile}`,
    pageExtensions: ['dev.ts', 'mdx', 'md', 'jsx', 'js', 'tsx', 'ts'],
    turbopack: {
      ...turbopack,
      resolveAlias: { '@/.source/server': sourceEntry },
    },
    webpack(config) {
      config.resolve.alias['@/.source/server'] = fileURLToPath(new URL(sourceEntry, import.meta.url));
      return config;
    },
    experimental: { strictRouteTypes: true },
    reactStrictMode: true,
  });
}
