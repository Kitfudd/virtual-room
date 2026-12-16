# Contributing

This is a personal project with one developer. Bug reports are welcome as [GitHub issues](https://github.com/Kitfudd/virtual-room/issues), but feature pull requests aren't accepted since the room and its content are personal. The rest of this document will describe the working agreement the project follows, partially for my own reference.

## Branches

- `main` is always deployable. In order to protect it, changes are made only through pull requests and force pushes/deletions are blocked.
- Work happens on short-lived branches (lower-case kebab-case) cut from `main`. They're named here by type:

| Prefix | Use for | Example |
| --- | --- | --- |
| `feat/` | New behavior in the site or the room | `feat/monitor-hover` |
| `fix/` | Bug fixes | `fix/camera-clamp` |
| `art/` | Models, textures, etc. | `art/bookshelf` |
| `docs/` | Documentation only | `docs/adr-0007-hosting` |
| `chore/` | Tooling, dependencies, CI, config | `chore/dependabot-config` |

## Commits

Commit messages will follow [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(<scope>): <summary in the imperative, under 72 characters>

<optional body: what changed and why>
```

- **Types:** `feat`, `fix`, `perf`, `refactor`, `test`, `docs`, `style`, `build`, `ci`, `chore`, `revert`, and an extra `art` for asset changes.
- **Scopes:** `room`, `scene`, `shaders`, `ui`, `content`, `pipeline`, `art`, `docs`, `ci`, `deps`. Scope is optional when a change spans several areas.
- A breaking change gets `!` after the type or scope, as well as a `BREAKING CHANGE:` footer.

Examples: `feat(room): open /projects from the monitor`, `art(bookshelf): bake daylight lightmap`, `docs: add ADR 0007 hosting`.

## Continuous integration

Every pull request and push to `main` runs the CI workflow. Its six jobs (`lint`, `format`, `typecheck`, `unit`, `build` and `e2e`) are all required checks in the `main` ruleset, which also requires the branch to be up to date with `main` before it merges. What each job runs is in the [architecture](docs/architecture.md#build-and-deployment) document, and the same npm scripts run locally as listed in the [README](README.md#getting-started).

A job's ID is its check name, so renaming a job means updating the ruleset in the same pull request.

Once all six checks pass, a pull request from this repository gets a Worker Preview. A comment containing a link to the preview is posted to the PR (updated on every push) and closing or merging the PR deletes the Preview. Merging into `main` deploys to production. This preview and deployment behavior are described in greater detail in the [architecture](docs/architecture.md#hosting) document.

## Dependency updates

Dependabot opens weekly pull requests for npm packages and GitHub Actions, which are split into groups as set in [`.github/dependabot.yml`](.github/dependabot.yml). The six checks run on these pull requests, but no Preview is generated since Dependabot pull requests do not receive the repository secrets.

- Most pull requests are merged once the checks are green, one at a time. When one falls behind `main`, comment `@dependabot rebase` on it instead of updating the branch manually, so Dependabot keeps managing it.
- The `react-and-3d` group also needs a look at `/room` on a real GPU before merging, since CI renders it in software and there's no Preview:

  ```powershell
  gh pr checkout <number>
  npm ci
  npm run build
  npm run preview   # then open http://localhost:4173/room
  ```

  The room should look and behave as before, with no new errors or warnings in the console.

- Wrangler updates arrive alone, because merging one deploys production with the new version. After merging, watch the `deploy` job and https://kitfud.com, then the Preview of the next pull request, since the Dependabot pull request ran neither.
- Install scripts run only for the packages listed under `allowScripts` in `package.json`. If npm warns about a new one, read its script, then approve it with `npm install-scripts approve --no-allow-scripts-pin <name>`.

## Planning and sprints

Work is tracked on a GitHub Project board. The workflow automatically adds issues in this repository to the board.

- **Issues:** features, bugs, assets, shaders, and spikes use the issue forms. Docs and chore work can be plain issues with the `docs` or `chore` label.
- **Board columns:** Backlog → Ready → In progress → In review → Done.
- **Fields:** Size (S under 2 hours, M half a day to a day, L several days and gets split), Priority (P0 now, P1 this phase, P2 later), and the sprint.
- **Sprints:** two weeks long starting on Mondays (Sprint 0 began 2026-11-16). The first day is for planning, which involves picking a sprint goal and pulling Ready issues into the sprint. The last day is for the demo, a short devlog post, and a retro (what went well, what didn't, and one thing to change).

**Checklist for the Ready status:**

1. Acceptance criteria are written and testable
2. It has a size, and anything L is split
3. Open questions become a spike first
4. Interactables and shaders larger than S have a one-page spec

**Checklist for the Done status:**

1. Merged into `main` through a squash-merged PR that links the issue
2. All required CI checks pass, and the change stays within the performance budgets
3. The pull request's Preview link from the PR comment has been confirmed, and it is deployed to production upon merging
4. Docs updated where behavior or decisions changed

## Releases

- Versions follow [Semantic Versioning](https://semver.org/) and are tagged `vMAJOR.MINOR.PATCH` on `main`.
- The changelog is generated from commit messages.
- Planned milestones are `v0.0.1` for the walking skeleton, `v0.1.0` for the public 2D site, and `v1.0.0` when the 3D room becomes the default home page.
