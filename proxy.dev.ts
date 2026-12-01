import { openAsBlob } from 'node:fs';
import { realpath, stat } from 'node:fs/promises';
import { extname, isAbsolute, relative, resolve, sep } from 'node:path';
import { getContentType } from 'next/dist/server/serve-static';
import { NextResponse, type NextRequest } from 'next/server';
import { docsDirectory } from './lib/profiles';

const projectPublic = resolve(process.cwd(), docsDirectory('dev'), 'public');
const exportPublic = resolve(process.cwd(), 'public');

async function publicFile(directory: string, segments: string[]) {
  try {
    const root = await realpath(directory);
    const path = await realpath(resolve(root, ...segments));
    const fromRoot = relative(root, path);
    if (isAbsolute(fromRoot) || fromRoot === '..' || fromRoot.startsWith(`..${sep}`)) return;

    const info = await stat(path);
    if (info.isFile()) return { path, size: info.size };
  } catch (error) {
    const { code } = error as NodeJS.ErrnoException;
    if (code !== 'ENOENT' && code !== 'ENOTDIR') throw error;
  }
}

export async function proxy(request: NextRequest) {
  if (request.method !== 'GET' && request.method !== 'HEAD') return NextResponse.next();

  let segments: string[];
  try {
    segments = decodeURIComponent(request.nextUrl.pathname).split('/').filter(Boolean);
  } catch {
    return NextResponse.next();
  }

  if (!segments.length || segments.some((part) => part === '.' || part === '..' || /[\\:\0]/.test(part))) {
    return NextResponse.next();
  }

  const file = await publicFile(projectPublic, segments);
  if (!file) {
    // A static build may have left public/ pointing at another profile.
    return (await publicFile(exportPublic, segments)) ? new Response(null, { status: 404 }) : NextResponse.next();
  }

  return new Response(request.method === 'HEAD' ? null : await openAsBlob(file.path), {
    headers: {
      'Cache-Control': 'no-store',
      'Content-Length': String(file.size),
      'Content-Type': getContentType(extname(file.path).slice(1)) ?? 'application/octet-stream',
    },
  });
}

export const config = { matcher: '/((?!_next/).*)' };
