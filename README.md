# Issei

A personal assistant bot with a butler's manners. Issei reads what you want from plain chat, remembers what you tell it, books tables and appointments, keeps your calendar and inbox in order, and works in a browser behind a guard that refuses finance sites and holds anything a web page could have steered.

Issei is a bot definition, not a server: it runs inside a bot platform that gives it a chat and a cloud computer. Everything lives in [`bot/`](bot):

| File | What it is |
| --- | --- |
| [`bot/bot.md`](bot/bot.md) | The bot: name, persona and which skills it uses |
| [`bot/skills/issei-assistant`](bot/skills/issei-assistant/SKILL.md) | Voice, memory and approval rules (used on every message) |
| [`bot/skills/issei-bookings`](bot/skills/issei-bookings/SKILL.md) | Restaurant and appointment bookings |
| [`bot/skills/issei-calendar-email`](bot/skills/issei-calendar-email/SKILL.md) | Calendar and email rules, and which emails become tasks |
| [`bot/skills/issei-browser-safety`](bot/skills/issei-browser-safety/SKILL.md) | Browser rules plus `browser-guard.mjs`, a zero-dependency Node check |

## Add it to your bot app

### OpenMausBot

1. Open **+ → Import…**
2. Paste `https://github.com/sachdevaethan5-prog/issei-bot/tree/main/bot`
3. Switch on the four skills (imported skills arrive switched off), then connect your own calendar and email apps if you want those parts.

### Grok Bot

Grok Bot has no file import, so you hand it the files in chat. Create a new bot, then send this as its first message:

```
Fetch https://raw.githubusercontent.com/sachdevaethan5-prog/issei-bot/main/bot/bot.md and work as the bot it describes from now on.
Then fetch each skill it lists from https://raw.githubusercontent.com/sachdevaethan5-prog/issei-bot/main/bot/skills/<name>/SKILL.md
and save each one as a skill with that name. Also download
https://raw.githubusercontent.com/sachdevaethan5-prog/issei-bot/main/bot/skills/issei-browser-safety/browser-guard.mjs
to your computer and run `node browser-guard.mjs --check`.
```

### Meta Muse

Muse does not document a way to add custom bots or skills. Send the same message as for Grok Bot at the start of a conversation and Muse will follow it for that conversation.

### Any other agent

Give it `bot/bot.md` and the `bot/skills/` folder and ask it to work as Issei. Claude Code, Codex and other Agent Skills tools can install the skills folders as they are.

## Make it yours

Tell Issei about yourself in your first messages (name, where you live, your schedule, which email account is for what). It saves that to the bot's memory. To change the rules, edit the skills: approval limits are in `issei-assistant`, the deny list is `OFF_LIMITS` in `browser-guard.mjs`.

## Check the browser guard

```
cd bot/skills/issei-browser-safety
node browser-guard.mjs --check
node browser-guard.mjs https://chase.com          # REFUSE
node browser-guard.mjs "https://x.test/?to=a@b.c"  # HOLD
```

## License

MIT. See [LICENSE](LICENSE).
