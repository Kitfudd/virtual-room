# Architecture

This document describes how the site is built and how its parts fit together. Some of the decisions and assumptions for the project architecture have been preserved through the [ADRs](adr/README.md). Additionally, the stack, pipeline stages, and roadmap have been logged in the [development plan](plan/development-plan.md) document.

## System context

```mermaid
flowchart LR
    owner(["Owner"]) -- "PRs: code, content, art" --> repo["GitHub repo<br/>Kitfudd/virtual-room"]
    repo --> ci["GitHub Actions<br/>checks, asset build, site build"]
    ci -- "preview per PR" --> preview["Worker Preview<br/>*.workers.dev"]
    ci -- "merge to main" --> prod["Cloudflare Workers<br/>static assets"]
    prod -- "kitfud.com" --> visitor(["Visitor's browser"])
```

The website is a fully static application with no server code, database, or third-party API dependencies at runtime. All pages, content, data, and assets delivered to visitors are generated during the CI build process from version-controlled source code and repository content ([ADR 0001](adr/0001-react-router-framework-mode.md), [ADR 0007](adr/0007-cloudflare-workers-hosting.md)).

## Repository layout

```
app/
  root.tsx           Root layout: 2D nav, skip link, theme, lazy room canvas
  routes.ts          Route table
  routes/            One module per route (loader, meta, component)
  components/        Shared 2D UI
  content/           Content loader and Zod schemas
  store/             Zustand stores
  scene/             R3F canvas, room, interactables, camera rig, the cat
  shaders/           GLSL (later TSL) materials and effects
  styles/            Global stylesheet: design tokens and base styles
content/             MDX by collection: projects/, devlog/, photos/, lab/, log/, pages/
art/                 Blender and texture sources (Git LFS); art/reference/ is private and ignored
tools/               Blender export script, gltf-transform, validator scripts, the JS size report
public/              Static files copied as-is; public/models/ is generated, never committed
docs/                Product, UX, art and planning docs, ADRs
```

## Module boundaries

Each folder under `app/` has one job, and imports flow downward only:

```mermaid
flowchart TD
    routes["routes/ and root.tsx"] --> components["components/"]
    routes --> content["content/"]
    routes --> store["store/"]
    routes -. "React.lazy" .-> scene["scene/"]
    components --> store
    components --> content
    scene --> store
    scene --> shaders["shaders/"]
    scene --> content
```

- Only `scene/` and `shaders/` import `three` or `@react-three/*` to keep three.js out of every content page's bundle (under 150 KB of JS) and to keep renderer code in one place for the WebGPU port ([ADR 0004](adr/0004-webgl-first-webgpu-later.md)).
- `scene/` and `shaders/` are only reached through `React.lazy`.
- `content/`, `store/` and `shaders/` import nothing else from `app/` so that they can remain independently testable.
- ESLint enforces the first two rules outside `scene/` and `shaders/`:
  - `no-restricted-imports` rejects static imports of `three`, `three/*` and `@react-three/*`, and of any relative or `~/` path into a `scene/` or `shaders/` folder. Type-only imports are included.
  - `no-restricted-syntax` rejects a dynamic `import()` of `three` or `@react-three/*`.
  - `React.lazy(() => import("./scene/..."))` passes, because `no-restricted-imports` only checks static imports.

## Routes

| Route | Module | Data | 3D |
| --- | --- | --- | --- |
| `/` | `routes/home.tsx` | Latest items across collections ("what's new") | The room from v1.0 with the 2D site as its fallback until then |
| `/room` | `routes/room.tsx` | — | The room (preview route until v1.0) |
| `/projects`, `/projects/:slug` | `routes/projects*.tsx` | `projects` | — |
| `/resume` | `routes/resume.tsx` | `pages` | — |
| `/devlog`, `/devlog/:slug` | `routes/devlog*.tsx` | `devlog`, plus RSS at build | — |
| `/photos`, `/photos/:album` | `routes/photos*.tsx` | `photos` | — |
| `/about` | `routes/about.tsx` | `pages` | — |
| `/lab`, `/lab/:slug` | `routes/lab*.tsx` | `lab` | Per-demo canvas, lazy-loaded on the demo page only |
| `/log` | `routes/log.tsx` | `log` | — |
| `*` | `routes/not-found.tsx` | — | — (built as `404.html`) |

