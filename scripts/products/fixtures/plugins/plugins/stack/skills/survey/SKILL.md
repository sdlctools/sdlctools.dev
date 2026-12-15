---
name: survey
description: Survey a project and write its stack document, `stack.d/STACK.md` — what the project is (repo layout, its member repos, run pattern), its components, which resources another checkout shares with the main checkout and which it gets its own copy of, a Mermaid diagram, and the open decisions — so every checkout can later run its own working instance of the app (`/stack:build` builds it from the document). Reads the repo the way a new team member would, decides the members once, asks at most four questions, and commits the document on the local branch `stack/survey` in its own worktree. Never pushes, never writes in the main checkout, never opens a secret file. Bash only (Windows through WSL).
disable-model-invocation: true
allowed-tools: Bash(bash "${CLAUDE_PLUGIN_ROOT}/skills/_shared/scripts/stack-worktree.sh" *), Bash(printenv *), Bash(git *), Bash(jq *), Bash(cat *), Bash(ls *), Bash(cd *), Bash(printf *), Bash(echo *), Bash(sed *), Bash(awk *), Bash(grep *), Bash(head *), Bash(tail *), Bash(wc *), Bash(sort *), Bash(test *), Read, Grep, Glob, Write, Edit, AskUserQuestion
---

(The fixture keeps the frontmatter only.)
