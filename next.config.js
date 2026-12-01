import {
  cpSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readlinkSync,
  realpathSync,
  renameSync,
  rmSync,
  statSync,
  symlinkSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs';
import { basename, dirname, isAbsolute, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createMDX } from 'fumadocs-mdx/next';
import { PHASE_DEVELOPMENT_SERVER } from 'next/constants.js';
import { docsDirectory, siteId } from './lib/profiles.ts';

const websiteDir = fileURLToPath(new URL('./', import.meta.url));
const exportRoot = fileURLToPath(new URL('../', import.meta.url));
const copyMarker = '.kodeblox-dev-docs';

/** @param {string} docsDir */
function linkExportAssets(docsDir) {
  const publicPath = resolve(websiteDir, 'public');
  const profilePublic = realpathSync(resolve(docsDir, 'public'));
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
  const isDev = phase === PHASE_DEVELOPMENT_SERVER;
  const copiedDocs = copyDocs(websiteDir, profile, isDev ? 'dev' : 'build');

  if (!isDev) {
    linkExportAssets(copiedDocs);
    return createMDX()({ output: 'export', turbopack: { root: exportRoot }, reactStrictMode: true });
  }

  const outDir = `.source/${profile}`;
  const sourceEntry = `./${outDir}/server.ts`;

  return createMDX({ configPath: 'source.dev.config.ts', outDir })({
    distDir: `.next-local/${profile}`,
    pageExtensions: ['dev.ts', 'mdx', 'md', 'jsx', 'js', 'tsx', 'ts'],
    turbopack: {
      root: websiteDir,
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

function readDocsDirectory(websiteDir, profile, mode) {
  const localConfigPath = resolve(websiteDir, 'docs.local.json');
  const hasLocalConfig = lstatSync(localConfigPath, { throwIfNoEntry: false }) !== undefined;
  if (!hasLocalConfig && mode === 'dev') {
    throw new Error(`Create ${localConfigPath} from docs.local.example.json and set the ${profile} docs path.`);
  }

  const configPath = hasLocalConfig ? localConfigPath : resolve(websiteDir, 'docs.prod.json');
  let mappings;
  try {
    mappings = JSON.parse(readFileSync(configPath, 'utf8').replace(/^\uFEFF/, ''));
  } catch (error) {
    if (error instanceof SyntaxError) throw new Error(`${configPath} must contain valid JSON.`, { cause: error });
    throw error;
  }

  const mapping = mappings?.[profile];
  if (typeof mapping !== 'string' || !mapping.trim()) {
    throw new Error(`Set the ${profile} entry in ${configPath} to its docs directory.`);
  }

  const directory = resolve(websiteDir, mapping);
  if (!statSync(directory, { throwIfNoEntry: false })?.isDirectory()) {
    throw new Error(
      `The ${profile} entry in ${configPath} must point to an existing docs directory. Resolved ${directory}.`,
    );
  }
  return directory;
}

function contains(directory, path) {
  const fromDirectory = relative(directory, path);
  return !isAbsolute(fromDirectory) && fromDirectory !== '..' && !fromDirectory.startsWith(`..${sep}`);
}

function removeGeneratedDirectory(directory, parentDir) {
  if (!lstatSync(directory).isDirectory() || relative(parentDir, realpathSync(directory)) !== basename(directory)) {
    throw new Error(`Expected a generated docs directory within ${parentDir}. Found ${directory}.`);
  }
  rmSync(directory, { recursive: true });
}

/**
 * @param {string} websiteDir
 * @param {ReturnType<typeof siteId>} profile
 * @param {'dev' | 'build'} mode
 */
function copyDocs(websiteDir, profile, mode) {
  const root = realpathSync(websiteDir);
  const mappedDirectory = readDocsDirectory(root, profile, mode);
  const source = realpathSync(mappedDirectory);
  const destination = resolve(root, docsDirectory(mode, profile));
  const parentDir = dirname(destination);

  const parent = lstatSync(parentDir, { throwIfNoEntry: false });
  if (parent && !parent.isDirectory()) {
    throw new Error(`Move ${parentDir} so Next.js can create its local docs directory.`);
  }
  if (contains(source, parentDir) || contains(destination, source) || contains(destination, mappedDirectory)) {
    throw new Error(`Choose a docs source outside the generated copy at ${destination}.`);
  }

  mkdirSync(parentDir, { recursive: true });
  const staging = mkdtempSync(resolve(parentDir, `.${basename(destination)}-`));
  try {
    cpSync(source, staging, { recursive: true, verbatimSymlinks: true });
    writeFileSync(resolve(staging, copyMarker), '', { flag: 'wx' });

    const existing = lstatSync(destination, { throwIfNoEntry: false });
    if (mode === 'dev' && existing?.isSymbolicLink()) {
      // Older dev runs placed a junction here.
      unlinkSync(destination);
    } else if (existing) {
      if (
        !existing.isDirectory() ||
        !lstatSync(resolve(destination, copyMarker), { throwIfNoEntry: false })?.isFile()
      ) {
        throw new Error(`Move ${destination} so Next.js can install its generated docs copy.`);
      }
      removeGeneratedDirectory(destination, parentDir);
    }

    renameSync(staging, destination);
  } finally {
    if (lstatSync(staging, { throwIfNoEntry: false })) removeGeneratedDirectory(staging, parentDir);
  }

  return destination;
}