- The root `Layout` puts every route, including the error and not-found pages, in the same shell: a skip link, the header with the main navigation, and `<main id="main">`. `/room` isn't in the navigation, and instead, home links to it until the v1.0 implementation.
- Every path without a parameter is prerendered to `build/client/<path>/index.html`. The not-found route is prerendered at `/404`, then `buildEnd` in `react-router.config.ts` moves it to `build/client/404.html`, which the host serves for unknown URLs. Content paths will join the prerender list once the content pipeline is implemented.
- An unknown slug such as `/projects/missing` gets `404.html` from the host, but the browser matches `/projects/:slug`, not `*`. Each dynamic route has to show the not-found page for unknown slugs itself.

## Room canvas at runtime

The canvas lives in the root layout so it survives navigation:

```mermaid
stateDiagram-v2
    [*] --> Idle: any page loads
    Idle --> Checking: visitor opens the room
    Checking --> Fallback: no WebGL, weak GPU tier
    Checking --> Loading: capable device
    Loading --> Active: scene chunk and GLB loaded
    Loading --> Fallback: load error
    Active --> Paused: leave the room (hidden, frameloop never)
    Paused --> Active: back to room (instant)
    Active --> Fallback: WebGL context lost
    Fallback --> [*]: 2D home
```

- An error boundary wraps the canvas that falls back to the 2D home in case of an error, and it never breaks a content page.
- While a camera move or animation runs, the canvas renders every frame. Otherwise, it renders on demand.
- Every interactable has a matching hidden DOM button, kept in sync with the scene, for keyboard and screen-reader users.

Until the paused state is added, the canvas mounts on `/room` only and unmounts on every other route:

- The root `Layout` matches `/room` with `useMatch` and renders `RoomStage` (`components/room-stage.tsx`) after the route's content. The stage is a fixed-size box that's prerendered empty, so the page doesn't move while the canvas loads.
- The stage renders the canvas only after hydration, through `React.lazy` and `Suspense`. The scene chunk (three.js and R3F) downloads then, and prerendering never runs scene code.
- An error boundary in the stage replaces the canvas with a short message when the chunk fails to load or WebGL is unavailable; the page and the nav keep working.
- The canvas caps the pixel ratio at 2 and renders on demand under `prefers-reduced-motion`.
- Under `npm run dev`, a leva panel loads through `import.meta.env.DEV` and a dynamic `import()`. Production builds contain none of it.

## State

The application will utilize two Zustand stores split by who needs them ([ADR 0005](adr/0005-zustand-and-gsap.md)):

```ts
type Theme = 'light' | 'dark'
type Weather = 'clear' | 'cloudy' | 'rain' | 'snow'
type QualityTier = 'low' | 'medium' | 'high'
type InteractableId = string // the INT_<section>_<object> name from the GLB

// store/site.ts: used on every page, never imports scene code
interface SiteState {
  theme: Theme            // system setting by default; the light switch and the 2D toggle change it (R14, S5)
  reducedMotion: boolean  // mirrors prefers-reduced-motion
  setTheme(theme: Theme): void
}

// store/room.ts: used by the room UI and the scene
interface RoomState {
  status: 'idle' | 'checking' | 'loading' | 'active' | 'paused' | 'fallback'
  quality: QualityTier                // set once from the GPU tier check (R12)
  hovered: InteractableId | null
  selected: InteractableId | null
  cameraTarget: 'home' | InteractableId
  lampOn: boolean                     // R16
  weather: Weather                    // R18–R20
  hover(id: InteractableId | null): void
  select(id: InteractableId): void
  returnHome(): void
}
```

## Content pipeline

```mermaid
flowchart LR
    mdx["content/**/*.mdx"] --> glob["import.meta.glob"]
    glob --> zod["Zod schema per collection"]
    zod -- "invalid" --> fail(["Build fails"])
    zod --> index["Typed content index"]
    index --> loaders["Route loaders"]
    index --> paths["Prerender path list"]
    index --> rss["RSS and sitemap"]
    index --> scene["Room data: monitor thumbnails, sticky notes"]
```

Collections and fields are in the [content model](product/content-model.md), and the approach is [ADR 0006](adr/0006-mdx-content-with-zod.md).

## Asset pipeline

