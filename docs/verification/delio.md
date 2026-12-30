# Delio, everyone's helper

Delio is the bot every place and every Team Cloud member gets once: a new
install's first bot and its Chief of Staff, or, for an install that already has
bots, a helper beside them. It is never deleted or archived; the person takes it
off the sidebar with "Show Delio in the sidebar" in Settings → General, which
its menu's **Hide from sidebar** also turns off.

## Automated checks

```sh
pnpm exec vitest run server/default-bot.test.ts server/default-bot.e2e.test.ts server/helper-words.test.ts \
  server/team-setup-requests.test.ts src/lib/default-bot.test.ts src/components/DelioWelcome.test.ts \
  src/lib/delio-landing.test.ts
```

- `server/default-bot.test.ts`: a fresh install gets one Delio once; an
  existing install gets one once on update and its Chief is untouched; a new
  install's renamed Delio is adopted, not duplicated; the intro shows once,
  not after it was answered or dismissed; delete and archive are refused; a
  move to My Cloud and coming home leave exactly one; each Team Cloud member
  gets their own; a Team User's Delio holds no Chief tools.
- `server/default-bot.e2e.test.ts`: on a real fixture server, `DELETE
  /api/bots/:id` answers 409, the switch hides and shows it, and a Delio that
  is not the Chief creates a bot with `create_bot`.
- `server/helper-words.test.ts`: a `welcome.json` puts the operator's words on
  the intro and its follow-up, by language, until someone opens the chat, and
  never on a conversation that has started; a broken file is named in the log
  and Delio keeps its own words.
- `server/delio-notifications.test.ts`, `server/drivers/agents-delio-tools.test.ts`
  and the second case of `server/default-bot.e2e.test.ts`: Delio alone gets
  `list_unread_notifications` and `mark_notifications_read`, listed last.
  The list returns the unread feed (bounded, trimmed) with a lean per item;
  marking read takes only finished work (`done`, `delegation-settled`), leaves
  questions, approvals, failures, deferred runs (`routine-deferred`, which the
  app routes as an ask), sign-ins, money, mentions and unrecognised kinds
  unread, has no mark-all, and says what it marked and what it left. A `done`
  item is the bot's final reply and may end in a question: the list's text says
  such an item is the person's, to be marked read only if they said so.
  Personal installs only (refused on any team server); no other bot may call
  them. The list is annotated read-only like the other reviewed reads.
  `server/drivers/agents-catalog-wire.test.ts` budgets the `+delio` profiles,
  each within 2% of the same Chief's list without them.
- `server/team-setup-requests.test.ts` ("Delio's Chief-level team setup"):
  it adds specialists like a Chief but never changes who the Chief is.
- `src/components/DelioWelcome.test.ts` and `src/lib/default-bot.test.ts`:
  the first-launch welcome shows once with its panel closed, Add pins it and Not
  now turns the switch off, a name, colour, look or uploaded picture is saved as
  the bot's own edit screen saves it, a renamed Delio is still found by its
  mark, and a new install's intro offers only the setup still to do.
- `src/lib/delio-landing.test.ts`: the rows already in the sidebar glide down
  by the new row's height, the avatar lands in the new slot and leaves nothing
  behind, reduced motion only fades the row in, and a hidden sidebar just adds it.
- `server/default-bot.test.ts` also: a place with no Chief gets Delio as its
  Chief; a place with a Chief keeps it. Either way the daily brief comes from
  Delio, hidden from the sidebar or not, and its intro says so. How the watch
  moves to Delio is in [Proactive routines and the brief](proactive-routines.md).

## By hand

Launch the app against an isolated fixture (`docs/verification/README.md`),
finish the first-run welcome and its tour, then:

1. The **Meet Delio** popup appears once, with Delio out of the sidebar
   while it is open. Its picture opens the customise panel (name first, then
   colour, look, **Upload a picture · Generate a picture with AI**); the title
   and the Add button follow the name. **Add** makes the sidebar rows glide down
   while the avatar travels into the new top slot and the row fades in; with
   reduced motion it only fades in. Reopen the app: it does not appear again.
2. Delio's first message says what it does in the app's language, with
   example asks and, on a new install, only the setup steps still to do. Each
   step opens the app's own flow.
3. Its sidebar menu offers **Hide from sidebar**, not Archive or Delete; the
   switch in Settings → General brings it back.

Evidence: [popup, light](evidence/delio/welcome-light.png),
[popup, dark](evidence/delio/welcome-dark.png),
[customise panel](evidence/delio/welcome-customize-light.png),
[uploaded picture](evidence/delio/welcome-upload-light.png),
[the fly-in](evidence/delio/fly-in.gif), [slowed](evidence/delio/fly-in-slow.gif),
[compact, icon rail and reduced motion](evidence/delio/fly-in-compact-rail-reduced.png),
[intro and setup](evidence/delio/added-light.png),
[menu](evidence/delio/menu-light.png),
[Settings, switched off](evidence/delio/settings-off.png),
[chrome picture, light](evidence/delio/chrome-picture-daylight.png),
[chrome picture, dark](evidence/delio/chrome-picture-midnight.png).
