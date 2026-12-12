# Social Network Client

[![CI](https://github.com/raudel25/social-network-client/actions/workflows/ci.yml/badge.svg?branch=develop)](https://github.com/raudel25/social-network-client/actions/workflows/ci.yml)
![React](https://img.shields.io/badge/react-18-61DAFB)
![TypeScript](https://img.shields.io/badge/typescript-strict-3178C6)

The web client of a small social network: a personal feed, posts with rich
text and photos, reposts, comments, likes, follows and fuzzy profile search.
React and TypeScript, with TanStack Query for the server state and MUI for the
interface.

The API lives in [social-network](https://github.com/raudel25/social-network)
(Go, PostgreSQL).

The features are the usual ones; this README is mostly about how they are
built: one cache behind every view of a post, a feed that pages while it
changes, HTML from other users that cannot run anything, and tests that drive
the whole app over a mocked network.

<p align="center">
  <img src="docs/screenshots/feed.png" alt="The feed on desktop" width="100%">
</p>

<p align="center">
  <img src="docs/screenshots/mobile-feed-dark.png" alt="A post on a phone, dark mode" width="32%">
  <img src="docs/screenshots/mobile-profile.png" alt="A profile on a phone" width="32%">
</p>

## Architecture

```mermaid
flowchart LR
    subgraph ui[Pages and components]
        pages[features/*/Page.tsx] --> components[features/*/components]
    end

    subgraph state[Server state]
        hooks[queries.ts<br/>useFeed, useToggleReaction...] --> cache[(TanStack Query cache)]
        hooks --> api[api.ts<br/>one function per endpoint]
    end

    components --> hooks
    api --> http[lib/http.ts<br/>envelope, ApiError, token]
    http -->|JSON over HTTP| goapi[Go API]
```

- **Features** (`src/features/{auth,posts,profiles}`) own their types, their
  API calls, their query hooks and their components. Pages are the only files
  the router knows.
- **`lib/http.ts`** is the only place that calls `fetch`: it adds the token,
  unwraps the API's `{ ok, message, data }` envelope and turns failures into an
  `ApiError` with the status. Components never see a `Response`.
- **Query hooks** (`queries.ts`) are the only way components read or change
  server data. Query keys live in `keys.ts`, one factory per feature.

```
src/
  app/          providers, router, theme
  features/
    auth/       session, sign in and up, route guards
    posts/      feed, post page, compose dialog, comments
    profiles/   profile page, search, follow button, who to follow
  components/   shared UI: lists, rich text, empty and error states
  layouts/      the responsive shell and its navigation
  lib/          http client, pagination, photos, sanitizing, dates
  test/         MSW server, fixtures, renderApp
```

## Design decisions

### One post, many copies, one cache

The same post can be on screen in several places at once: the feed, its
author's profile, the reposts of another post, its own page, and inside every
repost of it. A like has to change all of them, and so does following its
author.

Likes and follows are optimistic: `onMutate` applies the change to every
cached copy (`updatePosts` walks lists, pages and the post embedded in a
repost; `withProfile` updates a profile as author of posts, originals and
comments), keeps a snapshot, and puts it back if the request fails. Nothing is
read again from the API for them, and the heart turns red before the request
leaves.

Mutations that the API answers without data (a new post, a comment) update the
counters in the cache and invalidate only the lists that changed.

### A feed that changes while it is read

New posts arrive while the user scrolls, so the feed pages with the cursor the
API returns (`nextCursor`, the id of the last post read) instead of page
numbers, which would repeat or skip posts. The other lists, which do not change
while they are read, keep page numbers. Both are the same `InfiniteList`, which
loads the next page when its end comes near the screen.

After publishing, the feed is read again so the new post is first; TanStack
Query reads the pages again one by one from the first cursor, so they stay
consistent.

### The session

- On startup a stored token is exchanged for a fresh one (`/auth/renew`) and
  the routes wait for it, so a signed-in user never sees the sign-in page flash.
- A page that needs a session sends the user to sign in and, after it, back to
  where they were going. The guard does the redirect, not the form: with
  React Router's transitions, a navigation from the form raced the guard's and
  lost (a test caught it).
- "Keep me signed in" decides between `localStorage` and `sessionStorage`. A
  401 to a request that carried a token signs the user out, and signing out
  clears the query cache, so nothing read as one user is shown to the next.

### HTML from other users

Posts and bios are rich text, stored as HTML. Before, the client rendered it as
it came; now `sanitizeHtml` (DOMPurify) keeps only formatting tags, so a post
cannot carry a script, an event handler or a `javascript:` link. Comments are
plain text, and the client used to build their HTML by pasting the text inside
`<p>`, so a comment could inject markup into every reader's page; the text is
escaped now. Tests check both.

The production image adds a Content-Security-Policy that only allows scripts
from the app's own origin. Photo URLs carry no token: photos are public, and a
token in a URL ends up in logs.

### Loading only what is used

The editor (Tiptap and ProseMirror) is the heaviest part of the app and is not
needed to read: it loads the first time the user writes a post or edits their
profile. Each page is its own chunk, and React, MUI and TanStack Query are in
chunks of their own, so a deploy that changes only the app keeps them cached.

|                                   | Before (Create React App) | Now (Vite)          |
| --------------------------------- | ------------------------- | ------------------- |
| JavaScript to show the first page | 356 kB, one file          | 191 kB in 4 files   |
| Editor                            | always                    | 97 kB, on first use |

Sizes are gzipped.

### Responsive

Three columns on desktop (navigation, page, sidebar), two on tablets with an
icon rail, and on phones the page alone with a top bar, a bottom navigation and
a floating button to post; dialogs go full screen. The window scrolls, not the
columns, so the browser keeps the position when going back. Light and dark
themes follow the system until the user picks one.

## Testing

```sh
yarn test               # watch mode
yarn test:coverage      # once, with coverage
```

Most tests mount the whole app (providers, router, guards) at a URL and talk to
it like a user, with [Testing Library](https://testing-library.com); the
network is mocked with [MSW](https://mswjs.io), so the code under test is the
real one down to `fetch`. Every request must have a handler, so a test never
reaches a real server by accident. They cover signing in and out and the
redirect back, the session restored or rejected on startup, the cursor of the
feed, likes that update at once and roll back on a failure, following from a
post, comments, profiles, search and the 404s. Unit tests cover the HTTP
client, the cache updates, sanitizing and dates.

Each of these was checked by breaking the code on purpose and watching a test
fail: removing the rollback of a like, the sanitizing, the escaping of
comments, the update of reposted copies, the update of the author's posts on
follow, and the clearing of the cache on sign out.

CI (GitHub Actions) runs Prettier, ESLint (`strictTypeChecked`, hooks,
jsx-a11y), the type check, the tests with coverage and the build on every push
and pull request, and builds the Docker image and checks that it serves the
app, falls back to it for client routes, and sends the CSP.

## Running it

Requirements: Node 20+ and Yarn 1, and the [API](https://github.com/raudel25/social-network)
running on `:5000`.

```sh
yarn install
yarn dev                # http://localhost:3000
```

To use another API, set `VITE_API_URL` in `.env.local` (see `.env.example`).

| Script                      |                                            |
| --------------------------- | ------------------------------------------ |
| `yarn dev`                  | Development server with hot reload         |
| `yarn build`                | Type check and production build in `dist/` |
| `yarn preview`              | Serve the build                            |
| `yarn lint` / `yarn format` | ESLint / Prettier                          |
| `yarn typecheck`            | `tsc`                                      |

## Deployment

`develop` is the working branch; `main` only receives releases, and Render
deploys it. `scripts/release.sh <major|minor|patch|X.Y.Z>` (or the `/release`
skill in Claude Code) dates the changelog, runs every check, and merges
`develop` into `main`; GitHub Actions then publishes the release `vX.Y.Z` with
its notes from `CHANGELOG.md` and the production build.

The image is built in two stages: the app is built with Node, and only the
static files are copied onto `nginx-unprivileged` (no root), which serves them
with long-lived caching for the hashed assets, `index.html` for every client
route, and the security headers. It listens on `$PORT` (8080 by default), as
Render and most hosts expect.

```sh
docker build -t social-network-client .
docker run -p 8080:8080 social-network-client
# another API: docker build --build-arg VITE_API_URL=https://... .
```
