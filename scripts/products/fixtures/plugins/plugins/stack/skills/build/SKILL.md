---
name: build
description: Build a project's `./stack` from its confirmed `stack.d/STACK.md` (written by `/stack:survey`) — the stack contract 3's tool that runs the app in the main checkout and as instance N in any other checkout, handing out its own instance numbers (`--instance auto --kind issue|job`), and makes, removes and updates checkouts (clone, discard, update) — plus `stack.d/`, then tries it end to end with the trial (bootstrap, start, its URLs, status, restart, teardown, a leak check, then clone, discard and update in a scratch main checkout), with at most two fix rounds per run. For a project that already has a contract-3 stack, changes only what the document lists. Commits on the local branch `stack/build` in its own worktree; never pushes. Bash only (Windows through WSL).
disable-model-invocation: true
allowed-tools: Bash(bash "${CLAUDE_PLUGIN_ROOT}/skills/_shared/scripts/stack-worktree.sh" *), Bash(bash "${CLAUDE_PLUGIN_ROOT}/skills/_shared/scripts/stack-build.sh" *), Bash(bash "${CLAUDE_PLUGIN_ROOT}/skills/_shared/scripts/stack-resources.sh" *), Bash(bash "${CLAUDE_PLUGIN_ROOT}/skills/_shared/scripts/stack-trial.sh" *), Bash(bash -n *), Bash(shellcheck *), Bash(chmod *), Bash(rmdir *), Bash(find *), Bash(printenv *), Bash(cp *), Bash(git *), Bash(jq *), Bash(cat *), Bash(ls *), Bash(cd *), Bash(mkdir *), Bash(printf *), Bash(echo *), Bash(sed *), Bash(awk *), Bash(grep *), Bash(head *), Bash(tail *), Bash(wc *), Bash(sort *), Bash(test *), Read, Grep, Glob, Write, Edit, AskUserQuestion, Monitor
---

(The fixture keeps the frontmatter only.)
