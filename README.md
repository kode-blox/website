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

Open [the local docs](http://localhost:3000). Keep Markdown, MDX, and `meta.json` directly under the project's `docs/`, with subdirectories for nested pages. Keep static assets in `docs/public/`. Next links the ignored root `public/` directory to the selected project's assets.

Use root-relative URLs such as `/architecture` for links between published docs pages. The same URLs work in the rendered site and the served Markdown export.

Use one active profile per checkout. Stop dev before switching profiles, type-checking, or building because these commands share `public/`, `.source/`, and `.next/`.

```console
npm run lint
npm run types:check
npm run build
npm start
```

`npm start` serves the latest static export from `out/`. Each build replaces that export with the selected site's output.

## CI and delivery

The [CI/CD pipeline](.github/workflows/pipeline.yaml) validates the selected sites independently. A shared website build or delivery change selects all three. **Run workflow** selects one environment or `all` directly.

The build stage checks formatting, lint, types, and the static export for each selected site. Normal website and manual runs check out the project's default branch. A source dispatch checks out its `after` commit. Pushes, source dispatches, and manual runs from `main` publish after all selected builds pass, using the exact docs commit each build checked out. Each image goes to `ghcr.io/kode-blox/website/<site>` with the tag `build-<website-sha>-<docs-sha>`. Landscape updates start after all selected images publish successfully. Delivery completes at the GitOps commit.

Publishing queues by site. Landscape tag updates share a queue across website runs. The queues order jobs by when they arrive, so an older run can reach Deploy after a newer one. Other repositories have their own GitHub Actions queues.

Set `GITOPS_APP_CLIENT_ID` as a repository variable and `GITOPS_APP_PRIVATE_KEY` as a repository secret.

Set the repository variable `GITOPS_ENVIRONMENT_PREFIX` to `hetzner-fsn1-dc4-prod`. Deploy appends `/docs` to select the Landscape environment and uses the selected GitHub Environment name as the chart name.

Configure the following GitHub Environments with `main` as the deployment branch.

| Environment  | `SITE_URL`                        | `SITE_TITLE`    | `SITE_DESCRIPTION`                                         |
| ------------ | --------------------------------- | --------------- | ---------------------------------------------------------- |
| `golfs`      | `https://golfs.kodeblox.com`      | GOLFS Docs      | Documentation for the GOLFS Git LFS server                 |
| `kflared`    | `https://kflared.kodeblox.com`    | KFlared Docs    | Documentation for the KFlared Cloudflare Tunnel controller |
| `autodidact` | `https://autodidact.kodeblox.com` | AutoDidact Docs | Documentation for the AutoDidact course reader             |

### First publish and cutover

1. Publish the initial images outside the delivery pipeline using the project's `docs/` as the `project-docs` build context and the [Publish tag format](.github/workflows/prepare-documentation.yaml). For a command-line publish, set the `org.opencontainers.image.source` label to `https://github.com/kode-blox/website`. Confirm the new packages are linked to the website repository and grant it Actions write access if needed. [GHCR publishing and labels](https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-container-registry#pushing-container-images)
2. Make the packages public for anonymous pulls or set up authenticated pulls. Verify that Landscape can pull each exact new tag. [GHCR visibility and access](https://docs.github.com/en/packages/learn-github-packages/configuring-a-packages-access-control-and-visibility#about-setting-visibility-and-access-permissions-for-packages)
3. Pause the project-level docs publishers and let in-flight deliveries finish. Switch each chart's `staticSites.image.repository` and `staticSites.image.tag` together in a single Landscape commit. Run the website delivery pipeline after that commit lands.

### Source repository dispatch

The source-side workflow notifies the website on pushes to the project's default branch that match `docs/**`. The website workflow must be present on its default branch, `main`. Send a [repository dispatch](https://docs.github.com/en/rest/repos/repos#create-a-repository-dispatch-event) to `POST /repos/kode-blox/website/dispatches` with this body.

```json
{
  "event_type": "docs-source-push",
  "client_payload": {
    "project": "golfs",
    "before": "<source push before SHA>",
    "after": "<source push after SHA>"
  }
}
```

Use `golfs`, `kflared`, or `autodidact` and the full SHAs from that push. The website compares the two commits in the corresponding canonical repo and selects the site if `docs/` changed. The GitHub App installation token used to send the event needs **Contents: write** on the website repository. Source-side dispatch and App access still need configuration.
