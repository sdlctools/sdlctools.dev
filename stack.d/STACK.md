# Stack: sdlctools.dev

Written by /stack:release on 2026-12-16 from development at 13cb562: the short document (nothing to run of its own).

## What it is

The sdlctools brand's main site, **sdlctools: built by agents, for agents**: the story, a showcase page per product,
the Lab, About and the MDX blog. A front-end-only Vite app (React 19 + TypeScript, MUI 9, react-router 8, i18next,
static prerender) with no backend; its `yarn sync` reads released facts from the network into `src/generated/`.

## Project type

A single repo (no `.gitmodules`), and a member of the `sdlctools/sites` workspace, which runs it: the workspace's
`./stack` starts its Vite dev server (the `submodule-workspace` pattern of `vite-spa`, as the workspace's
`stack.d/STACK.md` describes). This repo has no `./stack` of its own, so this document only carries what its release
and its hosts need.

## Branches

Features merge into `development`, and `main` is released (`stack.d/stack.conf`): `development` is this member's
`branch` in the workspace's `.gitmodules` and where its pull requests land, and `main` is origin's default branch, what
its Pages workflow deploys and what the release PR merges into. Hotfixes: `hotfix/<name>` is cut from `main` and its
pull request goes into it; the merge is a patch release (`release.yml` tags it), merged back into `development`.

## Release

This repo releases with the workspace: the workspace's Release all cuts it (from `development`, at the commit the
workspace pins) and its own `release.yml` tags the release it merges into `main`. Released alone, Actions → Cut release
takes the default bump, `minor`.

## Changes

- 2026-12-16 /stack:release: written (the short document), with `stack.d/stack.conf` recording this repo's branches.
