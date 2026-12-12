# social-network-client

Web client of the social network (React 18 + TypeScript + Vite, TanStack Query,
MUI 5). The API is https://github.com/raudel25/social-network, which includes
this repository as its `client` submodule.

## Commands

```sh
yarn dev               # http://localhost:3000, against the API on :5000
yarn typecheck         # tsc, strict
yarn lint              # ESLint, 0 warnings allowed
yarn format            # Prettier (yarn format:check in CI)
yarn test              # Vitest in watch mode; yarn test:coverage runs once
yarn build             # tsc + vite build
```

All of these must pass before every commit. CI (`.github/workflows/ci.yml`)
runs them plus the Docker build on every push (except `main`) and pull request.

## Layout

```
src/app/            providers (App.tsx), router.tsx, theme.ts, color mode
src/features/X/     api.ts, keys.ts, queries.ts, cache.ts, types.ts, components/, *Page.tsx
src/components/     shared UI (InfiniteList, RichTextEditor, RichTextContent...)
src/layouts/        AppShell (responsive), SideNav, MobileNav
src/lib/            http.ts, pagination.ts, photo.ts, richText.ts, date.ts, token.ts
src/test/           MSW server, fixtures, renderApp (mounts the whole app)
```

## Conventions

- Only `lib/http.ts` calls `fetch`. Every endpoint is a function in the
  feature's `api.ts`; components use the hooks in `queries.ts`, never `api.ts`.
- Query keys come from the factories in `keys.ts`. Posts and profiles are
  cached in many lists at once: change them with `updateCachedPosts` /
  `updateProfiles`, never by hand in one list.
- Mutation errors become snackbars in `lib/queryClient.ts`; a form that shows
  its own error sets `meta: { inlineError: true }`. Success messages go in
  `meta.successMessage`.
- HTML from the API is rendered only through `RichTextContent`, which
  sanitizes it. Plain text becomes HTML only through `plainTextToRichText`.
- Pages are lazy routes in `app/router.tsx` with a default export; everything
  else uses named exports.
- Tests go next to the code (`*.test.ts(x)`). Prefer `renderApp` with MSW
  handlers over mocking modules; query by role and accessible name.
- UI text is English; comments explain why, not what.
- Commit messages are short and lowercase, describing the change, without
  co-author trailers.
- Record user-visible changes in `CHANGELOG.md`.

## Branches, CI and releases

- `develop` is the working branch and the default branch on GitHub (also in
  the API). `main` only receives releases.
- Render deploys `main` automatically on every push
  (https://social-network-client-6f8h.onrender.com), so never commit or push
  directly to `main`.
- `.github/workflows/ci.yml`: format, lint, types, tests, build and the Docker
  image, on every push (except `main`) and on every pull request. It is also
  called by the release workflow.
- `.github/workflows/release.yml`: on every push to `main`, if the version in
  `package.json` has no tag yet, it runs CI and publishes the GitHub release
  `vX.Y.Z` with the production build and the notes of that version from
  `CHANGELOG.md`.
- To release, use the `/release` skill (`.claude/skills/release/`) or
  `scripts/release.sh <major|minor|patch|X.Y.Z> [--dry-run]` from a clean
  `develop` in sync with origin. The script bumps the version, dates the
  changelog, runs the checks of CI, merges `develop` into `main` and pushes
  both. Always confirm with the user before running it without `--dry-run`:
  it deploys to production. A client that needs an unreleased change of the
  API goes after the API's release.
- Keep `## [Unreleased]` in `CHANGELOG.md` up to date as changes land: it
  becomes the release notes.
