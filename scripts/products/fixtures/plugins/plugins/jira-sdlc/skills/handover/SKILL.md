---
name: handover
description: Writes the lead conversation's handover brief into the jira-sdlc web app, for the next lead to start with (its start line carries it, under an 8,000-character budget) — what only this whole conversation holds (the user's intent and unrecorded words, what was tried and dropped, the next step), never the facts the app records. Run by the user in the live lead conversation (/jira-sdlc:handover), before they start the next lead in Settings → Lead; running it again replaces the brief with a new version. Its final message is the brief itself. Creates no code, starts nothing, makes no other lead.
disable-model-invocation: true
allowed-tools: Bash(bash "${CLAUDE_PLUGIN_ROOT}/skills/_shared/scripts/posix/jsw.sh" *), Bash(wc -m *), Bash(cat *), Bash(jq *), Read, Write
---

(The fixture keeps the frontmatter only.)
