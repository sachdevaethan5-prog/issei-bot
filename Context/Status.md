---
name: Status
description: What this repository is, how it is published, and the open next steps. Read at the start of any work here.
date_created: 2026-12-07
date_modified: 2026-12-07
---

# Status

- Issei is published as a bot definition for bot platforms with a cloud computer: `bot/bot.md` (BotMRR v2, the OpenMausBot import format) and four Agent Skills under `bot/skills/`.
- It has no server, chat transport or local browser control of its own. The host platform provides the chat, the browser, memory and connected apps.
- `bot/skills/issei-browser-safety/browser-guard.mjs` is the only code. It has a built-in self-check (`node browser-guard.mjs --check`).
- Install paths: OpenMausBot imports the `bot/` folder link. Grok Bot has no file import, so the README gives a first-message prompt. Meta Muse documents no custom bots, so the same prompt works per conversation.

## Open

- Confirm that an OpenMausBot import of `tree/main/bot` picks up `browser-guard.mjs` beside its skill. The format docs say extra skill files travel listed in `skillFiles`, whose exact place in `bot.md` is not documented.
