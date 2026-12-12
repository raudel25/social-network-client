---
name: release
description: Publish a new version of the social-network web client. Reviews what changed since the last release, completes the [Unreleased] section of CHANGELOG.md, proposes the semantic version, and runs scripts/release.sh, which bumps the version, merges develop into main and pushes (Render deploys main, and GitHub Actions tests it, tags it and publishes the release). Use when the user asks to release, deploy to production, publish a version, cut a release or tag a version.
---

# Release

Releases go from `develop` (the working branch) to `main` (only released versions). Pushing to
`main` does two things:

- **Render deploys it** (the Docker image of the repository: the build served by nginx), at
  https://social-network-client-6f8h.onrender.com.
- `.github/workflows/release.yml` runs the checks of CI and publishes the GitHub release `vX.Y.Z`
  with the production build (`social-network-client-X.Y.Z.tar.gz`) and the notes of that version
  from `CHANGELOG.md`.

The version is `version` in `package.json`.

## Steps

1. **Check the state.** Be on `develop`, with a clean working tree, in sync with `origin/develop`
   (`git status`, `git fetch`, `git log origin/develop..develop`). If not, tell the user what is
   pending and stop. CI must be green on the last commit of `develop`
   (`gh run list --branch develop --limit 1`).

2. **See what changed since the last release.** `git log --oneline origin/main..develop`
   (and `git describe --tags --abbrev=0` for the last tag, if any).

3. **Complete the changelog.** Compare those commits with the `## [Unreleased]` section of
   `CHANGELOG.md` and add what is missing, in English, in the Keep a Changelog groups
   (`Added`, `Changed`, `Fixed`, `Removed`). Describe changes for users of the app, not commit by
   commit. Commit it on `develop` and push it (`git push origin develop`).

4. **Check what the deploy needs.** Before publishing, tell the user what production needs:
   - the API the client depends on: if it relies on a change of the API that is not in the
     API's `main` yet (compare with the `[Unreleased]` section of the API's `CHANGELOG.md` in
     https://github.com/raudel25/social-network), the API must be released first;
   - a different API URL (`git diff origin/main..develop -- .env.production`);
   - changes to the Docker image or nginx (`git diff --stat origin/main..develop -- Dockerfile docker`),
     which may need the settings of the service in Render (it listens on `$PORT`).

5. **Propose the version** (semantic versioning, current version in `package.json`):
   - `major`: changes that break what users had (removed pages or links that no longer work,
     a client that needs a new major version of the API);
   - `minor`: new features (pages, actions, options);
   - `patch`: only fixes.
     Tell the user the proposed version and why.

6. **Dry run.** `scripts/release.sh <major|minor|patch|X.Y.Z> --dry-run` and show the user the
   version and the notes that will be published.

7. **Ask for confirmation before publishing.** The release pushes to `main`, which deploys to
   production and publishes a GitHub release: it is outward facing and hard to undo. Do not run
   it without an explicit yes.

8. **Publish.** `scripts/release.sh <version>`. It updates `package.json` and `CHANGELOG.md`,
   runs the checks of CI (format, lint, types, tests and build), commits `release vX.Y.Z [skip ci]`
   on `develop` (the release workflow already tests that code), merges into `main` and pushes
   both branches.

9. **Follow the workflow** with `gh run watch` on the latest `release.yml` run, and report the
   result: the release URL (`gh release view vX.Y.Z --json url -q .url`) or the failing step.
   Remind the user to check the deploy in Render and to open the site.

## If something fails

- Checks fail in `release.sh`: the files are restored and nothing is committed or pushed. Fix the
  problem on `develop` and start again.
- The workflow fails after the push: Render may have deployed already; tell the user. The tag is
  not created until the last step, so the release can be retried by fixing the problem on
  `develop` and merging it into `main` again with the same version (the workflow only publishes
  versions that have no tag yet).
- A deploy that breaks production: in Render, roll back to the previous deploy (Events →
  Rollback), then fix it on `develop`.
- Never move or delete a published tag without asking the user.
