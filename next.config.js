import { lstatSync, mkdirSync, readlinkSync, realpathSync, symlinkSync, unlinkSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createMDX } from 'fumadocs-mdx/next';
import { PHASE_DEVELOPMENT_SERVER } from 'next/constants.js';
import { siteId } from './lib/profiles.ts';

const turbopackRoot = fileURLToPath(new URL('../', import.meta.url));

/** @param {ReturnType<typeof siteId>} profile */
function linkDevDocs(profile) {
  const contentDir = fileURLToPath(new URL('./content', import.meta.url));
  const existingContent = lstatSync(contentDir, { throwIfNoEntry: false });
  if (existingContent && !existingContent.isDirectory()) {
    console.warn(`Move ${contentDir} and restart Next.js to show the local docs in the website project.`);
    return;
  }

  const linkPath = resolve(contentDir, profile);
  const projectDocs = realpathSync(new URL(`../${profile}/docs`, import.meta.url));
  mkdirSync(contentDir, { recursive: true });

  let existing = lstatSync(linkPath, { throwIfNoEntry: false });
  if (!existing) {
    try {
      symlinkSync(projectDocs, linkPath, 'junction');
      return;
    } catch (error) {
      if (error.code === 'EPERM' || error.code === 'EACCES') {
        console.warn(`Could not link ${linkPath} (${error.code}). The dev server reads the docs from ${projectDocs}.`);
        return;
      }
      if (error.code !== 'EEXIST') throw error;
      existing = lstatSync(linkPath, { throwIfNoEntry: false });
    }
  }

  if (!existing?.isSymbolicLink() || resolve(contentDir, readlinkSync(linkPath)) !== projectDocs) {
    console.warn(`Move ${linkPath} and restart Next.js to link to ${projectDocs}.`);
  }
}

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

  linkDevDocs(profile);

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
