# Releasing

This repository publishes one crate to crates.io: `wesley-typescript-syntax`. `wesley-emit-typescript` has `publish = false` and is not released from here; its next release belongs to flyingrobots/wesley#882. The release is driven by [`.github/workflows/release.yml`](.github/workflows/release.yml), and nobody runs `cargo publish` by hand.

## 1. Merge the release-prep pull request

The release-prep pull request sets the crate's `version` in `crates/wesley-typescript-syntax/Cargo.toml`, turns `## Unreleased` in [CHANGELOG.md](CHANGELOG.md) into `## [<version>] - <date>` with an empty `## Unreleased` above it, refreshes `Cargo.lock` with `cargo update --workspace` (which rewrites only the workspace's own entries, so the lock records the new version) and commits it, and passes CI, which includes `cargo publish --dry-run --locked -p wesley-typescript-syntax`. Merge it with a merge commit.

## 2. Tag main with an annotated tag

Update main locally, then create an annotated tag named `v` followed by the crate version, on a commit of main, and push it:

```sh
git switch main
git pull --ff-only
git tag -a v0.1.0-alpha.1 -m "wesley-typescript-syntax 0.1.0-alpha.1"
git push origin v0.1.0-alpha.1
```

Pushing the tag starts the release workflow. It can also be started with `workflow_dispatch`, but only on a tag; a run on a branch is refused.

Never move, delete or re-push a tag once it is pushed. If the gate refuses the tag, leave the tag where it is, fix main through a pull request, and tag a new version.

The `gate` job refuses a moved tag: one that, when the gate fetches it, no longer names the commit the run checked out (`HEAD`) and was started for (`GITHUB_SHA`). It also refuses a lightweight tag, a tag whose commit is not an ancestor of `origin/main`, a tag that does not equal `v` plus the crate's `version` from `cargo metadata`, and a version with no `## [<version>]` heading in CHANGELOG.md. It then runs `cargo fmt --check`, `cargo clippy -D warnings`, the full test suite with Node set up so the `tsc` checks run, and `cargo publish --dry-run --locked -p wesley-typescript-syntax`. The gate hands the tagged commit to the later jobs, which check out that commit and not whatever the tag names when they start. The `publish` job refuses to publish when the tag on GitHub no longer names the commit the gate checked.

## 3. Approve the crates-io deployment

The `publish` job runs in the `crates-io` GitHub environment, which requires the repository owner's approval and accepts only `v*` tags. Open the workflow run, review the gate's result, and approve the deployment. The job publishes with `cargo publish --locked -p wesley-typescript-syntax` and the `CARGO_REGISTRY_TOKEN` secret. That token lives only as a secret of the `crates-io` environment, never as a repository secret, so only a job the owner approved in that environment can read it, and it should be a crates.io token scoped to `wesley-typescript-syntax`. If that version is already on crates.io it skips the upload, so a re-run after a later failure is safe.

## 4. What verify checks

The `verify` job polls `cargo info wesley-typescript-syntax@<version> --registry crates-io` up to 20 times, 15 seconds apart, until crates.io serves the version. It then creates a scratch crate that depends on `wesley-typescript-syntax = "=<version>"` from crates.io, prints a small module with an interface, a union type alias, a readonly property, an optional property with a key that is not an identifier, and JSDoc, and type-checks the output with `npx --yes -p typescript@5 tsc --noEmit --strict`. When the job fails, read its log before doing anything else. A failed poll, a registry or network error while resolving the dependency, or an `npx` download error says nothing about the crate: wait, then use "Re-run failed jobs" on the workflow run, which runs `verify` and then `github-release` again without publishing again. (A full re-run is also safe: `publish` skips the upload when the version is already on crates.io.) Yank (below) only when the log shows the published crate itself is broken: the scratch crate does not compile against it, or `tsc` rejects the TypeScript it prints. Then release a fixed version with a new number.

The last job, `github-release`, creates the GitHub release for the tag with `gh release create --verify-tag`, using that version's CHANGELOG.md section as the notes, and marks it as a prerelease when the version has a `-` suffix. It is the only job with `contents: write`.

## Yanking a release

A published version cannot be deleted or overwritten. If it is broken, yank it so that new lockfiles do not select it, and release a fixed version with a new number:

```sh
cargo yank --version 0.1.0-alpha.1 wesley-typescript-syntax
```

`cargo yank --undo --version 0.1.0-alpha.1 wesley-typescript-syntax` reverses a yank. Do not delete the tag. Record the yank in CHANGELOG.md by adding `[YANKED]` after the version in its heading, separated by a space, and saying why under it; CHANGELOG.md is the record of a yank in every case. If you undo a yank, remove `[YANKED]` from the heading, keep the reason, and add a line saying when and why the yank was reversed, so the changelog records both.

If the version has a GitHub release, also edit it to say the version is yanked and why, and after undoing a yank, edit it again to say the version is available. If it has none, because `verify` failed and `github-release` never ran, do not create one: a release would announce a version nobody should use. The tag, the CHANGELOG.md entry and the failed workflow run are the record. If a yank turns out to be a mistake and is undone for a version that has no GitHub release, open that version's failed workflow run and choose "Re-run failed jobs": `verify` checks the restored version again and `github-release` then creates the release from the same tag and commit; `publish` succeeded before and is not run again.
