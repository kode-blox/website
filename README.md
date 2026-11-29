# KodeBlox

One Next.js and Fumadocs app builds a standalone docs site for each project. Each project owns its Markdown, sidebar metadata, and public assets.

| Site                                               | `DOCS_SITE`  |
| -------------------------------------------------- | ------------ |
| [GOLFS Docs](https://golfs.kodeblox.com)           | `golfs`      |
| [KFlared Docs](https://kflared.kodeblox.com)       | `kflared`    |
| [AutoDidact Docs](https://autodidact.kodeblox.com) | `autodidact` |

## Local development

Use npm and the Node.js version in `.nvmrc`. Keep the selected project checkout next to `website`, as under `I:\Personal\kodeblox`. Set `DOCS_SITE` in your shell, IDE run configuration, or root `.env.local` file. For example, put `DOCS_SITE=golfs` in `.env.local`.

```console
npm ci
npm run dev
```

Open [the local docs](http://localhost:3000). Edit pages and `meta.json` in the project's `docs/content/docs/` and assets in its `docs/public/`. Next links the ignored root `public/` directory to the selected project's assets.

Use root-relative URLs such as `/architecture` for links between published docs pages. The same URLs work in the rendered site and the served Markdown export.

Use one active profile per checkout. Stop dev before switching profiles, type-checking, or building because these commands share `public/`, `.source/`, and `.next/`.

```console
npm run lint
npm run types:check
npm run build
npm start
```

`npm start` serves the latest static export from `out/`. Each build replaces that export with the selected site's output.

## CI

The [validation workflow](.github/workflows/docs.yaml) builds each profile in a separate job with its project checkout. It takes the docs from each project's default branch. Run it manually to validate source changes between website commits.
