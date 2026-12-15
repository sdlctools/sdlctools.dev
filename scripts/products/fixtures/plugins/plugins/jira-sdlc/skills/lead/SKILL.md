---
name: lead
description: Starts a lead conversation with the jira-sdlc web app — the one Claude Code conversation the user plans with. Takes the start line the app's Lead view showed (/jira-sdlc:lead <code>, then the previous lead's handover brief, or a line saying the user chose to start without one), logs in with the code so the lead is bound to this conversation, reads the brief again only when the app says it was rewritten since, then shows who the app sees, what the user lets the lead do while away (the away grant), the issues in flight and what waits on the user, and states the rules the conversation works by. Without a code it carries on only when this conversation is the lead already (a resume); otherwise it says where the code comes from and stops. Changes nothing but the login.
disable-model-invocation: true
allowed-tools: Bash(bash "${CLAUDE_PLUGIN_ROOT}/skills/_shared/scripts/posix/jsw.sh" *), Bash(echo *), Bash(cat *), Bash(ls *), Bash(jq *), Read
---

(The fixture keeps the frontmatter only.)
