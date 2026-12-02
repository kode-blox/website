interface SiteProfile {
  name: string;
  description: string;
  url: string;
  startPage: string;
  architecturePage: string;
}

const profiles = {
  golfs: {
    name: 'GOLFS Docs',
    description: 'Documentation for the GOLFS Git LFS server.',
    url: 'https://golfs.kodeblox.com',
    startPage: '/installation',
    architecturePage: '/architecture',
  },
  kflared: {
    name: 'KFlared Docs',
    description: 'Documentation for the KFlared Gateway controller for Cloudflare Tunnel.',
    url: 'https://kflared.kodeblox.com',
    startPage: '/installation',
    architecturePage: '/architecture',
  },
  autodidact: {
    name: 'AutoDidact Docs',
    description: 'Documentation for the AutoDidact course reader.',
    url: 'https://autodidact.kodeblox.com',
    startPage: '/self-hosting',
    architecturePage: '/architecture',
  },
} satisfies Record<string, SiteProfile>;

export function siteId(): keyof typeof profiles {
  const value = process.env.DOCS_SITE;
  if (value && Object.hasOwn(profiles, value)) {
    return value as keyof typeof profiles;
  }
  throw new Error('Set DOCS_SITE to one of: ' + Object.keys(profiles).join(', '));
}

export function docsDirectory(mode: 'dev' | 'build', profile = siteId()) {
  return mode === 'dev' ? `content/${profile}` : `.source/build-${profile}`;
}

export function getSiteProfile(): SiteProfile {
  return profiles[siteId()];
}
