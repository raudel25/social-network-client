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

All of these must pass before every commit; CI runs them plus the Docker build.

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
- Never invalidate or refetch `postKeys.feed()`: the API skips posts already
  seen, so reading it again empties it.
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
- Record user-visible changes under `## [Unreleased]` in `CHANGELOG.md`.

## Branches and deploys

`develop` is the working branch and the default on GitHub; `main` only receives
releases. Never push to `main` without confirming with the user.
