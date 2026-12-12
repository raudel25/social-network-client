# Changelog

All notable changes to this project are documented here. The format is based
on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

## [1.0.0] - 2026-12-12

This version needs the API released after its cursor feed (social-network,
`[Unreleased]` at the time of writing): it sends the token as
`Authorization: Bearer <token>`, reads the feed with a cursor, and reads the
feed again after posting. Release the API first.

### Added

- Responsive layout: icon rail on tablets, top bar, bottom navigation and a
  floating post button on phones; full-screen dialogs on phones.
- Dark mode follows the system until the user picks one.
- Infinite scroll on every list, with skeletons while loading and empty and
  error states with retry.
- Likes and follows update at once everywhere the post or profile is shown, and
  go back if the request fails.
- Reposts show the original post inside them.
- Search has its own page (`/search?q=`), so results can be linked.
- After signing in, the user goes back to the page they asked for.
- Show and hide password; "Keep me signed in".
- Copy the link of a post.
- A new post shows up first in the feed right after publishing it.

### Changed

- The feed is read with a cursor (`nextCursor`) instead of page numbers, so
  posts published while scrolling never repeat or skip a post.
- Requests send the token as `Authorization: Bearer <token>`.
- Built with Vite instead of Create React App; the first page loads 202 kB of
  JavaScript instead of 356 kB, and the editor loads only when used.
- The editor is Tiptap; `mui-rte` and Draft.js did not support React 18.
- React Router 7 and Zod 4, which fix the known vulnerabilities of the
  previous versions.
- Editing the profile is one form instead of three steps.
- The Docker image serves the build from nginx without root, on `$PORT`
  (8080 by default) instead of 3000.

### Fixed

- Photo URLs no longer carry the session token, which ended up in logs and in
  the browser history.
- HTML of posts and bios is sanitized; comments could inject markup.
- The profile banner was never shown.
- Registration required a password of exactly 8 characters instead of at
  least 8.
