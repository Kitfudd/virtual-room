# kitfud/virtual-room

This project is a personal website presented as an interactive, isometric 3D model of my room. You can interact with the various objects scattered about the room to access different parts of my portfolio. Every page is also viewable through a traditional flat 2D site.

> **Status:** Phase 0 (Discovery & Setup). The app is live at https://kitfud.com with routes, 2D navigation, a first test of the room canvas on `/room`, a CI pipeline that runs every check on each pull request, a Preview of every pull request, a production deploy upon merge, and weekly dependency updates through Dependabot. The next item to be implemented is the v0.0.1 release with a generated changelog.

## Stack

| Area | Choice |
| --- | --- |
| Framework | React 19 with React Router v8 in framework mode (`ssr: false` + `prerender`) |
| Build | Vite 8, TypeScript (strict) |
| 3D | three.js (pinned) through React Three Fiber v9 and drei |
| Rendering | `WebGLRenderer` + GLSL first; `WebGPURenderer` + TSL after launch |
| State and animation | Zustand, GSAP |
| Content | MDX with Zod-validated frontmatter |
| Art pipeline | Blender 5.2 LTS → scripted glTF export → gltf-transform (meshopt, KTX2) |
| Tooling | Node 26 LTS, npm, ESLint, Prettier, Vitest, Playwright, GitHub Actions, Dependabot |
| Hosting | Cloudflare Workers static assets deployed with Wrangler |
| Styling | CSS Modules and CSS custom properties |

## Documentation

The primary entry point for all documentation can be found at [`docs/README.md`](docs/README.md). The other notable docs are as follows:

- [Product brief](docs/product/brief.md): why the site exists and who it's for
- [Requirements](docs/product/requirements.md): features, priorities and releases
- [Development plan](docs/plan/development-plan.md): architecture, pipeline, roadmap and practices
- [Workstation setup](docs/setup.md): how to prepare a machine to work on the project

## Getting started

Prepare the machine with [`docs/setup.md`](docs/setup.md) (Node 26 and npm 11 through fnm), then:

```powershell
npm ci                            # installs based on package-lock.json specification
npx playwright install chromium   # one time: the browser for end-to-end tests
npm run dev                       # development server at http://localhost:5173
npm run build                     # build and prerender to build/client
npm run size                      # after a build shows gzipped JS of / and the scene chunk
npx wrangler dev                  # after a build, serves build/client in the same way Cloudflare does
```

Checks to run before opening a pull request:

```powershell
npm run lint           # ESLint
npm run format:check   # Prettier (npm run format fixes)
npm run typecheck      # TypeScript
npm test               # Vitest unit tests
npm run test:e2e       # builds, then runs Playwright against build/client
```

CI runs the same checks on every pull request (see [`CONTRIBUTING.md`](CONTRIBUTING.md#continuous-integration)).

## Repository layout

The layout below is the target. Missing folders will be created as development progresses.

```
app/            React Router app with routes, components, scene, shaders, etc.
content/        MDX content: projects, devlog, photos, lab, log, etc.
public/         Static files
art/            Blender and texture sources (Git LFS)
tools/          Blender Python add-on, asset-pipeline scripts, and the JS size report
docs/           Product, UX, art and planning documents, ADRs
```

## Contributing

This is a personal project, so feature pull requests aren't accepted. Bug reports are welcome as GitHub issues. The workflow the project itself follows is described in [`CONTRIBUTING.md`](CONTRIBUTING.md).

## Licence

- **Code** is released under the [MIT license](LICENSE).
- **Art, models, textures, photos, writing and other content** are all rights reserved; see [`LICENSE-CONTENT`](LICENSE-CONTENT).

## Contact

hello@kitfud.com