The stages (greybox to validation) are in the [development plan](plan/development-plan.md#art-and-asset-pipeline). Architecturally,

- Sources are `.blend` and texture files under `art/`, in Git LFS.
- One command, `npm run assets`, builds the models by running Blender headless with the export script in `tools/`, gltf-transform, and the budget validator, before finally writing GLBs to `public/models/`. Locally, it finds Blender through a `BLENDER_PATH` environment variable.
- GLBs are never committed - CI builds them, so what ships always matches the sources.
- **CI keeps LFS and Blender costs down with caching:**
  - Built GLBs are cached under a key hashed from `art/`, `tools/` and the lockfile. When nothing in those changed, CI restores the cache and skips Blender and LFS entirely.
  - Only on a cache miss does CI check out LFS files (restoring them from their own cache where possible) and install the pinned Blender version.
  - Other jobs never check out LFS files.

## Build and deployment

```mermaid
flowchart LR
    event(["Pull request<br/>or push to main"]) --> checks
    subgraph ci["CI workflow"]
        subgraph checks["Required checks"]
            static["lint, format,<br/>typecheck, unit"]
            build["build"] -- "build-client" --> e2e["e2e"]
        end
        checks -- "PR from this repository" --> preview["preview:<br/>wrangler preview"]
        checks -- "push to main" --> deploy["deploy:<br/>wrangler deploy"]
    end
    assets["Asset job"] -.-> build
    preview --> pv["Worker Preview<br/>pr-N-kitfud.kitfud.workers.dev,<br/>linked in a PR comment"]
    deploy --> prod["Production<br/>kitfud.com"]
    closed(["PR closed or merged"]) --> cleanup["Preview cleanup workflow:<br/>wrangler preview delete"]
    cleanup -- "deletes" --> pv
```

- `.github/workflows/ci.yml` runs on every pull request and push to `main`. A new push to a pull request cancels its earlier run, and runs on `main` always finish.
- Every job runs on `ubuntu-24.04`, sets up Node from `.node-version` with npm's download cache, and installs with `npm ci`. The four checks and `build` run in parallel, `e2e` waits for `build`, and `preview` and `deploy` wait for all six.
- The dashed asset job is planned for Phase 1.

| Job | Runs | Output |
| --- | --- | --- |
| `lint` | `npm run lint` | — |
| `format` | `npm run format:check` | — |
| `typecheck` | `npm run typecheck` | — |
| `unit` | `npm test` | — |
| `build` | `npm run build`, then `npm run size` | `build/client` as the `build-client` artifact (7 days); the gzipped JS of `/` and of the scene chunk in the job summary, reported but not enforced |
| `e2e` | `npx playwright test` in Chromium against the downloaded `build-client` | On failure, `playwright-report/` and `test-results/` as the `playwright-report` artifact (14 days) |
| `preview` | `npx wrangler preview --name pr-<number>` on the `build-client` artifact | The Preview URL in the job summary and in a comment on the pull request |
| `deploy` | Pushes to `main`: `npx wrangler deploy` on the `build-client` artifact in the `production` environment | Production at `https://kitfud.com` |

- The six check jobs are required checks in the `main` ruleset, which also requires branches to be up to date with `main`, so production is only ever reached through a green pipeline ([ADR 0007](adr/0007-cloudflare-workers-hosting.md)). `preview` and `deploy` are not required checks.
- The workflow has no path filters: a required check whose workflow is skipped never reports, and would block the pull request.
- The `GITHUB_TOKEN` can only read repository contents, except in `preview`, which may also write pull request comments. Every action is pinned to a full commit SHA with its version in a comment, checkout doesn't keep credentials, and every job has a timeout.

### Hosting

- `wrangler.jsonc` serves `build/client` as Workers static assets, with no Worker script:
  - `html_handling: "drop-trailing-slash"`: `/projects` serves `projects/index.html`, and `/projects/` and `/projects/index.html` redirect to it.
  - `not_found_handling: "404-page"`: paths that match no file get `404.html` with status 404.
- Wrangler is pinned exactly in `package.json` and run with `npx wrangler`. `npx wrangler dev` serves `build/client` locally with the same routing.
- The `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` repository secrets are passed only to the steps that call Wrangler. Pull requests from forks and Dependabot don't receive them, so they get the checks but no Preview.
- **Domain:** production is served at `https://kitfud.com`, attached to the Worker as a Custom Domain by `routes` in `wrangler.jsonc`. Deploying creates its DNS record and certificate. `www.kitfud.com` and plain HTTP redirect to it at Cloudflare's edge, through the settings in [Cloudflare dashboard settings](setup.md#cloudflare-dashboard-settings). The production `workers.dev` URL is turned off (`workers_dev: false`), so the site has a single public address, while Previews stay on `workers.dev` (`preview_urls: true`).
- **Previews:**
  - Each pull request from this repository gets a Preview named `pr-<number>` at `https://pr-<number>-kitfud.kitfud.workers.dev` once all six checks pass. A comment from `github-actions[bot]` on the pull request links to it and is updated on every push.
  - Closing or merging the pull request deletes the Preview (`.github/workflows/preview-cleanup.yml`). The cleanup shares a concurrency group with `preview` and cancels a deploy still in progress, and `preview` skips the deploy if the pull request has already closed.
  - Cloudflare adds `X-Robots-Tag: noindex` to `workers.dev` Preview URLs, so Previews stay out of search results without a separate build.
  - Known limitation: Previews ignore `not_found_handling`, so unknown paths return status 404 with a plain `Not found` body instead of `404.html` (production isn't affected).
- **Production:** every push to `main` deploys after all six checks, through the `production` environment, which only `main` may deploy to. Its concurrency group never cancels a deploy in progress. Earlier versions stay in the Cloudflare dashboard for rollback.

## Testing

CI runs each of the below tests on every pull request.

| Layer | Tool | What it covers | Runs |
| --- | --- | --- | --- |
| Unit | Vitest | Pure logic: content schemas and the loader, store actions, camera math, the GPU tier choice, mapping `INT_` names to routes | Every PR, next to the code as `*.test.ts` |
| End-to-end | Playwright | Every route loads with no console errors; the visitor journeys below; keyboard navigation of interactables; the 2D fallback when WebGL is unavailable | Every PR in Chromium; Firefox and WebKit on `main` (planned) |
| Accessibility | axe in Playwright | WCAG 2.2 AA on every content page, in light and dark mode | Every PR |
| Visual regression | Playwright screenshots | The canvas at fixed camera states, modes and weather; content pages in both themes | Every PR, from Phase 1 |
| Assets | Budget validator | Names, UV maps, triangles, texture sizes and file size against the [budgets](art/asset-guidelines.md#budgets) | When the asset job builds |
| Performance | Lighthouse CI | Content-page JavaScript under 150 KB, LCP and the mobile score from the [requirements](product/requirements.md#non-functional-requirements) | Every PR, from Phase 2 |

- Playwright tests the prerendered production build, never the development server. Locally, `npm run test:e2e` builds the application and serves `build/client` with `vite preview`; in CI, the `e2e` job runs `npx playwright test` against the `build` job's artifact instead of building again.
- A plugin in `vite.config.ts` aligns Vite's preview with the production host for the URLs the tests use. With this implementation, `/projects` resolves to `projects/index.html`, while unknown paths serve `404.html` with status 404 (`e2e/not-found.spec.ts` asserts both). It doesn't copy everything the host does: `/projects/` and `/projects/index.html` return 200 instead of redirecting to `/projects`, and unknown paths that end in `/` or have a file extension get the home page with status 200 instead of `404.html`. Update the plugin whenever the hosting configuration changes; `npx wrangler dev` shows the host's behavior to compare against.
- The smoke test visits every path in `e2e/routes.ts` in both color schemes, so a new route only needs adding there.
- `e2e/room.spec.ts` checks that only `/room` downloads the scene chunk, the fallback message without WebGL and when the chunk fails to load, the cube's motion with and without reduced motion, and the pixel-ratio cap.
- `e2e/build-output.spec.ts` reads `build/client` after the build and fails if leva's code reaches production.
- CI runners have no GPU, but headless Chromium there renders WebGL in software without any launch flag, so the `/room` tests run as they do locally. If a Chromium update removes that fallback, the `/room` tests fail with the fallback message; the fix is a software-WebGL launch flag in `playwright.config.ts`, set only in CI.
- The navigation tests start on the not-found page, which has the nav but no current link and never loads the scene, then follow every main-navigation link with JavaScript on and off. They also check every route for horizontal scrolling at 320 px.
- Vitest has its own `vitest.config.ts` without the React Router plugin.
