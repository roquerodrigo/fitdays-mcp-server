# fitdays-mcp-server

MCP ([Model Context Protocol](https://modelcontextprotocol.io)) server that
exposes the unofficial [FitDays / iComon smart-scale API](https://github.com/roquerodrigo/fitdays-api)
(FitDays 2.0 backend, `fitdays-api` 2.x) as tools an LLM client (Claude
Desktop, Claude Code, etc.) can call. It keeps one FitDays session, caches a
snapshot of the account (account info, profiles, devices, heights, weigh-ins
with body composition) in memory for 5 minutes, and serves it as structured
tool responses over stdio.

Published to npm as `fitdays-mcp-server`; installed/run via `npx fitdays-mcp-server`.
Also published as a Docker image at `ghcr.io/roquerodrigo/fitdays-mcp-server`
(see "Docker image" below).

**Read `CODE_STYLE.md` before adding or restructuring code** — it is the
detailed style guide (naming, typing, imports, logging, error format,
commit conventions, releasing). This file covers project shape and things
that aren't obvious from skimming source.

## Structure

Top-level files: `src/index.ts` (entry point / `bin` script),
`src/fitdays.ts` (`FitDaysSession`, wrapping the `fitdays-api` client and
caching the snapshot), `src/session-store.ts` (optional file that persists
the FitDays session) and `src/server.ts` (builds the `McpServer`, registers
the 5 tools). The `src/summaries/` modules turn SDK records into the
LLM-facing response shapes (user, device, weight, body composition).
`src/testing/fixtures.ts` holds the record builders the tests share. `dist/` is
gitignored compiled output — what `bin`/`main`/`exports` in `package.json`
point at. There's no `tools/`/`prompts/` subdirectory yet; split further only
once file count grows.

## Run / build

```sh
npm install
npm run build                                    # tsc -> dist/
FITDAYS_EMAIL=… FITDAYS_PASSWORD=… npm start      # node dist/index.js
```

`FITDAYS_REGION` is optional (defaults to `us`). `FITDAYS_SESSION_FILE` is
optional; when set, the FitDays session is stored there (mode 600) and reused
instead of logging in.

## Docker image

`Dockerfile` is a two-stage build: the first stage runs `npm ci` + `npm pack`
on the build platform, the second installs that tarball globally next to
`supergateway` (pinned) and runs as the `node` user. The image's default
command bridges the stdio server to Streamable HTTP on port 8000 (`/mcp`,
health at `/healthz`); passing `fitdays-mcp-server` as the container command
gives plain stdio. `--stateful` on the gateway is deliberate — stateless
mode leaks one child process per tool call.

```sh
docker build -t fitdays-mcp-server:dev .
docker run --rm -e FITDAYS_EMAIL=… -e FITDAYS_PASSWORD=… -p 8000:8000 fitdays-mcp-server:dev
```

## Lint

```sh
npm run lint     # tsc --noEmit, oxlint and prettier --check; fixes nothing
npm run format   # Prettier and the oxlint fixes
```

`oxlint.config.ts` extends the `base` preset of `@roquerodrigo/lint-config`:
the type-aware typescript-eslint strict and stylistic rules (checked on
TypeScript 7.1 through `tsrs`), perfectionist (import and member ordering —
let `npm run format` handle it, don't hand-sort) and the shared conventions.
Prettier formats with the shared configuration.

## Testing

```sh
npm test         # tsc, then node --test with coverage gates (90% lines/functions, 80% branches)
```

Tests sit next to the source (`*.test.ts`) and never call FitDays: the
session tests use a fake client, and `server.test.ts` drives the real
`McpServer` through the SDK's `InMemoryTransport` with a stubbed snapshot.

## CI

`ci.yml` gates lint, build and tests on push to `main` and on every PR, by calling
the shared `node-lint`/`node-build`/`node-test` reusables from `roquerodrigo/workflows`.
Two things worth knowing:

- The lint job runs `npm run lint` (`script: lint`), which only checks, so
  anything auto-fixable still fails it.
- Both jobs install with `npm ci`, which aborts when `package-lock.json` and
  `package.json` disagree.

The `tests` job runs `npm test` through the shared `node-test` reusable.

The `docker` job builds the image (single platform, no push) so a broken
`Dockerfile` fails the PR instead of the release.

## Releasing

Release Autopilot owns `package.json`'s `version` and `CHANGELOG.md` — driven
by Conventional Commits (see `CODE_STYLE.md` for the type→bump table). Don't
hand-edit the version. Merging the release PR publishes to npm via
OIDC (npm Trusted Publisher, no token in repo secrets) and pushes the
multi-arch Docker image to ghcr, tagged `<version>`, `<major>.<minor>`,
`<major>` and `latest` from the same release tag (`publish-docker` job in
`release.yml`, authenticated with `GITHUB_TOKEN`).

## Gotchas

- **MCP server's own `version` is hardcoded** in `src/server.ts`
  (`new McpServer({ name: 'fitdays-mcp-server', version: '1.0.0' })`) and is
  _not_ kept in sync with `package.json`'s `version` — that one is
  managed by Release Autopilot and moves with each release while the hardcoded one
  stays `1.0.0`. Don't assume they match.
- **FitDays allows one session per account.** Every login signs the
  owner's phone app out, and a login in the app invalidates the server's
  tokens (`10605` on refresh). `FitDaysSession` therefore logs in only when
  there is no stored session or the stored one was rejected, and before
  logging in again it re-reads `FITDAYS_SESSION_FILE`: the gateway's
  `--stateful` mode runs one server process per MCP client, and they share
  that file, so another process may already have rotated the tokens.
- **Snapshot requests run sequentially.** With an expired access token each
  `fitdays-api` request refreshes it, and parallel refreshes would rotate
  the refresh token under one another.
- **Never `console.log`** — stdout is the JSON-RPC channel; any stray write
  corrupts the protocol stream. Diagnostics go to `console.error` (stderr),
  prefixed `[debug]`/`[info]`/`[warn]`/`[error]` per `CODE_STYLE.md`.
- **`FitDaysSession.getSnapshot` dedupes concurrent fetches** via a shared
  `snapshotPromise` — preserve the single-flight behavior or concurrent tool
  calls will trigger duplicate logins and refreshes.
- Repo is **public with branch protection** on `main` (reconciled by the
  shared repository policy in `roquerodrigo/workflows`): land changes through
  a PR with green CI, merged with **rebase merge only** — merge commits and
  squash are disabled. Update `main` from remote before branching.
